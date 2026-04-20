#!/usr/bin/env python3
"""
JazzHR Evaluation Bot — Heartley Leadership Academy

Usage:
    # Run once (single evaluation cycle):
    python -m jazzhr_bot.main --run-once

    # Run on a 24-hour schedule (default):
    python -m jazzhr_bot.main

    # Run on a custom interval (e.g. every 6 hours):
    SCHEDULE_HOURS=6 python -m jazzhr_bot.main

    # Show recent evaluation results:
    python -m jazzhr_bot.main --report

    # Show run history:
    python -m jazzhr_bot.main --history
"""
import argparse
import json
import logging
import sys
from .config import Config
from . import database as db

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler("jazzhr_bot.log"),
    ],
)
logger = logging.getLogger(__name__)


def _print_report() -> None:
    db.init_db()
    rows = db.get_recent_evaluations(50)
    if not rows:
        print("No evaluations found yet.")
        return
    print(f"\n{'='*70}")
    print(f"{'RECENT CANDIDATE EVALUATIONS':^70}")
    print(f"{'='*70}")
    for row in rows:
        stars = "★" * (row.get("star_rating") or 0)
        print(
            f"\n  Applicant: {row['applicant_id']}  |  Job: {row['job_id']}\n"
            f"  Date:      {row['evaluated_at'][:19]}\n"
            f"  Result:    {row['recommendation']}  |  Score: {row['overall_score']}/100  |  {stars}\n"
            f"  Note posted to JazzHR: {'Yes' if row['note_posted'] else 'No'}"
        )
    print(f"\n{'='*70}\n")


def _print_history() -> None:
    db.init_db()
    rows = db.get_run_history(20)
    if not rows:
        print("No run history found.")
        return
    print(f"\n{'='*70}")
    print(f"{'RUN HISTORY':^70}")
    print(f"{'='*70}")
    for row in rows:
        print(
            f"\n  Run #{row['id']}  |  Status: {row['status']}\n"
            f"  Started:   {row['started_at'][:19]}  |  Finished: {(row['finished_at'] or 'N/A')[:19]}\n"
            f"  Jobs: {row['jobs_found']}  |  Evaluated: {row['candidates_evaluated']}  |  Errors: {row['errors']}"
        )
    print(f"\n{'='*70}\n")


def main() -> None:
    parser = argparse.ArgumentParser(description="JazzHR Candidate Evaluation Bot")
    parser.add_argument(
        "--run-once",
        action="store_true",
        help="Run a single evaluation cycle and exit",
    )
    parser.add_argument(
        "--report",
        action="store_true",
        help="Print recent evaluation results and exit",
    )
    parser.add_argument(
        "--history",
        action="store_true",
        help="Print scheduler run history and exit",
    )
    parser.add_argument(
        "--no-immediate",
        action="store_true",
        help="When running the scheduler, wait for the first scheduled interval before the first run",
    )
    args = parser.parse_args()

    if args.report:
        _print_report()
        return

    if args.history:
        _print_history()
        return

    try:
        Config.validate()
    except ValueError as exc:
        logger.error(str(exc))
        print(f"\nError: {exc}")
        print("Please set the required variables in your .env file (see .env.example).\n")
        sys.exit(1)

    if args.run_once:
        from .runner import run_evaluation_cycle
        summary = run_evaluation_cycle()
        print(json.dumps(summary, indent=2))
        return

    # Default: start the scheduler
    from .scheduler import start
    start(run_immediately=not args.no_immediate)


if __name__ == "__main__":
    main()
