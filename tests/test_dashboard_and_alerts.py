"""Tests for Pending Alerts Queue and Dashboard KPIs."""

import pytest
from httpx import AsyncClient

from app.api.routes_cases import _cases_store
from app.core.security import UserRole, create_access_token


@pytest.fixture
def analyst_headers():
    token = create_access_token("u1", "analyst@detrix.ai", UserRole.FRAUD_ANALYST_L1.value)
    return {"Authorization": f"Bearer {token}"}


@pytest.mark.asyncio
async def test_pending_alerts_endpoint(async_client: AsyncClient, analyst_headers):
    """Verify GET /api/v1/alerts returns uninvestigated alerts queue."""
    res = await async_client.get("/api/v1/alerts", headers=analyst_headers)
    assert res.status_code == 200
    alerts = res.json()
    assert len(alerts) >= 4
    first_alert = alerts[0]
    assert "alert_id" in first_alert
    assert "account_id" in first_alert
    assert "severity" in first_alert
    assert first_alert["status"] == "PENDING"


@pytest.mark.asyncio
async def test_dashboard_kpis_endpoint(async_client: AsyncClient, analyst_headers):
    """Verify GET /api/v1/dashboard/kpis computes live metrics from case store."""
    _cases_store["CASE-KPI-01"] = {
        "_id": "CASE-KPI-01",
        "case_id": "CASE-KPI-01",
        "status": "FROZEN",
        "priority": "CRITICAL",
        "belief": {
            "final_confidence": 0.92,
            "items": [{"name": "ring_membership", "present": True}],
        },
    }
    _cases_store["CASE-KPI-02"] = {
        "_id": "CASE-KPI-02",
        "case_id": "CASE-KPI-02",
        "status": "APPROVED",
        "priority": "LOW",
        "belief": {"final_confidence": 0.12, "items": []},
    }

    res = await async_client.get("/api/v1/dashboard/kpis", headers=analyst_headers)
    assert res.status_code == 200
    kpis = res.json()

    assert kpis["total_cases"] >= 2
    assert kpis["frozen_accounts"] >= 1
    assert kpis["fraud_rings_detected"] >= 1
    assert kpis["average_confidence_score"] > 0.0
    assert "status_distribution" in kpis
