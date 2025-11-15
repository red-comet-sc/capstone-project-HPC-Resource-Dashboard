import os
from collections.abc import Callable
from typing import Any, Literal, cast

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    Response,
    status,
)
from sqlalchemy.orm import Session

from app import crud
from app.deps import get_db
from app.routers.optimization import get_job_optimization
from app.routers.waste import (
    classify_waste_level,
    cpu_waste_pct,
    fs_waste_pct,
    memory_waste_pct,
    walltime_waste_pct,
)

router = APIRouter(prefix="/jobs", tags=["jobs"])

# TODO:
# The file has too much things, should divide into files.

# Helper Functions


def format_bytes(bytes_value: int | None, binary: bool = True) -> str | None:
    """
    Convert bytes to a friendly format.
    """
    if bytes_value is None:
        return None

    base = 1024 if binary else 1000
    units = ["B", "KB", "MB", "GB", "TB", "PB"]

    # Calculate the appropriate unit
    # Max unit is PB, for now
    power = 0
    value = float(bytes_value)
    while value >= base and power < len(units) - 1:
        value /= base
        power += 1

    # 1.234->1.23; 1.50->1.5; 2.0->2
    formatted_value = f"{value:.2f}".rstrip("0").rstrip(".")
    return f"{formatted_value}{units[power]}"


def format_seconds(seconds: int | None) -> str | None:
    """
    Convert seconds to a friendly format.
    """
    if seconds is None:
        return None

    hours = seconds // 3600
    minutes = (seconds % 3600) // 60
    secs = seconds % 60

    parts = []
    if hours > 0:
        parts.append(f"{hours}h")
    if minutes > 0:
        parts.append(f"{minutes}m")
    # Always show seconds if there are no other parts
    if secs > 0 or not parts:
        parts.append(f"{secs}s")

    return " ".join(parts)


def get_job_state_description(state: str | None) -> dict[str, str | None]:
    """
    Map PBS job state code to human-readable description.
    """
    state_map = {
        "Q": "Queued",  # Job is queued and eligible to be scheduled
        "R": "Running",  # Job is running
        "H": "Held",  # Job is held
        "S": "Suspended",  # Job is suspended by PBS
        "W": "Waiting",  # Job is waiting
        "F": "Finished",  # Job has completed
        "E": "Exiting",  # Job is exiting
        "M": "Moved",  # Job was moved to another PBS server
    }

    if not state:
        return {"code": None, "description": "Unknown"}

    code = state.upper()
    return {"code": code, "description": state_map.get(code, "Unknown")}


def calculate_cpu_stats(
    usage: Any, allocation: Any
) -> dict[str, int | float | None] | None:
    """
    Calculate CPU statistics from usage and allocation data.
    """
    if not usage or not allocation:
        return None

    if usage.walltime_seconds in (None, 0) or usage.cput_seconds is None:
        return None

    avg_active_cores = round(usage.cput_seconds / usage.walltime_seconds, 2)
    allocated_cores = allocation.ncpus
    if allocated_cores and allocated_cores > 0:
        pct = round((avg_active_cores / allocated_cores) * 100, 2)
    else:
        pct = None
    return {
        "avg_active_cores": avg_active_cores,
        "allocated_cores": allocated_cores,
        "pct": pct,
    }


def calculate_mem_stats(
    usage: Any, allocation: Any
) -> dict[str, int | float | None] | None:
    """
    Retrive memory statistics from usage and allocation data.
    """
    if not usage or not allocation:
        return None

    used = usage.mem_bytes
    allocated = allocation.mem_bytes
    if used is not None and allocated not in (None, 0):
        pct = round((used / allocated) * 100, 2)
    else:
        pct = None
    return {
        "used_bytes": used,
        "allocated_bytes": allocated,
        "pct": pct,
    }


