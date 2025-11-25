import os
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import crud
from app.adapters.job_stats import (
    build_gpu_mem_stats,
    build_gpu_stats,
    calculate_cpu_stats,
    calculate_fs_stats,
    calculate_mem_stats,
    calculate_runtime_stats,
    format_bytes,
    format_seconds,
    get_job_state_description,
)
from app.deps import get_db

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.get("/{job_id}/metadata")
def get_job_metadata(job_id: str, db: Session = Depends(get_db)):
    """
    Get comprehensive metadata for a single job.

    Retrieves job metadata for:
    - CPU usage (average active cores / allocated cores)
    - Memory usage (used / allocated)
    - Filesystem usage (used / allocated)
    - Runtime (used / allocated walltime)
    - Job state description

    Args:
        job_id: The ID of the job.
        db: The database session dependency.

    Returns:
        A dictionary containing the job's metadata and resource statistics.

    Raises:
        HTTPException: 404 if the job is not found.
    """

    # Get full job details
    job = crud.get_job_full(db, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    job_state = job.job_state

    # Calculate raw stats
    cpu_stats = calculate_cpu_stats(job.usage, job.allocation)
    mem_stats_raw = calculate_mem_stats(job.usage, job.allocation)
    fs_stats_raw = calculate_fs_stats(job.usage, job.allocation)
    runtime_stats_raw = calculate_runtime_stats(job.usage, job.allocation)
    gpu_stats = build_gpu_stats(job.usage, job.allocation)
    gpu_mem_stats = build_gpu_mem_stats(job.usage, job.allocation)

    # Always include both raw and formatted values
    mem_stats = None
    if mem_stats_raw is not None:
        mem_stats = {
            "used_bytes": mem_stats_raw.get("used_bytes"),
            "used_formatted": format_bytes(mem_stats_raw.get("used_bytes")),
            "allocated_bytes": mem_stats_raw.get("allocated_bytes"),
            "allocated_formatted": format_bytes(mem_stats_raw.get("allocated_bytes")),
            "pct": mem_stats_raw.get("pct"),
        }

    fs_stats = None
    if fs_stats_raw is not None:
        fs_stats = {
            "used_bytes": fs_stats_raw.get("used_bytes"),
            "used_formatted": format_bytes(fs_stats_raw.get("used_bytes")),
            "allocated_bytes": fs_stats_raw.get("allocated_bytes"),
            "allocated_formatted": format_bytes(fs_stats_raw.get("allocated_bytes")),
            "pct": fs_stats_raw.get("pct"),
        }

    runtime_stats = None
    if runtime_stats_raw is not None:
        runtime_stats = {
            "used_seconds": runtime_stats_raw.get("used_seconds"),
            "used_formatted": format_seconds(runtime_stats_raw.get("used_seconds")),
            "allocated_seconds": runtime_stats_raw.get("allocated_seconds"),
            "allocated_formatted": format_seconds(
                runtime_stats_raw.get("allocated_seconds")
            ),
            "pct": runtime_stats_raw.get("pct"),
        }

    # Compute queue time in seconds: stime - qtime
    queue_time_seconds = None
    if job.qtime and job.stime:
        try:
            queue_time_seconds = int((job.stime - job.qtime).total_seconds())
        except Exception:
            queue_time_seconds = None

    # Compute Service Unit: ncpus × walltime(hours) × 2, from usage
    service_unit: float | None = None
    try:
        if job.usage and job.usage.ncpus and job.usage.walltime_seconds:
            su = job.usage.ncpus * (job.usage.walltime_seconds / 3600) * 2
            service_unit = float(su)
    except Exception:
        service_unit = None

    # Compute Energy Cost(Energy_kWh)
    # Energy_kWh = PUE × (CPU_kWh + GPU_kWh)
    # CPU_kWh = core_hours × CPU_W_PER_CORE / 1000 (prefer cput_seconds; fallback to ncpus×walltime)
    # GPU_kWh = GPU_active_hours × GPU_W_PER_BOARD / 1000 (integrate per-GPU utilization over time)
    energy_kwh: float | None = None
    try:
        PUE = float(os.getenv("ENERGY_PUE", "1.2"))
        CPU_W = float(os.getenv("ENERGY_CPU_W_PER_CORE", "10"))  # Watts per core
        GPU_W = float(os.getenv("ENERGY_GPU_W_PER_BOARD", "300"))  # Watts per GPU

        # CPU component
        cpu_kwh = 0.0
        if job.usage:
            if job.usage.cput_seconds:
                core_hours = job.usage.cput_seconds / 3600.0
            elif job.usage.ncpus and job.usage.walltime_seconds:
                core_hours = (job.usage.ncpus * job.usage.walltime_seconds) / 3600.0
            else:
                core_hours = 0.0
            cpu_kwh = (core_hours * CPU_W) / 1000.0

        # GPU component (optional; if no GPU data, stays 0)
        gpu_kwh = 0.0
        try:
            points = crud.get_job_gpu_timeseries_per_gpu(db, job_id)
        except Exception:
            points = []
        if points:
            # group by gpu_id
            groups: dict[int, list[dict[str, Any]]] = {}
            for p in points:
                gid = int(p.get("gpu_id"))
                groups.setdefault(gid, []).append(p)
            total_active_hours = 0.0
            for items in groups.values():
                items.sort(key=lambda x: x.get("observed_at"))
                for i in range(len(items) - 1):
                    cur = items[i]
                    nxt = items[i + 1]
                    t0 = cur.get("observed_at")
                    t1 = nxt.get("observed_at")
                    if not t0 or not t1:
                        continue
                    dt_h = (t1 - t0).total_seconds() / 3600.0
                    if dt_h <= 0:
                        continue
                    util = cur.get("gpu_utilization")
                    try:
                        u = float(util) if util is not None else 0.0
                    except Exception:
                        u = 0.0
                    if u < 0:
                        u = 0.0
                    if u > 100:
                        u = 100.0
                    total_active_hours += (u / 100.0) * dt_h
            gpu_kwh = (total_active_hours * GPU_W) / 1000.0

        energy_kwh = PUE * (cpu_kwh + gpu_kwh)
    except Exception:
        energy_kwh = None

    return {
        "job_id": job.job_id,
        "project_name": job.report_name,
        "job_script": job.job_script,
        "project": job.project,
        "group": job.group,
        "job_owner": job.job_owner,
        "start_time": job.stime,
        "upload_time": job.record_inserted_time,
        "queue": job.queue,
        "queue_time": format_seconds(queue_time_seconds),
        "service_unit": service_unit,
        "energy_cost": energy_kwh,
        "job_state": get_job_state_description(job_state),
        "cpu_stats": cpu_stats,
        "mem_stats": mem_stats,
        "fs_stats": fs_stats,
        "runtime_stats": runtime_stats,
        "gpu_stats": gpu_stats,
        "gpu_mem_stats": gpu_mem_stats,
    }

