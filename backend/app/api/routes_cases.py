"""Case Management, Analyst Assignment & HITL Feedback Routes for DETRIX.

Enforces:
- Rule 4: Source of truth authorization via require_permission.
- Rule 5: Freezing/Escalation is NOT automatic. Requires explicit human authorization
  and confirmation payload, and is written to the audit log.
- Override rule: Overriding engine recommendation requires L2+ permission and mandatory comment.
"""

from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Request, status

from app.core.deps import AuthenticatedUser, get_current_user, require_permission
from app.core.logging import get_logger
from app.db.mongo_client import get_mongo_db
from app.engine.decision import ActionRecommendation
from app.schemas.case_schema import (
    CaseAssignRequest,
    CaseDetail,
    CasePriority,
    CaseStatus,
    CaseSummary,
    ExecuteFreezeRequest,
    HumanDecisionAction,
    HumanDecisionRequest,
)
from app.services.audit import get_audit_service

logger = get_logger(__name__)
router = APIRouter(prefix="/cases", tags=["Case Management & HITL"])

# In-memory case cache: case_id -> case dictionary
_cases_store: Dict[str, Dict[str, Any]] = {}


async def _get_case_or_404(case_id: str) -> Dict[str, Any]:
    """Retrieve case dictionary from memory or MongoDB, or raise 404."""
    if case_id in _cases_store:
        return _cases_store[case_id]

    try:
        db = get_mongo_db()
        doc = await db.cases.find_one({"_id": case_id})
        if doc:
            _cases_store[case_id] = doc
            return doc
    except Exception:
        pass

    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"Investigation case '{case_id}' not found",
    )


async def _save_case(case_dict: Dict[str, Any]) -> None:
    """Save updated case to memory and MongoDB."""
    case_id = str(case_dict["_id"] if "_id" in case_dict else case_dict["case_id"])
    case_dict["_id"] = case_id
    case_dict["updated_at"] = datetime.now(timezone.utc)
    _cases_store[case_id] = case_dict

    try:
        db = get_mongo_db()
        await db.cases.replace_one({"_id": case_id}, case_dict, upsert=True)
    except Exception as exc:
        logger.warning(f"Failed to persist case {case_id} to Mongo: {exc}")


@router.get("", response_model=List[CaseSummary], summary="List Investigation Cases")
async def list_cases(
    status_filter: Optional[CaseStatus] = Query(None, alias="status"),
    priority_filter: Optional[CasePriority] = Query(None, alias="priority"),
    assigned_to: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    limit: int = Query(50, ge=1, le=200),
    skip: int = Query(0, ge=0),
    current_user: AuthenticatedUser = Depends(require_permission("case:read")),
) -> List[CaseSummary]:
    """List fraud investigation cases with filtering, search, and pagination."""
    cases = list(_cases_store.values())

    # Filter
    if status_filter:
        cases = [c for c in cases if c.get("status") == status_filter.value]
    if priority_filter:
        cases = [c for c in cases if c.get("priority") == priority_filter.value]
    if assigned_to:
        cases = [c for c in cases if c.get("assigned_to") == assigned_to]
    if search:
        s_lower = search.lower()
        cases = [
            c for c in cases
            if s_lower in str(c.get("case_id", "")).lower()
            or s_lower in str(c.get("target_account_id", "")).lower()
        ]

    # Sort by created_at descending
    cases.sort(key=lambda x: str(x.get("created_at", "")), reverse=True)
    sliced = cases[skip : skip + limit]

    summaries = []
    for c in sliced:
        decision = c.get("decision") or {}
        belief = c.get("belief") or {}
        summaries.append(
            CaseSummary(
                case_id=c.get("case_id", str(c.get("_id", ""))),
                target_account_id=c.get("target_account_id", ""),
                status=CaseStatus(c.get("status", CaseStatus.OPEN.value)),
                priority=CasePriority(c.get("priority", CasePriority.MEDIUM.value)),
                confidence_score=belief.get("final_confidence", 0.0),
                recommended_action=decision.get("action"),
                assigned_to=c.get("assigned_to"),
                assigned_email=c.get("assigned_email"),
                created_at=c.get("created_at") or datetime.now(timezone.utc),
                updated_at=c.get("updated_at") or datetime.now(timezone.utc),
            )
        )
    return summaries


@router.get("/{case_id}", response_model=CaseDetail, summary="Case Detail View")
async def get_case_detail(
    case_id: str,
    current_user: AuthenticatedUser = Depends(require_permission("case:read")),
) -> CaseDetail:
    """Retrieve full investigation case details, graph, and decision breakdown."""
    case = await _get_case_or_404(case_id)
    decision = case.get("decision")
    belief = case.get("belief")

    return CaseDetail(
        case_id=case.get("case_id", case_id),
        target_account_id=case.get("target_account_id", ""),
        status=CaseStatus(case.get("status", CaseStatus.OPEN.value)),
        priority=CasePriority(case.get("priority", CasePriority.MEDIUM.value)),
        hypothesis=case.get("hypothesis", ""),
        confidence_score=belief.get("final_confidence", 0.0) if belief else 0.0,
        decision=decision,
        belief=belief,
        missing_information=case.get("missing_information", []),
        conflicting_signals=case.get("conflicting_signals", []),
        policy_citations=case.get("policy_citations", []),
        explanation=case.get("explanation"),
        graph=case.get("graph"),
        assigned_to=case.get("assigned_to"),
        assigned_email=case.get("assigned_email"),
        human_decision=case.get("human_decision"),
        query_history=case.get("query_history", []),
        created_at=case.get("created_at") or datetime.now(timezone.utc),
        updated_at=case.get("updated_at") or datetime.now(timezone.utc),
    )


