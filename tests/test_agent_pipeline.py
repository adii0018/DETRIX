"""Unit and End-to-End Tests for LangGraph Fraud Investigation Agent."""

import pytest
from app.agent.graph import run_investigation
from app.agent.state import InvestigationState
from app.engine.decision import ActionRecommendation


@pytest.mark.asyncio
async def test_agent_investigation_mule_account():
    """Verify end-to-end agent workflow for mule account in DEMO_MODE."""
    case_id = "CASE-TEST-MULE-01"
    trigger = {
        "type": "account_id",
        "value": "ACC_MULE_MAIN",
        "hypothesis": "Suspected money mule operating rapid deposits",
    }

    state: InvestigationState = await run_investigation(
        case_id=case_id,
        trigger=trigger,
        budget=4,
    )

    assert state.case_id == case_id
    assert state.status == "COMPLETED"
    assert state.target_account_id == "ACC_MULE_MAIN"
    assert len(state.query_history) >= 2
    assert state.iteration <= 4

    # Rule 2: Verify queries in history are distinct (no repeats)
    query_names = [q["tool_name"] for q in state.query_history if "tool_name" in q]
    assert len(query_names) == len(set(query_names)), "Agent repeated a query in violation of Rule 2"

    # Rule 1: Confidence score computed by Python Noisy-OR
    assert state.belief.final_confidence > 0.05
    assert len(state.belief.items) > 0

    # Decision verification
    assert state.decision is not None
    assert state.decision.action in [
        ActionRecommendation.FREEZE_ESCALATE,
        ActionRecommendation.HOLD_REQUEST_DOCS,
    ]
    assert state.decision.requires_human_approval is True

    # Explanation and Graph verification
    assert state.explanation is not None
    assert len(state.explanation) > 20
    assert state.graph is not None
    assert state.graph.summary.total_nodes > 0


@pytest.mark.asyncio
async def test_agent_natural_language_trigger_resolution():
    """Verify natural language trigger text resolves to target account entity and hypothesis."""
    case_id = "CASE-TEST-NL-01"
    trigger = {
        "type": "natural_language",
        "value": "Please inspect account ACC_FRAUD_SHDEV_01 for shared rooted devices",
    }

    state = await run_investigation(case_id=case_id, trigger=trigger, budget=3)

    assert state.target_account_id == "ACC_FRAUD_SHDEV_01"
    assert state.status == "COMPLETED"
    assert state.graph is not None
    assert state.graph.synthetic is True  # Demo mode synthetic flag (Rule 3)
