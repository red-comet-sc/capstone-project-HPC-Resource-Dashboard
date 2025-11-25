import os
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import IntegrityError

os.environ.setdefault("DATABASE_URL", "sqlite:///./test.db")

from app.main import app
from app.routers import upload as upload_router


@pytest.fixture
def client() -> TestClient:
    return TestClient(app, raise_server_exceptions=False)


DATA_DIR = Path(__file__).resolve().parents[1] / "data"


class FakeJob:
    def __init__(self, job_id: str):
        self.job_id = job_id


class FakeDB:
    def __init__(self, job_exists: bool):
        self._job_exists = job_exists

    def get(self, model, job_id: str):
        if not self._job_exists:
            return None
        return FakeJob(job_id=job_id)


def _override_get_db(job_exists: bool):
    def _gen():
        db = FakeDB(job_exists=job_exists)
        try:
            yield db
        finally:
            pass

    return _gen


# Happy case: upload a valid GPU timeseries JSONL log
def test_upload_timeseries_happy(monkeypatch: pytest.MonkeyPatch, client: TestClient):
    app.dependency_overrides[upload_router.get_db] = _override_get_db(job_exists=True)

    captured: dict = {}

    def fake_copy_timeseries_snapshots(db, *, resources, gpus):
        res_list = list(resources)
        gpu_list = list(gpus)
        captured["resources"] = res_list
        captured["gpus"] = gpu_list
        return {
            "resources_inserted": len(res_list),
            "gpus_inserted": len(gpu_list),
        }

    monkeypatch.setattr(
        upload_router,
        "copy_timeseries_snapshots",
        fake_copy_timeseries_snapshots,
    )

    file_path = DATA_DIR / "psutil_usage_gpu_short.log"
    assert file_path.exists(), f"Test data file not found: {file_path}"

    job_id = "job-123"

    try:
        with file_path.open("rb") as f:
            files = {"file": ("psutil_usage_gpu_short.log", f, "application/json")}
            response = client.post(
                "/jobs/upload-timeseries",
                files=files,
                data={"job_id": job_id},
            )
    finally:
        app.dependency_overrides.pop(upload_router.get_db, None)

    assert response.status_code == 201
    body = response.json()

    res_list = captured.get("resources", [])
    gpu_list = captured.get("gpus", [])

    assert body["job_id"] == job_id
    assert body["resources_inserted"] == len(res_list)
    assert body["gpus_inserted"] == len(gpu_list)
    assert len(res_list) > 0
    assert len(gpu_list) > 0

    # Structural check: all records belong to the same job and each snapshot has 4 GPUs
    assert all(r.job_id == job_id for r in res_list)
    assert all(g.job_id == job_id for g in gpu_list)
    assert len(gpu_list) == len(res_list) * 4


# Sad case: upload a JSON array file (invalid format)
def test_upload_timeseries_sad_invalid_json_file(
    monkeypatch: pytest.MonkeyPatch, client: TestClient
):
    app.dependency_overrides[upload_router.get_db] = _override_get_db(job_exists=True)

    def fake_copy_timeseries_snapshots(*args, **kwargs):
        raise AssertionError("copy_timeseries_snapshots should not be called")

    monkeypatch.setattr(
        upload_router,
        "copy_timeseries_snapshots",
        fake_copy_timeseries_snapshots,
    )

    file_path = DATA_DIR / "psutil_usage_gpu_short.json"
    assert file_path.exists(), f"Test data file not found: {file_path}"

    try:
        with file_path.open("rb") as f:
            files = {"file": ("psutil_usage_gpu_short.json", f, "application/json")}
            response = client.post(
                "/jobs/upload-timeseries",
                files=files,
                data={"job_id": "job-456"},
            )
    finally:
        app.dependency_overrides.pop(upload_router.get_db, None)

    assert response.status_code == 422
    body = response.json()
    assert body.get("detail") == "Not a valid log file"


# Sad case: duplicate upload of the same timeseries log (simulate uniqueness conflict)
def test_upload_timeseries_sad_duplicate_records(
    monkeypatch: pytest.MonkeyPatch, client: TestClient
):
    app.dependency_overrides[upload_router.get_db] = _override_get_db(job_exists=True)

    def fake_copy_timeseries_snapshots(db, *, resources, gpus):
        raise IntegrityError("duplicate", {}, None)

    monkeypatch.setattr(
        upload_router,
        "copy_timeseries_snapshots",
        fake_copy_timeseries_snapshots,
    )

    file_path = DATA_DIR / "psutil_usage_gpu_short.log"
    assert file_path.exists(), f"Test data file not found: {file_path}"

    try:
        with file_path.open("rb") as f:
            files = {"file": ("psutil_usage_gpu_short.log", f, "application/json")}
            response = client.post(
                "/jobs/upload-timeseries",
                files=files,
                data={"job_id": "job-789"},
            )
    finally:
        app.dependency_overrides.pop(upload_router.get_db, None)

    assert response.status_code == 422
    body = response.json()
    assert body.get("detail") == "Duplicated record"
