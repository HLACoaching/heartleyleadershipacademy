"""Core evaluation run logic — called by the scheduler and by manual activation."""
import logging
from datetime import datetime
from .config import Config
from .jazzhr_client import JazzHRClient
from .evaluator import CandidateEvaluator
from . import database as db

logger = logging.getLogger(__name__)


def run_evaluation_cycle() -> dict:
    """
    Fetch all active jobs and their applicants from JazzHR, evaluate any
    candidates not yet assessed, and post results back. Returns a run summary.
    """
    db.init_db()
    run_id = db.start_run()
    started = datetime.utcnow()

    client = JazzHRClient()
    evaluator = CandidateEvaluator()

    total_evaluated = 0
    total_errors = 0
    results = []

    logger.info("=== JazzHR Evaluation Cycle Starting ===")

    try:
        jobs = client.get_jobs()
        logger.info(f"Found {len(jobs)} job(s) in JazzHR")
    except Exception as exc:
        logger.error(f"Failed to fetch jobs: {exc}")
        db.finish_run(run_id, 0, 0, 1)
        return {"status": "error", "error": str(exc)}

    for job in jobs:
        job_id = job.get("id", "")
        job_title = job.get("title", "Unknown")
        logger.info(f"Processing job: {job_title} (id={job_id})")

        try:
            applicant_links = client.get_applicants_for_job(job_id)
        except Exception as exc:
            logger.warning(f"  Could not fetch applicants for job {job_id}: {exc}")
            total_errors += 1
            continue

        for link in applicant_links:
            applicant_id = link.get("applicant_id") or link.get("id", "")
            if not applicant_id:
                continue

            if db.already_evaluated(applicant_id, job_id):
                logger.debug(f"  Skipping already-evaluated applicant {applicant_id}")
                continue

            try:
                applicant = client.get_applicant(applicant_id)
            except Exception as exc:
                logger.warning(f"  Could not fetch applicant {applicant_id}: {exc}")
                total_errors += 1
                continue

            name = f"{applicant.get('first_name', '')} {applicant.get('last_name', '')}".strip()
            logger.info(f"  Evaluating: {name} (id={applicant_id})")

            try:
                evaluation = evaluator.evaluate(applicant, job)
            except Exception as exc:
                logger.error(f"  Evaluation failed for {name}: {exc}")
                total_errors += 1
                continue

            note_posted = False
            if Config.POST_NOTES_TO_JAZZHR:
                note_text = evaluator.format_note_for_jazzhr(evaluation)
                note_result = client.add_note_to_applicant(applicant_id, note_text)
                note_posted = "error" not in note_result

                # Also set the star rating if the API call succeeded
                if note_posted and evaluation.get("star_rating"):
                    client.update_applicant_rating(applicant_id, evaluation["star_rating"])

            db.save_evaluation(evaluation, note_posted)
            total_evaluated += 1

            results.append({
                "name": name,
                "job": job_title,
                "recommendation": evaluation.get("overall_recommendation"),
                "score": evaluation.get("overall_score"),
                "star_rating": evaluation.get("star_rating"),
                "note_posted": note_posted,
            })

            logger.info(
                f"  → {evaluation.get('overall_recommendation')} "
                f"(score={evaluation.get('overall_score')}, "
                f"stars={evaluation.get('star_rating')}, "
                f"note_posted={note_posted})"
            )

    elapsed = (datetime.utcnow() - started).total_seconds()
    db.finish_run(run_id, len(jobs), total_evaluated, total_errors)

    summary = {
        "status": "complete",
        "run_id": run_id,
        "jobs_processed": len(jobs),
        "candidates_evaluated": total_evaluated,
        "errors": total_errors,
        "elapsed_seconds": round(elapsed, 1),
        "results": results,
    }
    logger.info(
        f"=== Cycle Complete: {total_evaluated} evaluated, "
        f"{total_errors} errors, {elapsed:.1f}s ==="
    )
    return summary
