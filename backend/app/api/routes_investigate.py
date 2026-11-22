"""Investigation Orchestration & SSE Streaming Routes for DETRIX.

Endpoints:
- POST /api/v1/investigations: Spawns an investigation background workflow
- GET  /api/v1/investigations/{case_id}/stream: Server-Sent Events (SSE) with Last-Event-ID support
- GET  /api/v1/investigations/{case_id}/result: Final authoritative decision and belief breakdown
- GET  /api/v1/investigations/{case_id}/graph: Cytoscape-ready graph visualization payload
"""

import asyncio
import uuid
from typing import Any, Dict, Optional
from fastapi import APIRouter, BackgroundTasks, Header, HTTPException, Request, status
from pydantic import BaseModel, Field
from sse_starlette.sse import EventSourceResponse

from app.agent.graph import run_investigation
from app.agent.state import InvestigationState
from app.core.config import get_settings
from app.core.logging import get_logger
from app.db.mongo_client import get_mongo_db
from app.schemas.graph_schema import NormalizedGraph
from app.services.events_bus import get_events_bus

logger = get_logger(__name__)
settings = get_settings()
router = APIRouter(prefix="/investigations", tags=["Investigations & Agent"])

# In-memory case cache for quick results & demo mode: case_id -> InvestigationState
_active_investigations: Dict[str, InvestigationState] = {}


class CreateInvestigationRequest(BaseModel):
    """Payload to launch a fraud investigation."""

    trigger_type: str = Field(
        default="account_id",
        description="Type of trigger: 'account_id', 'alert_id', 'transaction_id', or 'natural_language'",
    )
    trigger_value: str = Field(
        ...,
        description="ID value or natural language text, e.g. 'ACC_MULE_MAIN' or 'Check ACC_FRAUD_SHDEV_01 for shared device'",
    )
    account_id: Optional[str] = Field(default=None, description="Direct target account ID if known")
    hypothesis: Optional[str] = Field(default=None, description="Initial investigator or system hypothesis")
    budget: int = Field(default=5, ge=1, le=10, description="Maximum GSQL query iterations allowed")


class CreateInvestigationResponse(BaseModel):
    """Initial response returning case_id and stream URL."""

    case_id: str
    status: str
    synthetic: bool = True
    stream_url: str
    result_url: str
    graph_url: str


async def _run_and_persist_investigation(case_id: str, trigger_payload: Dict[str, Any], budget: int):
    """Background task runner that updates memory and MongoDB case stores."""
    state = await run_investigation(case_id=case_id, trigger=trigger_payload, budget=budget)
    _active_investigations[case_id] = state

    # Persist final state to MongoDB
    try:
        db = get_mongo_db()
        case_doc = {
            "_id": case_id,
            "case_id": case_id,
            "target_account_id": state.target_account_id,
            "hypothesis": state.hypothesis,
            "status": state.status,
            "decision": state.decision.model_dump() if state.decision else None,
            "belief": state.belief.model_dump() if state.belief else None,
            "explanation": state.explanation,
            "iterations": state.iteration,
            "query_history": state.query_history,
        }
        await db.cases.replace_one({"_id": case_id}, case_doc, upsert=True)
    except Exception as exc:
        logger.warning(f"Could not persist final case {case_id} to Mongo: {exc}")


@router.post(
    "",
    response_model=CreateInvestigationResponse,
    status_code=status.HTTP_202_ACCEPTED,
    summary="Launch New Fraud Investigation",
    description="Initializes a new case and launches the LangGraph agent in an independent background task.",
)
async def create_investigation(
    req: CreateInvestigationRequest,
    background_tasks: BackgroundTasks,
) -> CreateInvestigationResponse:
    """Initialize investigation case and trigger background agent."""
    case_id = f"CASE-{uuid.uuid4().hex[:12].upper()}"

    trigger_payload = {
        "type": req.trigger_type,
        "value": req.trigger_value,
        "account_id": req.account_id,
        "hypothesis": req.hypothesis,
    }

    # Initialize placeholder state
    initial_state = InvestigationState(
        case_id=case_id,
        trigger=trigger_payload,
        budget=req.budget,
        status="INITIALIZING",
    )
    _active_investigations[case_id] = initial_state

    # Launch independent background task
    background_tasks.add_task(
        _run_and_persist_investigation,
        case_id=case_id,
        trigger_payload=trigger_payload,
        budget=req.budget,
    )

    return CreateInvestigationResponse(
        case_id=case_id,
        status="INITIALIZING",
        synthetic=settings.DEMO_MODE,
        stream_url=f"/api/v1/investigations/{case_id}/stream",
        result_url=f"/api/v1/investigations/{case_id}/result",
        graph_url=f"/api/v1/investigations/{case_id}/graph",
    )


@router.get(
    "/{case_id}/stream",
    summary="Real-time Investigation SSE Stream",
    description="Server-Sent Events stream emitting versioned lifecycle events (started, planning, tool, belief, recommendation, completed). Supports Last-Event-ID.",
)
async def stream_investigation(
    case_id: str,
    request: Request,
    last_event_id: Optional[str] = Header(None, alias="Last-Event-ID"),
):
    """Stream real-time events for an active or completed investigation."""
    events_bus = get_events_bus()

    return EventSourceResponse(
        events_bus.subscribe(case_id=case_id, last_event_id=last_event_id),
        ping=15,  # 15s heartbeat comment
    )


@router.get(
    "/{case_id}/result",
    summary="Authoritative Investigation Result",
    description="Returns the final or current decision, belief breakdown, missing info, and policy citations.",
)
async def get_investigation_result(case_id: str) -> Dict[str, Any]:
    """Retrieve full authoritative case result."""
    state = _active_investigations.get(case_id)

    if not state:
        # Check MongoDB
        try:
            db = get_mongo_db()
            doc = await db.cases.find_one({"_id": case_id})
            if doc:
                return doc
        except Exception:
            pass
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Investigation case '{case_id}' not found",
        )

    return {
        "case_id": state.case_id,
        "status": state.status,
        "synthetic": settings.DEMO_MODE,
        "target_account_id": state.target_account_id,
        "hypothesis": state.hypothesis,
        "decision": state.decision.model_dump() if state.decision else None,
        "belief": state.belief.model_dump() if state.belief else None,
        "missing_information": [m.model_dump() for m in state.missing],
        "conflicting_signals": [c.model_dump() for c in state.conflicts],
        "policy_citations": [
            {"id": p.get("policy_id"), "title": p.get("title")}
            for p in state.policies
        ],
        "explanation": state.explanation,
        "iterations_executed": state.iteration,
        "query_history": state.query_history,
        "error": state.error,
    }


@router.get(
    "/{case_id}/graph",
    response_model=NormalizedGraph,
    summary="Investigation Graph (Cytoscape-Ready)",
    description="Returns the cumulative multi-hop graph extracted across all query iterations for Cytoscape visualization.",
)
async def get_investigation_graph(case_id: str) -> NormalizedGraph:
    """Retrieve Cytoscape-ready cumulative graph."""
    state = _active_investigations.get(case_id)
    if not state:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Investigation case '{case_id}' not found",
        )

    if state.graph is None:
        return NormalizedGraph(nodes=[], edges=[], summary={"query_name": "empty"})

    return state.graph
