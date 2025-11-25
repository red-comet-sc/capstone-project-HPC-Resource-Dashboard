# backend/test/get_recent_jobs.py

import os
from datetime import datetime
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

os.environ.setdefault("DATABASE_URL", "sqlite:///./test.db")

from app.main import app
from app import crud
import app.routers.job as job_router

# Create a FastAPI test client for calling API endpoints.
@pytest.fixture
def client() -> TestClient:
    return TestClient(app, raise_server_exceptions=False)

# Build a fake job row similar to crud.get_recent_jobs output.
def _make_job(job_id: str, with_allocation: bool = True) -> SimpleNamespace:
    allocation = (
        SimpleNamespace(
            ncpus=4,
            mem_bytes=8 * 1024 * 1024,  # 8 MB
            walltime_seconds=3600,
        )
        if with_allocation
        else None
    )

    return SimpleNamespace(
        job_id=job_id,
        report_name=f"job-{job_id}",
        project="proj",
        record_inserted_time=datetime(2024, 1, 1, 12, 0, 0),
        job_state="R",
        allocation=allocation,
    )

# Tests that GET /jobs/recent returns the expected structure and uses limit.
def test_get_recent_jobs_basic(monkeypatch: pytest.MonkeyPatch, client: TestClient):
    jobs = [_make_job("1"), _make_job("2")]

    def fake_get_recent_jobs(db, limit: int):
        # Verify that the router forwards the limit query param.
        assert limit == 3
        return jobs

    def fake_get_job_optimization(job_id: str, db):
        # Return different levels per job to ensure the field is surfaced.
        return {"overall_level": "High" if job_id == "1" else "Low"}

    monkeypatch.setattr(crud, "get_recent_jobs", fake_get_recent_jobs)
    monkeypatch.setattr(job_router, "get_job_optimization", fake_get_job_optimization)

    resp = client.get("/jobs/recent?limit=3")
    assert resp.status_code == 200

    data = resp.json()
    assert isinstance(data, list)
    assert len(data) == 2

    first = data[0]
    assert first["id"] == "1"
    info = first["info"]
    for key in ["job_name", "project", "resources", "upload_time", "status", "overall_level"]:
        assert key in info

    # Resources should include formatted values from format_bytes/format_seconds.
    resources = info["resources"]
    assert resources["ncpus"] == 4
    assert resources["mem_bytes"].endswith("MB")
    assert resources["walltime_seconds"].endswith("h")
    assert info["status"] == "Running"
    assert info["overall_level"] == "High"

# Tests that jobs without allocation return None resource fields.
def test_get_recent_jobs_handles_missing_allocation(
    monkeypatch: pytest.MonkeyPatch, client: TestClient
):
    jobs = [_make_job("no-alloc", with_allocation=False)]

    def fake_get_recent_jobs(db, limit: int):
        return jobs

    def fake_get_job_optimization(job_id: str, db):
        return {"overall_level": "Medium"}

    monkeypatch.setattr(crud, "get_recent_jobs", fake_get_recent_jobs)
    monkeypatch.setattr(job_router, "get_job_optimization", fake_get_job_optimization)

    resp = client.get("/jobs/recent")
    assert resp.status_code == 200

    data = resp.json()
    assert len(data) == 1
    info = data[0]["info"]
    resources = info["resources"]

    # When allocation is None, resources should be None for all values.
    assert resources["ncpus"] is None
    assert resources["mem_bytes"] is None
    assert resources["walltime_seconds"] is None
    assert info["overall_level"] == "Medium"
