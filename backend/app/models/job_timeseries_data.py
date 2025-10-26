from sqlalchemy import (
    BigInteger,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    and_
)
from sqlalchemy.orm import relationship

from app.db.base import Base


class JobResourceSnapshot(Base):
    """Resource usage snapshot for a job."""

    __tablename__ = "job_resource_snapshots"

    job_id = Column(
        String,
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
        BigInteger, nullable=True, comment="Total RSS memory in bytes across processes"
    )
    n_procs = Column(Integer, nullable=True, comment="Number of processes sampled")

    job = relationship("Job", back_populates="resource_snapshots")

    # Manually defined ORM relationship(primaryjoin+foreign_keys), 
    # since a database-level ForeignKeyConstraint 
    # is not supported between two hypertables.
    # Use lambda to avoid NameError from declaration order.
    gpu_snapshots = relationship(
        "JobGpuSnapshot",
        primaryjoin=lambda: and_(
            JobResourceSnapshot.job_id == JobGpuSnapshot.job_id,
            JobResourceSnapshot.observed_at == JobGpuSnapshot.observed_at,
        ),
        foreign_keys=lambda: [JobGpuSnapshot.job_id, JobGpuSnapshot.observed_at],
        back_populates="resource_snapshot",
        cascade="all, delete-orphan",
        single_parent=True,
    )


class JobGpuSnapshot(Base):
    """GPU metrics snapshot."""

    __tablename__ = "job_gpu_snapshots"

    job_id = Column(
        String,
        ForeignKey("jobs.job_id", ondelete="CASCADE"),
        nullable=False,
        primary_key=True,
    )
    observed_at = Column(DateTime(timezone=True), nullable=False, primary_key=True)
    gpu_id = Column(
        Integer, nullable=False, primary_key=True, comment="Index of nvidia-smi"
    )
    gpu_utilization = Column(
        Float, nullable=True, comment="Current GPU utilization percentage"
    )
    gpu_memory_used_bytes = Column(
        BigInteger, nullable=True, comment="Used GPU memory in bytes"
    )
    gpu_memory_total_bytes = Column(
        BigInteger, nullable=True, comment="Total GPU memory in bytes"
    )

    # direct relation to metadata
    job = relationship(
        "Job",
        primaryjoin="Job.job_id==JobGpuSnapshot.job_id",
    )

    resource_snapshot = relationship(
        "JobResourceSnapshot",
        primaryjoin=lambda: and_(
            JobGpuSnapshot.job_id == JobResourceSnapshot.job_id,
            JobGpuSnapshot.observed_at == JobResourceSnapshot.observed_at,
        ),
        foreign_keys=lambda: [JobGpuSnapshot.job_id, JobGpuSnapshot.observed_at],
        back_populates="gpu_snapshots",
    )
