from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.deps import get_db
from app import crud
from app.routers.waste import (
    cpu_waste_pct,
    memory_waste_pct,
    walltime_waste_pct,
    fs_waste_pct,
)

router = APIRouter(prefix="/heatmap", tags=["heatmap"])


@router.get("/")
def get_heatmap(
        limit: int = Query(50, ge=1, le=200),
        db: Session = Depends(get_db)
):
    jobs = crud.get_jobs_with_resources(db, limit=limit)
    if not jobs:
        raise HTTPException(status_code=404, detail="No jobs found")

    job_ids, cpu_list, mem_list, wall_list, fs_list = [], [], [], [], []

    for job in jobs:
        a, u = job.allocation, job.usage

        cpu_pct = cpu_waste_pct(a.ncpus, u.walltime_seconds, u.cput_seconds)
        mem_pct = memory_waste_pct(a.mem_bytes, u.mem_bytes)
        wall_pct = walltime_waste_pct(a.walltime_seconds, u.walltime_seconds)
        fs_pct = fs_waste_pct(a.jobfs_bytes, u.jobfs_bytes)

        job_ids.append(job.job_id)
        cpu_list.append(cpu_pct or 0)
        mem_list.append(mem_pct or 0)
        wall_list.append(wall_pct or 0)
        fs_list.append(fs_pct or 0)

    return {
        "jobs": job_ids,
        "wastes": ["CPU Waste", "Memory Waste", "Walltime Waste", "Filesystem Waste"],
        "values": [
            [round(v / 100, 2) for v in cpu_list],
            [round(v / 100, 2) for v in mem_list],
            [round(v / 100, 2) for v in wall_list],
            [round(v / 100, 2) for v in fs_list],
        ],
    }
