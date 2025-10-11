from sqlalchemy import (
    Column,
    Integer,
    String,
    BigInteger,
    ForeignKey,
)
from sqlalchemy.orm import relationship
from app.db.base import Base

class ResourceUsage(Base):
    """
    Represents the actual resources consumed by a job at the time of the snapshot.
    These values reflect the job's real-world consumption.
    """

    __tablename__ = "resource_usages"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(String, ForeignKey("jobs.job_id"), nullable=False, unique=True)

    # Usage Metrics
    ncpus = Column(Integer, comment="Number of CPUs used")
    cpu_percent = Column(Integer, comment="CPU usage percentage")
    cput_seconds = Column(Integer, comment="Total CPU time consumed in seconds")
    mem_kb = Column(BigInteger, comment="Memory used in kilobytes")
    vmem_kb = Column(BigInteger, comment="Virtual memory used in kilobytes")
    jobfs_bytes = Column(BigInteger, comment="JobFS space used in bytes")
    walltime_seconds = Column(Integer, comment="Elapsed walltime in seconds")

    # Relationship
    job = relationship("Jobs", back_populates="usage")
