import json
import anthropic
from .config import Config


SYSTEM_PROMPT = """You are a senior talent evaluator for Heartley Leadership Academy, a coaching and leadership development organization.
Your role is to objectively assess job applicants based on their profile information and the job requirements.

When evaluating candidates you must:
1. Be fair, unbiased, and focus only on job-relevant qualifications
2. Provide constructive, actionable feedback
3. Score each focus area numerically (1–10)
4. Give an overall recommendation: STRONG_YES, YES, MAYBE, NO, or STRONG_NO
5. Keep your evaluation professional and concise
6. Flag anything that stands out positively or needs follow-up

Return your evaluation ONLY as valid JSON — no markdown, no extra text."""


def _build_evaluation_prompt(applicant: dict, job: dict, focus_areas: list[str]) -> str:
    applicant_info = {
        "name": f"{applicant.get('first_name', '')} {applicant.get('last_name', '')}".strip(),
        "email": applicant.get("email", ""),
        "phone": applicant.get("phone", ""),
        "address": applicant.get("location", ""),
        "resume_text": applicant.get("resume_text", "No resume provided"),
        "cover_letter": applicant.get("cover_letter_text", ""),
        "applied_date": applicant.get("apply_date", ""),
        "source": applicant.get("source", ""),
        "education": applicant.get("education", ""),
        "skills": applicant.get("tags", []),
        "linkedin": applicant.get("linkedin", ""),
        "twitter": applicant.get("twitter", ""),
        "website": applicant.get("website", ""),
    }

    job_info = {
        "title": job.get("title", "Unknown Position"),
        "description": job.get("description", ""),
        "requirements": job.get("requirements", ""),
        "department": job.get("department", ""),
        "type": job.get("type", ""),
        "minimum_salary": job.get("minimum_salary", ""),
        "maximum_salary": job.get("maximum_salary", ""),
    }

    focus_areas_str = "\n".join(f"- {area}" for area in focus_areas)
    schema = {
        "applicant_name": "string",
        "job_title": "string",
        "overall_recommendation": "STRONG_YES | YES | MAYBE | NO | STRONG_NO",
        "overall_score": "integer 1-100",
        "star_rating": "integer 1-5",
        "focus_area_scores": {area: "integer 1-10" for area in focus_areas},
        "strengths": ["list of key strengths"],
        "concerns": ["list of concerns or gaps"],
        "follow_up_questions": ["suggested interview questions"],
        "summary": "2-3 sentence narrative summary",
    }

    return f"""Please evaluate the following job applicant for the position described below.

## JOB DETAILS
{json.dumps(job_info, indent=2)}

## APPLICANT PROFILE
{json.dumps(applicant_info, indent=2)}

## EVALUATION FOCUS AREAS
{focus_areas_str}

## REQUIRED OUTPUT FORMAT
Return a single JSON object matching this schema exactly:
{json.dumps(schema, indent=2)}

Evaluate now:"""


class CandidateEvaluator:
    """Uses Claude to evaluate JazzHR applicants against job requirements."""

    def __init__(self) -> None:
        self.client = anthropic.Anthropic(api_key=Config.ANTHROPIC_API_KEY)
        self.focus_areas = Config.eval_focus_list()

    def evaluate(self, applicant: dict, job: dict) -> dict:
        """Return a structured evaluation dict for one applicant/job pair."""
        prompt = _build_evaluation_prompt(applicant, job, self.focus_areas)

        message = self.client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=1024,
            system=SYSTEM_PROMPT,
            messages=[{"role": "user", "content": prompt}],
        )

        raw = message.content[0].text.strip()

        # Strip accidental markdown code fences if present
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
            raw = raw.strip()

        try:
            evaluation = json.loads(raw)
        except json.JSONDecodeError:
            evaluation = {
                "error": "Failed to parse evaluation JSON",
                "raw_response": raw,
                "overall_recommendation": "MAYBE",
                "overall_score": 50,
                "star_rating": 3,
                "summary": "Evaluation could not be parsed — review raw response.",
            }

        evaluation["applicant_id"] = applicant.get("id", "")
        evaluation["job_id"] = job.get("id", "")
        return evaluation

    def format_note_for_jazzhr(self, evaluation: dict) -> str:
        """Convert evaluation dict into a readable note for JazzHR."""
        rec = evaluation.get("overall_recommendation", "N/A")
        score = evaluation.get("overall_score", "N/A")
        rating = evaluation.get("star_rating", "N/A")
        summary = evaluation.get("summary", "")

        strengths = evaluation.get("strengths", [])
        concerns = evaluation.get("concerns", [])
        questions = evaluation.get("follow_up_questions", [])
        focus_scores = evaluation.get("focus_area_scores", {})

        lines = [
            "=== AI CANDIDATE EVALUATION (Heartley Leadership Academy) ===",
            f"Recommendation: {rec}  |  Score: {score}/100  |  Stars: {rating}/5",
            "",
            f"Summary: {summary}",
            "",
        ]

        if focus_scores:
            lines.append("Focus Area Scores:")
            for area, score_val in focus_scores.items():
                lines.append(f"  • {area.title()}: {score_val}/10")
            lines.append("")

        if strengths:
            lines.append("Key Strengths:")
            for s in strengths:
                lines.append(f"  + {s}")
            lines.append("")

        if concerns:
            lines.append("Concerns / Gaps:")
            for c in concerns:
                lines.append(f"  - {c}")
            lines.append("")

        if questions:
            lines.append("Suggested Interview Questions:")
            for i, q in enumerate(questions, 1):
                lines.append(f"  {i}. {q}")
            lines.append("")

        lines.append("(Generated automatically by the JazzHR Evaluation Bot)")
        return "\n".join(lines)
