import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    JAZZHR_API_KEY: str = os.getenv("JAZZHR_API_KEY", "")
    ANTHROPIC_API_KEY: str = os.getenv("ANTHROPIC_API_KEY", "")
    JAZZHR_BASE_URL: str = "https://api.resumatorapi.com/v1"

    # Evaluation schedule in hours (default 24)
    SCHEDULE_HOURS: int = int(os.getenv("SCHEDULE_HOURS", "24"))

    # Path to local database for tracking evaluated candidates
    DB_PATH: str = os.getenv("DB_PATH", "jazzhr_evaluations.db")

    # Minimum applicant stage to evaluate (0 = all stages)
    MIN_STAGE_RATING: int = int(os.getenv("MIN_STAGE_RATING", "0"))

    # Custom evaluation focus areas (comma-separated)
    EVAL_FOCUS_AREAS: str = os.getenv(
        "EVAL_FOCUS_AREAS",
        "leadership potential,communication skills,relevant experience,cultural fit,growth mindset"
    )

    # Whether to post evaluation notes back to JazzHR
    POST_NOTES_TO_JAZZHR: bool = os.getenv("POST_NOTES_TO_JAZZHR", "true").lower() == "true"

    @classmethod
    def validate(cls) -> None:
        missing = []
        if not cls.JAZZHR_API_KEY:
            missing.append("JAZZHR_API_KEY")
        if not cls.ANTHROPIC_API_KEY:
            missing.append("ANTHROPIC_API_KEY")
        if missing:
            raise ValueError(f"Missing required environment variables: {', '.join(missing)}")

    @classmethod
    def eval_focus_list(cls) -> list[str]:
        return [area.strip() for area in cls.EVAL_FOCUS_AREAS.split(",") if area.strip()]
