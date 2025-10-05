import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.declarative import declarative_base

# --- Database Connection Configuration ---

# The connection string for your PostgreSQL database.
DATABASE_URL = os.getenv(
    "DATABASE_URL", "postgresql://postgres:password@localhost:5432/mydatabase"
)

# --- SQLAlchemy Engine Setup ---

# The 'pool_pre_ping=True' argument helps handle connections that might have
# been dropped by the database server, making the application more resilient.
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)

# --- Session Factory ---

# SessionLocal is a "factory" for creating new Session objects.
# A Session is the primary interface for all database operations (CRUD).
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# --- Base for Declarative Models ---

Base = declarative_base()
