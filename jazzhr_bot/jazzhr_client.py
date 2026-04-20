import requests
from typing import Optional
from .config import Config


class JazzHRClient:
    """Client for the JazzHR REST API (api.resumatorapi.com/v1)."""

    def __init__(self) -> None:
        self.base_url = Config.JAZZHR_BASE_URL
        self.api_key = Config.JAZZHR_API_KEY
        self.session = requests.Session()
        self.session.headers.update({"Accept": "application/json"})

    def _get(self, endpoint: str, params: Optional[dict] = None) -> dict | list:
        params = params or {}
        params["apikey"] = self.api_key
        url = f"{self.base_url}/{endpoint.lstrip('/')}"
        response = self.session.get(url, params=params, timeout=30)
        response.raise_for_status()
        return response.json()

    def _post(self, endpoint: str, data: dict) -> dict:
        data["apikey"] = self.api_key
        url = f"{self.base_url}/{endpoint.lstrip('/')}"
        response = self.session.post(url, json=data, timeout=30)
        response.raise_for_status()
        return response.json()

    def get_jobs(self) -> list[dict]:
        """Return all active jobs."""
        result = self._get("/jobs")
        return result if isinstance(result, list) else []

    def get_applicants(self, page: int = 1) -> list[dict]:
        """Return a page of applicants (100 per page)."""
        result = self._get("/applicants", {"page": page})
        return result if isinstance(result, list) else []

    def get_all_applicants(self) -> list[dict]:
        """Paginate through all applicants and return them."""
        all_applicants: list[dict] = []
        page = 1
        while True:
            batch = self.get_applicants(page)
            if not batch:
                break
            all_applicants.extend(batch)
            if len(batch) < 100:
                break
            page += 1
        return all_applicants

    def get_applicant(self, applicant_id: str) -> dict:
        """Return full details for a single applicant."""
        result = self._get(f"/applicants/{applicant_id}")
        return result if isinstance(result, dict) else {}

    def get_applicants_for_job(self, job_id: str) -> list[dict]:
        """Return applicants linked to a specific job."""
        result = self._get("/applicants2jobs", {"job_id": job_id})
        return result if isinstance(result, list) else []

    def get_hiring_stages(self) -> list[dict]:
        """Return configured hiring workflow stages."""
        result = self._get("/hiredapplicants")
        return result if isinstance(result, list) else []

    def add_note_to_applicant(self, applicant_id: str, note: str, user_id: str = "") -> dict:
        """Post an AI evaluation note to an applicant's profile."""
        payload: dict = {
            "applicant_id": applicant_id,
            "contents": note,
        }
        if user_id:
            payload["user_id"] = user_id
        try:
            return self._post("/notes", payload)
        except requests.HTTPError as exc:
            # Notes endpoint may not be available on all JazzHR plans
            return {"error": str(exc), "status": "note_not_posted"}

    def update_applicant_rating(self, applicant_id: str, rating: int) -> dict:
        """Set applicant star rating (1–5). Requires Jazz API write access."""
        payload = {
            "applicant_id": applicant_id,
            "rating": max(1, min(5, rating)),
        }
        try:
            return self._post("/applicants", payload)
        except requests.HTTPError as exc:
            return {"error": str(exc), "status": "rating_not_updated"}
