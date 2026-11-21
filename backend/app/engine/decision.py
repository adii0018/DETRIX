"""Deterministic Decision Engine for DETRIX.

Maps Bayesian confidence score, missing information, conflicting signals,
and retrieved policy context to an auditable next-best-action recommendation:
- CLEAR_MONITOR
- HOLD_REQUEST_DOCS
- FREEZE_ESCALATE
- ABSTAIN_HUMAN_REVIEW

Adheres strictly to Non-negotiable Rule 1 & Rule 5:
"A recommendation is NOT an executed action. Freeze/escalate require an explicit,
 authorized human approval endpoint and are written to the audit log."
"""

from enum import Enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

from app.engine.evidence import ConflictingSignal, MissingInformation
from app.engine.noisy_or import NoisyOrBreakdown


class ActionRecommendation(str, Enum):
    """Authoritative action recommendation classes."""

    CLEAR_MONITOR = "CLEAR_MONITOR"
    HOLD_REQUEST_DOCS = "HOLD_REQUEST_DOCS"
    FREEZE_ESCALATE = "FREEZE_ESCALATE"
    ABSTAIN_HUMAN_REVIEW = "ABSTAIN_HUMAN_REVIEW"


class DecisionConfig(BaseModel):
    """Configurable deterministic thresholds for decision mapping."""

    clear_threshold: float = Field(default=0.25, description="Confidence below which CLEAR is considered")
    freeze_threshold: float = Field(default=0.70, description="Confidence at or above which FREEZE is considered")
    hold_threshold: float = Field(default=0.45, description="Confidence at or above which HOLD is considered")
    borderline_lower: float = Field(default=0.65, description="Lower bound of borderline confidence band")
    borderline_upper: float = Field(default=0.70, description="Upper bound of borderline confidence band")


class DecisionResult(BaseModel):
    """Complete, auditable next-best-action recommendation payload."""

    action: ActionRecommendation = Field(..., description="Recommended next-best-action")
    confidence_score: float = Field(..., ge=0.0, le=1.0, description="Bayesian confidence score P(fraud)")
    primary_factors: List[str] = Field(default_factory=list, description="Top positive evidence names/contributors")
    missing_information: List[MissingInformation] = Field(default_factory=list)
    conflicting_signals: List[ConflictingSignal] = Field(default_factory=list)
    policy_citations: List[str] = Field(default_factory=list, description="IDs and titles of citing compliance policies")
    requires_human_approval: bool = Field(
        default=True,
        description="True for all actions. Freeze/escalate cannot be auto-executed.",
    )
    decision_summary: str = Field(..., description="Concise human-readable decision rationale")
    decision_rationale: Dict[str, Any] = Field(default_factory=dict, description="Structured breakdown of decision drivers")


