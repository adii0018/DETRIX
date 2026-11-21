"""Unit Tests for Deterministic Bayesian Noisy-OR Engine."""

import pytest
from app.engine.noisy_or import EvidenceInput, compute_noisy_or


def test_noisy_or_no_evidence_equals_prior():
    """When no evidence is present, P(fraud) must exactly equal prior p0."""
    prior = 0.05
    evidence = [
        EvidenceInput(name="shared_device", present=False, weight=0.45),
        EvidenceInput(name="circular_flow", present=False, weight=0.55),
    ]
    breakdown = compute_noisy_or(prior=prior, evidence_items=evidence)

    assert breakdown.prior == 0.05
    assert breakdown.final_confidence == 0.05
    assert all(item.contribution == 0.0 for item in breakdown.items)


def test_noisy_or_single_evidence():
    """Verify formula for single evidence item: P(fraud) = 1 - (1 - p0)*(1 - w*e)."""
    prior = 0.05
    # w = 0.40, e = 1
    # P = 1 - (1 - 0.05) * (1 - 0.40) = 1 - 0.95 * 0.60 = 1 - 0.57 = 0.43
    evidence = [
        EvidenceInput(name="ring_membership", present=True, weight=0.40),
    ]
    breakdown = compute_noisy_or(prior=prior, evidence_items=evidence)

    assert breakdown.final_confidence == 0.43
    assert breakdown.items[0].contribution == round(0.43 - 0.05, 4)


def test_noisy_or_multiple_evidence_monotonic_increase():
    """Fraud probability must increase monotonically as more independent evidence is observed."""
    prior = 0.05
    items = [
        EvidenceInput(name="shared_ip", present=True, weight=0.30),
        EvidenceInput(name="shared_device", present=True, weight=0.45),
        EvidenceInput(name="circular_flow", present=True, weight=0.55),
    ]

    # 1 item: 1 - 0.95 * (1 - 0.3) = 1 - 0.665 = 0.335
    b1 = compute_noisy_or(prior, items[:1])
    # 2 items: 1 - 0.95 * 0.7 * 0.55 = 1 - 0.36575 = 0.6343
    b2 = compute_noisy_or(prior, items[:2])
    # 3 items: 1 - 0.95 * 0.7 * 0.55 * 0.45 = 1 - 0.1645875 = 0.8354
    b3 = compute_noisy_or(prior, items)

    assert b1.final_confidence < b2.final_confidence < b3.final_confidence
    assert b1.final_confidence == 0.335
    assert b2.final_confidence == 0.6342
    assert b3.final_confidence == 0.8354


def test_noisy_or_weight_zero_has_zero_effect():
    """Evidence with weight 0.0 must have zero contribution and leave confidence unchanged."""
    prior = 0.10
    evidence = [
        EvidenceInput(name="noop_signal", present=True, weight=0.0),
    ]
    breakdown = compute_noisy_or(prior, evidence)
    assert breakdown.final_confidence == 0.10
    assert breakdown.items[0].contribution == 0.0


def test_noisy_or_weight_one_yields_certainty():
    """Evidence with weight 1.0 (deterministic cause) present yields P(fraud) = 1.0."""
    prior = 0.05
    evidence = [
        EvidenceInput(name="confirmed_fraud_confession", present=True, weight=1.0),
    ]
    breakdown = compute_noisy_or(prior, evidence)
    assert breakdown.final_confidence == 1.0


def test_noisy_or_invalid_inputs_raise_errors():
    """Engine must reject out-of-bounds priors and weights."""
    # Negative prior
    with pytest.raises(ValueError, match="Prior probability p0 must be in"):
        compute_noisy_or(prior=-0.01, evidence_items=[])

    # Prior >= 1.0
    with pytest.raises(ValueError, match="Prior probability p0 must be in"):
        compute_noisy_or(prior=1.0, evidence_items=[])

    # Weight > 1.0
    with pytest.raises(ValueError):
        compute_noisy_or(
            prior=0.05,
            evidence_items=[{"name": "bad_weight", "present": True, "weight": 1.2}],
        )

    # Weight < 0.0
    with pytest.raises(ValueError):
        compute_noisy_or(
            prior=0.05,
            evidence_items=[{"name": "negative_weight", "present": True, "weight": -0.1}],
        )
