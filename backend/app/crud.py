from typing import Any, Mapping, Optional

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models import Jobs, ResourceAllocation, ResourceUsage


def get_job_full(db: Session, job_id: str) -> Optional[Jobs]:
    """
    Query the complete information of a single job based on job_id.
    Through the eager loading mechanism, the job itself and its associated
    Resource application (allocation) and resource usage (usage) information to improve query efficiency.

    Args:
        db: database session object.
        job_id: The job ID to be queried.

    Returns:
        A Jobs ORM object containing complete information, or None if not found.
    """
    stmt = (
        select(Jobs)
        .options(
            joinedload(Jobs.allocation),
            joinedload(Jobs.usage),
        )
        .where(Jobs.job_id == job_id)
    )
    return db.execute(stmt).scalars().first()


# Minimal repository functions


def get_job_by_id(db: Session, job_id: str) -> Optional[Jobs]:
    """Return a single job by its primary key without eager loading."""
    return db.get(Jobs, job_id)


def get_job_list(db: Session, skip: int = 0, limit: int = 10) -> list[Jobs]:
    """List jobs with pages. TODO: Filter and Sort"""
    stmt = (
        select(Jobs)
        .options(
            joinedload(Jobs.allocation),
            joinedload(Jobs.usage),
        )
        .offset(skip)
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
) -> Jobs:
    """
    Create a job and optionally its related one-to-one rows using ORM
    relationship assignment. Returns the newly created Jobs object.
    """
    obj = Jobs(job_id=job_id, **(job or {}))
    if allocation is not None:
        obj.allocation = ResourceAllocation(**allocation)
    if usage is not None:
        obj.usage = ResourceUsage(**usage)

    db.add(obj)
    db.flush()
    return obj


def create_job_from_payload(db: Session, payload: Mapping[str, Any]) -> Jobs:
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
    obj = db.get(Jobs, job_id)
    if obj is None:
        return False
    db.delete(obj)
    return True
