from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.deps import get_db
from app import crud

router = APIRouter(prefix="/jobs", tags=["waste"])


# Waste Calculation Functions
def cpu_waste_pct(ncpus: int | None, walltime_s: int | None, cput_seconds: int | None):
    if not ncpus or not walltime_s or not cput_seconds:
        return None
    denom = ncpus * walltime_s
    if denom <= 0:
        return None
    eff = cput_seconds / denom
    return round(max(0.0, (1 - eff) * 100), 1)


def memory_waste_pct(mem_req_bytes: int | None, mem_peak_bytes: int | None):
    if not mem_req_bytes or not mem_peak_bytes:
        return None
    ratio = mem_peak_bytes / mem_req_bytes
    return round(max(0.0, (1 - ratio) * 100), 1)


def walltime_waste_pct(wall_req_s: int | None, wall_used_s: int | None):
    if not wall_req_s or not wall_used_s or wall_req_s <= 0:
        return None
    ratio = wall_used_s / wall_req_s
    return round(max(0.0, (1 - ratio) * 100), 1)


def fs_waste_pct(jobfs_bytes_req: int | None, jobfs_bytes_used: int | None):
    if not jobfs_bytes_req or not jobfs_bytes_used:
        return None
    ratio = jobfs_bytes_used / jobfs_bytes_req
    return round(max(0.0, (1 - ratio) * 100), 1)


def classify_waste_level(avg_pct: float | None) -> str:
    if avg_pct is None:
        return "Unknown"
    if avg_pct >= 80:
        return "High"
    elif avg_pct >= 50:
        return "Medium"
    else:
        return "Low"

# TODO: 
# The waste level is used everywhere in the codebase.
# It should be calculated when the record is created and then persisted.
# This should be refactored ASAP.

# API Endpoint
@router.get("/{job_id}/resource-waste-analysis")
def get_job_waste(job_id: str, db: Session = Depends(get_db)):
    """
    Retrieves and calculates the resource waste for a specific job.

    This endpoint fetches the resource allocation and usage data for a given job ID,
    calculates the waste percentage for CPU, memory, walltime, and service units,
    and provides an overall average waste percentage and a qualitative waste level.

    Args:
        job_id: The ID of the job to analyze.
        db: The database session dependency.

    Returns:
        A dictionary containing the calculated waste percentages for different
        resources, the average waste percentage, and an overall waste level
        classification.

    Raises:
        HTTPException: If the job with the specified ID is not found, or if its
                       resource allocation or usage data is missing.
    """
    job = crud.get_job_full(db, job_id)
    if not job or not job.allocation or not job.usage:
        raise HTTPException(status_code=404, detail="Job or resource data not found")

    a = job.allocation
    u = job.usage

    cpu_pct = cpu_waste_pct(a.ncpus, u.walltime_seconds, u.cput_seconds)
    mem_pct = memory_waste_pct(a.mem_bytes, u.mem_bytes)
    wall_pct = walltime_waste_pct(a.walltime_seconds, u.walltime_seconds)
    fs_pct = fs_waste_pct(a.jobfs_bytes, u.jobfs_bytes)

    valid_pcts = [p for p in [cpu_pct, mem_pct, wall_pct, fs_pct] if p is not None]
    avg_waste = round(sum(valid_pcts) / len(valid_pcts), 1) if valid_pcts else None

    result = {
        "cpu_waste_pct": cpu_pct,
        "memory_waste_pct": mem_pct,
        "walltime_waste_pct": wall_pct,
        "fs_waste_pct": fs_pct,
        "overall_waste_level": classify_waste_level(avg_waste),
    }

    return result
