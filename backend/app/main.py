from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import job, memory, optimization, upload, waste, cpu, gpu, per_gpu, heatmap

app = FastAPI(title="HPC Dashboard API")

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
app.include_router(cpu.router)
app.include_router(gpu.router)
app.include_router(per_gpu.router)
app.include_router(heatmap.router)


# Test
@app.get("/health")
def health():
    return {"status": "ok"}
