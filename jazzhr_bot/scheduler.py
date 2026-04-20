"""24-hour scheduler — runs the evaluation cycle on a fixed interval."""
import logging
import time
import schedule
from .config import Config
from .runner import run_evaluation_cycle

logger = logging.getLogger(__name__)


def _job() -> None:
    logger.info("Scheduled evaluation cycle triggered.")
    try:
        summary = run_evaluation_cycle()
        logger.info(f"Cycle summary: {summary}")
    except Exception as exc:
        logger.exception(f"Unexpected error during evaluation cycle: {exc}")


def start(run_immediately: bool = True) -> None:
    """
    Start the scheduler loop.

    Args:
        run_immediately: If True, run one cycle right away before waiting
                         for the first scheduled interval.
    """
    hours = Config.SCHEDULE_HOURS
    logger.info(f"Scheduler starting — evaluation cycle every {hours} hour(s).")

    schedule.every(hours).hours.do(_job)

    if run_immediately:
        logger.info("Running initial evaluation cycle immediately...")
        _job()

    logger.info(f"Next scheduled run in {hours} hour(s). Waiting...")
    while True:
        schedule.run_pending()
        time.sleep(60)  # check every minute
