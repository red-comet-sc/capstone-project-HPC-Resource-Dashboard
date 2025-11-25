# backend/tests/test_cpu_gpu_endpoints.py

import os

os.environ.setdefault("DATABASE_URL", "sqlite:///./test.db")

from datetime import datetime, timedelta

import pytest
from app import crud
from app.main import app
from fastapi import HTTPException
from fastapi.testclient import TestClient


@pytest.fixture
def client() -> TestClient:
    """Creates a FastAPI test client for calling API endpoints."""
    return TestClient(app, raise_server_exceptions=False)



def _make_cpu_series(n: int):
    """Helper: generate CPU timeseries data with increasing timestamps."""
    base = datetime(2024, 1, 1)
    return [
        {"observed_at": (base + timedelta(minutes=i)).isoformat(), "cpu_pct_sum": float(i)}
        for i in range(n)
    ]


def _make_gpu_series(n: int):
    """Helper: generate GPU timeseries data with increasing timestamps."""
    base = datetime(2024, 1, 1)
    return [
        {"observed_at": (base + timedelta(minutes=i)).isoformat(), "gpu_utilization": float(i)}
        for i in range(n)
    ]


def _make_per_gpu_series(n_per_gpu: int, num_gpus: int):
    """Helper: generate per-GPU timeseries for multiple GPUs."""
    base = datetime(2024, 1, 1)
    points = []
    for gid in range(num_gpus):
        for i in range(n_per_gpu):
            points.append(
                {
                    "observed_at": (base + timedelta(minutes=i)).isoformat(),
                    "gpu_id": gid,
                    "gpu_utilization": float(i + gid * 100),
                }
            )
    return points


# ---------------------------
# Happy cases
# ---------------------------

def test_cpu_timeseries_endpoint_downsamples(monkeypatch: pytest.MonkeyPatch, client: TestClient):
    """Tests that the CPU API correctly downsamples long timeseries."""
    sample = _make_cpu_series(150)

    def fake_get_job_cpu_timeseries(db, job_id: str):
        return sample

    monkeypatch.setattr(crud, "get_job_cpu_timeseries", fake_get_job_cpu_timeseries)

    resp = client.get("/jobs/test-job/cpu-timeseries")
    assert resp.status_code == 200

    data = resp.json()
    assert isinstance(data, list)
    assert len(data) == 100  # downsample limit

    assert data[0]["observed_at"] == sample[0]["observed_at"]
    assert data[-1]["observed_at"] == sample[-1]["observed_at"]


def test_gpu_timeseries_endpoint_downsamples(monkeypatch: pytest.MonkeyPatch, client: TestClient):
    """Tests GPU timeseries downsampling behavior."""
    sample = _make_gpu_series(150)

    def fake_get_job_gpu_timeseries(db, job_id: str):
        return sample

    monkeypatch.setattr(crud, "get_job_gpu_timeseries", fake_get_job_gpu_timeseries)

    resp = client.get("/jobs/test-job/gpu-timeseries")
    assert resp.status_code == 200

    data = resp.json()
    assert len(data) == 100
    assert data[0]["observed_at"] == sample[0]["observed_at"]
    assert data[-1]["observed_at"] == sample[-1]["observed_at"]


def test_per_gpu_timeseries_endpoint_groups_and_downsamples(
    monkeypatch: pytest.MonkeyPatch, client: TestClient
):
    """
    Tests that the per-GPU endpoint:
      1. Groups data by GPU ID
      2. Downsmaples each GPU independently
    """
    sample = _make_per_gpu_series(n_per_gpu=120, num_gpus=3)

    def fake_get_job_gpu_timeseries_per_gpu(db, job_id: str):
        return sample

    monkeypatch.setattr(crud, "get_job_gpu_timeseries_per_gpu", fake_get_job_gpu_timeseries_per_gpu)

    resp = client.get("/jobs/test-job/gpu-timeseries/per-gpu")
    assert resp.status_code == 200

    data = resp.json()
    assert isinstance(data, list)

    # 3 GPUs * 100 points each
    assert len(data) == 300

    gpu_ids = {p["gpu_id"] for p in data}
    assert gpu_ids == {0, 1, 2}

    # Check ordering per GPU
    from collections import defaultdict
    by_gpu = defaultdict(list)
    for p in data:
        by_gpu[p["gpu_id"]].append(p["observed_at"])

    for gid, times in by_gpu.items():
        assert len(times) == 100
        assert times == sorted(times)


# ---------------------------
# Sad cases
# ---------------------------

def test_cpu_timeseries_endpoint_returns_empty_when_no_data(
    monkeypatch: pytest.MonkeyPatch, client: TestClient
):
    """If a job has no CPU data, the API should return an empty list."""
    def fake_get_job_cpu_timeseries(db, job_id: str):
        return []

    monkeypatch.setattr(crud, "get_job_cpu_timeseries", fake_get_job_cpu_timeseries)

    resp = client.get("/jobs/no-data/cpu-timeseries")
    assert resp.status_code == 200
    assert resp.json() == []


def test_gpu_timeseries_endpoint_handles_not_found(
    monkeypatch: pytest.MonkeyPatch, client: TestClient
):
    """If CRUD raises HTTPException(404), the API should forward it."""
    def fake_get_job_gpu_timeseries(db, job_id: str):
        raise HTTPException(status_code=404, detail="Job not found")

    monkeypatch.setattr(crud, "get_job_gpu_timeseries", fake_get_job_gpu_timeseries)

    resp = client.get("/jobs/unknown/gpu-timeseries")
    assert resp.status_code == 404


def test_cpu_timeseries_endpoint_handles_db_error(
    monkeypatch: pytest.MonkeyPatch, client: TestClient
):
    """
    Simulates database failure.  
    FastAPI will convert an unhandled exception into a 500 response.
    """
    def fake_get_job_cpu_timeseries(db, job_id: str):
        raise RuntimeError("DB connection lost")

    monkeypatch.setattr(crud, "get_job_cpu_timeseries", fake_get_job_cpu_timeseries)

    resp = client.get("/jobs/db-error/cpu-timeseries")
    assert resp.status_code in (500, 502, 503)
