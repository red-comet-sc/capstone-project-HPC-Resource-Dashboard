from collections.abc import Callable
from typing import Any, cast

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    Response,
    status,
)
from sqlalchemy.orm import Session

from app import crud
from app.deps import get_db
from app.routers.optimization import get_job_optimization

router = APIRouter(prefix="/jobs", tags=["jobs"])


# Helper Functions


def format_bytes(bytes_value: int | None, binary: bool = True) -> str | None:
    """
    Convert bytes to a friendly format.
    """
    if bytes_value is None:
        return None

    base = 1024 if binary else 1000
    units = ["B", "KB", "MB", "GB", "TB", "PB"]

    # Calculate the appropriate unit
    # Max unit is PB, for now
    power = 0
    value = float(bytes_value)
    while value >= base and power < len(units) - 1:
        value /= base
        power += 1

    # 1.234->1.23; 1.50->1.5; 2.0->2
    formatted_value = f"{value:.2f}".rstrip("0").rstrip(".")
    return f"{formatted_value}{units[power]}"


def format_seconds(seconds: int | None) -> str | None:
    """
    Convert seconds to a friendly format.
    """
    if seconds is None:
        return None

    hours = seconds // 3600
    minutes = (seconds % 3600) // 60
    secs = seconds % 60

    parts = []
    if hours > 0:
        parts.append(f"{hours}h")
    if minutes > 0:
        parts.append(f"{minutes}m")
    # Always show seconds if there are no other parts
    if secs > 0 or not parts:
        parts.append(f"{secs}s")

    return " ".join(parts)


def get_job_state_description(state: str | None) -> dict[str, str | None]:
    """
    Map PBS job state code to human-readable description.
    """
    state_map = {
        "Q": "Queued",  # Job is queued and eligible to be scheduled
        "R": "Running",  # Job is running
        "H": "Held",  # Job is held
        "S": "Suspended",  # Job is suspended by PBS
        "W": "Waiting",  # Job is waiting
        "F": "Finished",  # Job has completed
        "E": "Exiting",  # Job is exiting
        "M": "Moved",  # Job was moved to another PBS server
    }

    if not state:
        return {"code": None, "description": "Unknown"}

    code = state.upper()
    return {"code": code, "description": state_map.get(code, "Unknown")}


def calculate_cpu_stats(
    usage: Any, allocation: Any
) -> dict[str, int | float | None] | None:
    """
    Calculate CPU statistics from usage and allocation data.
    """
    if not usage or not allocation:
        return None

    avg_active_cores = None
    if usage.cput_seconds and usage.walltime_seconds and usage.walltime_seconds > 0:
        avg_active_cores = round(usage.cput_seconds / usage.walltime_seconds, 2)

    return {
        "avg_active_cores": avg_active_cores,
        "allocated_cores": allocation.ncpus,
    }


def calculate_mem_stats(usage: Any, allocation: Any) -> dict[str, int | None] | None:
    """
    Retrive memory statistics from usage and allocation data.
    """
    if not usage or not allocation:
        return None

    return {
        "used_bytes": usage.mem_bytes,
        "allocated_bytes": allocation.mem_bytes,
    }


def calculate_fs_stats(usage: Any, allocation: Any) -> dict[str, int | None] | None:
    """
    Retrive filesystem statistics from usage and allocation data.
    """
    if not usage or not allocation:
        return None

    return {
        "used_bytes": usage.jobfs_bytes,
        "allocated_bytes": allocation.jobfs_bytes,
    }


def calculate_runtime_stats(
    usage: Any, allocation: Any
) -> dict[str, int | None] | None:
    """
    Retrive runtime statistics from usage and allocation data.
    """
    if not usage or not allocation:
        return None

    return {
        "used_seconds": usage.walltime_seconds,
        "allocated_seconds": allocation.walltime_seconds,
    }


