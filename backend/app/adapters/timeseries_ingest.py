from typing import Any, Iterable, cast

from psycopg import Cursor, sql
from sqlalchemy.orm import Session

from app.schemas.jobs_ts import (
    GpuSnapshotCreatePayload,
    SnapshotCreatePayload,
)

# Column list, used by `COPY ...(list) FROM STDIN` for writting order
# should be same `as as_tuple()` order
RESOURCE_COLUMNS = (
    "job_id",
    "observed_at",
    "cpu_pct_sum",
    "rss_bytes_sum",
    "n_procs",
)

GPU_COLUMNS = (
    "job_id",
    "observed_at",
    "gpu_id",
    "gpu_utilization",
    "gpu_memory_used_bytes",
    "gpu_memory_total_bytes",
)


def copy_timeseries_snapshots(
    session: Session,
    *,
    resources: Iterable[SnapshotCreatePayload] | None = None,
    gpus: Iterable[GpuSnapshotCreatePayload] | None = None,
) -> dict[str, int]:
    """
    Bulk ingest rows into hypertables using psycopg3 COPY.
    Shoule be fast than INSERT.
    Returns a dictionary with the counts of inserted rows.
    TODO: Use a stream ingest instead of materializing the full list to save RAM.
    """

    # Materialize to tuples to keep behavior consistent and allow emptiness checks
    resource_rows = tuple(resources) if resources is not None else tuple()
    gpu_rows = tuple(gpus) if gpus is not None else tuple()
    if not resource_rows and not gpu_rows:
        return {"resources_inserted": 0, "gpus_inserted": 0}

    # Ingest counts for rows
    inserted_resources_sum = 0
    inserted_gpus_sum = 0

    # Use the session managed connection without closing it
    connection = session.connection()

    # Get DBAPI connection
    conn = connection.connection

    # using cursor as context manager
    with cast(Cursor[tuple[Any, ...]], conn.cursor()) as cur:
        if resource_rows:
            inserted_resources_sum = _copy(
                cur,
                table="job_resource_snapshots",
                columns=RESOURCE_COLUMNS,
                rows=(row.as_tuple() for row in resource_rows),
            )

        if gpu_rows:
            inserted_gpus_sum = _copy(
                cur,
                table="job_gpu_snapshots",
                columns=GPU_COLUMNS,
                rows=(row.as_tuple() for row in gpu_rows),
            )

    return {
        "resources_inserted": inserted_resources_sum,
        "gpus_inserted": inserted_gpus_sum,
    }


def _copy(
    cursor: Cursor[tuple[Any, ...]],
    *,
    table: str,
    columns: tuple[str, ...],
    rows: Iterable[tuple[Any, ...]],
) -> int:
    # SQL string composition
    column_list = sql.SQL(", ").join(sql.Identifier(col) for col in columns)
    copy_sql = sql.SQL("COPY {} ({}) FROM STDIN").format(
        sql.Identifier(table),
        column_list,
    )
    count = 0
    with cursor.copy(copy_sql) as copy:
        for row in rows:
            copy.write_row(row)
            count += 1
    return count
