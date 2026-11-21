"""Evidence Weight Tuner & Governance for DETRIX.

Implements safe, bounded, versioned weight adjustments from analyst feedback (HITL).
Adheres strictly to the requirement:
"Simple, safe, bounded weight adjustment from analyst feedback;
 changes are versioned and audited; never auto-applied without manager approval."
"""

import uuid
from datetime import datetime, timezone
from enum import Enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

from app.engine.evidence import DEFAULT_EVIDENCE_WEIGHTS


class ProposalStatus(str, Enum):
    """Lifecycle states of a proposed weight adjustment."""

    PENDING_APPROVAL = "PENDING_MANAGER_APPROVAL"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"


class WeightTuningConfig(BaseModel):
    """Safety boundaries for weight tuning."""

    min_weight: float = Field(default=0.05, ge=0.01, le=0.5, description="Absolute lower bound for any weight")
    max_weight: float = Field(default=0.95, ge=0.5, le=0.99, description="Absolute upper bound for any weight")
    max_step_delta: float = Field(default=0.05, ge=0.01, le=0.20, description="Max allowed single-step adjustment")


class WeightAdjustmentProposal(BaseModel):
    """Auditable proposal to adjust evidence weights."""

    proposal_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    current_version: int = Field(..., description="Version of the active weights prior to proposal")
    proposed_version: int = Field(..., description="Target version if approved")
    active_weights: Dict[str, float] = Field(..., description="Existing active weight dictionary")
    proposed_weights: Dict[str, float] = Field(..., description="Proposed new weight dictionary")
    deltas: Dict[str, float] = Field(..., description="Weight changes (proposed - active)")
    justification: str = Field(..., description="Analyst rationale or case citation")
    case_id: Optional[str] = Field(default=None, description="Originating investigation case ID")
    proposed_by: str = Field(..., description="User ID of proposing investigator")
    proposer_role: str = Field(..., description="Role of proposing investigator")
    status: ProposalStatus = Field(default=ProposalStatus.PENDING_APPROVAL)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    approved_by: Optional[str] = Field(default=None, description="Manager ID who approved the change")
    approved_at: Optional[datetime] = Field(default=None)
    rejection_reason: Optional[str] = Field(default=None)


class VersionedEvidenceWeights(BaseModel):
    """The authoritative versioned active evidence weights."""

    version: int = Field(default=1, description="Sequential weight version integer")
    weights: Dict[str, float] = Field(default_factory=lambda: dict(DEFAULT_EVIDENCE_WEIGHTS))
    last_updated: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_by: str = Field(default="SYSTEM_INITIALIZATION")
    approval_proposal_id: Optional[str] = Field(default=None)


class WeightTuner:
    """Manages weight proposals, safety bounding, and managerial approval."""

    def __init__(self, config: Optional[WeightTuningConfig] = None) -> None:
        self.config = config or WeightTuningConfig()
        self._active_weights = VersionedEvidenceWeights()
        self._proposal_history: List[WeightAdjustmentProposal] = []

    def get_active_weights(self) -> VersionedEvidenceWeights:
        """Return the currently approved active weights."""
        return self._active_weights

    def propose_adjustment(
        self,
        weight_deltas: Dict[str, float],
        justification: str,
        proposer_id: str,
        proposer_role: str,
        case_id: Optional[str] = None,
    ) -> WeightAdjustmentProposal:
        """Create a bounded weight adjustment proposal. Never auto-applies."""
        current = self._active_weights
        proposed: Dict[str, float] = dict(current.weights)
        effective_deltas: Dict[str, float] = {}

        for name, delta in weight_deltas.items():
            if name not in proposed:
                raise ValueError(f"Unknown evidence weight key: '{name}'")

            # Enforce max step delta
            bounded_delta = max(-self.config.max_step_delta, min(self.config.max_step_delta, delta))

            # Apply and clamp within [min_weight, max_weight]
            new_val = proposed[name] + bounded_delta
            clamped_val = round(max(self.config.min_weight, min(self.config.max_weight, new_val)), 4)

            actual_delta = round(clamped_val - proposed[name], 4)
            proposed[name] = clamped_val
            effective_deltas[name] = actual_delta

        proposal = WeightAdjustmentProposal(
            current_version=current.version,
            proposed_version=current.version + 1,
            active_weights=dict(current.weights),
            proposed_weights=proposed,
            deltas=effective_deltas,
            justification=justification,
            case_id=case_id,
            proposed_by=proposer_id,
            proposer_role=proposer_role,
            status=ProposalStatus.PENDING_APPROVAL,
        )

        self._proposal_history.append(proposal)
        return proposal

    def approve_proposal(
        self,
        proposal: WeightAdjustmentProposal,
        approver_id: str,
        approver_role: str,
    ) -> VersionedEvidenceWeights:
        """Approve and activate a weight proposal. Requires managerial authorization."""
        authorized_roles = {"OPS_MANAGER", "MANAGER", "ADMIN"}
        if approver_role.upper() not in authorized_roles:
            raise PermissionError(
                f"Unauthorized: Role '{approver_role}' cannot approve weight adjustments. "
                f"Requires one of: {authorized_roles}"
            )

        if proposal.status != ProposalStatus.PENDING_APPROVAL:
            raise ValueError(f"Cannot approve proposal with status: '{proposal.status}'")

        proposal.status = ProposalStatus.APPROVED
        proposal.approved_by = approver_id
        proposal.approved_at = datetime.now(timezone.utc)

        # Update active weights
        self._active_weights = VersionedEvidenceWeights(
            version=proposal.proposed_version,
            weights=dict(proposal.proposed_weights),
            last_updated=datetime.now(timezone.utc),
            updated_by=approver_id,
            approval_proposal_id=proposal.proposal_id,
        )

        return self._active_weights

    def reject_proposal(
        self,
        proposal: WeightAdjustmentProposal,
        rejector_id: str,
        rejector_role: str,
        reason: str,
    ) -> WeightAdjustmentProposal:
        """Reject a weight adjustment proposal."""
        authorized_roles = {"OPS_MANAGER", "MANAGER", "ADMIN"}
        if rejector_role.upper() not in authorized_roles:
            raise PermissionError(
                f"Unauthorized: Role '{rejector_role}' cannot reject weight adjustments."
            )

        proposal.status = ProposalStatus.REJECTED
        proposal.approved_by = rejector_id
        proposal.rejection_reason = reason
        return proposal


_weight_tuner_instance: Optional[WeightTuner] = None


def get_weight_tuner() -> WeightTuner:
    """Retrieve active WeightTuner singleton."""
    global _weight_tuner_instance
    if _weight_tuner_instance is None:
        _weight_tuner_instance = WeightTuner()
    return _weight_tuner_instance
