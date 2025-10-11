from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.deps import get_db
from app import crud

router = APIRouter(prefix="/jobs", tags=["memory"])


@router.get("/{job_id}/memory-usage")
def get_memory_usage(job_id: str, db: Session = Depends(get_db)):
    """
    Retrieves memory usage statistics for a specific job.

    This endpoint fetches the memory allocation and usage data for a given job ID,
    converts the values to gigabytes (GB), and calculates the percentage of
    memory utilization over time.

    Args:
        job_id: The ID of the job to analyze.
        db: The database session dependency.

    Returns:
        A dictionary containing requested, used, and unused memory in GB,
        as well as the percentage of memory utilization.

    Raises:
        HTTPException: If the job with the specified ID is not found, or if its
                       resource allocation or usage data is missing.
    """
    job = crud.get_job_full(db, job_id)
    if not job or not job.allocation or not job.usage:
        raise HTTPException(status_code=404, detail="Job or resource data not found")

    a = job.allocation
    u = job.usage

    mem_req_gb = a.mem_bytes / (1024 ** 3) if a.mem_bytes else 0
    mem_used_gb = u.mem_bytes / (1024 ** 3) if u.mem_bytes else 0
    mem_unused_gb = max(mem_req_gb - mem_used_gb, 0)
    mem_used_pct = round((mem_used_gb / mem_req_gb) * 100, 1) if mem_req_gb > 0 else 0

    return {
        "requested_memory_gb": round(mem_req_gb, 2),
        "used_memory_gb": round(mem_used_gb, 2),
        "unused_memory_gb": round(mem_unused_gb, 2),
        "used_pct": mem_used_pct
    }
