"""DETRIX Backend Application Entrypoint.

Agentic Fraud Investigation Platform backend using FastAPI, Motor, pyTigerGraph,
and deterministic Bayesian graph evidence analytics.
"""

import time
import uuid
from contextlib import asynccontextmanager
from typing import AsyncGenerator
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes_health import router as health_router
from app.api.routes_investigate import router as investigate_router
from app.core.config import get_settings
from app.core.logging import get_logger, setup_logging
from app.db.mongo_client import close_mongo_connection
from app.db.tigergraph_client import TigerGraphConnectionError

settings = get_settings()
setup_logging(level="DEBUG" if settings.DEBUG else "INFO", json_output=not settings.DEBUG)
logger = get_logger("detrix.main")


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Manage application startup and shutdown lifecycle hooks."""
    logger.info(
        "Starting DETRIX Backend Engine",
        extra={
            "environment": settings.ENV,
            "demo_mode": settings.DEMO_MODE,
            "api_prefix": settings.API_PREFIX,
        },
    )
    yield
    logger.info("Shutting down DETRIX Backend Engine...")
    await close_mongo_connection()
    logger.info("Shutdown complete.")


app = FastAPI(
    title="DETRIX - Agentic Fraud Investigation API",
    description="Deterministic graph analytics and agentic orchestration for financial fraud detection.",
    version="1.0.0",
    lifespan=lifespan,
    docs_url=f"{settings.API_PREFIX}/docs" if settings.DEBUG else None,
    redoc_url=f"{settings.API_PREFIX}/redoc" if settings.DEBUG else None,
    openapi_url=f"{settings.API_PREFIX}/openapi.json" if settings.DEBUG else None,
)

# CORS Configuration
origins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def request_correlation_middleware(request: Request, call_next):
    """Attach correlation Request-ID and measure request duration."""
    request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))
    start_time = time.perf_counter()

    # Pass request_id down via request state
    request.state.request_id = request_id

    response = await call_next(request)
    duration_ms = round((time.perf_counter() - start_time) * 1000, 2)

    response.headers["X-Request-ID"] = request_id
    response.headers["X-Response-Time-Ms"] = str(duration_ms)

    # Avoid logging health checks to keep logs clean
    if not request.url.path.startswith("/health"):
        logger.info(
            f"{request.method} {request.url.path} responded {response.status_code} in {duration_ms}ms",
            extra={
                "request_id": request_id,
                "method": request.method,
                "path": request.url.path,
                "status_code": response.status_code,
                "duration_ms": duration_ms,
            },
        )

    return response


@app.exception_handler(TigerGraphConnectionError)
async def tigergraph_error_handler(request: Request, exc: TigerGraphConnectionError):
    """Handle TigerGraph connectivity errors adhering to Non-negotiable Rule 3."""
    logger.error("TigerGraph unreachable error", extra={"error": str(exc), "path": request.url.path})
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={
            "error": "TigerGraphUnavailable",
            "message": str(exc),
            "synthetic": False,
            "demo_mode": settings.DEMO_MODE,
        },
    )


# Mount health routers at root and at API_PREFIX
app.include_router(health_router)
app.include_router(health_router, prefix=settings.API_PREFIX)
app.include_router(investigate_router, prefix=settings.API_PREFIX)


@app.get("/", summary="Root Index")
async def root_index() -> dict:
    """Root metadata index."""
    return {
        "service": "DETRIX Agentic Fraud Investigation API",
        "version": "1.0.0",
        "status": "online",
        "demo_mode": settings.DEMO_MODE,
        "docs_url": f"{settings.API_PREFIX}/docs" if settings.DEBUG else None,
        "health_url": "/health",
    }
