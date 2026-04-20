import sqlite3
import json
from datetime import datetime
from .config import Config


def _connect() -> sqlite3.Connection:
    conn = sqlite3.connect(Config.DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with _connect() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS evaluations (
                id            INTEGER PRIMARY KEY AUTOINCREMENT,
                applicant_id  TEXT NOT NULL,
                job_id        TEXT NOT NULL,
                evaluated_at  TEXT NOT NULL,
                recommendation TEXT,
                overall_score INTEGER,
                star_rating   INTEGER,
                evaluation_json TEXT,
                note_posted   INTEGER DEFAULT 0,
                UNIQUE(applicant_id, job_id)
            )
        """)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS run_log (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                started_at TEXT NOT NULL,
                finished_at TEXT,
                jobs_found INTEGER DEFAULT 0,
                candidates_evaluated INTEGER DEFAULT 0,
                errors     INTEGER DEFAULT 0,
                status     TEXT DEFAULT 'running'
            )
        """)
        conn.commit()


def already_evaluated(applicant_id: str, job_id: str) -> bool:
    with _connect() as conn:
        row = conn.execute(
            "SELECT id FROM evaluations WHERE applicant_id=? AND job_id=?",
            (applicant_id, job_id),
        ).fetchone()
        return row is not None


def save_evaluation(evaluation: dict, note_posted: bool = False) -> None:
    with _connect() as conn:
        conn.execute(
            """
            INSERT OR REPLACE INTO evaluations
                (applicant_id, job_id, evaluated_at, recommendation,
                 overall_score, star_rating, evaluation_json, note_posted)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                evaluation.get("applicant_id", ""),
                evaluation.get("job_id", ""),
                datetime.utcnow().isoformat(),
                evaluation.get("overall_recommendation", ""),
                evaluation.get("overall_score"),
                evaluation.get("star_rating"),
                json.dumps(evaluation),
                int(note_posted),
            ),
        )
        conn.commit()


def start_run() -> int:
    with _connect() as conn:
        cursor = conn.execute(
            "INSERT INTO run_log (started_at, status) VALUES (?, 'running')",
            (datetime.utcnow().isoformat(),),
        )
        conn.commit()
        return cursor.lastrowid


def finish_run(run_id: int, jobs: int, evaluated: int, errors: int) -> None:
    with _connect() as conn:
        conn.execute(
            """
            UPDATE run_log
            SET finished_at=?, jobs_found=?, candidates_evaluated=?, errors=?, status='done'
            WHERE id=?
            """,
            (datetime.utcnow().isoformat(), jobs, evaluated, errors, run_id),
        )
        conn.commit()


def get_recent_evaluations(limit: int = 50) -> list[dict]:
    with _connect() as conn:
        rows = conn.execute(
            "SELECT * FROM evaluations ORDER BY evaluated_at DESC LIMIT ?", (limit,)
        ).fetchall()
        return [dict(r) for r in rows]


def get_run_history(limit: int = 20) -> list[dict]:
    with _connect() as conn:
        rows = conn.execute(
            "SELECT * FROM run_log ORDER BY started_at DESC LIMIT ?", (limit,)
        ).fetchall()
        return [dict(r) for r in rows]
