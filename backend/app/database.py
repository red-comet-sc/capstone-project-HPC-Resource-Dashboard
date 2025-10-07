import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.engine import URL


load_dotenv()

# --- Database Connection Configuration ---

# The connection string for your PostgreSQL database.
DATABASE_URL = URL.create(
    "postgresql+psycopg",
    username=os.getenv("POSTGRES_USER"),
    password=os.getenv("POSTGRES_PASSWORD"),
    host=os.getenv("PG_HOST", "127.0.0.1"),
    port=int(os.getenv("PG_PORT", "5433")),
    database=os.getenv("POSTGRES_DB"),
)

if not DATABASE_URL:
    raise ValueError(
        "FATAL ERROR: DATABASE_URL environment variable is not set. Please create a .env file."
    )


# --- SQLAlchemy Engine Setup ---

# The 'pool_pre_ping=True' argument helps handle connections that might have
# been dropped by the database server, making the application more resilient.
engine = create_engine(DATABASE_URL, pool_pre_ping=True)

# --- Session Factory ---

# SessionLocal is a "factory" for creating new Session objects.
# A Session is the primary interface for all database operations (CRUD).
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# --- Base for Declarative Models ---

Base = declarative_base()
