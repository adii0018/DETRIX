"""Health and Readiness API Routes for DETRIX.

Provides:
- GET /health: Deep operational health checking of MongoDB & TigerGraph
- GET /health/live: Basic liveness probe
- GET /health/ready: Readiness probe confirming core subsystem availability
"""

import asyncio
from datetime import datetime, timezone
from fastapi import APIRouter, status
from fastapi.responses import JSONResponse

from app.core.config import get_settings
from app.db.mongo_client import check_mongo_health
from app.db.tigergraph_client import get_tigergraph_client
from app.schemas.health_schema import HealthResponse

router = APIRouter(tags=["Health & Diagnostics"])


@router.get(
    "/health",
    response_model=HealthResponse,
    summary="Subsystem Health Diagnostic",
    description="Asynchronously probes MongoDB and TigerGraph connections, measuring latencies and reporting mode.",
)
async def get_health() -> JSONResponse:
    """Execute concurrent health probes for MongoDB and TigerGraph."""
    settings = get_settings()
    tg_client = get_tigergraph_client()

    # Concurrent ping checks
    mongo_health, tg_health = await asyncio.gather(
        check_mongo_health(),
        tg_client.check_health(),
    )

    components = {
        "mongodb": mongo_health,
        "tigergraph": tg_health,
    }

    # Determine aggregated health status
    overall_status = "healthy"
    status_code = status.HTTP_200_OK

    if any(c.status == "unhealthy" for c in components.values()):
        overall_status = "unhealthy"
        status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    elif any(c.status == "degraded" for c in components.values()):
        overall_status = "degraded"
        status_code = status.HTTP_200_OK

    response_payload = HealthResponse(
        status=overall_status,
        version="1.0.0",
        environment=settings.ENV,
        demo_mode=settings.DEMO_MODE,
        timestamp=datetime.now(timezone.utc),
        components=components,
    )

    return JSONResponse(
        status_code=status_code,
        content=response_payload.model_dump(mode="json"),
    )


@router.get("/health/live", summary="Liveness Probe")
async def liveness_check() -> dict:
    """Kubernetes liveness probe indicating process is active."""
    return {"status": "alive", "timestamp": datetime.now(timezone.utc).isoformat()}


@router.get("/health/ready", summary="Readiness Probe")
async def readiness_check() -> JSONResponse:
    """Readiness probe indicating if the application can accept traffic."""
    settings = get_settings()
    tg_client = get_tigergraph_client()

    mongo_health, tg_health = await asyncio.gather(
        check_mongo_health(),
        tg_client.check_health(),
    )

    # In DEMO_MODE, degraded services are acceptable for readiness
    is_ready = True
    if not settings.DEMO_MODE:
        if mongo_health.status == "unhealthy" or tg_health.status == "unhealthy":
            is_ready = False

    if is_ready:
        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content={
                "status": "ready",
                "demo_mode": settings.DEMO_MODE,
                "mongodb": mongo_health.status,
                "tigergraph": tg_health.status,
            },
        )

    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={
            "status": "not_ready",
            "mongodb": mongo_health.status,
            "tigergraph": tg_health.status,
        },
    )
