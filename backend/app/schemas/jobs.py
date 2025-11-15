from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict, field_validator


class JobDetailIn(BaseModel):
    job_script: str | None = None
    report_name: str | None = None
    job_owner: str | None = None
    project: str | None = None
    group: str | None = None
    # We use this one to show a constraint,
    # more details need to consider
    job_state: str = Field(..., min_length=1, max_length=1)
    queue: str | None = None
    server: str | None = None
    output_path: str | None = None
    error_path: str | None = None
    ctime: datetime | None = None
    qtime: datetime | None = None
    stime: datetime | None = None
    etime: datetime | None = None
    mtime: datetime | None = None

    # Transfer empty string to None
    @field_validator("report_name", mode="after")
    @classmethod
    def _blank_report_name_to_none(cls, v: str | None) -> str | None:
        if v is None:
            return None
        v = v.strip()
        return v or None


class ResourceAllocationIn(BaseModel):
    ncpus: int | None = None
    mem_bytes: int | None = None
    jobfs_bytes: int | None = None
    walltime_seconds: int | None = None
    storage: str | None = None
    # GPU allocation
    ngpus: int | None = None
    gpu_mem: int | None = None


class ResourceUsageIn(BaseModel):
    ncpus: int | None = None
    cpu_percent: int | None = None
    cput_seconds: int | None = None
    mem_bytes: int | None = None
    vmem_bytes: int | None = None
    jobfs_bytes: int | None = None
    walltime_seconds: int | None = None
    # GPU usage
    gpu_percent: int | None = None
    gpu_mem_bytes: int | None = None


class JobCreatePayload(BaseModel):
    job_id: str
    job: JobDetailIn
    allocation: ResourceAllocationIn | None = None
    usage: ResourceUsageIn | None = None


# Response models， same struct for now
# TODO: Align with frontend

class JobDetailOut(JobDetailIn):
    model_config = ConfigDict(from_attributes=True)


class ResourceAllocationOut(ResourceAllocationIn):
    model_config = ConfigDict(from_attributes=True)


class ResourceUsageOut(ResourceUsageIn):
    model_config = ConfigDict(from_attributes=True)


class JobRead(BaseModel):
    job_id: str
    job: JobDetailOut
    allocation: ResourceAllocationOut | None = None
    usage: ResourceUsageOut | None = None
