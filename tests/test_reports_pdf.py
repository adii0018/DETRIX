"""Unit & API Tests for PDF Case Report Generation."""

import pytest
from httpx import AsyncClient

from app.api.routes_cases import _cases_store
from app.core.security import UserRole, create_access_token
from app.services.report_pdf import generate_case_report_pdf


def test_pdf_report_compilation_with_synthetic_watermark():
    """Verify ReportLab compiles full dossier with Bayesian breakdown and watermark."""
    case_data = {
        "case_id": "CASE-PDF-TEST-01",
        "target_account_id": "ACC_MULE_MAIN",
        "status": "APPROVED",
        "synthetic": True,
        "decision": {
            "action": "FREEZE_ESCALATE",
            "decision_summary": "High confidence mule account operating rapid outbound transfers.",
        },
        "belief": {
            "final_confidence": 0.88,
            "items": [
                {"name": "mule_fan_pattern", "present": True, "weight": 0.50, "contribution": 0.42},
                {"name": "shared_device", "present": True, "weight": 0.45, "contribution": 0.38},
            ],
        },
        "missing_information": [
            {"code": "KYC_UNVERIFIED", "severity": "HIGH", "description": "Unverified passport", "remediation_hint": "Request ID"},
        ],
        "conflicting_signals": [],
        "policy_citations": [
            {"id": "POL-AML-001", "title": "Anti-Money Laundering - Mule Patterns", "authority": "FinCEN"},
        ],
        "human_decision": {
            "action": "approve",
            "analyst_email": "investigator@detrix.ai",
            "comment": "Confirmed pattern matching syndicate",
            "timestamp": "2026-11-21T06:00:00Z",
        },
    }

    pdf_bytes = generate_case_report_pdf(case_data)
    assert isinstance(pdf_bytes, bytes)
    assert len(pdf_bytes) > 2000
    assert pdf_bytes.startswith(b"%PDF-")


@pytest.mark.asyncio
async def test_pdf_report_api_endpoint(async_client: AsyncClient):
    """Verify GET /api/v1/cases/{id}/report.pdf streams PDF with appropriate headers."""
    case_id = "CASE-PDF-API-02"
    _cases_store[case_id] = {
        "_id": case_id,
        "case_id": case_id,
        "target_account_id": "ACC_CYC_A",
        "status": "FROZEN",
        "synthetic": True,
        "decision": {"action": "FREEZE_ESCALATE"},
        "belief": {"final_confidence": 0.84, "items": []},
    }

    token = create_access_token("u1", "analyst@detrix.ai", UserRole.FRAUD_ANALYST_L1.value)
    headers = {"Authorization": f"Bearer {token}"}

    res = await async_client.get(f"/api/v1/cases/{case_id}/report.pdf", headers=headers)
    assert res.status_code == 200
    assert res.headers["content-type"] == "application/pdf"
    assert f"filename=\"DETRIX_Investigation_{case_id}.pdf\"" in res.headers["content-disposition"]
    assert res.content.startswith(b"%PDF-")
