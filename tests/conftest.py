"""Pytest test fixtures and configuration for DETRIX."""

import os
import sys
from pathlib import Path
from typing import AsyncGenerator

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient

# Add backend directory to sys.path
backend_path = Path(__file__).resolve().parent.parent / "backend"
if str(backend_path) not in sys.path:
    sys.path.insert(0, str(backend_path))

# Set test environment variables before importing app
os.environ["ENV"] = "test"
os.environ["DEMO_MODE"] = "true"
os.environ["DEBUG"] = "true"
os.environ["MONGODB_URL"] = "mongodb://localhost:27017"
os.environ["MONGODB_DB_NAME"] = "detrix_test"
os.environ["MONGODB_TIMEOUT_MS"] = "200"
os.environ["TIGERGRAPH_TIMEOUT_SECONDS"] = "1"
os.environ["TIGERGRAPH_MAX_RETRIES"] = "2"

from app.core.config import get_settings
from app.db.mongo_client import close_mongo_connection
from app.main import app


@pytest.fixture(autouse=True)
def reset_settings_cache():
    """Clear settings lru_cache between tests."""
    get_settings.cache_clear()
    yield
    get_settings.cache_clear()


@pytest_asyncio.fixture(autouse=True)
async def cleanup_connections():
    """Ensure MongoDB connection pools are closed cleanly."""
    yield
    await close_mongo_connection()


@pytest_asyncio.fixture
async def async_client() -> AsyncGenerator[AsyncClient, None]:
    """Provide an asynchronous HTTP client for testing FastAPI routes."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        yield client
