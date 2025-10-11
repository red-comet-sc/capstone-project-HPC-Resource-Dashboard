from fastapi import FastAPI
from app.routers import waste, jobs

app = FastAPI(title="HPC Dashboard API")

app.include_router(waste.router)
app.include_router(jobs.router)

# Test
@app.get("/health")
def health():
    return {"status": "ok"}