@router.post("/{case_id}/assign", summary="Assign Case to Investigator")
async def assign_case(
    case_id: str,
    req: CaseAssignRequest,
    current_user: AuthenticatedUser = Depends(require_permission("case:assign")),
) -> dict:
    """Assign case to a specific investigator and record in audit log."""
    case = await _get_case_or_404(case_id)
    before_assignee = case.get("assigned_to")

    case["assigned_to"] = req.assignee_id
    case["assigned_email"] = req.assignee_email or req.assignee_id
    if case.get("status") == CaseStatus.OPEN.value:
        case["status"] = CaseStatus.INVESTIGATING.value

    await _save_case(case)

    audit = get_audit_service()
    await audit.record_event(
        actor_id=current_user.id,
        actor_email=current_user.email,
        actor_role=current_user.role,
        action="CASE_ASSIGNED",
        case_id=case_id,
        before_state={"assigned_to": before_assignee},
        after_state={"assigned_to": req.assignee_id},
    )

    return {"message": f"Case assigned to {req.assignee_email or req.assignee_id}"}


@router.post("/{case_id}/decision", summary="Submit Human Analyst Decision (HITL)")
async def submit_human_decision(
    case_id: str,
    req: HumanDecisionRequest,
    request: Request,
    current_user: AuthenticatedUser = Depends(require_permission("case:approve")),
) -> dict:
    """Submit analyst HITL decision: approve, reject, or override.

    Overrides require L2+ permission ('case:override') and a mandatory comment.
    """
    case = await _get_case_or_404(case_id)
    before_status = case.get("status")

    # Override validation
    if req.action == HumanDecisionAction.OVERRIDE:
        if "case:override" not in current_user.permissions:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Unauthorized: Overriding recommendations requires Senior Investigator (L2+) permission.",
            )
        if not req.comment or len(req.comment.strip()) < 5:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="A detailed mandatory comment is required when overriding engine recommendations.",
            )
        if not req.override_action:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="override_action is required when action is 'override'.",
            )
        final_action = req.override_action.value
        case["status"] = CaseStatus.OVERRIDDEN.value
    elif req.action == HumanDecisionAction.APPROVE:
        case["status"] = CaseStatus.APPROVED.value
        rec = case.get("decision", {}).get("action", ActionRecommendation.CLEAR_MONITOR.value)
        final_action = rec
    else:  # REJECT
        case["status"] = CaseStatus.CLOSED.value
        final_action = "REJECTED"

    decision_record = {
        "action": req.action.value,
        "final_action": final_action,
        "analyst_id": current_user.id,
        "analyst_email": current_user.email,
        "analyst_role": current_user.role,
        "comment": req.comment,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    case["human_decision"] = decision_record
    await _save_case(case)

    # Append to hash-chained audit log (Rule 9)
    audit = get_audit_service()
    await audit.record_event(
        actor_id=current_user.id,
        actor_email=current_user.email,
        actor_role=current_user.role,
        action=f"HUMAN_DECISION_{req.action.value.upper()}",
        case_id=case_id,
        before_state={"status": before_status},
        after_state={"status": case["status"], "decision": decision_record},
        comment=req.comment,
        ip_address=request.client.host if request.client else None,
    )

    return {
        "message": f"Human decision recorded: {req.action.value}",
        "final_action": final_action,
        "case_status": case["status"],
    }


@router.post("/{case_id}/freeze", summary="Execute Account Freeze (Rule 5)")
async def execute_account_freeze(
    case_id: str,
    req: ExecuteFreezeRequest,
    request: Request,
    current_user: AuthenticatedUser = Depends(require_permission("freeze:execute")),
) -> dict:
    """Execute authorized account freeze with explicit confirmation payload (Rule 5)."""
    if not req.confirmed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Account freeze requires explicit confirmation: confirmed=true",
        )

    case = await _get_case_or_404(case_id)
    before_status = case.get("status")

    case["status"] = CaseStatus.FROZEN.value
    freeze_record = {
        "account_id": req.account_id,
        "executed_by": current_user.id,
        "executed_by_email": current_user.email,
        "reason": req.reason,
        "executed_at": datetime.now(timezone.utc).isoformat(),
    }
    case["freeze_record"] = freeze_record
    await _save_case(case)

    # Record in append-only audit trail (Rule 5 & Rule 9)
    audit = get_audit_service()
    await audit.record_event(
        actor_id=current_user.id,
        actor_email=current_user.email,
        actor_role=current_user.role,
        action="ACCOUNT_FREEZE_EXECUTED",
        case_id=case_id,
        before_state={"status": before_status},
        after_state={"status": CaseStatus.FROZEN.value, "freeze": freeze_record},
        comment=req.reason,
        ip_address=request.client.host if request.client else None,
    )

    return {
        "message": f"Account {req.account_id} successfully frozen.",
        "case_id": case_id,
        "status": CaseStatus.FROZEN.value,
        "freeze_record": freeze_record,
    }
