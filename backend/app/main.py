from fastapi import FastAPI
from .routers import waste

app = FastAPI(title="HPC Dashboard API")

app.include_router(waste.router)

# Test
@app.get("/health")
def health():
    return {"status": "ok"}
