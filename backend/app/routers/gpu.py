from typing import Any, List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.deps import get_db
from app import crud


router = APIRouter(prefix="/jobs", tags=["gpu"])


def _downsample_uniform(data: List[dict[str, Any]], max_points: int = 100) -> List[dict[str, Any]]:
    """Uniformly downsample a list to at most max_points, keeping endpoints.

    If len(data) <= max_points, return as-is.
    """
    n = len(data)
    if n <= max_points or max_points <= 0:
        return data

    step = (n - 1) / (max_points - 1)
    return [data[int(i * step)] for i in range(max_points)]


@router.get("/{job_id}/gpu-timeseries")
def get_gpu_timeseries(job_id: str, db: Session = Depends(get_db)):
    """
    Return aggregated GPU utilization timeseries (AVG across GPUs per timestamp),
    capped to 100 points via uniform downsampling.
    """
    points = crud.get_job_gpu_timeseries(db, job_id)
    sampled = _downsample_uniform(points, max_points=100)

    for p in sampled:
        value = p.get("gpu_utilization")
        if value is not None:
            p["gpu_utilization"] = value * 100

    return sampled

