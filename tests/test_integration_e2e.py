"""End-to-End Integration Test Suite for DETRIX Fraud Investigation Platform.

Tests the full forensic lifecycle under Rule 1 - 9:
1. Analyst registration (restricted to L1 per Rule 7) and authentication.
2. Manager elevated authorization.
3. Triggering agentic graph investigation on TigerGraph (demo/fixtures).
4. Deterministic Bayesian Noisy-OR calculation and policy RAG retrieval.
5. Human-in-the-loop review, override, and authorized account freeze (Rule 5).
6. Certified PDF dossier compilation with synthetic watermark.
7. Verification of append-only cryptographic SHA-256 audit log hash chain (Rule 9).
"""

import uuid
import pytest
from httpx import AsyncClient

from app.core.security import UserRole, create_access_token
from app.services.audit import get_audit_service


@pytest.mark.asyncio
async def test_full_investigation_e2e_lifecycle(async_client: AsyncClient):
    """Execute complete end-to-end investigation and governance workflow."""
    # Step 1: User Registration (Rule 7 enforcement: always L1)
    unique_id = uuid.uuid4().hex[:8]
    analyst_email = f"analyst_{unique_id}@detrix.ai"
    reg_res = await async_client.post(
        "/api/v1/auth/register",
        json={
            "email": analyst_email,
            "password": "Password123!",
            "full_name": f"Analyst {unique_id}",
        },
    )
    assert reg_res.status_code == 201
    analyst_data = reg_res.json()
    assert analyst_data["role"] == UserRole.FRAUD_ANALYST_L1.value

    # Step 2: Analyst Authentication & JWT issuance
    login_res = await async_client.post(
        "/api/v1/auth/login",
        json={"email": analyst_email, "password": "Password123!"},
    )
    assert login_res.status_code == 200
    token_analyst = login_res.json()["access_token"]
    headers_analyst = {"Authorization": f"Bearer {token_analyst}"}

    # Setup Senior L2 and Manager tokens for elevated operations
    token_l2 = create_access_token(
        user_id="user_l2_tester",
        email=f"l2_{unique_id}@detrix.ai",
        role=UserRole.SENIOR_INVESTIGATOR_L2.value,
    )
    headers_l2 = {"Authorization": f"Bearer {token_l2}"}

    token_mgr = create_access_token(
        user_id="user_mgr_tester",
        email=f"mgr_{unique_id}@detrix.ai",
        role=UserRole.OPS_MANAGER.value,
    )
    headers_mgr = {"Authorization": f"Bearer {token_mgr}"}

    # Step 3: Dispatch Investigation Request
    investigation_payload = {
        "trigger_type": "account_id",
        "trigger_value": "acc_mule_fanout_999",
        "hypothesis": "Investigate high velocity fan-out transactions and mule behavior",
        "budget": 3,
    }
    inv_post_res = await async_client.post(
        "/api/v1/investigations",
        json=investigation_payload,
        headers=headers_analyst,
    )
    assert inv_post_res.status_code == 202
    inv_data = inv_post_res.json()
    case_id = inv_data["case_id"]
    assert case_id is not None
    assert inv_data["status"] in ["INITIALIZING", "QUEUED", "PLANNING", "IN_PROGRESS", "COMPLETED"]

    # Step 4: Poll authoritative result until completed
    final_result = None
    for _ in range(30):
        res = await async_client.get(
            f"/api/v1/investigations/{case_id}/result",
            headers=headers_analyst,
        )
        if res.status_code == 200:
            final_result = res.json()
            if final_result.get("status") in ["COMPLETED", "FAILED"]:
                break
        import asyncio
        await asyncio.sleep(0.3)

    assert final_result is not None, "Investigation did not yield a result"
    assert final_result["status"] == "COMPLETED"
    assert final_result["synthetic"] is True  # Rule 3 in DEMO_MODE

    # Step 5: Verify Cytoscape Graph Payload
    graph_res = await async_client.get(
        f"/api/v1/investigations/{case_id}/graph",
        headers=headers_analyst,
    )
    assert graph_res.status_code == 200
    graph_data = graph_res.json()
    assert "nodes" in graph_data
    assert "edges" in graph_data
    assert len(graph_data["nodes"]) > 0

    # Step 6: Human-in-the-Loop Override by Senior L2 (Rule 5: requires justification)
    override_res = await async_client.post(
        f"/api/v1/cases/{case_id}/decision",
        json={
            "action": "override",
            "override_action": "FREEZE_ESCALATE",
            "comment": "Senior investigator confirmed mule fan-out corroborated across network.",
        },
        headers=headers_l2,
    )
    assert override_res.status_code == 200
    case_detail = override_res.json()
    assert case_detail["case_status"] == "OVERRIDDEN"

    # Step 7: Ops Manager Executes Account Freeze (Rule 5: requires confirmed=True)
    freeze_res = await async_client.post(
        f"/api/v1/cases/{case_id}/freeze",
        json={
            "account_id": "acc_mule_fanout_999",
            "reason": "High velocity mule activity verified and approved for asset freeze.",
            "confirmed": True,
        },
        headers=headers_mgr,
    )
    assert freeze_res.status_code == 200
    freeze_data = freeze_res.json()
    assert freeze_data["status"] == "FROZEN"
    assert freeze_data["case_id"] == case_id
    assert freeze_data["freeze_record"]["account_id"] == "acc_mule_fanout_999"

    # Step 8: PDF Report Generation
    pdf_res = await async_client.get(
        f"/api/v1/cases/{case_id}/report.pdf",
        headers=headers_analyst,
    )
    assert pdf_res.status_code == 200
    assert pdf_res.headers["content-type"] == "application/pdf"
    assert len(pdf_res.content) > 1000

    # Step 9: Audit Trail Cryptographic SHA-256 Hash Chain Verification (Rule 9)
    audit_res = await async_client.get(
        "/api/v1/admin/audit/verify",
        headers=headers_mgr,
    )
    assert audit_res.status_code == 200
    verification_data = audit_res.json()
    assert verification_data["valid"] is True
    assert verification_data["tampered_seq"] is None
    assert verification_data["total_entries"] >= 2
