from sqlalchemy import (
    BigInteger,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.orm import relationship

from app.db.base import Base


# The main table for storing core job information
class Job(Base):
    __tablename__ = "jobs"

    # Core Job Identifiers
    job_id = Column(Text, primary_key=True, comment="Unique job identifier.")
    job_script = Column(String, comment="Name of the job script")
    report_name = Column(String, comment="Name of the report")
    job_owner = Column(String, index=True, comment="Owner of the job")
    project = Column(String, comment="Project associated with the job")
    group = Column(String, comment="Group associated with the job")

    # State and Execution Details
    job_state = Column(
        String(1),
        nullable=False,
        comment="Job state (e.g., R for Running, Q for Queued)",
    )
    queue = Column(String, comment="Queue the job was submitted to")
    server = Column(String, comment="PBS server that managed the job")

    # Paths
    output_path = Column(Text, comment="Path to the standard output file")
    error_path = Column(Text, comment="Path to the standard error file")

    # Timestamps
    ctime = Column(DateTime, comment="Creation time of the job")
    qtime = Column(DateTime, comment="Time the job was queued")
    stime = Column(DateTime, comment="Time the job started execution")
    etime = Column(DateTime, comment="End time of the job")
    mtime = Column(DateTime, comment="Last modification time of the job")

    # Upload timestamp
    record_inserted_time = Column(
        DateTime(timezone=True),
        server_default=func.now(),  # use server time
        nullable=False,
        index=True,
        comment="Insertion time in database",
    )

    # Relationships
    allocation = relationship(
        "ResourceAllocation",
        back_populates="job",
        uselist=False,
        cascade="all, delete-orphan",
        passive_deletes=True,
    )

    usage = relationship(
        "ResourceUsage",
        back_populates="job",
        uselist=False,
        cascade="all, delete-orphan",
        passive_deletes=True,
    )

    resource_snapshots = relationship(
        "JobResourceSnapshot",
        back_populates="job",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )

    gpu_snapshots = relationship(
        "JobGpuSnapshot",
        back_populates="job",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )


class ResourceAllocation(Base):
    """
    Represents the resources requested by a job at submission time.
    These values are fixed for the duration of the job.
    """

    __tablename__ = "resource_allocations"

    job_id = Column(
        Text,
        ForeignKey("jobs.job_id", ondelete="CASCADE"),
        primary_key=True,
    )

    # Resource Requests
    ncpus = Column(Integer, comment="Number of requested CPU cores")
    mem_bytes = Column(BigInteger, comment="Requested memory in bytes")
    jobfs_bytes = Column(BigInteger, comment="Requested JobFS space in bytes")
    walltime_seconds = Column(Integer, comment="Requested walltime in seconds")
    # GPU related
    gpu_mem = Column(BigInteger, comment="Allocated gpu memory")
    ngpus = Column(Integer, comment="Number of allocated GPU cores")

    # Configuration Details
    storage = Column(
        Text, comment="Accessible storage systems (e.g., gdata/jt48+gdata/xp65)"
    )

    # Relationship
    job = relationship(
        "Job",
        back_populates="allocation",
    )


class ResourceUsage(Base):
    """
    Represents the actual resources consumed by a job at the time of the snapshot.
    These values reflect the job's real-world consumption.
    """

    __tablename__ = "resource_usages"

    job_id = Column(
        Text,
        ForeignKey("jobs.job_id", ondelete="CASCADE"),
        primary_key=True,
    )

    # Usage Metrics
    ncpus = Column(Integer, comment="Number of CPUs used")
    cpu_percent = Column(Integer, comment="CPU usage percentage")
    cput_seconds = Column(Integer, comment="Total CPU time consumed in seconds")
    mem_bytes = Column(BigInteger, comment="Memory used in bytes")
    vmem_bytes = Column(BigInteger, comment="Virtual memory used in bytes")
    jobfs_bytes = Column(BigInteger, comment="JobFS space used in bytes")
    walltime_seconds = Column(Integer, comment="Elapsed walltime in seconds")
    # Gpu related
    gpu_percent = Column(Integer, comment="CPU usage percentage")
    gpu_mem_bytes = Column(BigInteger, comment="GPU Memory used in bytes")

    # Relationship
    job = relationship(
        "Job",
        back_populates="usage",
    )
