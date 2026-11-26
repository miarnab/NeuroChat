import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Assessment from "./models/Assessment.js";
import { analyzeAnswers, getQuestionnaire } from "./screening.js";

const app = express();
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const frontendDist = path.join(rootDir, "frontend", "dist");
dotenv.config({ path: path.join(rootDir, ".env") });
const port = Number(process.env.PORT || 8001);
const temporaryRecords = [];
let databaseConnected = false;

app.use(express.json({ limit: "32kb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok", database: databaseConnected ? "mongodb" : "temporary-memory" }));
app.get("/api/questions", (_req, res) => res.json(getQuestionnaire()));
app.post("/api/assess", async (req, res, next) => {
  try {
    const result = analyzeAnswers(req.body?.answers);
    let recordId;
    if (databaseConnected) {
      const record = await Assessment.create({ ...result, answers: req.body.answers });
      recordId = record.id;
    } else {
      recordId = randomUUID();
      temporaryRecords.unshift({ id: recordId, ...result, answers: req.body.answers });
    }
    res.json({ ...result, record_id: recordId });
  } catch (error) {
    if (error instanceof Error && (error.message.startsWith("Unknown question") || error.message.startsWith("Answer for") || error.message.startsWith("Missing answers") || error.message.startsWith("Answers must"))) {
      return res.status(400).json({ detail: error.message });
    }
    next(error);
  }
});
app.get("/api/history", async (req, res, next) => {
  try {
    const parsedLimit = Number.parseInt(req.query.limit, 10) || 12;
    const limit = Math.max(1, Math.min(parsedLimit, 50));
    if (!databaseConnected) {
      return res.json({ records: temporaryRecords.slice(0, limit).map(({ answers, ...record }) => record) });
    }
    const records = await Assessment.find().sort({ _id: -1 }).limit(limit).lean();
    res.json({ records: records.map(({ _id, answers, ...record }) => ({ id: String(_id), ...record })) });
  } catch (error) { next(error); }
});
app.delete("/api/history", async (_req, res, next) => {
  try {
    if (!databaseConnected) {
      const deleted = temporaryRecords.length;
      temporaryRecords.length = 0;
      return res.json({ deleted });
    }
    const result = await Assessment.deleteMany({});
    res.json({ deleted: result.deletedCount });
  } catch (error) { next(error); }
});

app.use(express.static(frontendDist));
app.get("*", (_req, res, next) => {
  res.sendFile(path.join(frontendDist, "index.html"), (error) => {
    if (error) next();
  });
});
app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ detail: "The server could not complete the request." });
});

try {
  if (process.env.MONGODB_URI) {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 2500 });
    databaseConnected = true;
  }
} catch (error) {
  console.warn(`MongoDB unavailable (${error.message}). Using temporary in-memory assessment history.`);
}
if (!databaseConnected) console.warn("MongoDB is not connected. Assessment history will be cleared when the API stops.");
app.listen(port, () => console.log(`NeuroChat is listening on http://localhost:${port}`));
