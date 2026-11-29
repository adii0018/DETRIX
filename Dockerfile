# ==============================================================================
# DETRIX Agentic Fraud Investigation Platform - Production Dockerfile
# ==============================================================================

FROM python:3.11-slim AS base

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    PYTHONPATH=/app/backend

WORKDIR /app

# Install system dependencies needed for native extensions & healthchecks
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    build-essential \
    libffi-dev \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY backend/requirements.txt /app/backend/requirements.txt
RUN pip install --no-cache-dir -r /app/backend/requirements.txt

# Copy backend application, GSQL queries, and administrative scripts
COPY backend/ /app/backend/
COPY gsql/ /app/gsql/
COPY scripts/ /app/scripts/

# Create non-root execution user for least-privilege security
RUN groupadd -r detrix && useradd -r -g detrix -d /app -s /sbin/nologin detrix && \
    mkdir -p /app/chroma_db && chown -R detrix:detrix /app

USER detrix

# Expose HTTP API Port
EXPOSE 8000

# Docker Healthcheck targeting the liveness probe
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD curl -f http://localhost:${PORT:-8000}/health/live || exit 1

# Launch production ASGI server (respects Render's injected $PORT)
WORKDIR /app/backend
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers ${WORKERS:-2}"]
