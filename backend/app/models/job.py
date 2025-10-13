from sqlalchemy import (
    Column,
    String,
    DateTime,
    Text,
    func,
)
from sqlalchemy.orm import relationship
from app.db.base import Base

# The main table for storing core job information
class Jobs(Base):

    __tablename__ = "jobs"

    # Core Job Identifiers
    job_id = Column(String, primary_key=True, index=True, comment="Unique job identifier.")
    job_script = Column(String, index=True, comment="Name of the job script")
    report_name = Column(String, comment="Name of the report")
    job_owner = Column(String, index=True, comment="Owner of the job")
    project = Column(String, comment="Project associated with the job")
    group = Column(String, comment="Group associated with the job")
    
    # State and Execution Details
    job_state = Column(String(1), nullable=False, comment="Job state (e.g., R for Running, Q for Queued)")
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
    allocation = relationship("ResourceAllocation", back_populates="job", uselist=False, cascade="all, delete-orphan")
    usage = relationship("ResourceUsage", back_populates="job", uselist=False, cascade="all, delete-orphan")

