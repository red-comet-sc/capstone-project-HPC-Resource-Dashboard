from collections.abc import Sequence
from typing import Any, Mapping, Optional

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.models import (
    Job,
    JobGpuSnapshot,
    JobResourceSnapshot,
    ResourceAllocation,
    ResourceUsage,
)


def get_job_full(db: Session, job_id: str) -> Optional[Job]:
    """
    Query the complete information of a single job based on job_id.
    Through the eager loading mechanism, the job itself and its associated
    Resource application (allocation) and resource usage (usage) information to improve query efficiency.

    Args:
        db: database session object.
        job_id: The job ID to be queried.

    Returns:
        A Job ORM object containing complete information, or None if not found.
    """
    stmt = (
        select(Job)
        .options(
            joinedload(Job.allocation),
            joinedload(Job.usage),
        )
        .where(Job.job_id == job_id)
    )
    return db.execute(stmt).scalars().first()


def get_jobs_with_resources(db: Session, limit: int = 50):
    stmt = (
        select(Job)
        .options(
            joinedload(Job.allocation),
            joinedload(Job.usage),
        )
        .order_by(Job.record_inserted_time.desc())
        .limit(limit)
    )

    result = db.execute(stmt).unique().scalars().all()
    return result


# Minimal repository functions


def get_recent_jobs(db: Session, limit: int = 5) -> Sequence[Job]:
    """Return jobs ordered by insertion time"""
    stmt = (
        select(Job)
        .options(
            joinedload(Job.allocation),
            joinedload(Job.usage),
        )
        .order_by(Job.record_inserted_time.desc())
        .limit(limit)
    )
    return db.execute(stmt).scalars().all()


def get_jobs(
    db: Session,
    *,
    sort: str = "newest",
    project: str | None = None,
    project_name: str | None = None,
    owner: str | None = None,
    script: str | None = None,
    queue: str | None = None,
    search: str | None = None,
) -> Sequence[Job]:
    """
    Fetch jobs with optional DB side filters and sorting.

    Returns:
        A list of Job ORM objects.
    """

    # Construct query
    stmt = select(Job).options(
        joinedload(Job.allocation),
        joinedload(Job.usage),
    )

    if project:
        stmt = stmt.where(Job.project == project)
    if project_name:
        stmt = stmt.where(Job.report_name == project_name)
    if owner:
        stmt = stmt.where(Job.job_owner == owner)
    if script:
        stmt = stmt.where(Job.job_script == script)
    if queue:
        stmt = stmt.where(Job.queue == queue)

    if search:
        pattern = f"%{search}%"
        stmt = stmt.where(
            or_(
                Job.job_id.ilike(pattern),
                Job.report_name.ilike(pattern),
                Job.project.ilike(pattern),
                Job.job_script.ilike(pattern),
                Job.queue.ilike(pattern),
                Job.job_owner.ilike(pattern),
            )
        )

    if sort == "oldest":
        stmt = stmt.order_by(Job.record_inserted_time.asc())
    else:
        stmt = stmt.order_by(Job.record_inserted_time.desc())

    return db.execute(stmt).scalars().unique().all()


def create_job_with_resources(
        db: Session,
        *,
        job_id: str,
        job: dict[str, Any] | None = None,
        allocation: dict[str, Any] | None = None,
        usage: dict[str, Any] | None = None,
) -> Job:
    """
    Create a job and optionally its related one-to-one rows using ORM
    relationship assignment. Returns the newly created Job object.
    """
    obj = Job(job_id=job_id, **(job or {}))
    if allocation is not None:
        obj.allocation = ResourceAllocation(**allocation)
    if usage is not None:
        obj.usage = ResourceUsage(**usage)

    db.add(obj)
    db.flush()
    return obj


def create_job_from_payload(db: Session, payload: Mapping[str, Any]) -> Job:
    """Adapter that accepts a payload mapping and delegates to create job."""
    try:
        job_id = payload["job_id"]
    except KeyError:
        raise ValueError("The payload lacks the required job_id.")

    return create_job_with_resources(
        db,
        job_id=job_id,
        job=payload.get("job"),
        allocation=payload.get("allocation"),
        usage=payload.get("usage"),
    )


def delete_job(db: Session, job_id: str) -> bool:
    """
    Delete a job by ID. Returns True if deleted.
    Cascading is defined at the ORM level, not the SQL level.
    """
    obj = db.get(Job, job_id)
    if obj is None:
        return False
    db.delete(obj)
    return True


# --- Timeseries Queries ---


def get_job_cpu_timeseries(db: Session, job_id: str) -> list[dict[str, Any]]:
    """
    Return CPU usage timeseries for a job.

    Reads from job_resource_snapshots and returns a list of
    {"observed_at": datetime, "cpu_pct_sum": float | None} ordered by time.
    """
    stmt = (
        select(
            JobResourceSnapshot.observed_at,
            JobResourceSnapshot.cpu_pct_sum,
        )
        .where(JobResourceSnapshot.job_id == job_id)
        .order_by(JobResourceSnapshot.observed_at.asc())
    )
    rows = db.execute(stmt).all()
    return [
        {"observed_at": r.observed_at, "cpu_pct_sum": r.cpu_pct_sum}
        for r in rows
    ]


def get_job_gpu_timeseries(db: Session, job_id: str) -> list[dict[str, Any]]:
    """
    Return aggregated GPU utilization timeseries for a job.

    Aggregates per-timestamp GPU utilization across GPUs (AVG) from
    job_gpu_snapshots and returns a list of
    {"observed_at": datetime, "gpu_utilization": float | None} ordered by time.
    """
    stmt = (
        select(
            JobGpuSnapshot.observed_at,
            func.avg(JobGpuSnapshot.gpu_utilization).label("gpu_utilization"),
        )
        .where(JobGpuSnapshot.job_id == job_id)
        .group_by(JobGpuSnapshot.observed_at)
        .order_by(JobGpuSnapshot.observed_at.asc())
    )
    rows = db.execute(stmt).all()
    return [
        {"observed_at": r.observed_at, "gpu_utilization": r.gpu_utilization}
        for r in rows
    ]


def get_job_gpu_timeseries_per_gpu(db: Session, job_id: str) -> list[dict[str, Any]]:
    """
    Return per-GPU utilization timeseries for a job.

    Reads from job_gpu_snapshots and returns a flat list of
    {"observed_at": datetime, "gpu_id": int, "gpu_utilization": float | None}
    ordered by time and gpu_id.
    """
    stmt = (
        select(
            JobGpuSnapshot.observed_at,
            JobGpuSnapshot.gpu_id,
            JobGpuSnapshot.gpu_utilization,
        )
        .where(JobGpuSnapshot.job_id == job_id)
        .order_by(JobGpuSnapshot.observed_at.asc(), JobGpuSnapshot.gpu_id.asc())
    )
    rows = db.execute(stmt).all()
    return [
        {
            "observed_at": r.observed_at,
            "gpu_id": r.gpu_id,
            "gpu_utilization": r.gpu_utilization,
        }
        for r in rows
    ]
