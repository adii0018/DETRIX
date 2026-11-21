"""Versioned Event Contract for DETRIX Investigation Streaming.

Schema Version: "1.0"
Event Types:
- investigation.started
- agent.planning
- tool.started
- tool.completed
- evidence.discovered
- belief.updated
- policy.retrieved
- recommendation.created
- investigation.completed
- investigation.failed
"""

import json
import uuid
from datetime import datetime, timezone
from enum import Enum
from typing import Any, Dict, Optional
from pydantic import BaseModel, Field


class EventType(str, Enum):
    INVESTIGATION_STARTED = "investigation.started"
    AGENT_PLANNING = "agent.planning"
    TOOL_STARTED = "tool.started"
    TOOL_COMPLETED = "tool.completed"
    EVIDENCE_DISCOVERED = "evidence.discovered"
    BELIEF_UPDATED = "belief.updated"
    POLICY_RETRIEVED = "policy.retrieved"
    RECOMMENDATION_CREATED = "recommendation.created"
    INVESTIGATION_COMPLETED = "investigation.completed"
    INVESTIGATION_FAILED = "investigation.failed"


class InvestigationEvent(BaseModel):
    """Authoritative event format persisted and streamed over SSE."""

    schema_version: str = Field(default="1.0", description="Contract schema version")
    event_id: str = Field(default_factory=lambda: str(uuid.uuid4()), description="Unique event identifier")
    case_id: str = Field(..., description="Investigation case identifier")
    type: EventType = Field(..., description="Event type identifier")
    ts: str = Field(
        default_factory=lambda: datetime.now(timezone.utc).isoformat(),
        description="ISO 8601 UTC timestamp",
    )
    seq: int = Field(..., description="Monotonically increasing sequence number per case")
    data: Dict[str, Any] = Field(default_factory=dict, description="Event payload")

    def to_sse_message(self) -> Dict[str, Any]:
        """Format event for sse-starlette EventSourceResponse."""
        return {
            "id": self.event_id,
            "event": self.type.value,
            "data": json.dumps(
                {
                    "schema_version": self.schema_version,
                    "event_id": self.event_id,
                    "case_id": self.case_id,
                    "type": self.type.value,
                    "ts": self.ts,
                    "seq": self.seq,
                    "data": self.data,
                },
                default=str,
            ),
        }
