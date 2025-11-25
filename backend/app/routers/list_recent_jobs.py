from typing import Any, cast

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app import crud
from app.adapters.job_stats import (
    format_bytes,
    format_seconds,
    get_job_state_description,
)
from app.deps import get_db
from app.routers.optimization import get_job_optimization

router = APIRouter(prefix="/jobs", tags=["jobs"])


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