def calculate_fs_stats(
    usage: Any, allocation: Any
) -> dict[str, int | float | None] | None:
    """
    Retrive filesystem statistics from usage and allocation data.
    """
    if not usage or not allocation:
        return None

    used = usage.jobfs_bytes
    allocated = allocation.jobfs_bytes
    if used is not None and allocated not in (None, 0):
        pct = round((used / allocated) * 100, 2)
    else:
        pct = None
    return {
        "used_bytes": used,
        "allocated_bytes": allocated,
        "pct": pct,
    }


def calculate_runtime_stats(
    usage: Any, allocation: Any
) -> dict[str, int | float | None] | None:
    """
    Retrive runtime statistics from usage and allocation data.
    """
    if not usage or not allocation:
        return None

    used = usage.walltime_seconds
    allocated = allocation.walltime_seconds
    if used is not None and allocated not in (None, 0):
        pct = round((used / allocated) * 100, 2)
    else:
        pct = None
    return {
        "used_seconds": used,
        "allocated_seconds": allocated,
        "pct": pct,
    }


def build_gpu_stats(usage, allocation) -> dict | None:
    """
    Retrive GPU statistics from meta data.
    """
    if not usage or not allocation:
        return None

    ngpus = allocation.ngpus
    gpu_pct = usage.gpu_percent
    if ngpus in (None, 0) or gpu_pct is None:
        return None
    avg_pct = round(gpu_pct / ngpus, 2)
    return {"ngpus": ngpus, "pct": avg_pct}


def build_gpu_mem_stats(usage, allocation) -> dict | None:
    """
    Retrive GPU statistics from usage and allocation data.
    """
    if not usage or not allocation:
        return None

    used_bytes = usage.gpu_mem_bytes
    allocated_bytes = allocation.gpu_mem

    if used_bytes is None or allocated_bytes in (None, 0):
        return None

    pct = round((used_bytes / allocated_bytes) * 100, 2)
    return {
        "used_bytes": used_bytes,
        "used_formatted": format_bytes(used_bytes),
        "allocated_bytes": allocated_bytes,
        "allocated_formatted": format_bytes(allocated_bytes),
        "pct": pct,
    }


def _format_mapping(
    raw: dict[str, int | float | None],
    formatters: dict[str, Callable[[int], str | None]],
) -> dict[str, int | float | str | None]:
    out: dict[str, int | float | str | None] = dict(raw)
    for k, fmt in formatters.items():
        v = out.get(k)
        if v is not None:
            out[k] = fmt(int(v))
    return out


