from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    BigInteger,
    ForeignKey,
)
from sqlalchemy.orm import relationship
from app.db.base import Base


class ResourceAllocation(Base):
    """
    Represents the resources requested by a job at submission time.
    These values are fixed for the duration of the job.
    """
    
    __tablename__ = "resource_allocations"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(String, ForeignKey("jobs.job_id"), nullable=False, unique=True)

    # Resource Requests
    ncpus = Column(Integer, comment="Number of requested CPU cores")
    mem_bytes = Column(BigInteger, comment="Requested memory in bytes")
    jobfs_bytes = Column(BigInteger, comment="Requested JobFS space in bytes")
    walltime_seconds = Column(Integer, comment="Requested walltime in seconds")
    
    # Configuration Details
    storage = Column(Text, comment="Accessible storage systems (e.g., gdata/jt48+gdata/xp65)")

    # Relationship
    job = relationship("Jobs", back_populates="allocation")