def evaluate_decision(
    belief: NoisyOrBreakdown,
    missing_info: Optional[List[MissingInformation]] = None,
    conflicts: Optional[List[ConflictingSignal]] = None,
    policy_citations: Optional[List[Dict[str, Any]]] = None,
    config: Optional[DecisionConfig] = None,
) -> DecisionResult:
    """Deterministically map evidence, uncertainty, and policies to a recommendation.

    Rule: High uncertainty or severe conflicts -> ABSTAIN_HUMAN_REVIEW.
    """
    cfg = config or DecisionConfig()
    missing = missing_info or []
    conflict_list = conflicts or []
    policies = policy_citations or []

    conf = belief.final_confidence
    present_items = [item for item in belief.items if item.present]
    # Sort by contribution descending
    present_items.sort(key=lambda x: x.contribution, reverse=True)
    primary_factors = [f"{item.name} (+{item.contribution:.2f})" for item in present_items]

    citations = [
        f"{p.get('policy_id', 'POL-UNK')}: {p.get('title', 'Compliance Policy')}"
        for p in policies
    ]

    has_high_conflict = any(c.severity == "HIGH" for c in conflict_list)
    has_critical_missing = any(m.severity == "CRITICAL" for m in missing)
    has_high_missing = any(m.severity == "HIGH" for m in missing)
    is_borderline = cfg.borderline_lower <= conf < cfg.borderline_upper

    rationale: Dict[str, Any] = {
        "confidence_score": conf,
        "primary_factors": primary_factors,
        "has_high_conflict": has_high_conflict,
        "has_critical_missing": has_critical_missing,
        "has_high_missing": has_high_missing,
        "is_borderline": is_borderline,
        "conflict_count": len(conflict_list),
        "missing_info_count": len(missing),
        "policy_citations_count": len(citations),
    }

    # -------------------------------------------------------------------------
    # Evaluation Branch 1: High Uncertainty or Conflicts -> ABSTAIN
    # -------------------------------------------------------------------------
    if has_high_conflict:
        action = ActionRecommendation.ABSTAIN_HUMAN_REVIEW
        summary = (
            f"Abstaining from automated recommendation due to severe conflicting signals "
            f"({len(conflict_list)} conflicts detected). Possible Account Takeover or sophisticated evasion."
        )
        return DecisionResult(
            action=action,
            confidence_score=conf,
            primary_factors=primary_factors,
            missing_information=missing,
            conflicting_signals=conflict_list,
            policy_citations=citations,
            requires_human_approval=True,
            decision_summary=summary,
            decision_rationale=rationale,
        )

    if has_critical_missing:
        action = ActionRecommendation.ABSTAIN_HUMAN_REVIEW
        summary = (
            "Abstaining from automated recommendation due to critical missing identification or system data. "
            "Manual analyst triage required."
        )
        return DecisionResult(
            action=action,
            confidence_score=conf,
            primary_factors=primary_factors,
            missing_information=missing,
            conflicting_signals=conflict_list,
            policy_citations=citations,
            requires_human_approval=True,
            decision_summary=summary,
            decision_rationale=rationale,
        )

    if is_borderline and (has_high_missing or len(conflict_list) > 0):
        action = ActionRecommendation.ABSTAIN_HUMAN_REVIEW
        summary = (
            f"Abstaining: confidence score ({conf:.2f}) falls in borderline zone "
            f"[{cfg.borderline_lower}, {cfg.borderline_upper}] with incomplete contextual data."
        )
        return DecisionResult(
            action=action,
            confidence_score=conf,
            primary_factors=primary_factors,
            missing_information=missing,
            conflicting_signals=conflict_list,
            policy_citations=citations,
            requires_human_approval=True,
            decision_summary=summary,
            decision_rationale=rationale,
        )

    # -------------------------------------------------------------------------
    # Evaluation Branch 2: FREEZE_ESCALATE (High confidence, severe typology)
    # -------------------------------------------------------------------------
    if conf >= cfg.freeze_threshold:
        action = ActionRecommendation.FREEZE_ESCALATE
        top_driver = present_items[0].name if present_items else "multiple risk signals"
        summary = (
            f"Recommend account freeze and SAR escalation. High confidence of fraud ({conf:.2f}) "
            f"driven primarily by {top_driver}. Requires authorized analyst confirmation."
        )
        return DecisionResult(
            action=action,
            confidence_score=conf,
            primary_factors=primary_factors,
            missing_information=missing,
            conflicting_signals=conflict_list,
            policy_citations=citations,
            requires_human_approval=True,
            decision_summary=summary,
            decision_rationale=rationale,
        )

    # -------------------------------------------------------------------------
    # Evaluation Branch 3: HOLD_REQUEST_DOCS (Moderate confidence or KYC gaps)
    # -------------------------------------------------------------------------
    if conf >= cfg.hold_threshold or has_high_missing:
        action = ActionRecommendation.HOLD_REQUEST_DOCS
        summary = (
            f"Recommend temporary transaction hold and identity document request. "
            f"Moderate fraud confidence ({conf:.2f}) and unverified customer attributes."
        )
        return DecisionResult(
            action=action,
            confidence_score=conf,
            primary_factors=primary_factors,
            missing_information=missing,
            conflicting_signals=conflict_list,
            policy_citations=citations,
            requires_human_approval=True,
            decision_summary=summary,
            decision_rationale=rationale,
        )

    # -------------------------------------------------------------------------
    # Evaluation Branch 4: CLEAR_MONITOR (Low confidence, clean profile)
    # -------------------------------------------------------------------------
    action = ActionRecommendation.CLEAR_MONITOR
    summary = (
        f"Recommend clearing alert and continuing standard monitoring. "
        f"Low fraud confidence ({conf:.2f}) with no disqualifying risk patterns."
    )
    return DecisionResult(
        action=action,
        confidence_score=conf,
        primary_factors=primary_factors,
        missing_information=missing,
        conflicting_signals=conflict_list,
        policy_citations=citations,
        requires_human_approval=True,
        decision_summary=summary,
        decision_rationale=rationale,
    )
