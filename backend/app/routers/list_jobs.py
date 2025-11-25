from typing import Any, Literal, cast

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app import crud
from app.adapters.job_stats import get_job_state_description
from app.deps import get_db
from app.routers.waste import (
    classify_waste_level,
    cpu_waste_pct,
    fs_waste_pct,
    memory_waste_pct,
    walltime_waste_pct,
)

router = APIRouter(prefix="/jobs", tags=["jobs"])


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

