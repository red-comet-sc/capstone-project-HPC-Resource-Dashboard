# backend/test/get_metadata.py

import os
from datetime import datetime
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

os.environ.setdefault("DATABASE_URL", "sqlite:///./test.db")

from app import crud
from app.main import app

# Create FastAPI test client.
@pytest.fixture
def client() -> TestClient:
    return TestClient(app, raise_server_exceptions=False)

# Build a fake job record similar to crud.get_job_full output.
def _make_job() -> SimpleNamespace:
    allocation = SimpleNamespace(
        ncpus=4,
        mem_bytes=8 * 1024 * 1024,  # 8 MiB
        walltime_seconds=3600,
        jobfs_bytes=2 * 1024 * 1024,
        ngpus=0,
        gpu_mem=None,
    )
    usage = SimpleNamespace(
        ncpus=4,
        walltime_seconds=1800,
        cput_seconds=7200,
        mem_bytes=4 * 1024 * 1024,
        jobfs_bytes=1 * 1024 * 1024,
        gpu_percent=None,
        gpu_mem_bytes=None,
    )
    return SimpleNamespace(
        job_id="job-123",
        report_name="demo-job",
        job_script="run.sh",
        project="proj",
        group="grp",
        job_owner="alice",
        stime=datetime(2024, 1, 2, 10, 0, 0),
        qtime=datetime(2024, 1, 2, 9, 0, 0),
        record_inserted_time=datetime(2024, 1, 1, 12, 0, 0),
        queue="normal",
        job_state="R",
        allocation=allocation,
        usage=usage,
    )

# Happy path: returns full metadata payload with computed stats.
def test_get_job_metadata_happy_path(monkeypatch: pytest.MonkeyPatch, client: TestClient):
    job = _make_job()

    def fake_get_job_full(db, job_id: str):
        assert job_id == "job-123"
        return job

    def fake_get_job_gpu_timeseries_per_gpu(db, job_id: str):
        # No GPU samples; ensures GPU part of energy stays 0.
        return []

    monkeypatch.setattr(crud, "get_job_full", fake_get_job_full)
    monkeypatch.setattr(crud, "get_job_gpu_timeseries_per_gpu", fake_get_job_gpu_timeseries_per_gpu)

    resp = client.get("/jobs/job-123/metadata")
    assert resp.status_code == 200

    data = resp.json()
    for key in [
        "job_id",
        "project_name",
        "job_script",
        "project",
        "group",
        "job_owner",
        "start_time",
        "upload_time",
        "queue",
        "queue_time",
        "service_unit",
        "energy_cost",
        "job_state",
        "cpu_stats",
        "mem_stats",
        "fs_stats",
        "runtime_stats",
    ]:
        assert key in data

    # Check computed/derived fields.
    assert data["queue_time"] == "1h"
    assert data["service_unit"] == pytest.approx(4.0)
    assert data["energy_cost"] > 0

    cpu_stats = data["cpu_stats"]
    assert cpu_stats["avg_active_cores"] == pytest.approx(4.0)
    assert cpu_stats["pct"] == pytest.approx(100.0)

    mem_stats = data["mem_stats"]
    assert mem_stats["used_bytes"] == 4 * 1024 * 1024
    assert mem_stats["allocated_bytes"] == 8 * 1024 * 1024
    assert mem_stats["pct"] == pytest.approx(50.0)
    assert mem_stats["used_formatted"].endswith("MB")

    fs_stats = data["fs_stats"]
    assert fs_stats["pct"] == pytest.approx(50.0)

    runtime_stats = data["runtime_stats"]
    assert runtime_stats["used_seconds"] == 1800
    assert runtime_stats["allocated_seconds"] == 3600
    assert runtime_stats["pct"] == pytest.approx(50.0)
    assert runtime_stats["used_formatted"].endswith("m")

    # job_state should describe running state for code "R".
    assert data["job_state"]["description"] == "Running"


# 404 when job does not exist.
def test_get_job_metadata_not_found(monkeypatch: pytest.MonkeyPatch, client: TestClient):
    def fake_get_job_full(db, job_id: str):
        return None

    monkeypatch.setattr(crud, "get_job_full", fake_get_job_full)

    resp = client.get("/jobs/missing/metadata")
    assert resp.status_code == 404
