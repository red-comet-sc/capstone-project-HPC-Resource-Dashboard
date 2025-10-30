from typing import Any, Mapping, Optional

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models import Job, ResourceAllocation, ResourceUsage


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


def get_recent_jobs(db: Session, limit: int = 5) -> list[Job]:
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
    return list(db.execute(stmt).scalars().all())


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
