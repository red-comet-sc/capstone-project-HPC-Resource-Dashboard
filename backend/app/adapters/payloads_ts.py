import json
from datetime import datetime, timezone
from typing import Iterable, List, Literal, Tuple

from app.adapters.payloads import _to_bytes
from app.schemas.jobs_ts import (
    GpuSnapshotCreatePayload,
    SnapshotCreatePayload,
    UsageLineIn,
)

# Default unit is MiB since the data seems to come from nvidia-smi.
# We can infer that a Tesla V100's 32 GiB of VRAM is correctly represented as 32768 MiB in the logs.
GPU_MEM_UNIT: Literal["KiB", "MiB", "GiB"] = "MiB"


def parse_gpu_log_lines(
    lines: Iterable[str],
    *,
    job_id: str,
) -> Tuple[List[SnapshotCreatePayload], List[GpuSnapshotCreatePayload]]:
    """
    Parse JSONL logs into normalized row objects for two tables.
    NOTE:
    - The job_id must be provided, as it is not available in the raw log file.
    This validation should be handled by the service logic.
    - The gpu_utilization should be converted to a float between 0 and 1.
    An integer percentage like 50 is ambiguous and should be avoided.
    """
    resources: List[SnapshotCreatePayload] = []
    gpus: List[GpuSnapshotCreatePayload] = []

    for raw in lines:
        raw = raw.strip()
        if not raw:
            continue
        data = json.loads(raw)
        usage = UsageLineIn.model_validate(data)

        # transfer from epoch to timestamptz
        observed_at = datetime.fromtimestamp(usage.t, tz=timezone.utc)

        resources.append(
            SnapshotCreatePayload(
                job_id=job_id,
                observed_at=observed_at,
                cpu_pct_sum=usage.cpu_pct_sum,
                rss_bytes_sum=usage.rss_bytes_sum,
                n_procs=usage.n_procs,
            )
        )

        for dev in usage.gpus:
            gpus.append(
                GpuSnapshotCreatePayload(
                    job_id=job_id,
                    observed_at=observed_at,
                    gpu_id=dev.gpu_id,
                    gpu_utilization=float(dev.gpu_utilization) / 100.0
                    if dev.gpu_utilization is not None
                    else None,
                    gpu_memory_used_bytes=(
                        None
                        if dev.gpu_memory_used is None
                        else _to_bytes(f"{dev.gpu_memory_used}{GPU_MEM_UNIT}")
                    ),
                    gpu_memory_total_bytes=(
                        None
                        if dev.gpu_memory_total is None
                        else _to_bytes(f"{dev.gpu_memory_total}{GPU_MEM_UNIT}")
                    ),
                )
            )

    return resources, gpus
