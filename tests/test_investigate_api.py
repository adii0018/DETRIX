"""Integration Tests for Investigation and SSE API Endpoints."""

import asyncio
import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_investigation_api_full_lifecycle(async_client: AsyncClient):
    """Test full API lifecycle: create case -> background execution -> result and graph retrieval."""
    # 1. Create investigation
    create_payload = {
        "trigger_type": "account_id",
        "trigger_value": "ACC_MULE_MAIN",
        "hypothesis": "Rapid fan-in velocity test",
        "budget": 3,
    }
    post_res = await async_client.post("/api/v1/investigations", json=create_payload)
    assert post_res.status_code == 202
    res_data = post_res.json()
    case_id = res_data["case_id"]
    assert case_id.startswith("CASE-")
    assert "/stream" in res_data["stream_url"]

    # Allow background agent to finish execution
    for _ in range(15):
        await asyncio.sleep(0.3)
        check_res = await async_client.get(f"/api/v1/investigations/{case_id}/result")
        if check_res.status_code == 200 and check_res.json().get("status") == "COMPLETED":
            break

    # 2. Verify authoritative result
    result_res = await async_client.get(f"/api/v1/investigations/{case_id}/result")
    assert result_res.status_code == 200
    case_result = result_res.json()

    assert case_result["case_id"] == case_id
    assert case_result["status"] == "COMPLETED"
    assert case_result["decision"] is not None
    assert case_result["decision"]["requires_human_approval"] is True
    assert case_result["belief"]["final_confidence"] > 0.05
    assert len(case_result["policy_citations"]) > 0

    # 3. Verify Cytoscape graph endpoint
    graph_res = await async_client.get(f"/api/v1/investigations/{case_id}/graph")
    assert graph_res.status_code == 200
    graph_data = graph_res.json()
    assert "nodes" in graph_data
    assert "edges" in graph_data
    assert "summary" in graph_data
    assert len(graph_data["nodes"]) > 0


@pytest.mark.asyncio
async def test_investigation_not_found(async_client: AsyncClient):
    """Verify 404 on nonexistent case."""
    res = await async_client.get("/api/v1/investigations/CASE-NONEXISTENT/result")
    assert res.status_code == 404
