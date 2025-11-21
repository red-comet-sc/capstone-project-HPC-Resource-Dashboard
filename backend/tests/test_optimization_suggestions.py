import os

os.environ["DATABASE_URL"] = "sqlite:///./test.db"

import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch
from app.main import app

client = TestClient(app)


# Mock Models
class FakeAllocation:
    def __init__(self,
                 ncpus=None,
                 mem_bytes=None,
                 walltime_seconds=None,
                 jobfs_bytes=None):
        self.ncpus = ncpus
        self.mem_bytes = mem_bytes
        self.walltime_seconds = walltime_seconds
        self.jobfs_bytes = jobfs_bytes


class FakeUsage:
    def __init__(self,
                 cput_seconds=None,
                 mem_bytes=None,
                 walltime_seconds=None,
                 jobfs_bytes=None):
        self.cput_seconds = cput_seconds
        self.mem_bytes = mem_bytes
        self.walltime_seconds = walltime_seconds
        self.jobfs_bytes = jobfs_bytes


class FakeJob:
    def __init__(self, allocation=None, usage=None):
        self.allocation = allocation
        self.usage = usage


# HAPPY CASE
@patch("app.routers.optimization.crud.get_job_full")
def test_optimization_happy(mock_get_job):
    """Returns 200, with correct structure and 4 resource details"""

    mock_get_job.return_value = FakeJob(
        allocation=FakeAllocation(
            ncpus=4,
            mem_bytes=16 * 1024 ** 3,
            walltime_seconds=7200,
            jobfs_bytes=1000
        ),
        usage=FakeUsage(
            cput_seconds=3600,
            mem_bytes=8 * 1024 ** 3,
            walltime_seconds=3600,
            jobfs_bytes=500
        )
    )

    resp = client.get("/jobs/123/optimization-suggestions")
    assert resp.status_code == 200

    data = resp.json()

    # Top-level keys
    assert "overall_level" in data
    assert "average_waste_pct" in data
    assert "details" in data
    assert len(data["details"]) == 4

    # Validate detail structure
    for item in data["details"]:
        assert "resource" in item
        assert "waste_pct" in item
        assert "level" in item
        assert "suggestion" in item


# SAD CASE: job not found
@patch("app.routers.optimization.crud.get_job_full")
def test_optimization_job_not_found(mock_get_job):
    mock_get_job.return_value = None

    resp = client.get("/jobs/999/optimization-suggestions")
    assert resp.status_code == 404
    assert resp.json()["detail"] == "Job or resource data not found"


# SAD CASE: allocation missing
@patch("app.routers.optimization.crud.get_job_full")
def test_optimization_missing_allocation(mock_get_job):
    mock_get_job.return_value = FakeJob(
        allocation=None,
        usage=FakeUsage()
    )

    resp = client.get("/jobs/abc/optimization-suggestions")
    assert resp.status_code == 404
    assert resp.json()["detail"] == "Job or resource data not found"


# SAD CASE: usage missing
@patch("app.routers.optimization.crud.get_job_full")
def test_optimization_missing_usage(mock_get_job):
    mock_get_job.return_value = FakeJob(
        allocation=FakeAllocation(),
        usage=None
    )

    resp = client.get("/jobs/xyz/optimization-suggestions")
    assert resp.status_code == 404
    assert resp.json()["detail"] == "Job or resource data not found"
