from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from app.deps import get_db
from app import crud
from app.adapters.job_stats import build_gpu_stats, build_gpu_mem_stats
from app.routers.waste import (
    cpu_waste_pct,
    memory_waste_pct,
    walltime_waste_pct,
    fs_waste_pct,
)


def format_seconds(sec: int | None) -> str | None:
    if sec is None:
        return None
    sec = int(sec)
    h = sec // 3600
    m = (sec % 3600) // 60
    if h > 0 and m > 0:
        return f"{h}h{m}m"
    elif h > 0:
        return f"{h}h"
    else:
        return f"{m}m"


def format_bytes(num: int | None) -> str | None:
    if num is None:
        return None
    num = float(num)
    for unit in ["B", "KB", "MB", "GB", "TB", "PB"]:
        if num < 1024:
            return f"{num:.1f}{unit}"
        num = num / 1024


router = APIRouter(prefix="/heatmap", tags=["heatmap"])


@router.get("/request-allocated")
def get_allocation_vs_usage(limit: int = Query(50, ge=1, le=200), db: Session = Depends(get_db)):
    """
    Retrieves a comparison of allocated versus used resources for multiple jobs.

    This endpoint fetches a list of jobs and, for each job, provides a side-by-side
    comparison of the requested (allocated) resources and the actual resources
    consumed (usage). This allows for a direct analysis of resource request accuracy.

    Args:
        limit: The maximum number of jobs to retrieve. Defaults to 50.
        db: The database session dependency.

    Returns:
        A dictionary containing a list of jobs, where each entry includes the
        job ID and nested objects for allocated and used resources.

    Raises:
        HTTPException: If no jobs are found in the database.
    """
    jobs = crud.get_jobs_with_resources(db, limit=limit)
    if not jobs:
        raise HTTPException(status_code=404, detail="No jobs found")

    results = []
    for job in jobs:
        a, u = job.allocation, job.usage
        avg_active_cores = None
        if u.cput_seconds and u.walltime_seconds and u.walltime_seconds > 0:
            avg_active_cores = round(u.cput_seconds / u.walltime_seconds, 2)

        results.append({
            "job_id": job.job_id,
            "name": job.report_name,
            "allocated": {
                "ncpus": a.ncpus,
                "mem_bytes": a.mem_bytes,
                "mem_formatted": format_bytes(a.mem_bytes),
                "jobfs_bytes": a.jobfs_bytes,
                "jobfs_formatted": format_bytes(a.jobfs_bytes),
                "walltime_seconds": a.walltime_seconds,
                "walltime_formatted": format_seconds(a.walltime_seconds),
                "ngpus": a.ngpus,
                "gpu_mem_bytes": a.gpu_mem,
                "gpu_mem_formatted": format_bytes(a.gpu_mem),
            },
            "usage": {
                "ncpus": avg_active_cores,
                "mem_bytes": u.mem_bytes,
                "mem_formatted": format_bytes(u.mem_bytes),
                "jobfs_bytes": u.jobfs_bytes,
                "jobfs_formatted": format_bytes(u.jobfs_bytes),
                "walltime_seconds": u.walltime_seconds,
                "walltime_formatted": format_seconds(u.walltime_seconds),
                "gpu_percent": u.gpu_percent,
                "gpu_mem_bytes": u.gpu_mem_bytes,
                "gpu_mem_formatted": format_bytes(u.gpu_mem_bytes),
            },
        })
    return {"data": results}


