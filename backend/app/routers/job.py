from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)
from sqlalchemy.orm import Session

from app import crud
from app.deps import get_db

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.get("/{job_id}/metadata")
def get_job_metadata(job_id: str, db: Session = Depends(get_db)):
    """Get basic metadata for a single job.

    Args:
        job_id: The ID of the job.
        db: The database session dependency.

    Returns:
        A dictionary containing the job's core metadata fields.

    Raises:
        HTTPException: 404 if the job is not found.
    """
    job = crud.get_job_by_id(db, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    return {
        "job_id": job.job_id,
        "report_name": job.report_name,
        "job_script": job.job_script,
        "project": job.project,
        "group": job.group,
        "job_owner": job.job_owner,
        "start_time": job.stime,
    }
