from typing import Dict, List, Optional

from pydantic import BaseModel, Field


class Answer(BaseModel):
    question_id: str
    value: int = Field(..., ge=0, le=3)


class AssessmentRequest(BaseModel):
    answers: List[Answer]


class QuestionOption(BaseModel):
    value: int
    label: str
    detail: str


class Question(BaseModel):
    id: str
    text: str
    helper: str
    domain: str


class MatchResult(BaseModel):
    key: str
    label: str
    severity: str
    score: int
    max_score: int
    confidence: float
    explanation: str


class AssessmentResult(BaseModel):
    record_id: Optional[int] = None
    created_at: str
    overall_level: str
    overall_label: str
    crisis: bool
    disclaimer: str
    scores: Dict[str, Dict[str, object]]
    top_matches: List[MatchResult]
    recommendations: List[str]
    next_steps: List[str]


class HistoryRecord(BaseModel):
    id: int
    created_at: str
    overall_level: str
    overall_label: str
    crisis: bool
    top_matches: List[Dict[str, object]]
    scores: Dict[str, object]
