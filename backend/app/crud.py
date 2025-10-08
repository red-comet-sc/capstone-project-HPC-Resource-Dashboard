from sqlalchemy.orm import Session, joinedload
from sqlalchemy import select
from typing import Optional
from .models import Jobs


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
