"""LangGraph Investigation State for DETRIX.

Defines the core state schema traversed across all agent nodes:
parse_trigger -> plan -> execute_tool -> update_belief -> check_stop -> decide.
"""

from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

from app.engine.decision import DecisionResult
from app.engine.evidence import ConflictingSignal, MissingInformation
from app.engine.noisy_or import EvidenceInput, NoisyOrBreakdown
from app.schemas.graph_schema import NormalizedGraph


class InvestigationState(BaseModel):
    """Central state machine schema for the DETRIX fraud investigation loop."""

    case_id: str = Field(..., description="Unique investigation case ID")
    trigger: Dict[str, Any] = Field(
        ...,
        description="Originating trigger payload (alert_id, account_id, txn_id, or natural_language)",
    )
    target_account_id: str = Field(
        default="",
        description="Resolved primary account under investigation",
    )
    hypothesis: str = Field(
        default="",
        description="Current working fraud hypothesis (e.g. money mule, circular routing)",
    )
    query_history: List[Dict[str, Any]] = Field(
        default_factory=list,
        description="Chronological log of executed GSQL queries and parameters",
    )
    evidence: List[EvidenceInput] = Field(
        default_factory=list,
        description="Cumulative discovered evidence items with provenance links",
    )
    belief: NoisyOrBreakdown = Field(
        default_factory=lambda: NoisyOrBreakdown(prior=0.05, items=[], final_confidence=0.05),
        description="Deterministic Bayesian belief state computed by Python engine",
    )
    missing: List[MissingInformation] = Field(
        default_factory=list,
        description="Detected gaps in observation and data completeness",
    )
    conflicts: List[ConflictingSignal] = Field(
        default_factory=list,
        description="Detected contradictions in behavioral and graph signals",
    )
    policies: List[Dict[str, Any]] = Field(
        default_factory=list,
        description="Compliance and AML/KYC policies retrieved from ChromaDB",
    )
    iteration: int = Field(default=0, description="Current planning/execution iteration")
    budget: int = Field(default=5, description="Maximum number of query iterations allowed")
    status: str = Field(
        default="INITIALIZING",
        description="Lifecycle status: INITIALIZING, PLANNING, EXECUTING_TOOL, UPDATING_BELIEF, DECIDING, COMPLETED, FAILED",
    )
    pending_tool: Optional[Dict[str, Any]] = Field(
        default=None,
        description="Next GSQL tool and parameters selected by the planning node",
    )
    decision: Optional[DecisionResult] = Field(
        default=None,
        description="Authoritative recommendation produced by deterministic decision engine",
    )
    explanation: Optional[str] = Field(
        default=None,
        description="Concise user-facing explanation referencing evidence IDs only",
    )
    graph: Optional[NormalizedGraph] = Field(
        default=None,
        description="Cumulative Cytoscape-ready subgraph extracted throughout the investigation",
    )
    error: Optional[str] = Field(default=None, description="Error message if investigation failed")
