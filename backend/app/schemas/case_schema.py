"""Case Management, Alerts, and HITL Human Decisions Schemas for DETRIX."""

from datetime import datetime, timezone
from enum import Enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

from app.engine.decision import ActionRecommendation, DecisionResult
from app.engine.evidence import ConflictingSignal, MissingInformation
from app.engine.noisy_or import NoisyOrBreakdown
from app.schemas.graph_schema import NormalizedGraph


class CaseStatus(str, Enum):
    OPEN = "OPEN"
    INVESTIGATING = "INVESTIGATING"
    PENDING_REVIEW = "PENDING_REVIEW"
    APPROVED = "APPROVED"
    OVERRIDDEN = "OVERRIDDEN"
    FROZEN = "FROZEN"
    CLOSED = "CLOSED"


class CasePriority(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class HumanDecisionAction(str, Enum):
    APPROVE = "approve"
    REJECT = "reject"
    OVERRIDE = "override"


class CaseSummary(BaseModel):
    """Compact case summary for list views and dashboards."""

    case_id: str
    target_account_id: str
    status: CaseStatus
    priority: CasePriority = CasePriority.MEDIUM
    confidence_score: float = 0.0
    recommended_action: Optional[str] = None
    assigned_to: Optional[str] = None
    assigned_email: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class CaseDetail(BaseModel):
    """Complete case representation with full graph and analytical artifacts."""

    case_id: str
    target_account_id: str
    status: CaseStatus
    priority: CasePriority
    hypothesis: str
    confidence_score: float
    decision: Optional[DecisionResult] = None
    belief: Optional[NoisyOrBreakdown] = None
    missing_information: List[MissingInformation] = Field(default_factory=list)
    conflicting_signals: List[ConflictingSignal] = Field(default_factory=list)
    policy_citations: List[Dict[str, Any]] = Field(default_factory=list)
    explanation: Optional[str] = None
    graph: Optional[NormalizedGraph] = None
    assigned_to: Optional[str] = None
    assigned_email: Optional[str] = None
    human_decision: Optional[Dict[str, Any]] = None
    query_history: List[Dict[str, Any]] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


class CaseAssignRequest(BaseModel):
    """Assign case to an investigator."""

    assignee_id: str = Field(..., description="Target user ID")
    assignee_email: Optional[str] = None


class HumanDecisionRequest(BaseModel):
    """Analyst HITL approval, rejection, or override submission."""

    action: HumanDecisionAction = Field(..., description="'approve', 'reject', or 'override'")
    override_action: Optional[ActionRecommendation] = Field(
        default=None,
        description="Mandatory if action is 'override'. Target recommendation to substitute.",
    )
    comment: Optional[str] = Field(
        default=None,
        description="Mandatory for overrides (Rule: override needs mandatory comment).",
    )


class ExecuteFreezeRequest(BaseModel):
    """Authorized request to freeze an account."""

    account_id: str
    reason: str = Field(..., min_length=10, description="Justification and regulatory citations")
    confirmed: bool = Field(..., description="Explicit true confirmation flag")


class AlertItem(BaseModel):
    """Pending security/AML fraud alert."""

    alert_id: str
    account_id: str
    alert_type: str
    severity: str
    risk_score: float
    status: str = "PENDING"
    created_at: datetime
    details: Dict[str, Any] = Field(default_factory=dict)
