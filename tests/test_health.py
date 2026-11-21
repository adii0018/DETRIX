"""Tests for Health and Readiness Probes."""

from unittest.mock import AsyncMock, patch
import pytest
from httpx import AsyncClient

from app.core.config import get_settings
from app.schemas.health_schema import ComponentHealth


@pytest.mark.asyncio
async def test_health_endpoint_demo_mode(async_client: AsyncClient):
    """Verify /health returns 200 in DEMO_MODE with components reporting degraded/synthetic."""
    response = await async_client.get("/health")
    assert response.status_code == 200
    data = response.json()

    assert "status" in data
    assert data["environment"] == "test"
    assert data["demo_mode"] is True
    assert "timestamp" in data
    assert "components" in data
    assert "mongodb" in data["components"]
    assert "tigergraph" in data["components"]


@pytest.mark.asyncio
async def test_health_live_endpoint(async_client: AsyncClient):
    """Verify /health/live returns 200 alive."""
    response = await async_client.get("/health/live")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "alive"


@pytest.mark.asyncio
async def test_health_ready_endpoint_in_demo_mode(async_client: AsyncClient):
    """Verify /health/ready returns 200 ready when DEMO_MODE is active."""
    response = await async_client.get("/health/ready")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ready"
    assert data["demo_mode"] is True


@pytest.mark.asyncio
async def test_health_unhealthy_when_demo_mode_false(async_client: AsyncClient):
    """Verify that when DEMO_MODE is False and dependencies fail, /health returns 503."""
    with patch.object(get_settings(), "DEMO_MODE", False):
        with patch("app.api.routes_health.check_mongo_health") as mock_mongo, \
             patch("app.api.routes_health.get_tigergraph_client") as mock_tg_getter:
            mock_mongo.return_value = ComponentHealth(
                status="unhealthy",
                error="Connection refused",
                details={},
                synthetic=False,
            )
            mock_tg = AsyncMock()
            mock_tg.check_health.return_value = ComponentHealth(
                status="healthy",
                details={},
                synthetic=False,
            )
            mock_tg_getter.return_value = mock_tg

            response = await async_client.get("/health")
            assert response.status_code == 503
            data = response.json()
            assert data["status"] == "unhealthy"
            assert data["components"]["mongodb"]["status"] == "unhealthy"
            assert data["components"]["mongodb"]["synthetic"] is False
