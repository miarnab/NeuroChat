import json
import sqlite3
from pathlib import Path
from typing import Dict, Iterable, List


DB_PATH = Path(__file__).resolve().parent / "neurochat_assessments.db"


def get_connection() -> sqlite3.Connection:
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_db() -> None:
    with get_connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS assessments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                created_at TEXT NOT NULL,
                overall_level TEXT NOT NULL,
                overall_label TEXT NOT NULL,
                crisis INTEGER NOT NULL,
                scores_json TEXT NOT NULL,
                top_matches_json TEXT NOT NULL,
                answers_json TEXT NOT NULL
            )
            """
        )


def save_assessment(result: Dict[str, object], answers: Iterable[object]) -> int:
    answer_rows = []
    for answer in answers:
        if isinstance(answer, dict):
            answer_rows.append(answer)
        else:
            dump = getattr(answer, "model_dump", None)
            answer_rows.append(dump() if dump else answer.dict())

    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO assessments (
                created_at,
                overall_level,
                overall_label,
                crisis,
                scores_json,
                top_matches_json,
                answers_json
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                result["created_at"],
                result["overall_level"],
                result["overall_label"],
                1 if result["crisis"] else 0,
                json.dumps(result["scores"]),
                json.dumps(result["top_matches"]),
                json.dumps(answer_rows),
            ),
        )
        return int(cursor.lastrowid)


def list_assessments(limit: int = 12) -> List[Dict[str, object]]:
    limit = max(1, min(limit, 50))
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT
                id,
                created_at,
                overall_level,
                overall_label,
                crisis,
                scores_json,
                top_matches_json
            FROM assessments
            ORDER BY id DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()

    return [
        {
            "id": int(row["id"]),
            "created_at": row["created_at"],
            "overall_level": row["overall_level"],
            "overall_label": row["overall_label"],
            "crisis": bool(row["crisis"]),
            "scores": json.loads(row["scores_json"]),
            "top_matches": json.loads(row["top_matches_json"]),
        }
        for row in rows
    ]


def clear_assessments() -> int:
    with get_connection() as connection:
        cursor = connection.execute("DELETE FROM assessments")
        return int(cursor.rowcount)
