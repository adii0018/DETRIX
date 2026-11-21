"""Unit Tests for Event Contract, Monotonic Sequencing, and SSE Replay."""

import pytest
from app.schemas.events import EventType, InvestigationEvent
from app.services.events_bus import EventsBus


@pytest.mark.asyncio
async def test_events_contract_and_monotonic_sequence():
    """Verify published events strictly conform to schema_version 1.0 and monotonic sequence numbers."""
    bus = EventsBus()
    case_id = "CASE-EVENT-TEST-01"

    e1 = await bus.publish_event(case_id, EventType.INVESTIGATION_STARTED, {"target": "ACC_01"})
    e2 = await bus.publish_event(case_id, EventType.AGENT_PLANNING, {"tool": "neighborhood"})
    e3 = await bus.publish_event(case_id, EventType.TOOL_STARTED, {"tool": "neighborhood"})
    e4 = await bus.publish_event(case_id, EventType.TOOL_COMPLETED, {"nodes": 5})

    assert e1.schema_version == "1.0"
    assert e1.seq == 1
    assert e2.seq == 2
    assert e3.seq == 3
    assert e4.seq == 4

    # Format check for SSE
    msg = e1.to_sse_message()
    assert msg["id"] == e1.event_id
    assert msg["event"] == EventType.INVESTIGATION_STARTED.value
    assert "schema_version" in msg["data"]


@pytest.mark.asyncio
async def test_events_bus_reconnection_last_event_id():
    """Verify event bus replays missed events starting after Last-Event-ID."""
    bus = EventsBus()
    case_id = "CASE-EVENT-REPLAY-02"

    e1 = await bus.publish_event(case_id, EventType.INVESTIGATION_STARTED, {"step": 1})
    e2 = await bus.publish_event(case_id, EventType.AGENT_PLANNING, {"step": 2})
    e3 = await bus.publish_event(case_id, EventType.TOOL_STARTED, {"step": 3})

    # Client reconnects having seen e1
    replayed = await bus.get_events(case_id, after_event_id=e1.event_id)
    assert len(replayed) == 2
    assert replayed[0].event_id == e2.event_id
    assert replayed[1].event_id == e3.event_id
