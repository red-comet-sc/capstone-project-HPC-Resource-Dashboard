# backend/test/get_jobs.py

import os
from datetime import datetime
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient


os.environ.setdefault("DATABASE_URL", "sqlite:///./test.db")

from app.main import app
from app import crud

# Creates a FastAPI test client for calling API endpoints.
@pytest.fixture
def client() -> TestClient:
    return TestClient(app, raise_server_exceptions=False)

# Build a fake job row similar to what crud.get_jobs would return.
def _make_job(job_id: str, profile: str) -> SimpleNamespace:
    if profile == "unknown":
        allocation = None
        usage = None
    else:
        # For non‑unknown profiles we provide allocation/usage values
        # to trigger different waste levels via the real waste helpers.
        if profile == "high":
            ncpus = 10
            mem_req = 100
            wall_req = 100
            fs_req = 100
            cput_used = 10    
            mem_used = 20    
            wall_used = 10   
            fs_used = 20     
        elif profile == "medium":
            ncpus = 10
            mem_req = 100
            wall_req = 100
            fs_req = 100
            cput_used = 200   
            mem_used = 50     
            wall_used = 50   
            fs_used = 50     
        elif profile == "low":
            ncpus = 10
            mem_req = 100
            wall_req = 100
            fs_req = 100
            cput_used = 640  
            mem_used = 80   
            wall_used = 80  
            fs_used = 80      
        else:
            raise ValueError(f"Unknown profile: {profile}")

        allocation = SimpleNamespace(
            ncpus=ncpus,
            mem_bytes=mem_req,
            walltime_seconds=wall_req,
            jobfs_bytes=fs_req,
        )
        usage = SimpleNamespace(
            cput_seconds=cput_used,
            mem_bytes=mem_used,
            walltime_seconds=wall_used,
            jobfs_bytes=fs_used,
        )

    return SimpleNamespace(
        job_id=job_id,
        report_name=f"job-{job_id}",
        project="proj",
        job_script="run.sh",
        record_inserted_time=datetime(2024, 1, 1, 12, 0, 0),
        stime=datetime(2024, 1, 1, 13, 0, 0),
        queue="normal",
        job_owner="alice",
        job_state="R",
        allocation=allocation,
        usage=usage,
    )


# Tests that GET /jobs returns paginated results with expected structure.
def test_get_jobs_basic_pagination(monkeypatch: pytest.MonkeyPatch, client: TestClient):
    rows = [
        _make_job("1", "low"),
        _make_job("2", "high"),
        _make_job("3", "medium"),
    ]

    def fake_get_jobs(db, sort, project, project_name, owner, script, queue, search):
        # For this test we only care that the function is called and returns rows.
        return rows

    monkeypatch.setattr(crud, "get_jobs", fake_get_jobs)

    resp = client.get("/jobs?page=1&limit=2")
    assert resp.status_code == 200

    data = resp.json()
    assert "jobs" in data
    assert "pagination" in data
    assert "appliedFilters" in data

    # Page 1 with limit 2 should contain 2 jobs out of 3.
    assert len(data["jobs"]) == 2
    pagination = data["pagination"]
    assert pagination["currentPage"] == 1
    assert pagination["itemsPerPage"] == 2
    assert pagination["totalItems"] == 3
    assert pagination["totalPages"] == 2
    assert pagination["hasNext"] is True
    assert pagination["hasPrevious"] is False

    # Each job item should expose the fields defined in list_jobs.
    job = data["jobs"][0]
    for key in [
        "jobId",
        "project_name",
        "project",
        "job_script",
        "upload_time",
        "start_time",
        "queue",
        "job_owner",
        "overall_waste_level",
        "status",
    ]:
        assert key in job

# Tests that level filtering and appliedFilters work as expected.
def test_get_jobs_level_filter_and_applied_filters(
    monkeypatch: pytest.MonkeyPatch, client: TestClient
):
    rows = [
        _make_job("1", "high"),
        _make_job("2", "low"),
        _make_job("3", "unknown"),
    ]

    def fake_get_jobs(db, sort, project, project_name, owner, script, queue, search):
        assert sort == "newest"
        assert project == "proj-filter"
        return rows

    monkeypatch.setattr(crud, "get_jobs", fake_get_jobs)

    resp = client.get("/jobs?level=high,low&project=proj-filter")
    assert resp.status_code == 200

    data = resp.json()
    levels = {job["overall_waste_level"] for job in data["jobs"]}
    # Only High and Low jobs should remain after filtering.
    assert levels == {"High", "Low"}

    applied = data["appliedFilters"]
    assert applied["sort"] == "newest"
    assert applied["project"] == "proj-filter"
    # overall_waste_level should be capitalized and preserve order.
    assert applied["overall_waste_level"] == ["High", "Low"]

# Tests sorting by overall waste level in both directions.
def test_get_jobs_level_sorting(monkeypatch: pytest.MonkeyPatch, client: TestClient):
    rows = [
        _make_job("u", "unknown"),
        _make_job("l", "low"),
        _make_job("h", "high"),
        _make_job("m", "medium"),
    ]

    def fake_get_jobs(db, sort, project, project_name, owner, script, queue, search):
        return rows

    monkeypatch.setattr(crud, "get_jobs", fake_get_jobs)

    # Descending: High -> Medium -> Low -> Unknown
    resp_desc = client.get("/jobs?sort=level_desc&limit=10")
    assert resp_desc.status_code == 200
    data_desc = resp_desc.json()
    levels_desc = [job["overall_waste_level"] for job in data_desc["jobs"]]
    assert levels_desc == ["High", "Medium", "Low", "Unknown"]

    # Ascending: Low -> Medium -> High -> Unknown
    resp_asc = client.get("/jobs?sort=level_asc&limit=10")
    assert resp_asc.status_code == 200
    data_asc = resp_asc.json()
    levels_asc = [job["overall_waste_level"] for job in data_asc["jobs"]]
    assert levels_asc == ["Low", "Medium", "High", "Unknown"]
