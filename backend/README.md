# 🧪 Testing Strategy & Coverage Report

This document describes the testing methodology, structure, and coverage
used in our **HPC Resource Analytics Backend**.\
It follows the School's expectations for:\
- correctness\
- reliability\
- performance\
- professional testing practices\
- clear documentation for tutors to assess test quality

------------------------------------------------------------------------

# 1. Overview of Our Testing Approach

Our backend uses a **layered testing strategy**:

## ✔️ Unit Tests

Focused on pure logic such as downsampling functions, percentage
calculations, resource waste classification, etc.

## ✔️ Integration Tests (FastAPI TestClient)

Used for almost all router endpoints: - Validate HTTP inputs/outputs\
- Ensure correct HTTP status codes\
- Ensure dependency overrides work\
- Validate data schemas\
- Validate error-handling paths

## ✔️ Mocking External Dependencies

We **never depend on real databases** during tests.

We use: - `pytest.monkeypatch` - `unittest.mock.patch` - FastAPI
dependency overrides (`dependency_overrides`)

This allows us to: - Simulate CRUD operations\
- Simulate DB errors\
- Test happy and sad cases deterministically

## ✔️ End-to-End Behaviour (Simulated)

For snapshot uploads, we use real test files under `backend/data/` but
still mock DB insert functions.

## ✔️ Data Validation + Error Handling

All endpoints include: - happy paths\
- sad paths (404, 422, 5xx, missing allocation, missing usage, invalid
log format, duplicate records, etc.)

## ✔️ Test Database

All tests run with:

    DATABASE_URL=sqlite:///./test.db

so **no external Postgres or TimescaleDB** is required.

------------------------------------------------------------------------

# 2. How to Run Tests
## 2.1 Local test
    cd backend
    pytest

Optional with coverage:

    pytest --cov=app --cov-report=term-missing
## 2.2 Docker test
    docker compose exec backend pytest

Optional with coverage:
    docker compose exec backend pytest --cov=app --cov-report=term-missing
------------------------------------------------------------------------

# 3. Test Suite Structure & Coverage

Below is a detailed mapping of each test file and what functionality it
validates.

------------------------------------------------------------------------

## 3.1 Job Deletion

**File:** `test/delete_jobs.py`\
**Features Covered:** - DELETE `/jobs/{job_id}` - Happy: job deleted →
`204 No Content` - Sad: job not found → `404` - DB access mocked using
dependency override

------------------------------------------------------------------------

## 3.2 Get Job List + Filtering + Sorting

**File:** `test/get_jobs.py`\
**Features Covered:** - GET `/jobs` - Pagination object correctness\
- Sorting rules: ascending/descending waste level\
- Filtering by: - project\
- waste level\
- Ensures correct response fields\
- All CRUD operations mocked

------------------------------------------------------------------------

## 3.3 Job Metadata

**File:** `test/get_metadata.py`\
**Features Covered:** - GET `/jobs/{job_id}/metadata` - Validates all
statistical fields: - CPU, memory, filesystem, runtime - queue_time
formatting - service units - energy cost\
- Sad path: - job not found → `404` - GPU timeseries helper mocked

------------------------------------------------------------------------

## 3.4 Recent Jobs Overview

**File:** `test/get_recent_jobs.py`\
**Features Covered:** - GET `/jobs/recent` - Correct forwarding of
`limit=`\
- Ensures nested structures (`info`, `resources`)\
- Allows missing allocation/usage → returns None fields\
- Mocked CRUD + mocked optimization level

------------------------------------------------------------------------

## 3.5 Downsampling Logic (Unit Tests)

**File:** `test_cpu_gpu_downsample.py`\
**Features Covered:** - `_downsample_uniform` logic for: - CPU - GPU -
per-GPU\
- Edge case handling: - empty list - None input - malformed input -
Ensures timestamps preserved

------------------------------------------------------------------------

## 3.6 CPU & GPU Timeseries Endpoints

**File:** `test_cpu_gpu_endpoints.py`\
**Features Covered:** - GET `/cpu-timeseries` - GET `/gpu-timeseries` -
GET `/gpu-timeseries/per-gpu` - Ensures: - downsampling to ≤100 points -
per-GPU grouping correct - timestamps sorted - Error propagation: - 404
from DB - unexpected DB error → 5xx

------------------------------------------------------------------------

## 3.7 Memory Usage

**File:** `test_memory_usage.py`\
**Features Covered:** - GET `/jobs/{job_id}/memory-usage` - Values
validated: - requested GB\
- used GB\
- unused GB\
- percentage usage\
- Sad cases: - job not found\
- allocation missing\
- usage missing

------------------------------------------------------------------------

## 3.8 Optimization Suggestions

