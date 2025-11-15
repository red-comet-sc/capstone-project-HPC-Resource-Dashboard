from datetime import datetime
from typing import Any, Dict, Optional

from pydantic import ByteSize, TypeAdapter

from app.schemas.jobs import JobCreatePayload

# NOTE:
# It seems that PBS use kb as kib.
# > pbs_sched.8B
# > .IP "kb\ or\ kw"
# > Kilobytes or kilowords (2 to the 10th, or 1024)
HPC_KB_IS_KIB = True


def _parse_ctime(v: Optional[str]) -> Optional[datetime]:
    """Normalize PBS time strings(ctime/asctime) to datatime."""
    if v is None:
        return None
    s = v.strip()
    if not s:
        return None
    try:
        return datetime.strptime(s, "%a %b %d %H:%M:%S %Y")
    except Exception:
        return None


def _to_seconds(v: Optional[str]) -> Optional[int]:
    """Normalize durations like HH:MM:SS, MM:SS, or digits to seconds."""
    if v is None:
        return None
    s = v.strip()
    if not s:
        return None
    parts = s.split(":")
    try:
        if len(parts) == 3:
            h, m, sec = map(int, parts)
        elif len(parts) == 2:
            h = 0
            m, sec = map(int, parts)
        elif s.isdigit():
            return int(s)
        else:
            return None
    except Exception:
        return None
    return h * 3600 + m * 60 + sec


def _to_int(v: Optional[str]) -> Optional[int]:
    """Convert string to int, allowing empty/null."""
    if v is None:
        return None
    v = v.strip()
    if not v:
        return None
    try:
        return int(v)
    except ValueError:
        return None


def _normalize_unit(value: str) -> str:
    """
    If HPC_KB_IS_KIB is True, map KB/MB/GB/TB -> KiB/MiB/GiB/TiB.
    Otherwise leave decimal units untouched.
    """
    lower = value.lower()
    suffix_map = {
        "kb": ("KiB", "KB"),
        "mb": ("MiB", "MB"),
        "gb": ("GiB", "GB"),
        "tb": ("TiB", "TB"),
    }
    for suffix, (binary_unit, decimal_unit) in suffix_map.items():
        binary_suffix = suffix[0] + "ib"
        # already explicit KiB/MiB...
        if lower.endswith(binary_suffix):
            return value
        if lower.endswith(suffix):
            number = value[: -len(suffix)].strip()
            if not number:
                return value
            unit = binary_unit if HPC_KB_IS_KIB else decimal_unit
            return f"{number}{unit}"
    return value


def _to_bytes(v: Optional[Any]) -> Optional[int]:
    """Convert capacity values to bytes, respecting HPC_KB_IS_KIB flag."""
    if v is None:
        return None
    if isinstance(v, (int, float)):
        return int(v)
    s = str(v).strip()
    if not s:
        return None
    normalized = _normalize_unit(s)
    try:
        adapter = TypeAdapter(ByteSize)
        return int(adapter.validate_python(normalized))
    except Exception:
        return None


def to_payload(snapshot: Dict[str, Any], project_name:str|None) -> JobCreatePayload:
    """Adapter: PBS snapshot -> normalized dict (aligned to JobCreatePayload)"""
    resources_used = snapshot.get("resources_used", {}) or {}
    resource_list = snapshot.get("Resource_List", {}) or {}


    job: Dict[str, Any] = {
        "job_script": snapshot.get("Job_Name"),
        "report_name": project_name,
        "job_owner": snapshot.get("Job_Owner"),
        "project": snapshot.get("project"),
        "group": snapshot.get("group_list"),
        "job_state": snapshot.get("job_state"),
        "queue": snapshot.get("queue"),
        "server": snapshot.get("server"),
        "output_path": snapshot.get("Output_Path"),
        "error_path": snapshot.get("Error_Path"),
        "ctime": _parse_ctime(snapshot.get("ctime")),
        "qtime": _parse_ctime(snapshot.get("qtime")),
        "stime": _parse_ctime(snapshot.get("stime")),
        "etime": _parse_ctime(snapshot.get("etime")),
        "mtime": _parse_ctime(snapshot.get("mtime")),
    }

    allocation: Optional[Dict[str, Any]] = None
    if resource_list:
        allocation = {
            "ncpus": _to_int(resource_list.get("ncpus")),
            "mem_bytes": _to_bytes(resource_list.get("mem")),
            "jobfs_bytes": _to_bytes(resource_list.get("jobfs")),
            "walltime_seconds": _to_seconds(resource_list.get("walltime")),
            "storage": resource_list.get("storage"),
            # GPU allocation
            "ngpus": _to_int(resource_list.get("ngpus")),
            "gpu_mem": _to_bytes(resource_list.get("gpumem")),
        }
        if not any(v is not None for v in allocation.values()):
            allocation = None

    usage: Optional[Dict[str, Any]] = None
    if resources_used:
        usage = {
            "ncpus": _to_int(resources_used.get("ncpus")),
            "cpu_percent": _to_int(resources_used.get("cpupercent")),
            "cput_seconds": _to_seconds(resources_used.get("cput")),
            "mem_bytes": _to_bytes(resources_used.get("mem")),
            "vmem_bytes": _to_bytes(resources_used.get("vmem")),
            "jobfs_bytes": _to_bytes(resources_used.get("jobfs")),
            "walltime_seconds": _to_seconds(resources_used.get("walltime")),
            # GPU usage
            "gpu_percent": _to_int(resources_used.get("gpupercent")),
            "gpu_mem_bytes": _to_bytes(resources_used.get("gpumem")),
        }
        if not any(v is not None for v in usage.values()):
            usage = None

    job_id_val = snapshot.get("Job Id")
    if not isinstance(job_id_val, str) or not job_id_val:
        raise ValueError(
            "Job Id is required in snapshot and must be a non-empty string"
        )

    normalized = {
        "job_id": job_id_val,
        "job": job,
        "allocation": allocation,
        "usage": usage,
    }
    return JobCreatePayload.model_validate(normalized)
