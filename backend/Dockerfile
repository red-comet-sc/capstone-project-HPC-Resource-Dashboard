FROM python:3.14-slim

WORKDIR /app

ENV PYTHONPYCACHEPREFIX=/pycache \
    PYTHONUNBUFFERED=1 

# All dependencies have wheel for now
# RUN apt-get update && apt-get install -y --no-install-recommends \
#     curl build-essential libpq-dev \
#     && rm -rf /var/lib/apt/lists/*

COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

COPY pyproject.toml uv.lock* ./

# Development based on mounting
# COPY . .
# RUN /root/.local/bin/uv sync --frozen --no-install-project
EXPOSE 8000

# Overwritten by compose file
CMD ["uv","run","uvicorn","app.main:app","--host","0.0.0.0","--port","8000"]