**File:** `test_optimization_suggestions.py`\
**Features Covered:** - GET `/jobs/{job_id}/optimization-suggestions` -
Ensures: - four resource entries (cpu/mem/walltime/fs) - waste pct,
level, suggestion text - overall level computed correctly\
- Sad cases: - job missing allocation/usage → 404

------------------------------------------------------------------------

## 3.9 Resource Waste Analysis

**File:** `test_resource_waste_analysis.py`\
**Features Covered:** - GET `/jobs/{job_id}/resource-waste-analysis` -
Ensures all 4 pct values present\
- Correct classification (Low/Med/High/Unknown)\
- Sad cases identical to other endpoints

------------------------------------------------------------------------

## 3.10 Snapshot Upload (PBS job logs)

**File:** `test_upload_snapshot.py`\
**Features Covered:** - POST `/jobs/upload` - Happy path: - valid PBS
log parsed - job created - job_id returned correctly - Sad cases: -
invalid log → 422\
- duplicate jobs → 422 "Duplicate job"

------------------------------------------------------------------------

## 3.11 Timeseries Upload (JSONL GPU logs)

**File:** `test_upload_timeseries.py`\
**Features Covered:**

### ✔️ Happy Path

-   POST `/jobs/upload-timeseries`
-   Accepts valid GPU JSONL log (`*.log`)
-   Mocks DB with `FakeDB`
-   Captures parsed:
    -   `resources` list\
    -   `gpus` list\
-   Validates:
    -   job_id returned\
    -   inserted counts match parser output\
    -   all snapshots belong to correct job\
    -   each timeslice has 4 GPUs

### ✔️ Sad Case 1 --- Invalid Format

-   Upload `.json` array → rejected\
-   Ensures:
    -   status 422
    -   detail = `"Not a valid log file"`

### ✔️ Sad Case 2 --- Duplicate Upload

-   Simulates `IntegrityError` for duplicate records\
-   Ensures:
    -   status 422\
    -   detail = `"Duplicated record"`

------------------------------------------------------------------------

# 4. What We Mock & Why

  ----------------------------------------------------------------------------
  Component                          How We Handle It          Reason
  ---------------------------------- ------------------------- ---------------
  Database (CRUD)                    Monkeypatch / dependency  Avoid real DB,
                                     override                  deterministic
                                                               tests

  GPU timeseries builder             Monkeypatch               Avoid heavy
                                                               computation

  Snapshot parsing                   Real test files           Needed for
                                                               realistic E2E
                                                               behaviour

  Timeseries copy logic              Monkeypatch               Avoid DB
                                                               writes + test
                                                               duplicate cases

  External behaviour                 Fully mocked              Cannot trust
                                                               external libs
  ----------------------------------------------------------------------------

------------------------------------------------------------------------

# 5. Data Validation, Business Logic, and Edge Cases

Our tests include:

## ✔️ Data validation

-   invalid file format\
-   missing required fields\
-   malformed timeseries\
-   parse errors\
-   repeated uploads

## ✔️ Business logic correctness

-   waste calculation\
-   queue time formatting\
-   SU and energy calculations\
-   downsampling logic\
-   per-GPU grouping\
-   pagination & sorting

## ✔️ Error handling

-   404 (job not found)\
-   422 (invalid input)\
-   5xx (unhandled DB errors)

## ✔️ Concurrency & Race Conditions

While the app has limited concurrent state, we test:\
- deletion of jobs\
- insertion conflict simulation\
- duplicate upload simulation

If full concurrency testing becomes necessary, we plan to use: -
pytest-xdist\
- property-based testing\
- database-level locking simulation

------------------------------------------------------------------------

# 6. Manual Testing (Where Automation Is Limited)

Automated testing covers almost all features.\
Where manual validation is still useful:

## 🟦 Manual E2E Steps

1.  Start backend with dev database\
2.  Upload real PBS and GPU logs\
3.  View job dashboards in frontend\
4.  Verify:
    -   timeline charts\
    -   metadata\
    -   resource waste overview\
    -   optimization suggestions

If any features become impossible to test automatically (e.g., HPC
cluster interactions), we will add formal manual test case tables in
this document.

------------------------------------------------------------------------

# 7. Future Improvements

-   Add test coverage for:
    -   time-series anomaly inputs\
    -   filesystem I/O usage statistics\
    -   concurrency stress tests\
-   Add GitHub Actions CI:
    -   automated `pytest`\
    -   automated coverage `--cov`\
    -   artifact logs on failure

------------------------------------------------------------------------

# ✅ Summary

This README describes a complete, well-organized, and fully-documented
testing strategy for the backend. It demonstrates:

-   thorough automated coverage\
-   consistent mocking strategy\
-   separation of layers\
-   robust validation of happy/sad paths\
-   correct handling of file uploads, timeseries logic, and job metadata

It fully satisfies the COMP project testing documentation requirements.