def _format_mapping(
    raw: dict[str, int | None],
    fmt: Callable[[int | None], str | None],
) -> dict[str, int | str | None]:
    """Apply a formatter to each non-None value in a mapping."""
    return {k: (fmt(v) if v is not None else None) for k, v in raw.items()}


# API Endpoint


@router.get("/{job_id}/metadata")
def get_job_metadata(
    job_id: str, db: Session = Depends(get_db), formatted: bool = False
):
    """
    Get comprehensive metadata for a single job.

    Retrieves job metadata for:
    - CPU usage (average active cores / allocated cores)
    - Memory usage (used / allocated)
    - Filesystem usage (used / allocated)
    - Runtime (used / allocated walltime)
    - Job state description

    Args:
        job_id: The ID of the job.
        db: The database session dependency.
        formatted: If True, format bytes and seconds to a friendly format.
                   If False (default), return raw numeric values.

    Returns:
        A dictionary containing the job's metadata and resource statistics.

    Raises:
        HTTPException: 404 if the job is not found.
    """

    # Get full job details
    job = crud.get_job_full(db, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    # Cast SQLAlchemy Column types to Python types for type checker
    job_state = cast(str | None, job.job_state)

    # Calculate raw stats
    cpu_stats = calculate_cpu_stats(job.usage, job.allocation)
    mem_stats_raw = calculate_mem_stats(job.usage, job.allocation)
    fs_stats_raw = calculate_fs_stats(job.usage, job.allocation)
    runtime_stats_raw = calculate_runtime_stats(job.usage, job.allocation)

    # Apply formatting if requested
    if formatted:
        mem_stats = (
            _format_mapping(mem_stats_raw, format_bytes)
            if mem_stats_raw is not None
            else None
        )
        fs_stats = (
            _format_mapping(fs_stats_raw, format_bytes)
            if fs_stats_raw is not None
            else None
        )
        runtime_stats = (
            _format_mapping(runtime_stats_raw, format_seconds)
            if runtime_stats_raw is not None
            else None
        )
    else:
        mem_stats = mem_stats_raw
        fs_stats = fs_stats_raw
        runtime_stats = runtime_stats_raw

    return {
        "job_id": job.job_id,
        "project_name": job.report_name,
        "job_script": job.job_script,
        "project": job.project,
        "group": job.group,
        "job_owner": job.job_owner,
        "start_time": job.stime,
        "job_state": get_job_state_description(job_state),
        "cpu_stats": cpu_stats,
        "mem_stats": mem_stats,
        "fs_stats": fs_stats,
        "runtime_stats": runtime_stats,
    }


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job(job_id: str, db: Session = Depends(get_db)):
    """
    Delete a job by ID.
    Returns 204 if deleted, 404 if not found.
    """
    deleted = crud.delete_job(db, job_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Job not found")
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/recent")
def list_recent_jobs(limit: int = Query(5, ge=1, le=10), db: Session = Depends(get_db)):
    """
    List recently uploaded jobs with stats.

    Args:
        limit: number of jobs to return (1-10, default 5).

    Returns:
        A list of dictionaries containing the jobs' stats.
    """
    jobs = crud.get_recent_jobs(db, limit=limit)
    recents = []
    for j in jobs:
        a = j.allocation
        if not a:
            ncpus = mem_fmt = walltime_fmt = None
        else:
            ncpus = a.ncpus
            mem_fmt = format_bytes(a.mem_bytes)
            walltime_fmt = format_seconds(a.walltime_seconds)

        recents.append(
            {
                "id": j.job_id,
                "info": {
                    "job_name": j.report_name,
                    "project": j.project,
                    "resources": {
                        "ncpus": ncpus,
                        "mem_bytes": mem_fmt,
                        "walltime_seconds": walltime_fmt,
                    },
                    "upload_time": j.record_inserted_time,  #  ISO-8601
                    "status": get_job_state_description(cast(str | None, j.job_state))[
                        "description"
                    ],
                    "overall_level": get_job_optimization(str(j.job_id), db=db)[
                        "overall_level"
                    ],
                },
            }
        )

    return recents
