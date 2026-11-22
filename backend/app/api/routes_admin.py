"""Administrator & System Governance Routes for DETRIX.

Endpoints:
- User & Role Management (require permission 'users:manage')
- Cryptographic Audit Trail Verification (require permission 'audit:read_global')
- Evidence Weight Governance & Activation (require permission 'weights:approve')
"""

from typing import Any, Dict, List
from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.core.deps import (
    AuthenticatedUser,
    get_user_record_by_id,
    require_permission,
    save_user_record,
)
from app.core.security import ROLE_PERMISSIONS, UserRole
from app.engine.weight_tuner import (
    ProposalStatus,
    WeightAdjustmentProposal,
    get_weight_tuner,
)
from app.schemas.auth_schema import UpdateRoleRequest, UserResponse
from app.services.audit import AuditEntry, AuditVerificationResult, get_audit_service

router = APIRouter(prefix="/admin", tags=["Administration & Governance"])


# =============================================================================
# 1. User & Role Management
# =============================================================================

@router.get("/users", response_model=List[UserResponse], summary="List All Analysts & Users")
async def list_users(
    current_user: AuthenticatedUser = Depends(require_permission("users:manage")),
) -> List[UserResponse]:
    """List registered users and active RBAC capabilities."""
    from app.core.deps import _memory_user_store
    users = list(_memory_user_store.values())

    return [
        UserResponse(
            id=str(u["_id"]),
            email=u["email"],
            full_name=u.get("full_name", ""),
            role=u.get("role", UserRole.FRAUD_ANALYST_L1.value),
            permissions=list(ROLE_PERMISSIONS.get(u.get("role", UserRole.FRAUD_ANALYST_L1.value), set())),
            is_verified=u.get("is_verified", False),
            is_active=u.get("is_active", True),
            created_at=u.get("created_at"),
        )
        for u in users
    ]


@router.post("/users/{user_id}/role", summary="Update User Role (Promote/Demote)")
async def update_user_role(
    user_id: str,
    req: UpdateRoleRequest,
    current_user: AuthenticatedUser = Depends(require_permission("users:manage")),
) -> dict:
    """Update role for an investigator. Requires OPS_MANAGER role."""
    user = await get_user_record_by_id(user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    old_role = user.get("role")
    user["role"] = req.role.value
    await save_user_record(user)

    audit = get_audit_service()
    await audit.record_event(
        actor_id=current_user.id,
        actor_email=current_user.email,
        actor_role=current_user.role,
        action="USER_ROLE_UPDATED",
        before_state={"role": old_role},
        after_state={"role": req.role.value, "target_user_id": user_id},
        comment=f"Promoted user {user.get('email')} to {req.role.value}",
    )

    return {"message": f"User role updated to {req.role.value}"}


# =============================================================================
# 2. Audit Trail Inspection & Verification
# =============================================================================

@router.get("/audit", response_model=List[AuditEntry], summary="Read Append-Only Audit Log")
async def get_audit_log(
    case_id: str = Query(None),
    limit: int = Query(100, ge=1, le=500),
    current_user: AuthenticatedUser = Depends(require_permission("audit:read_global")),
) -> List[AuditEntry]:
    """Read cryptographically chained audit log records."""
    audit = get_audit_service()
    return await audit.get_entries(case_id=case_id, limit=limit)


@router.get("/audit/verify", response_model=AuditVerificationResult, summary="Verify Audit Chain Integrity")
async def verify_audit_chain_endpoint(
    current_user: AuthenticatedUser = Depends(require_permission("audit:read_global")),
) -> AuditVerificationResult:
    """Cryptographically verify all links in the hash chain to detect any tampering (Rule 9)."""
    audit = get_audit_service()
    return audit.verify_chain_integrity()


# =============================================================================
# 3. Evidence Weight Governance
# =============================================================================

@router.get("/weights", summary="Get Active Evidence Weights & Proposals")
async def get_weights(
    current_user: AuthenticatedUser = Depends(require_permission("case:read")),
) -> Dict[str, Any]:
    """Retrieve active Bayesian evidence weights and proposals history."""
    tuner = get_weight_tuner()
    return {
        "active_weights": tuner.get_active_weights().model_dump(),
        "proposals_count": len(tuner._proposal_history),
        "proposals": [p.model_dump() for p in tuner._proposal_history],
    }


@router.post("/weights/propose", summary="Propose Evidence Weight Adjustment")
async def propose_weight_change(
    deltas: Dict[str, float],
    justification: str = Query(..., min_length=10),
    current_user: AuthenticatedUser = Depends(require_permission("weights:edit")),
) -> Dict[str, Any]:
    """Propose bounded evidence weight changes. Never auto-applied."""
    tuner = get_weight_tuner()
    try:
        proposal = tuner.propose_adjustment(
            weight_deltas=deltas,
            justification=justification,
            proposer_id=current_user.id,
            proposer_role=current_user.role,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))

    return proposal.model_dump()


@router.post("/weights/{proposal_id}/approve", summary="Approve & Activate Weight Adjustment")
async def approve_weight_change(
    proposal_id: str,
    current_user: AuthenticatedUser = Depends(require_permission("weights:approve")),
) -> Dict[str, Any]:
    """Activate proposed weights. Restricted strictly to OPS_MANAGER."""
    tuner = get_weight_tuner()
    proposal = next((p for p in tuner._proposal_history if p.proposal_id == proposal_id), None)
    if not proposal:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Proposal not found")

    try:
        new_active = tuner.approve_proposal(
            proposal=proposal,
            approver_id=current_user.id,
            approver_role=current_user.role,
        )
    except PermissionError as exc:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))

    audit = get_audit_service()
    await audit.record_event(
        actor_id=current_user.id,
        actor_email=current_user.email,
        actor_role=current_user.role,
        action="EVIDENCE_WEIGHTS_ACTIVATED",
        before_state={"weights": proposal.active_weights, "version": proposal.current_version},
        after_state={"weights": new_active.weights, "version": new_active.version},
        comment=proposal.justification,
    )

    return {
        "message": f"Activated new weight version {new_active.version}",
        "active_weights": new_active.model_dump(),
    }
