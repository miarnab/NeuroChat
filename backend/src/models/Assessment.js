import mongoose from "mongoose";

const assessmentSchema = new mongoose.Schema({
  created_at: { type: String, required: true },
  overall_level: { type: String, required: true },
  overall_label: { type: String, required: true },
  crisis: { type: Boolean, required: true },
  scores: { type: mongoose.Schema.Types.Mixed, required: true },
  top_matches: { type: [mongoose.Schema.Types.Mixed], required: true },
  answers: { type: [mongoose.Schema.Types.Mixed], required: true, select: false },
}, { versionKey: false });

export default mongoose.model("Assessment", assessmentSchema);
