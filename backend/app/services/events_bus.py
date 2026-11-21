"""Asynchronous Event Bus & Reconnection Store for DETRIX.

Handles:
1. Publishing InvestigationEvents with monotonic sequence numbers.
2. Persisting events to MongoDB (or in-memory fallback in DEMO_MODE).
3. Broadcasting to active SSE subscriber queues.
4. Resuming streams seamlessly via Last-Event-ID or last sequence number.
"""

import asyncio
from datetime import datetime, timezone
from typing import Any, AsyncGenerator, Dict, List, Optional
from pymongo.errors import PyMongoError

from app.core.config import get_settings
from app.core.logging import get_logger
from app.db.mongo_client import get_mongo_db
from app.schemas.events import EventType, InvestigationEvent

logger = get_logger(__name__)


class EventsBus:
    """Central event broker for investigation SSE streaming and persistence."""

    def __init__(self) -> None:
        self.settings = get_settings()
        # In-memory storage for rapid replay and DEMO_MODE fallback: case_id -> list of events
        self._event_store: Dict[str, List[InvestigationEvent]] = {}
        # Active subscriber queues: case_id -> set of asyncio.Queue
        self._subscribers: Dict[str, set[asyncio.Queue]] = {}
        # Sequence counters: case_id -> current max sequence integer
        self._case_sequences: Dict[str, int] = {}
        self._lock = asyncio.Lock()

    async def publish_event(
        self,
        case_id: str,
        event_type: EventType,
        data: Dict[str, Any],
    ) -> InvestigationEvent:
        """Create, sequence, persist, and broadcast an investigation event."""
        async with self._lock:
            current_seq = self._case_sequences.get(case_id, 0) + 1
            self._case_sequences[case_id] = current_seq

            event = InvestigationEvent(
                case_id=case_id,
                type=event_type,
                seq=current_seq,
                data=data,
            )

            # 1. In-memory append
            if case_id not in self._event_store:
                self._event_store[case_id] = []
            self._event_store[case_id].append(event)

            # 2. Persist to MongoDB (if available)
            await self._persist_to_mongo(event)

            # 3. Broadcast to all active SSE subscriber queues
            if case_id in self._subscribers:
                for queue in list(self._subscribers[case_id]):
                    try:
                        queue.put_nowait(event)
                    except asyncio.QueueFull:
                        logger.warning(f"Subscriber queue full for case {case_id}")

        logger.debug(
            f"Event published: {event.type.value} [seq={event.seq}]",
            extra={"case_id": case_id, "type": event.type.value, "seq": event.seq},
        )
        return event

    async def _persist_to_mongo(self, event: InvestigationEvent) -> None:
        """Persist event to MongoDB collection 'investigation_events'."""
        try:
            db = get_mongo_db()
            doc = event.model_dump()
            doc["_id"] = event.event_id
            await db.investigation_events.insert_one(doc)
        except Exception as exc:
            # Fallback to in-memory store in DEMO_MODE or when MongoDB is not running
            if not self.settings.DEMO_MODE:
                logger.error("Failed to persist event to MongoDB", extra={"error": str(exc)})

    async def get_events(
        self,
        case_id: str,
        after_event_id: Optional[str] = None,
    ) -> List[InvestigationEvent]:
        """Fetch historical events for a case, optionally resuming after after_event_id."""
        events = self._event_store.get(case_id, [])

        # If not in memory, attempt MongoDB lookup
        if not events:
            try:
                db = get_mongo_db()
                cursor = db.investigation_events.find({"case_id": case_id}).sort("seq", 1)
                docs = await cursor.to_list(length=1000)
                events = [InvestigationEvent(**doc) for doc in docs]
                self._event_store[case_id] = events
            except Exception:
                pass

        if not after_event_id:
            return list(events)

        # Find index of after_event_id and return subsequent events
        idx = next((i for i, e in enumerate(events) if e.event_id == after_event_id), -1)
        if idx != -1:
            return list(events[idx + 1:])
        return list(events)

    async def subscribe(
        self,
        case_id: str,
        last_event_id: Optional[str] = None,
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """Subscribe to an SSE event stream for a case with replay and heartbeats."""
        queue: asyncio.Queue = asyncio.Queue(maxsize=100)

        async with self._lock:
            if case_id not in self._subscribers:
                self._subscribers[case_id] = set()
            self._subscribers[case_id].add(queue)

        try:
            # 1. Replay missed/historical events
            historical_events = await self.get_events(case_id, after_event_id=last_event_id)
            for hist_event in historical_events:
                yield hist_event.to_sse_message()

            # 2. Stream live events with heartbeat
            while True:
                try:
                    # Wait up to 15 seconds for a new event; emit heartbeat comment on timeout
                    event: InvestigationEvent = await asyncio.wait_for(queue.get(), timeout=15.0)
                    yield event.to_sse_message()

                    # Exit stream if investigation reached terminal state
                    if event.type in (EventType.INVESTIGATION_COMPLETED, EventType.INVESTIGATION_FAILED):
                        break

                except asyncio.TimeoutError:
                    # SSE heartbeat comment keeps the TCP socket open through load balancers
                    yield {
                        "comment": f"heartbeat {datetime.now(timezone.utc).isoformat()}",
                    }

        finally:
            async with self._lock:
                if case_id in self._subscribers and queue in self._subscribers[case_id]:
                    self._subscribers[case_id].remove(queue)
                    if not self._subscribers[case_id]:
                        del self._subscribers[case_id]


_events_bus_instance: Optional[EventsBus] = None


def get_events_bus() -> EventsBus:
    """Retrieve or initialize the active EventsBus singleton."""
    global _events_bus_instance
    if _events_bus_instance is None:
        _events_bus_instance = EventsBus()
    return _events_bus_instance
