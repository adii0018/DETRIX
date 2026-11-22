"""DETRIX Backend Application Entrypoint.

Agentic Fraud Investigation Platform backend using FastAPI, Motor, pyTigerGraph,
and deterministic Bayesian graph evidence analytics.
"""

import time
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import AsyncGenerator
from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.api.routes_admin import router as admin_router
from app.api.routes_alerts import router as alerts_router
from app.api.routes_auth import router as auth_router
from app.api.routes_cases import router as cases_router
from app.api.routes_dashboard import router as dashboard_router
from app.api.routes_health import router as health_router
from app.api.routes_investigate import router as investigate_router
from app.api.routes_reports import router as reports_router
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


OPENAPI_TAGS = [
    {
        "name": "auth",
        "description": "Authentication, Session Management, and Role Provisioning (JWT & Secure Cookies).",
    },
    {
        "name": "cases",
        "description": "Case Lifecycle Management, Analyst Assignments, and Human-in-the-Loop Decisions.",
    },
    {
        "name": "investigate",
        "description": "Autonomous Agentic Orchestration, Real-time SSE Event Streaming, and Graph Queries.",
    },
    {
        "name": "alerts",
        "description": "Incoming Fraud Alert Ingestion and Triage Queue.",
    },
    {
        "name": "reports",
        "description": "Certified Audit-grade PDF Dossier Generation with Chain-of-Evidence Watermarking.",
    },
    {
        "name": "dashboard",
        "description": "Authoritative Real-Time Mongo Analytics and Platform KPIs.",
    },
    {
        "name": "admin",
        "description": "Administrative Controls, User Role Grants, and Cryptographically Audited Bayesian Weight Tuning.",
    },
    {
        "name": "health",
        "description": "System Liveness, Readiness, and Multi-Database Health Diagnostics.",
    },
]

app = FastAPI(
    title="DETRIX - Agentic Fraud Investigation API",
    description="""
# DETRIX Agentic Fraud Investigation Platform API

Autonomous, deterministic, and explainable financial fraud investigation engine.

### Core Architecture & Guarantees:
- **Rule 1 (Strict Determinism)**: The LLM plans queries and articulates findings; pure Python Bayesian Noisy-OR computes risk confidence.
- **Rule 2 (Full Provenance)**: Every discovered evidence item traces directly to real GSQL query executions.
- **Rule 3 (Fail-Safe Connectivity)**: TigerGraph outages trigger strict 503 errors; synthetic fixtures are explicitly tagged with `synthetic: true`.
- **Rule 4 (Authoritative Authorization)**: Granular permission matrix enforced on every protected endpoint via JWT.
- **Rule 5 (Non-Autonomous Escalation)**: Freezing accounts and formal escalation mandate verified human authorization.
- **Rule 7 (Least Privilege Onboarding)**: Public self-registration is strictly restricted to `FRAUD_ANALYST_L1`.
- **Rule 9 (Tamper-Evident Audit Trail)**: Cryptographic SHA-256 hash chaining guarantees immutable forensic history.
    """,
    version="1.0.0",
    lifespan=lifespan,
    openapi_tags=OPENAPI_TAGS,
    docs_url=f"{settings.API_PREFIX}/docs" if settings.DEBUG else None,
    redoc_url=f"{settings.API_PREFIX}/redoc" if settings.DEBUG else None,
    openapi_url=f"{settings.API_PREFIX}/openapi.json" if settings.DEBUG else None,
)

# CORS Configuration for Frontend (Vite / React / Next.js)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["X-Request-ID", "X-Response-Time-Ms"],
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


@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    """Uniform structured format for all HTTP exceptions."""
    request_id = getattr(request.state, "request_id", None)
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": "HTTPException",
            "message": exc.detail if isinstance(exc.detail, str) else "HTTP error",
            "detail": exc.detail,
            "status_code": exc.status_code,
            "request_id": request_id,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
        headers=exc.headers,
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Uniform structured format for request schema validation errors."""
    request_id = getattr(request.state, "request_id", None)
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "error": "ValidationError",
            "message": "Validation failed for request parameters or payload",
            "detail": exc.errors(),
            "status_code": status.HTTP_422_UNPROCESSABLE_ENTITY,
            "request_id": request_id,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
    )


@app.exception_handler(TigerGraphConnectionError)
async def tigergraph_error_handler(request: Request, exc: TigerGraphConnectionError):
    """Handle TigerGraph connectivity errors adhering to Non-negotiable Rule 3."""
    logger.error("TigerGraph unreachable error", extra={"error": str(exc), "path": request.url.path})
    request_id = getattr(request.state, "request_id", None)
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={
            "error": "TigerGraphUnavailable",
            "message": str(exc),
            "detail": str(exc),
            "request_id": request_id,
            "synthetic": False,
            "demo_mode": settings.DEMO_MODE,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
    )


# Mount routers
app.include_router(health_router)
app.include_router(health_router, prefix=settings.API_PREFIX)
app.include_router(auth_router, prefix=settings.API_PREFIX)
app.include_router(cases_router, prefix=settings.API_PREFIX)
app.include_router(alerts_router, prefix=settings.API_PREFIX)
app.include_router(investigate_router, prefix=settings.API_PREFIX)
app.include_router(reports_router, prefix=settings.API_PREFIX)
app.include_router(dashboard_router, prefix=settings.API_PREFIX)
app.include_router(admin_router, prefix=settings.API_PREFIX)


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
