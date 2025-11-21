import os

os.environ["DATABASE_URL"] = "sqlite:///./test.db"

import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch
from app.main import app

client = TestClient(app)


# Mock Models
class FakeAllocation:
    def __init__(self, mem_bytes=None):
        self.mem_bytes = mem_bytes


class FakeUsage:
    def __init__(self, mem_bytes=None):
        self.mem_bytes = mem_bytes


class FakeJob:
    def __init__(self, allocation=None, usage=None):
        self.allocation = allocation
        self.usage = usage


# HAPPY CASE
@patch("app.routers.memory.crud.get_job_full")
def test_memory_usage_happy(mock_get_job):
    """Returns 200 with the correct memory usage metric"""

    # 16GB requested, 8GB used
    mock_get_job.return_value = FakeJob(
        allocation=FakeAllocation(mem_bytes=16 * 1024 ** 3),
        usage=FakeUsage(mem_bytes=8 * 1024 ** 3)
    )

    resp = client.get("/jobs/123/memory-usage")

    assert resp.status_code == 200
    data = resp.json()

    assert data["requested_memory_gb"] == 16
    assert data["used_memory_gb"] == 8
    assert data["unused_memory_gb"] == 8
    assert data["used_pct"] == 50.0


# SAD CASE: job not found
@patch("app.routers.memory.crud.get_job_full")
def test_memory_usage_job_not_found(mock_get_job):
    mock_get_job.return_value = None

    resp = client.get("/jobs/999/memory-usage")
    assert resp.status_code == 404
    assert resp.json()["detail"] == "Job or resource data not found"


# SAD CASE: allocation missing
@patch("app.routers.memory.crud.get_job_full")
def test_memory_usage_missing_allocation(mock_get_job):
    mock_get_job.return_value = FakeJob(
        allocation=None,
        usage=FakeUsage(mem_bytes=8 * 1024 ** 3),
    )

    resp = client.get("/jobs/abc/memory-usage")
    assert resp.status_code == 404
    assert resp.json()["detail"] == "Job or resource data not found"


# SAD CASE: usage missing
@patch("app.routers.memory.crud.get_job_full")
def test_memory_usage_missing_usage(mock_get_job):
    mock_get_job.return_value = FakeJob(
        allocation=FakeAllocation(mem_bytes=16 * 1024 ** 3),
        usage=None,
    )

    resp = client.get("/jobs/xyz/memory-usage")
    assert resp.status_code == 404
    assert resp.json()["detail"] == "Job or resource data not found"
