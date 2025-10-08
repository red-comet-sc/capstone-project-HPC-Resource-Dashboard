from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.deps import get_db
from app import crud

router = APIRouter(prefix="/jobs", tags=["waste"])


# API Route
@router.get("/{job_id}/waste")
def get_job_waste(job_id: str, db: Session = Depends(get_db)):
    """
    Get the resource waste rate of the specified job.
    Calculate and return the four types of resource waste rates for this job:
    - CPU waste rate
    - Memory waste rate
    - Wall time wastage rate
    - Service unit waste rate

    Args:
        job_id: The job ID to be queried.
        db: database session object.

    Returns:
        A JSON object containing four categories of resource waste rates, e.g.:
        {
            "cpu_waste_pct": 95.5,
            "memory_waste_pct": 87.1,
            "walltime_waste_pct": 96.4,
            "service_units_waste_pct": 95.5
        }
    """
    job = crud.get_job_full(db, job_id)
    if not job or not job.allocation or not job.usage:
        raise HTTPException(status_code=404, detail="Job or resource data not found")

    a = job.allocation
    u = job.usage

    result = {
        "cpu_waste_pct": cpu_waste_pct(a.ncpus, u.walltime_seconds, u.cput_seconds),
        "memory_waste_pct": memory_waste_pct(a.mem_bytes, u.mem_kb),
        "walltime_waste_pct": walltime_waste_pct(a.walltime_seconds, u.walltime_seconds),
        "service_units_waste_pct": service_units_waste_pct(a.ncpus, u.walltime_seconds, u.cput_seconds),
    }
    return result


# Waste Calculation Functions
def cpu_waste_pct(ncpus: int | None, walltime_s: int | None, cput_seconds: int | None):
    if not ncpus or not walltime_s or not cput_seconds:
        return None
    denom = ncpus * walltime_s
    if denom <= 0:
        return None
    eff = cput_seconds / denom
    return round(max(0.0, (1 - eff) * 100), 1)


def memory_waste_pct(mem_req_bytes: int | None, mem_peak_kb: int | None):
    if not mem_req_bytes or not mem_peak_kb:
        return None
    mem_peak_bytes = mem_peak_kb * 1024
    ratio = mem_peak_bytes / mem_req_bytes
    return round(max(0.0, (1 - ratio) * 100), 1)


def walltime_waste_pct(wall_req_s: int | None, wall_used_s: int | None):
    if not wall_req_s or not wall_used_s or wall_req_s <= 0:
        return None
    ratio = wall_used_s / wall_req_s
    return round(max(0.0, (1 - ratio) * 100), 1)


def service_units_waste_pct(ncpus: int | None, walltime_s: int | None, cput_seconds: int | None):
    return cpu_waste_pct(ncpus, walltime_s, cput_seconds)
