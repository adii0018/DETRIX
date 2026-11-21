"""MongoDB Client and Health Check for DETRIX.

Uses Motor (asyncio driver for MongoDB) to provide connection pooling,
database access, and health verification.
"""

import time
from typing import Optional
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError

from app.core.config import get_settings
from app.core.logging import get_logger
from app.schemas.health_schema import ComponentHealth

logger = get_logger(__name__)

_mongo_client: Optional[AsyncIOMotorClient] = None


def get_mongo_client() -> AsyncIOMotorClient:
    """Retrieve or initialize the active Motor client."""
    global _mongo_client
    if _mongo_client is None:
        settings = get_settings()
        _mongo_client = AsyncIOMotorClient(
            settings.MONGODB_URL,
            serverSelectionTimeoutMS=settings.MONGODB_TIMEOUT_MS,
            connectTimeoutMS=settings.MONGODB_TIMEOUT_MS,
        )
    return _mongo_client


def get_mongo_db() -> AsyncIOMotorDatabase:
    """Retrieve the primary application database."""
    settings = get_settings()
    client = get_mongo_client()
    return client[settings.MONGODB_DB_NAME]


async def close_mongo_connection() -> None:
    """Close the active Motor client connection pool."""
    global _mongo_client
    if _mongo_client is not None:
        logger.info("Closing MongoDB connection pool")
        _mongo_client.close()
        _mongo_client = None


async def check_mongo_health() -> ComponentHealth:
    """Check connectivity and latency to MongoDB."""
    settings = get_settings()
    start_time = time.perf_counter()
    try:
        client = get_mongo_client()
        # Admin ping command tests end-to-end server responsiveness
        await client.admin.command("ping")
        latency_ms = round((time.perf_counter() - start_time) * 1000, 2)
        return ComponentHealth(
            status="healthy",
            latency_ms=latency_ms,
            details={
                "database": settings.MONGODB_DB_NAME,
                "connected": True,
            },
            synthetic=False,
        )
    except (ConnectionFailure, ServerSelectionTimeoutError, Exception) as exc:
        latency_ms = round((time.perf_counter() - start_time) * 1000, 2)
        error_msg = f"MongoDB connection failed: {str(exc)}"
        logger.warning(error_msg, extra={"error": str(exc), "latency_ms": latency_ms})

        if settings.DEMO_MODE:
            return ComponentHealth(
                status="degraded",
                latency_ms=latency_ms,
                details={
                    "database": settings.MONGODB_DB_NAME,
                    "connected": False,
                    "mode": "DEMO_MODE active - mock persistence enabled",
                },
                error=error_msg,
                synthetic=True,
            )

        return ComponentHealth(
            status="unhealthy",
            latency_ms=latency_ms,
            details={"database": settings.MONGODB_DB_NAME, "connected": False},
            error=error_msg,
            synthetic=False,
        )
