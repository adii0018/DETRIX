"""Unit & Integration Tests for Case Management, HITL Decisions & Freeze Safeties."""

import pytest
from httpx import AsyncClient

from app.api.routes_cases import _cases_store
from app.core.security import UserRole, create_access_token


@pytest.fixture
def auth_headers():
    token_l1 = create_access_token("u_l1", "l1@detrix.ai", UserRole.FRAUD_ANALYST_L1.value)
    token_l2 = create_access_token("u_l2", "l2@detrix.ai", UserRole.SENIOR_INVESTIGATOR_L2.value)
    token_mgr = create_access_token("u_mgr", "mgr@detrix.ai", UserRole.OPS_MANAGER.value)
    return {
        "l1": {"Authorization": f"Bearer {token_l1}"},
        "l2": {"Authorization": f"Bearer {token_l2}"},
        "mgr": {"Authorization": f"Bearer {token_mgr}"},
    }


@pytest.mark.asyncio
async def test_case_list_and_assignment(async_client: AsyncClient, auth_headers):
    """Test listing cases and investigator assignment."""
    case_id = "CASE-HITL-001"
    _cases_store[case_id] = {
        "_id": case_id,
        "case_id": case_id,
        "target_account_id": "ACC_MULE_1",
        "status": "OPEN",
        "priority": "HIGH",
        "decision": {"action": "HOLD_REQUEST_DOCS"},
        "belief": {"final_confidence": 0.58},
    }

    # 1. List cases
    res = await async_client.get("/api/v1/cases", headers=auth_headers["l1"])
    assert res.status_code == 200
    cases = res.json()
    assert any(c["case_id"] == case_id for c in cases)

    # 2. Assign case (L2 or Manager permission)
    assign_payload = {"assignee_id": "u_l1", "assignee_email": "l1@detrix.ai"}
    res_assign = await async_client.post(f"/api/v1/cases/{case_id}/assign", json=assign_payload, headers=auth_headers["l2"])
    assert res_assign.status_code == 200
    assert _cases_store[case_id]["status"] == "INVESTIGATING"


@pytest.mark.asyncio
async def test_hitl_override_safeties(async_client: AsyncClient, auth_headers):
    """Verify override requires L2+ permission and mandatory comment."""
    case_id = "CASE-HITL-002"
    _cases_store[case_id] = {
        "_id": case_id,
        "case_id": case_id,
        "target_account_id": "ACC_CYC_A",
        "status": "PENDING_REVIEW",
        "decision": {"action": "HOLD_REQUEST_DOCS"},
    }

    # Test A: L1 cannot override -> 403
    override_payload = {
        "action": "override",
        "override_action": "FREEZE_ESCALATE",
        "comment": "L1 attempting unauthorized override",
    }
    res_l1 = await async_client.post(f"/api/v1/cases/{case_id}/decision", json=override_payload, headers=auth_headers["l1"])
    assert res_l1.status_code == 403

    # Test B: L2 cannot override WITHOUT mandatory comment -> 400
    no_comment_payload = {
        "action": "override",
        "override_action": "FREEZE_ESCALATE",
        "comment": "",
    }
    res_no_cmt = await async_client.post(f"/api/v1/cases/{case_id}/decision", json=no_comment_payload, headers=auth_headers["l2"])
    assert res_no_cmt.status_code == 400

    # Test C: L2 WITH mandatory comment succeeds -> 200
    valid_override = {
        "action": "override",
        "override_action": "FREEZE_ESCALATE",
        "comment": "Senior investigator confirmed circular money flow topology matches active syndicate",
    }
    res_l2 = await async_client.post(f"/api/v1/cases/{case_id}/decision", json=valid_override, headers=auth_headers["l2"])
    assert res_l2.status_code == 200
    assert _cases_store[case_id]["status"] == "OVERRIDDEN"


@pytest.mark.asyncio
async def test_freeze_execution_rule_5(async_client: AsyncClient, auth_headers):
    """Rule 5: Executing freeze requires separate authorization, confirmation payload, and audit entry."""
    case_id = "CASE-HITL-003"
    _cases_store[case_id] = {
        "_id": case_id,
        "case_id": case_id,
        "target_account_id": "ACC_FRAUD_SHDEV_01",
        "status": "APPROVED",
    }

    # Test A: L1 cannot freeze -> 403
    freeze_payload = {
        "account_id": "ACC_FRAUD_SHDEV_01",
        "reason": "Rooted device farm and active mule drain pattern",
        "confirmed": True,
    }
    res_l1 = await async_client.post(f"/api/v1/cases/{case_id}/freeze", json=freeze_payload, headers=auth_headers["l1"])
    assert res_l1.status_code == 403

    # Test B: L2 without confirmed=true -> 400
    unconfirmed_payload = {
        "account_id": "ACC_FRAUD_SHDEV_01",
        "reason": "Rooted device farm and active mule drain pattern",
        "confirmed": False,
    }
    res_unconf = await async_client.post(f"/api/v1/cases/{case_id}/freeze", json=unconfirmed_payload, headers=auth_headers["l2"])
    assert res_unconf.status_code == 400

    # Test C: L2 with confirmation succeeds -> 200
    res_freeze = await async_client.post(f"/api/v1/cases/{case_id}/freeze", json=freeze_payload, headers=auth_headers["l2"])
    assert res_freeze.status_code == 200
    assert _cases_store[case_id]["status"] == "FROZEN"
    assert "freeze_record" in _cases_store[case_id]
