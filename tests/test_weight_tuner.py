"""Unit Tests for Weight Tuner Governance and Safety Bounds."""

import pytest
from app.engine.weight_tuner import ProposalStatus, WeightTuner


def test_weight_tuner_propose_bounded_delta():
    """Verify weight adjustments are clamped within safety bounds and step limits."""
    tuner = WeightTuner()
    active = tuner.get_active_weights()
    initial_device_wt = active.weights["shared_device"]  # 0.45

    # Request a delta of +0.20 (which exceeds max_step_delta 0.05)
    proposal = tuner.propose_adjustment(
        weight_deltas={"shared_device": 0.20},
        justification="Case #102 confirms synthetic ring participation",
        proposer_id="ANALYST_01",
        proposer_role="FRAUD_ANALYST_L1",
    )

    assert proposal.status == ProposalStatus.PENDING_APPROVAL
    # Delta clamped to max_step_delta (0.05)
    assert proposal.deltas["shared_device"] == 0.05
    assert proposal.proposed_weights["shared_device"] == round(initial_device_wt + 0.05, 4)
    # Active weights must remain untouched before approval!
    assert tuner.get_active_weights().weights["shared_device"] == initial_device_wt


def test_weight_tuner_analyst_cannot_approve():
    """Analysts cannot self-approve weight proposals; requires Manager role."""
    tuner = WeightTuner()
    proposal = tuner.propose_adjustment(
        weight_deltas={"shared_ip": 0.02},
        justification="Routine calibration",
        proposer_id="ANALYST_01",
        proposer_role="FRAUD_ANALYST_L1",
    )

    with pytest.raises(PermissionError, match="Unauthorized: Role 'FRAUD_ANALYST_L1' cannot approve"):
        tuner.approve_proposal(
            proposal=proposal,
            approver_id="ANALYST_01",
            approver_role="FRAUD_ANALYST_L1",
        )


def test_weight_tuner_manager_approval_activates_new_version():
    """Manager approval updates active weights, increments version, and sets audit metadata."""
    tuner = WeightTuner()
    v1_weights = tuner.get_active_weights()
    assert v1_weights.version == 1

    proposal = tuner.propose_adjustment(
        weight_deltas={"circular_flow": 0.03},
        justification="Observed high precision on circular topologies in Q3 review",
        proposer_id="SENIOR_INV_01",
        proposer_role="SENIOR_INVESTIGATOR_L2",
    )

    v2_weights = tuner.approve_proposal(
        proposal=proposal,
        approver_id="MGR_01",
        approver_role="OPS_MANAGER",
    )

    assert v2_weights.version == 2
    assert proposal.status == ProposalStatus.APPROVED
    assert v2_weights.updated_by == "MGR_01"
    assert v2_weights.weights["circular_flow"] == round(v1_weights.weights["circular_flow"] + 0.03, 4)
