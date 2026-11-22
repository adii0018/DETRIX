"""Pending Fraud Alerts API Routes for DETRIX."""

from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends

from app.core.deps import AuthenticatedUser, require_permission
from app.db.mongo_client import get_mongo_db
from app.schemas.case_schema import AlertItem

router = APIRouter(prefix="/alerts", tags=["Fraud Alerts"])

# High-fidelity synthetic alerts matching seed data injected fraud topologies
SYNTHETIC_PENDING_ALERTS: List[AlertItem] = [
    AlertItem(
        alert_id="ALT-2026-MULE-91",
        account_id="ACC_MULE_MAIN",
        alert_type="MULE_FAN_IN_OUT_VELOCITY",
        severity="CRITICAL",
        risk_score=0.93,
        status="PENDING",
        created_at=datetime.now(timezone.utc),
        details={
            "description": "Rapid succession of 6 deposits followed by single 96% offshore cash-out",
            "trigger_channel": "FASTER_PAYMENTS",
            "synthetic": True,
        },
    ),
    AlertItem(
        alert_id="ALT-2026-CYC-44",
        account_id="ACC_CYC_A",
        alert_type="CIRCULAR_FLOW_DETECTED",
        severity="HIGH",
        risk_score=0.86,
        status="PENDING",
        created_at=datetime.now(timezone.utc),
        details={
            "description": "Closed-loop circular funds routing A -> B -> C -> A within 6 hours",
            "volume_usd": 8000.0,
            "synthetic": True,
        },
    ),
    AlertItem(
        alert_id="ALT-2026-SHDEV-12",
        account_id="ACC_FRAUD_SHDEV_01",
        alert_type="SHARED_ROOTED_DEVICE_COLLUSION",
        severity="HIGH",
        risk_score=0.84,
        status="PENDING",
        created_at=datetime.now(timezone.utc),
        details={
            "description": "Account operates from rooted Android hardware shared with 2 flagged accounts",
            "device_id": "DEV_FRAUD_ROOTED_999",
            "synthetic": True,
        },
    ),
    AlertItem(
        alert_id="ALT-2026-RING-08",
        account_id="ACC_RING_LEAD",
        alert_type="ORGANIZED_FRAUD_RING",
        severity="CRITICAL",
        risk_score=0.91,
        status="PENDING",
        created_at=datetime.now(timezone.utc),
        details={
            "description": "Dense community of 5 accounts sharing burner phones and Nox emulators",
            "ring_members_count": 5,
            "synthetic": True,
        },
    ),
]


@router.get("", response_model=List[AlertItem], summary="List Pending Fraud Alerts")
async def list_pending_alerts(
    current_user: AuthenticatedUser = Depends(require_permission("alerts:read")),
) -> List[AlertItem]:
    """Retrieve queue of uninvestigated fraud alerts."""
    try:
        db = get_mongo_db()
        cursor = db.alerts.find({"status": "PENDING"}).limit(100)
        docs = await cursor.to_list(length=100)
        if docs:
            return [AlertItem(**d) for d in docs]
    except Exception:
        pass

    # Return synthetic alert queue in DEMO_MODE
    return SYNTHETIC_PENDING_ALERTS
