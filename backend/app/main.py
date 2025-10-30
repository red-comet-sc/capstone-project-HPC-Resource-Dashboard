from fastapi import FastAPI
from app.routers import waste, memory, optimization, upload, job
from app.routers.waste import memory_waste_pct
from app.db.base import Base
from app.db.session import engine
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="HPC Dashboard API")

# Event handler to create tables on startup
@app.on_event("startup")
def startup_event():
    """Create database tables on application startup"""
    try:
        Base.metadata.create_all(bind=engine)
        print("✅ Database tables initialized successfully")
    except Exception as e:
        print(f"❌ Error initializing database: {e}")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Add your frontend URLs
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods (GET, POST, etc.)
    allow_headers=["*"],  # Allows all headers
)

app.include_router(waste.router)
app.include_router(memory.router)
app.include_router(optimization.router)
app.include_router(upload.router)
app.include_router(job.router)


# Test
@app.get("/health")
def health():
    return {"status": "ok"}