from pathlib import Path

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from chat_engine import analyze_answers, get_questionnaire
from database import clear_assessments, init_db, list_assessments, save_assessment
from models import AssessmentRequest


BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR / "frontend"
FRONTEND_BUILD_DIR = FRONTEND_DIR / "dist"

app = FastAPI(
    title="NeuroChat Screening API",
    description="A mental health symptom screening API for the NeuroChat demo app.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup() -> None:
    init_db()


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/api/questions")
def questions() -> dict:
    return get_questionnaire()


@app.post("/api/assess")
def assess(payload: AssessmentRequest) -> dict:
    try:
        result = analyze_answers(payload.answers)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    record_id = save_assessment(result, payload.answers)
    result["record_id"] = record_id
    return result


@app.get("/api/history")
def history(limit: int = Query(default=12, ge=1, le=50)) -> dict:
    return {"records": list_assessments(limit)}


@app.delete("/api/history")
def clear_history() -> dict:
    return {"deleted": clear_assessments()}


static_dir = FRONTEND_BUILD_DIR if FRONTEND_BUILD_DIR.exists() else FRONTEND_DIR

if static_dir.exists():
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="frontend")
