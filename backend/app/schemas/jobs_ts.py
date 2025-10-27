from datetime import datetime
from typing import List, Tuple

from pydantic import BaseModel, Field


class GpuLineIn(BaseModel):
    gpu_id: int
    gpu_utilization: int | None = None
    gpu_memory_used: float | int | None = None
    gpu_memory_total: float | int | None = None


class UsageLineIn(BaseModel):
    t: float
    cpu_pct_sum: float | None = None
    rss_bytes_sum: int | None = None
    n_procs: int | None = None
    gpus: List[GpuLineIn] = Field(default_factory=list)


class SnapshotCreatePayload(BaseModel):
    job_id: str
    observed_at: datetime
    cpu_pct_sum: float | None = None
    rss_bytes_sum: int | None = None
    n_procs: int | None = None

    def as_tuple(self) -> Tuple[str, datetime, float | None, int | None, int | None]:
        return (
            self.job_id,
            self.observed_at,
            self.cpu_pct_sum,
            self.rss_bytes_sum,
            self.n_procs,
        )


class GpuSnapshotCreatePayload(BaseModel):
    job_id: str
    observed_at: datetime
    gpu_id: int
    gpu_utilization: float | None = None
    gpu_memory_used_bytes: int | None = None
    gpu_memory_total_bytes: int | None = None

    def as_tuple(
        self,
    ) -> Tuple[str, datetime, int, float | None, int | None, int | None]:
        return (
            self.job_id,
            self.observed_at,
            self.gpu_id,
            self.gpu_utilization,
            self.gpu_memory_used_bytes,
            self.gpu_memory_total_bytes,
        )
