from sqlalchemy import (
    BigInteger,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    Text,
    and_,
)
from sqlalchemy.orm import foreign, relationship

from app.db.base import Base


class JobResourceSnapshot(Base):
    """Resource usage snapshot for a job."""

    __tablename__ = "job_resource_snapshots"

    job_id = Column(
        Text,
        ForeignKey("jobs.job_id", ondelete="CASCADE"),
        nullable=False,
        primary_key=True,
    )
    observed_at = Column(DateTime(timezone=True), nullable=False, primary_key=True)
    cpu_pct_sum = Column(
        Float,
        nullable=True,
        comment="Sum of CPU usage percentage across processes since last call",
    )
    rss_bytes_sum = Column(
        BigInteger,
        nullable=True,
        comment="Total RSS memory in bytes across processes",
    )
    n_procs = Column(
        Integer,
        nullable=True,
        comment="Number of processes sampled",
    )

    job = relationship(
        "Job",
        back_populates="resource_snapshots",
    )

    # Define the ORM foreign key relationship for easier querying.
    gpu_snapshots = relationship(
        "JobGpuSnapshot",
        primaryjoin=lambda: and_(
            JobResourceSnapshot.job_id == foreign(JobGpuSnapshot.job_id),
            JobResourceSnapshot.observed_at == foreign(JobGpuSnapshot.observed_at),
        ),
        viewonly=True,
    )


class JobGpuSnapshot(Base):
    """GPU metrics snapshot."""

    __tablename__ = "job_gpu_snapshots"

    job_id = Column(
        Text,
        ForeignKey("jobs.job_id", ondelete="CASCADE"),
        nullable=False,
        primary_key=True,
    )
    observed_at = Column(DateTime(timezone=True), nullable=False, primary_key=True)
    gpu_id = Column(
        Integer,
        nullable=False,
        primary_key=True,
        comment="Index of nvidia-smi",
    )
    gpu_utilization = Column(
        Float,
        nullable=True,
        comment="Current GPU utilization percentage",
    )
    gpu_memory_used_bytes = Column(
        BigInteger,
        nullable=True,
        comment="Used GPU memory in bytes",
    )
    gpu_memory_total_bytes = Column(
        BigInteger,
        nullable=True,
        comment="Total GPU memory in bytes",
    )

    # direct relation to metadata
    job = relationship(
        "Job",
        back_populates="gpu_snapshots",
    )

    resource_snapshot = relationship(
        "JobResourceSnapshot",
        primaryjoin=lambda: and_(
            foreign(JobGpuSnapshot.job_id) == JobResourceSnapshot.job_id,
            foreign(JobGpuSnapshot.observed_at) == JobResourceSnapshot.observed_at,
        ),
        viewonly=True,
    )
