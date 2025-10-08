from fastapi import FastAPI
from app.routers import waste, jobs

app = FastAPI(title="HPC Dashboard API")

app.include_router(waste.router)

# Test
@app.get("/health")
def health():
    return {"status": "ok"}
