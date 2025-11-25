# backend/test/delete_jobs.py

import os
import pytest
from fastapi.testclient import TestClient

os.environ.setdefault("DATABASE_URL", "sqlite:///./test.db")

from app.main import app
from app import crud

# Create FastAPI test client.
@pytest.fixture
def client() -> TestClient:
    return TestClient(app, raise_server_exceptions=False)

# Happy path: delete returns 204 when job exists.
def test_delete_job_success(monkeypatch: pytest.MonkeyPatch, client: TestClient):

    def fake_delete_job(db, job_id: str):
        assert job_id == "abc123"
        return True

    monkeypatch.setattr(crud, "delete_job", fake_delete_job)

    resp = client.delete("/jobs/abc123")
    assert resp.status_code == 204
    assert resp.text == ""  # no content

# 404 when job does not exist.
def test_delete_job_not_found(monkeypatch: pytest.MonkeyPatch, client: TestClient):
    
    def fake_delete_job(db, job_id: str):
        return False

    monkeypatch.setattr(crud, "delete_job", fake_delete_job)

    resp = client.delete("/jobs/missing")
    assert resp.status_code == 404
