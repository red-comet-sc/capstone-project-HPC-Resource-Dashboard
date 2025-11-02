from typing import Any, List, Dict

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


@router.get("/{job_id}/gpu-timeseries/per-gpu")
def get_gpu_timeseries_per_gpu(job_id: str, db: Session = Depends(get_db)):
    """
    Return per-GPU utilization timeseries for a job, with each gpu_id capped
    to <= 100 points via uniform downsampling.
    """
    points = crud.get_job_gpu_timeseries_per_gpu(db, job_id)

    # Group by gpu_id
    groups: Dict[int, List[dict[str, Any]]]= {}
    for p in points:
        gid = int(p.get("gpu_id"))
        groups.setdefault(gid, []).append(p)

    # Downsample each group independently
    sampled_groups: Dict[int, List[dict[str, Any]]] = {
        gid: _downsample_uniform(items, max_points=100) for gid, items in groups.items()
    }

    # Flatten and sort by observed_at then gpu_id for stability
    flattened: List[dict[str, Any]] = [pt for items in sampled_groups.values() for pt in items]
    flattened.sort(key=lambda x: (x.get("observed_at"), x.get("gpu_id")))
    return flattened

