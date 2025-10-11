from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.deps import get_db
from app import crud
from app.routers.waste import (
    cpu_waste_pct,
    memory_waste_pct,
    walltime_waste_pct,
    classify_waste_level,
)

router = APIRouter(prefix="/jobs", tags=["optimization"])


def generate_single_recommendation(level: str, cpu: float, mem: float, wall: float):
    avg_waste = (cpu + mem + wall) / 3 if all([cpu, mem, wall]) else 0

    if level == "High":
        return {
            "type": "error",
            "title": "Severe Resource Waste",
            "description": f"Job resources are heavily underutilized (average waste ~{avg_waste:.1f}%).",
            "action": "Reduce requested CPUs and memory drastically, and shorten walltime to reflect real runtime.",
        }

    elif level == "Medium":
        return {
            "type": "warning",
            "title": "Moderate Resource Waste",
            "description": f"Job shows moderate inefficiency (average waste ~{avg_waste:.1f}%).",
            "action": "Fine-tune resource requests to 50–70% of current values for better efficiency.",
        }

    else:  # Low
        return {
            "type": "info",
            "title": "Good Resource Utilization",
            "description": f"Job efficiently uses allocated resources (average waste ~{avg_waste:.1f}%).",
            "action": "Maintain current configuration for future jobs.",
        }


@router.get("/{job_id}/optimization-suggestions")
def get_job_optimization(job_id: str, db: Session = Depends(get_db)):
    """
    Generates a single concise optimization recommendation for a specific job
    based on overall resource waste level.
    """
    job = crud.get_job_full(db, job_id)
    if not job or not job.allocation or not job.usage:
        raise HTTPException(status_code=404, detail="Job or resource data not found")

    a = job.allocation
    u = job.usage

    cpu = cpu_waste_pct(a.ncpus, u.walltime_seconds, u.cput_seconds)
    mem = memory_waste_pct(a.mem_bytes, u.mem_bytes)
    wall = walltime_waste_pct(a.walltime_seconds, u.walltime_seconds)

    valid = [v for v in [cpu, mem, wall] if v is not None]
    avg = sum(valid) / len(valid) if valid else 0
    level = classify_waste_level(avg)

    recommendation = generate_single_recommendation(level, cpu, mem, wall)
    return {"overall_level": level, "recommendation": recommendation}
