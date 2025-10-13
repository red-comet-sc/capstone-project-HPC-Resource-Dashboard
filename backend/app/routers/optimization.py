from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.deps import get_db
from app import crud
from app.routers.waste import (
    cpu_waste_pct,
    memory_waste_pct,
    walltime_waste_pct,
    fs_waste_pct,
    classify_waste_level,
)

router = APIRouter(prefix="/jobs", tags=["optimization"])


def generate_suggestion(resource: str, level: str, pct: float):
    if level == "High":
        return {
            "type": "error",
            "title": f"Severe {resource} Waste",
            "description": f"{resource} resources are heavily underutilized (waste ~{pct:.1f}%).",
            "action": f"Reduce {resource.lower()} request drastically to match actual usage."
        }

    elif level == "Medium":
        return {
            "type": "warning",
            "title": f"Moderate {resource} Waste",
            "description": f"{resource} utilization can be improved (waste ~{pct:.1f}%).",
            "action": f"Tune {resource.lower()} request to 50–70% of current allocation."
        }

    else:
        return {
            "type": "info",
            "title": f"Good {resource} Utilization",
            "description": f"{resource} usage closely matches allocation (waste ~{pct:.1f}%).",
            "action": "Maintain current configuration for future jobs."
        }


@router.get("/{job_id}/optimization-suggestions")
def get_job_optimization(job_id: str, db: Session = Depends(get_db)):
    """
    Generates detailed optimization suggestions for a specific job.

    This endpoint provides a comprehensive analysis of a job's resource utilization,
    covering CPU, memory, walltime, and file system usage. For each resource, it
    calculates the waste percentage, determines a waste level, and generates a
    specific optimization suggestion. It also provides an overall waste assessment.

    Args:
        job_id: The ID of the job to be analyzed.
        db: The database session dependency.

    Returns:
        A dictionary containing the overall waste level, the average waste
        percentage, and a detailed list of analyses for each resource.

    Raises:
        HTTPException: If the job with the specified ID is not found, or if its
                       resource allocation or usage data is missing.
    """
    job = crud.get_job_full(db, job_id)
    if not job or not job.allocation or not job.usage:
        raise HTTPException(status_code=404, detail="Job or resource data not found")

    a = job.allocation
    u = job.usage

    cpu = cpu_waste_pct(a.ncpus, u.walltime_seconds, u.cput_seconds)
    mem = memory_waste_pct(a.mem_bytes, u.mem_bytes)
    wall = walltime_waste_pct(a.walltime_seconds, u.walltime_seconds)
    fs = fs_waste_pct(a.jobfs_bytes, u.jobfs_bytes)

    cpu_level = classify_waste_level(cpu)
    mem_level = classify_waste_level(mem)
    wall_level = classify_waste_level(wall)
    fs_level = classify_waste_level(fs)

    details = [
        {
            "resource": "CPU",
            "waste_pct": cpu,
            "level": cpu_level,
            "suggestion": generate_suggestion("CPU", cpu_level, cpu)
        },
        {
            "resource": "Memory",
            "waste_pct": mem,
            "level": mem_level,
            "suggestion": generate_suggestion("Memory", mem_level, mem)
        },
        {
            "resource": "Walltime",
            "waste_pct": wall,
            "level": wall_level,
            "suggestion": generate_suggestion("Walltime", wall_level, wall)
        },
        {
            "resource": "File System",
            "waste_pct": fs,
            "level": fs_level,
            "suggestion": generate_suggestion("File System", fs_level, fs)
        },
    ]

    valid = [v for v in [cpu, mem, wall, fs] if v is not None]
    avg = sum(valid) / len(valid) if valid else 0
    overall_level = classify_waste_level(avg)

    return {
        "overall_level": overall_level,
        "average_waste_pct": round(avg, 1),
        "details": details
    }
