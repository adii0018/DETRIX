"""Unit Tests for Deterministic Decision Engine."""

from app.engine.decision import ActionRecommendation, DecisionConfig, evaluate_decision
from app.engine.evidence import ConflictingSignal, MissingInformation
from app.engine.noisy_or import NoisyOrBreakdown, NoisyOrItemBreakdown


def test_decision_freeze_escalate_on_high_confidence():
    """Confidence >= 0.70 with no high conflicts produces FREEZE_ESCALATE recommendation."""
    belief = NoisyOrBreakdown(
        prior=0.05,
        final_confidence=0.88,
        items=[
            NoisyOrItemBreakdown(name="circular_flow", present=True, weight=0.55, contribution=0.45),
            NoisyOrItemBreakdown(name="mule_fan_pattern", present=True, weight=0.50, contribution=0.38),
        ],
    )
    result = evaluate_decision(belief=belief)

    assert result.action == ActionRecommendation.FREEZE_ESCALATE
    assert result.confidence_score == 0.88
    assert result.requires_human_approval is True
    assert "Recommend account freeze" in result.decision_summary


def test_decision_abstain_on_high_severity_conflict():
    """High severity conflict (e.g. potential ATO) forces deterministic engine to ABSTAIN."""
    belief = NoisyOrBreakdown(
        prior=0.05,
        final_confidence=0.85,
        items=[
            NoisyOrItemBreakdown(name="circular_flow", present=True, weight=0.55, contribution=0.50),
        ],
    )
    conflicts = [
        ConflictingSignal(
            conflict_type="ESTABLISHED_ACCOUNT_SUDDEN_HIGH_RISK",
            description="Established account displaying acute circular money flow.",
            severity="HIGH",
            impact="Suspected Account Takeover (ATO)",
        )
    ]
    result = evaluate_decision(belief=belief, conflicts=conflicts)

    assert result.action == ActionRecommendation.ABSTAIN_HUMAN_REVIEW
    assert "Abstaining from automated recommendation due to severe conflicting signals" in result.decision_summary


def test_decision_abstain_on_critical_missing_info():
    """Critical missing information forces engine to ABSTAIN."""
    belief = NoisyOrBreakdown(
        prior=0.05,
        final_confidence=0.68,
        items=[],
    )
    missing = [
        MissingInformation(
            code="QUERY_TIMEOUT_PARTIAL_GRAPH",
            description="Transaction rail graph query timed out.",
            severity="CRITICAL",
            remediation_hint="Rerun query",
        )
    ]
    result = evaluate_decision(belief=belief, missing_info=missing)

    assert result.action == ActionRecommendation.ABSTAIN_HUMAN_REVIEW


def test_decision_hold_request_docs_on_moderate_confidence_or_kyc_gap():
    """Moderate confidence or high missing KYC yields HOLD_REQUEST_DOCS."""
    belief = NoisyOrBreakdown(
        prior=0.05,
        final_confidence=0.50,
        items=[
            NoisyOrItemBreakdown(name="shared_device", present=True, weight=0.45, contribution=0.45),
        ],
    )
    result = evaluate_decision(belief=belief)

    assert result.action == ActionRecommendation.HOLD_REQUEST_DOCS
    assert "temporary transaction hold and identity document request" in result.decision_summary


def test_decision_clear_monitor_on_low_confidence():
    """Low confidence (< 0.25) with no conflicts or critical missing info yields CLEAR_MONITOR."""
    belief = NoisyOrBreakdown(
        prior=0.05,
        final_confidence=0.12,
        items=[
            NoisyOrItemBreakdown(name="shared_ip", present=True, weight=0.08, contribution=0.07),
        ],
    )
    result = evaluate_decision(belief=belief)

    assert result.action == ActionRecommendation.CLEAR_MONITOR
    assert result.requires_human_approval is True
