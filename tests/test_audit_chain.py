"""Unit & Tamper-Detection Tests for Append-Only Hash-Chained Audit Trail (Rule 9)."""

import pytest
from app.services.audit import AuditService, GENESIS_HASH


@pytest.mark.asyncio
async def test_audit_hash_chain_creation_and_integrity():
    """Verify monotonic sequence and SHA-256 hash pointer linkage."""
    audit = AuditService()

    e1 = await audit.record_event(
        actor_id="u1",
        actor_email="l1@detrix.ai",
        actor_role="FRAUD_ANALYST_L1",
        action="INVESTIGATION_STARTED",
        case_id="CASE-AUD-01",
    )
    e2 = await audit.record_event(
        actor_id="u2",
        actor_email="l2@detrix.ai",
        actor_role="SENIOR_INVESTIGATOR_L2",
        action="RECOMMENDATION_OVERRIDDEN",
        case_id="CASE-AUD-01",
        comment="Overrode to FREEZE based on ring evidence",
    )
    e3 = await audit.record_event(
        actor_id="u2",
        actor_email="l2@detrix.ai",
        actor_role="SENIOR_INVESTIGATOR_L2",
        action="ACCOUNT_FREEZE_EXECUTED",
        case_id="CASE-AUD-01",
        comment="Confirmed freeze",
    )

    # 1. Sequence checks
    assert e1.seq == 1
    assert e2.seq == 2
    assert e3.seq == 3

    # 2. Hash chaining links
    assert e1.prev_hash == GENESIS_HASH
    assert e2.prev_hash == e1.entry_hash
    assert e3.prev_hash == e2.entry_hash

    # 3. Integrity validation on clean chain
    verification = audit.verify_chain_integrity()
    assert verification.valid is True
    assert verification.total_entries == 3


@pytest.mark.asyncio
async def test_audit_tamper_detection_rule_9():
    """Rule 9: Modifying any recorded attribute breaks the hash chain and is immediately flagged."""
    audit = AuditService()

    await audit.record_event("u1", "l1@detrix.ai", "FRAUD_ANALYST_L1", "ACTION_1", "CASE-01")
    await audit.record_event("u2", "l2@detrix.ai", "SENIOR_INVESTIGATOR_L2", "ACTION_2", "CASE-01", comment="Original Comment")
    await audit.record_event("u2", "l2@detrix.ai", "SENIOR_INVESTIGATOR_L2", "ACTION_3", "CASE-01")

    # Simulate unauthorized database tampering on entry #2
    audit._entries[1].comment = "MALICIOUSLY_ALTERED_COMMENT"

    # Verify integrity detects tampering
    verification = audit.verify_chain_integrity()
    assert verification.valid is False
    assert verification.tampered_seq == 2
    assert "Tampering detected at seq 2" in verification.error_detail
