"""LangGraph Investigation Workflow Orchestrator for DETRIX.

Assembles and compiles the StateGraph:
START -> parse_trigger -> plan -> execute_tool -> update_belief -> check_stop?
           ^                                                            |
           |----------------------- "loop" -----------------------------|
                                                                        v ("decide")
                                                                      decide -> END
"""

import traceback
from typing import Any, Dict, Optional
from langgraph.graph import END, START, StateGraph

from app.agent.nodes import (
    check_stop_condition,
    decide_node,
    execute_tool_node,
    parse_trigger_node,
    plan_node,
    update_belief_node,
)
from app.agent.state import InvestigationState
from app.core.logging import get_logger
from app.schemas.events import EventType
from app.services.events_bus import get_events_bus

logger = get_logger(__name__)


def build_investigation_graph() -> Any:
    """Construct and compile the LangGraph StateGraph workflow."""
    workflow = StateGraph(InvestigationState)

    # 1. Add Workflow Nodes
    workflow.add_node("parse_trigger", parse_trigger_node)
    workflow.add_node("plan", plan_node)
    workflow.add_node("execute_tool", execute_tool_node)
    workflow.add_node("update_belief", update_belief_node)
    workflow.add_node("decide", decide_node)

    # 2. Add Fixed Edges
    workflow.add_edge(START, "parse_trigger")
    workflow.add_edge("parse_trigger", "plan")
    workflow.add_edge("plan", "execute_tool")
    workflow.add_edge("execute_tool", "update_belief")

    # 3. Add Conditional Edge for the Planning/Execution Loop
    workflow.add_conditional_edges(
        "update_belief",
        check_stop_condition,
        {
            "loop": "plan",
            "decide": "decide",
        },
    )

    workflow.add_edge("decide", END)

    return workflow.compile()


# Compiled Singleton Application
investigation_pipeline = build_investigation_graph()


async def run_investigation(
    case_id: str,
    trigger: Dict[str, Any],
    budget: int = 5,
) -> InvestigationState:
    """Execute the full investigation pipeline as an asynchronous background workflow."""
    events_bus = get_events_bus()

    initial_state = InvestigationState(
        case_id=case_id,
        trigger=trigger,
        budget=budget,
    )

    try:
        logger.info(f"Starting investigation pipeline for case: {case_id}")
        final_state_dict = await investigation_pipeline.ainvoke(initial_state)

        if isinstance(final_state_dict, dict):
            final_state = InvestigationState(**final_state_dict)
        else:
            final_state = final_state_dict

        logger.info(
            f"Investigation {case_id} completed successfully with action: "
            f"{final_state.decision.action.value if final_state.decision else 'UNKNOWN'}"
        )
        return final_state

    except Exception as exc:
        err_msg = f"Investigation pipeline failed for case {case_id}: {exc}"
        logger.error(err_msg, extra={"case_id": case_id, "error": str(exc), "trace": traceback.format_exc()})

        await events_bus.publish_event(
            case_id=case_id,
            event_type=EventType.INVESTIGATION_FAILED,
            data={
                "case_id": case_id,
                "error": str(exc),
                "trace": traceback.format_exc(),
            },
        )

        initial_state.status = "FAILED"
        initial_state.error = str(exc)
        return initial_state
