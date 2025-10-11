from fastapi import FastAPI
from app.routers import waste, jobs, memory, optimization
from app.routers.waste import memory_waste_pct

app = FastAPI(title="HPC Dashboard API")

app.include_router(waste.router)
app.include_router(jobs.router)
app.include_router(memory.router)
app.include_router(optimization.router)


# Test
@app.get("/health")
def health():
    return {"status": "ok"}
