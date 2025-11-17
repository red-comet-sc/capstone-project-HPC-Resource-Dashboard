from typing import Any, List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.deps import get_db
from app import crud


router = APIRouter(prefix="/jobs", tags=["cpu"])


def _downsample_uniform(data: List[dict[str, Any]], max_points: int = 100) -> List[dict[str, Any]]:
    """Uniformly downsample a list to at most max_points, keeping endpoints.

    If len(data) <= max_points, return as-is.
    """
    n = len(data)
    if n <= max_points or max_points <= 0:
        return data

    # Ensure we pick exactly max_points items including first and last
    step = (n - 1) / (max_points - 1)
    return [data[int(i * step)] for i in range(max_points)]


@router.get("/{job_id}/cpu-timeseries")
def get_cpu_timeseries(job_id: str, db: Session = Depends(get_db)):
    """
    Return CPU usage timeseries for a job, capped to 100 points.

    - Reads raw points via crud.get_job_cpu_timeseries
    - If points > 100, uniformly downsample to 100 keeping endpoints
    """
    points = crud.get_job_cpu_timeseries(db, job_id)
    sampled = _downsample_uniform(points, max_points=100)

    for p in sampled:
        value = p.get("cpu_pct_sum")
        if value is not None:
            p["cpu_pct_sum"] = value * 100

    return sampled