@router.get("/resource-waste-trend")
def get_total_waste_trend(limit: int = Query(50, ge=1, le=200), db: Session = Depends(get_db)):
    """
    Calculates the average resource waste trend across multiple jobs.

    This endpoint retrieves a series of jobs and computes an overall average
    waste percentage for each one by aggregating the waste from CPU, memory,
    walltime, and filesystem. This data can be used to visualize the trend
    of resource efficiency over time or across different jobs.

    Args:
        limit: The maximum number of jobs to analyze. Defaults to 50.
        db: The database session dependency.

    Returns:
        A dictionary containing a list of data points, where each point includes
        the job ID and its calculated average waste level.

    Raises:
        HTTPException: If no jobs are found in the database.
    """
    jobs = crud.get_jobs_with_resources(db, limit=limit)
    if not jobs:
        raise HTTPException(status_code=404, detail="No jobs found")

    data = []
    for job in jobs:
        a, u = job.allocation, job.usage
        cpu_pct = cpu_waste_pct(a.ncpus, u.walltime_seconds, u.cput_seconds)
        mem_pct = memory_waste_pct(a.mem_bytes, u.mem_bytes)
        wall_pct = walltime_waste_pct(a.walltime_seconds, u.walltime_seconds)
        fs_pct = fs_waste_pct(a.jobfs_bytes, u.jobfs_bytes)

        gpu_core = build_gpu_stats(u, a)
        gpu_mem = build_gpu_mem_stats(u, a)

        gpu_core_pct = gpu_core["pct"] if gpu_core else None
        gpu_mem_pct = gpu_mem["pct"] if gpu_mem else None

        valid = [
            x for x in [
                cpu_pct,
                mem_pct,
                wall_pct,
                fs_pct,
                gpu_core_pct,
                gpu_mem_pct,
            ]
            if x is not None
        ]

        avg = round(sum(valid) / len(valid), 1) if valid else 0

        data.append({
            "job_id": job.job_id,
            "total_waste_level": avg
        })
    return {"data": data}


@router.get("/waste-heatmap")
def get_heatmap(
        limit: int = Query(50, ge=1, le=200),
        db: Session = Depends(get_db)
):
    """
    Retrieves resource waste data for multiple jobs to generate a heatmap.

    This endpoint fetches a specified number of jobs and calculates the waste
    percentage for key resources: CPU, memory, walltime, and filesystem.
    The resulting data is structured for use in a heatmap visualization,
    allowing for a quick overview of resource inefficiency across different jobs.

    Args:
        limit: The maximum number of jobs to retrieve. Defaults to 50, with a
               maximum of 200.
        db: The database session dependency.

    Returns:
        A dictionary containing lists of job IDs, waste categories, and a
        matrix of corresponding waste values, formatted for a heatmap.

    Raises:
        HTTPException: If no jobs are found in the database.
    """
    jobs = crud.get_jobs_with_resources(db, limit=limit)
    if not jobs:
        raise HTTPException(status_code=404, detail="No jobs found")

    job_ids, cpu_list, mem_list, wall_list, fs_list, gpu_core_list, gpu_mem_list = [], [], [], [], [], [], []

    for job in jobs:
        a, u = job.allocation, job.usage
        cpu_pct = cpu_waste_pct(a.ncpus, u.walltime_seconds, u.cput_seconds)
        mem_pct = memory_waste_pct(a.mem_bytes, u.mem_bytes)
        wall_pct = walltime_waste_pct(a.walltime_seconds, u.walltime_seconds)
        fs_pct = fs_waste_pct(a.jobfs_bytes, u.jobfs_bytes)

        gpu_core = build_gpu_stats(u, a)
        gpu_mem = build_gpu_mem_stats(u, a)

        gpu_core_pct = gpu_core["pct"] if gpu_core else 0
        gpu_mem_pct = gpu_mem["pct"] if gpu_mem else 0

        job_ids.append(job.job_id)
        cpu_list.append(cpu_pct or 0)
        mem_list.append(mem_pct or 0)
        wall_list.append(wall_pct or 0)
        fs_list.append(fs_pct or 0)
        gpu_core_list.append(gpu_core_pct)
        gpu_mem_list.append(gpu_mem_pct)

    return {
        "jobs": job_ids,
        "wastes": ["CPU Waste", "Memory Waste", "Walltime Waste", "Filesystem Waste", "GPU Core Waste",
                   "GPU Memory Waste"],
        "values": [
            [round(v / 100, 2) for v in cpu_list],
            [round(v / 100, 2) for v in mem_list],
            [round(v / 100, 2) for v in wall_list],
            [round(v / 100, 2) for v in fs_list],
            [round(v / 100, 2) for v in gpu_core_list],
            [round(v / 100, 2) for v in gpu_mem_list],
        ],
    }
