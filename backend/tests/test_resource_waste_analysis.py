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
                 ncpus=4,
                 mem_bytes=16000,
                 walltime_seconds=3600,
                 jobfs_bytes=1000):
        self.ncpus = ncpus
        self.mem_bytes = mem_bytes
        self.walltime_seconds = walltime_seconds
        self.jobfs_bytes = jobfs_bytes


class FakeUsage:
    def __init__(self,
                 cput_seconds=7200,
                 mem_bytes=8000,
                 walltime_seconds=1800,
                 jobfs_bytes=500):
        self.cput_seconds = cput_seconds
        self.mem_bytes = mem_bytes
        self.walltime_seconds = walltime_seconds
        self.jobfs_bytes = jobfs_bytes


class FakeJob:
    def __init__(self, allocation=None, usage=None):
        self.allocation = allocation
        self.usage = usage


# HAPPY CASE
@patch("app.routers.waste.crud.get_job_full")
def test_resource_waste_happy(mock_get_job):
    """Job exists then return 200 with correct waste fields."""
    mock_get_job.return_value = FakeJob(
        allocation=FakeAllocation(),
        usage=FakeUsage()
    )

    resp = client.get("/jobs/123/resource-waste-analysis")

    assert resp.status_code == 200
    data = resp.json()

    # Expected keys
    assert "cpu_waste_pct" in data
    assert "memory_waste_pct" in data
    assert "walltime_waste_pct" in data
    assert "fs_waste_pct" in data
    assert "overall_waste_level" in data

    # Basic sanity checks
    assert isinstance(data["cpu_waste_pct"], float)
    assert data["overall_waste_level"] in ["High", "Medium", "Low", "Unknown"]


# SAD CASES
@patch("app.routers.waste.crud.get_job_full")
def test_resource_waste_job_not_found(mock_get_job):
    """No job returned 404"""
    mock_get_job.return_value = None

    resp = client.get("/jobs/999/resource-waste-analysis")
    assert resp.status_code == 404
    assert resp.json()["detail"] == "Job or resource data not found"


@patch("app.routers.waste.crud.get_job_full")
def test_resource_waste_missing_allocation(mock_get_job):
    """Job exists but allocation missing then return 404"""
    mock_get_job.return_value = FakeJob(
        allocation=None,
        usage=FakeUsage()
    )

    resp = client.get("/jobs/abc/resource-waste-analysis")
    assert resp.status_code == 404
    assert resp.json()["detail"] == "Job or resource data not found"


@patch("app.routers.waste.crud.get_job_full")
def test_resource_waste_missing_usage(mock_get_job):
    """Job exists but usage missing then return 404"""
    mock_get_job.return_value = FakeJob(
        allocation=FakeAllocation(),
        usage=None
    )

    resp = client.get("/jobs/xyz/resource-waste-analysis")
    assert resp.status_code == 404
    assert resp.json()["detail"] == "Job or resource data not found"