# API Endpoint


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


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job(job_id: str, db: Session = Depends(get_db)):
    """
    Delete a job by ID.
    Returns 204 if deleted, 404 if not found.
    """
    deleted = crud.delete_job(db, job_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Job not found")
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/recent")
def list_recent_jobs(limit: int = Query(5, ge=1, le=10), db: Session = Depends(get_db)):
    """
    List recently uploaded jobs with stats.

    Args:
        limit: number of jobs to return (1-10, default 5).

    Returns:
        A list of dictionaries containing the jobs' stats.
    """
    jobs = crud.get_recent_jobs(db, limit=limit)
    recents = []
    for j in jobs:
        a = j.allocation
        if not a:
            ncpus = mem_fmt = walltime_fmt = None
        else:
            ncpus = a.ncpus
            mem_fmt = format_bytes(a.mem_bytes)
            walltime_fmt = format_seconds(a.walltime_seconds)

        recents.append(
            {
                "id": j.job_id,
                "info": {
                    "job_name": j.report_name,
                    "project": j.project,
                    "resources": {
                        "ncpus": ncpus,
                        "mem_bytes": mem_fmt,
                        "walltime_seconds": walltime_fmt,
                    },
                    "upload_time": j.record_inserted_time,  #  ISO-8601
                    "status": get_job_state_description(cast(str | None, j.job_state))[
                        "description"
                    ],
                    "overall_level": get_job_optimization(str(j.job_id), db=db)[
                        "overall_level"
                    ],
                },
            }
        )

    return recents


# TODO:
# After persisting the waste level, refactor the pagination on the DB side,
# especially when we want to implement multiple sort orders.


@router.get("")
def list_jobs(
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1, description="curr page number"),
    limit: int = Query(10, ge=1, le=15, description="items per page (max 15)"),
    sort: Literal["newest", "oldest", "level_desc", "level_asc"] = Query("newest"),
    level: str | None = Query(
        None,
        description="comma-separated waste level filters: low, medium, high",
    ),
    project: str | None = Query(None, description="filter by project"),
    project_name: str | None = Query(None, description="filter by project name"),
    owner: str | None = Query(None, description="filter by job owner"),
    script: str | None = Query(None, description="filter by script"),
    queue: str | None = Query(None, description="filter by queue type"),
    search: str | None = Query(None, description="search across job ids and project names, projects, scripts, queues and owner"),
):
    """
    Paginated, filterable job listings with sorting.
    """

    # Fetch base dataset with DB side filters and sorting
    rows = crud.get_jobs(
        db,
        sort=sort,
        project=project,
        project_name=project_name,
        owner=owner,
        script=script,
        queue=queue,
        search=search,
    )

    items: list[dict[str, Any]] = []
    for j in rows:
        a = j.allocation
        u = j.usage

        # Compute waste level
        if a and u:
            cpu_pct = cpu_waste_pct(a.ncpus, u.walltime_seconds, u.cput_seconds)
            mem_pct = memory_waste_pct(a.mem_bytes, u.mem_bytes)
            wall_pct = walltime_waste_pct(a.walltime_seconds, u.walltime_seconds)
            fs_pct = fs_waste_pct(a.jobfs_bytes, u.jobfs_bytes)

            valid_pcts = [
                p for p in [cpu_pct, mem_pct, wall_pct, fs_pct] if p is not None
            ]
            avg_waste = (
                round(sum(valid_pcts) / len(valid_pcts), 1) if valid_pcts else None
            )
            level_descrip = classify_waste_level(avg_waste)
        else:
            level_descrip = "Unknown"

        items.append(
            {
                "jobId": j.job_id,
                "project_name": j.report_name,
                "project": j.project,
                "job_script": j.job_script,
                "upload_time": j.record_inserted_time,
                "start_time": j.stime,
                "queue": j.queue,
                "job_owner": j.job_owner,
                "overall_waste_level": level_descrip,
                "status": get_job_state_description(cast(str | None, j.job_state))[
                    "description"
                ],
            }
        )

    # Indicate the specific sorting and provided filters
    applied_filters: dict[str, Any] = {"sort": sort}
    if search:
        applied_filters["search"] = search
    if project:
        applied_filters["project"] = project
    if project_name:
        applied_filters["project_name"] = project_name
    if owner:
        applied_filters["owner"] = owner
    if script:
        applied_filters["script"] = script
    if queue:
        applied_filters["queue"] = queue

    # Apply overall_waste_level filter
    if level:
        asked_levels = [
            level_.strip().lower()
            for level_ in level.split(",")
            if level_ and level_.strip()
        ]
        if asked_levels:
            items = [
                it
                for it in items
                if (it["overall_waste_level"].lower()) in asked_levels
            ]
            # Indicate the specific waste level filters
            applied_filters["overall_waste_level"] = [
                w.capitalize() for w in asked_levels
            ]

    # Sort by overall waste level
    if sort in ("level_desc", "level_asc"):
        if sort == "level_desc":
            order = {"High": 0, "Medium": 1, "Low": 2, "Unknown": 3}
        else:  # level_asc
            order = {"Low": 0, "Medium": 1, "High": 2, "Unknown": 3}

        items.sort(
            key=lambda it: order.get(it["overall_waste_level"],3)
        )

    # Pagination 
    total_items = len(items)
    total_pages = (total_items + limit - 1) // limit
    start = (page - 1) * limit
    end = start + limit
    page_items = items[start:end]

    return {
        "jobs": page_items,
        "pagination": {
            "currentPage": page,
            "totalPages": total_pages,
            "totalItems": total_items,
            "itemsPerPage": limit,
            "hasNext": end < total_items,
            "hasPrevious": page > 1,
        },
        "appliedFilters": applied_filters,
    }
