import os
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

os.environ.setdefault("DATABASE_URL", "sqlite:///./test.db")

from app import crud
from app.main import app


@pytest.fixture
def client() -> TestClient:
    return TestClient(app, raise_server_exceptions=False)


DATA_DIR = Path(__file__).resolve().parents[1] / "data"


# Happy case: upload a valid PBS text snapshot
def test_upload_snapshot_happy(monkeypatch: pytest.MonkeyPatch, client: TestClient):
    created: dict = {}

    def fake_create_job_from_payload(db, payload):
        created["payload"] = payload

        class FakeJob:
            def __init__(self, job_id: str):
                self.job_id = job_id

        return FakeJob(job_id=payload["job_id"])

    monkeypatch.setattr(crud, "create_job_from_payload", fake_create_job_from_payload)

    file_path = DATA_DIR / "pbs_gpu_snapshot.txt"
    assert file_path.exists(), f"Test data file not found: {file_path}"

    with file_path.open("rb") as f:
        files = {"file": ("pbs_gpu_snapshot.txt", f, "text/plain")}
        response = client.post(
            "/jobs/upload",
            files=files,
            data={"project_name": "test-project"},
            headers={"Prefer": "return=minimal"},
        )

    assert response.status_code == 201
    body = response.json()

    assert "job_id" in body
    assert "payload" in created
    assert body["job_id"] == created["payload"]["job_id"]


# Sad case: upload a JSON snapshot file (wrong format)
def test_upload_snapshot_sad_invalid_json_file(
    monkeypatch: pytest.MonkeyPatch, client: TestClient
):
    def fake_create_job_from_payload(db, payload):
        raise AssertionError("create_job_from_payload should not be called")

    monkeypatch.setattr(crud, "create_job_from_payload", fake_create_job_from_payload)

    file_path = DATA_DIR / "pbs_final_snapshot.json"
    assert file_path.exists(), f"Test data file not found: {file_path}"

    with file_path.open("rb") as f:
        files = {"file": ("pbs_final_snapshot.json", f, "text/plain")}
        response = client.post(
            "/jobs/upload",
            files=files,
            data={"project_name": "test-project"},
        )

    assert response.status_code == 422
    body = response.json()
    assert body.get("detail") == "Not a valid log file"


# Sad case: duplicate upload for the same job (simulate DB constraint conflict)
def test_upload_snapshot_sad_duplicate_job(
    monkeypatch: pytest.MonkeyPatch, client: TestClient
):
    def fake_create_job_from_payload(db, payload):
        raise Exception("duplicate job")

    monkeypatch.setattr(crud, "create_job_from_payload", fake_create_job_from_payload)

    file_path = DATA_DIR / "pbs_gpu_snapshot.txt"
    assert file_path.exists(), f"Test data file not found: {file_path}"

    with file_path.open("rb") as f:
        files = {"file": ("pbs_gpu_snapshot.txt", f, "text/plain")}
        response = client.post(
            "/jobs/upload",
            files=files,
            data={"project_name": "test-project"},
        )

    assert response.status_code == 422
    detail = response.json().get("detail")
    assert isinstance(detail, dict)
    assert detail.get("message") == "Duplicate job"
    # Job Id comes from pbs_gpu_snapshot.txt
    assert detail.get("job_id") == "150845123.gadi-pbs"
