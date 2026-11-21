"""Append-Only Hash-Chained Audit Trail for DETRIX.

Enforces Non-negotiable Rule 9:
"Audit logs are append-only: no update/delete endpoints. Add a hash chain
 (each entry stores hash of previous entry) so tampering is detectable."

And Non-negotiable Rule 5:
"A recommendation is NOT an executed action. Freeze/escalate require an explicit,
 authorized human approval endpoint and are written to the audit log."
"""

import asyncio
import hashlib
import json
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

from app.core.config import get_settings
from app.core.logging import get_logger
from app.db.mongo_client import get_mongo_db

logger = get_logger(__name__)

GENESIS_HASH = "0000000000000000000000000000000000000000000000000000000000000000"


class AuditEntry(BaseModel):
    """Cryptographically chained tamper-evident audit record."""

    seq: int = Field(..., description="Monotonically increasing sequence integer")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    actor_id: str
    actor_email: str
    actor_role: str
    case_id: Optional[str] = None
    action: str = Field(..., description="Audited event name, e.g. FREEZE_EXECUTED, RECOMMENDATION_APPROVED")
    before_state: Optional[Dict[str, Any]] = None
    after_state: Optional[Dict[str, Any]] = None
    comment: Optional[str] = None
    ip_address: Optional[str] = None
    ts: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    prev_hash: str = Field(..., description="SHA-256 hash of the immediately preceding audit entry")
    entry_hash: str = Field(..., description="SHA-256 hash of this entry including prev_hash")


class AuditVerificationResult(BaseModel):
    """Result of audit chain cryptographic verification."""

    valid: bool
    total_entries: int
    genesis_hash: str
    latest_hash: str
    tampered_seq: Optional[int] = None
    error_detail: Optional[str] = None


class AuditService:
    """Manages append-only recording and chain integrity verification."""

    def __init__(self) -> None:
        self.settings = get_settings()
        self._entries: List[AuditEntry] = []
        self._latest_hash: str = GENESIS_HASH
        self._lock = asyncio.Lock()

    def _calculate_hash(
        self,
        seq: int,
        actor_id: str,
        case_id: Optional[str],
        action: str,
        ts: str,
        prev_hash: str,
        after_state: Optional[Dict[str, Any]],
        comment: Optional[str],
    ) -> str:
        """Compute deterministic SHA-256 hash of an audit entry."""
        payload_str = (
            f"{seq}|{actor_id}|{case_id or ''}|{action}|{ts}|{prev_hash}|"
            f"{json.dumps(after_state, sort_keys=True, default=str)}|{comment or ''}"
        )
        return hashlib.sha256(payload_str.encode("utf-8")).hexdigest()

    async def record_event(
        self,
        actor_id: str,
        actor_email: str,
        actor_role: str,
        action: str,
        case_id: Optional[str] = None,
        before_state: Optional[Dict[str, Any]] = None,
        after_state: Optional[Dict[str, Any]] = None,
        comment: Optional[str] = None,
        ip_address: Optional[str] = None,
    ) -> AuditEntry:
        """Append an auditable event with cryptographic hash chaining. No update/delete."""
        async with self._lock:
            seq = len(self._entries) + 1
            prev_hash = self._latest_hash
            ts = datetime.now(timezone.utc).isoformat()

            entry_hash = self._calculate_hash(
                seq=seq,
                actor_id=actor_id,
                case_id=case_id,
                action=action,
                ts=ts,
                prev_hash=prev_hash,
                after_state=after_state,
                comment=comment,
            )

            entry = AuditEntry(
                seq=seq,
                actor_id=actor_id,
                actor_email=actor_email,
                actor_role=actor_role,
                case_id=case_id,
                action=action,
                before_state=before_state,
                after_state=after_state,
                comment=comment,
                ip_address=ip_address,
                ts=ts,
                prev_hash=prev_hash,
                entry_hash=entry_hash,
            )

            self._entries.append(entry)
            self._latest_hash = entry_hash

            # Persist to MongoDB
            try:
                db = get_mongo_db()
                doc = entry.model_dump()
                doc["_id"] = entry.id
                await db.audit_logs.insert_one(doc)
            except Exception as exc:
                if not self.settings.DEMO_MODE:
                    logger.error(f"Failed to persist audit log: {exc}")

        logger.info(
            f"Audit event recorded: {action} by {actor_email} [seq={seq}]",
            extra={"action": action, "actor": actor_email, "case_id": case_id, "seq": seq},
        )
        return entry

    async def get_entries(
        self,
        case_id: Optional[str] = None,
        limit: int = 100,
        skip: int = 0,
    ) -> List[AuditEntry]:
        """Read audit entries. Read-only access."""
        entries = self._entries
        if case_id:
            entries = [e for e in entries if e.case_id == case_id]

        return entries[skip : skip + limit]

    def verify_chain_integrity(self) -> AuditVerificationResult:
        """Cryptographically verify all links in the audit hash chain."""
        if not self._entries:
            return AuditVerificationResult(
                valid=True,
                total_entries=0,
                genesis_hash=GENESIS_HASH,
                latest_hash=GENESIS_HASH,
            )

        expected_prev_hash = GENESIS_HASH

        for idx, entry in enumerate(self._entries):
            # 1. Check prev_hash pointer matches previous entry_hash
            if entry.prev_hash != expected_prev_hash:
                return AuditVerificationResult(
                    valid=False,
                    total_entries=len(self._entries),
                    genesis_hash=GENESIS_HASH,
                    latest_hash=self._latest_hash,
                    tampered_seq=entry.seq,
                    error_detail=(
                        f"Chain broken at seq {entry.seq}: prev_hash '{entry.prev_hash[:12]}...' "
                        f"does not match expected hash '{expected_prev_hash[:12]}...'"
                    ),
                )

            # 2. Recompute current hash to detect internal attribute tampering
            recomputed_hash = self._calculate_hash(
                seq=entry.seq,
                actor_id=entry.actor_id,
                case_id=entry.case_id,
                action=entry.action,
                ts=entry.ts,
                prev_hash=entry.prev_hash,
                after_state=entry.after_state,
                comment=entry.comment,
            )

            if entry.entry_hash != recomputed_hash:
                return AuditVerificationResult(
                    valid=False,
                    total_entries=len(self._entries),
                    genesis_hash=GENESIS_HASH,
                    latest_hash=self._latest_hash,
                    tampered_seq=entry.seq,
                    error_detail=(
                        f"Tampering detected at seq {entry.seq}: recorded hash '{entry.entry_hash[:12]}...' "
                        f"does not match recomputed hash '{recomputed_hash[:12]}...'"
                    ),
                )

            expected_prev_hash = entry.entry_hash

        return AuditVerificationResult(
            valid=True,
            total_entries=len(self._entries),
            genesis_hash=GENESIS_HASH,
            latest_hash=self._latest_hash,
        )


_audit_service_instance: Optional[AuditService] = None


def get_audit_service() -> AuditService:
    """Retrieve active AuditService singleton."""
    global _audit_service_instance
    if _audit_service_instance is None:
        _audit_service_instance = AuditService()
    return _audit_service_instance
