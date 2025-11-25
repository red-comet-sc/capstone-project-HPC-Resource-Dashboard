from typing import Any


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

