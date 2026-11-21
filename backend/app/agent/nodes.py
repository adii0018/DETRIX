"""LangGraph Agent Nodes for DETRIX Fraud Investigation Pipeline.

Implements the five core pipeline stages:
1. parse_trigger_node
2. plan_node
3. execute_tool_node
4. update_belief_node
5. decide_node
With check_stop conditional routing.
"""

import re
from typing import Any, Dict, List, Literal
from app.agent.prompts import get_llm_client
from app.agent.state import InvestigationState
from app.agent.tools import execute_whitelisted_tool, merge_normalized_graphs
from app.core.logging import get_logger
from app.engine.decision import evaluate_decision
from app.engine.evidence import extract_evidence_from_graph
from app.engine.noisy_or import compute_noisy_or
from app.engine.policy_rag import get_policy_rag
from app.schemas.events import EventType
from app.services.events_bus import get_events_bus

logger = get_logger(__name__)


async def parse_trigger_node(state: InvestigationState) -> Dict[str, Any]:
    """Parse trigger payload into target entity ID and initial hypothesis."""
    events_bus = get_events_bus()
    trigger = state.trigger
    trigger_type = str(trigger.get("type", "account_id")).lower()
    trigger_val = str(trigger.get("value", "")).strip()

    target_acc = str(trigger.get("account_id", "")).strip()
    hypothesis = str(trigger.get("hypothesis", "")).strip()

    # Natural language extraction if provided
    if trigger_type == "natural_language":
        acc_match = re.search(r"ACC_[A-Za-z0-9_]+", trigger_val)
        if acc_match:
            target_acc = acc_match.group(0)
        else:
            target_acc = trigger_val

        if not hypothesis:
            if "mule" in trigger_val.lower():
                hypothesis = "Suspected money mule operating fan-in velocity and fast cash-out"
            elif "cycle" in trigger_val.lower() or "circular" in trigger_val.lower():
                hypothesis = "Suspected circular fund layering loop (A -> B -> C -> A)"
            elif "ring" in trigger_val.lower():
                hypothesis = "Suspected collusion fraud ring sharing digital credentials"
            else:
                hypothesis = f"Investigate account {target_acc} for suspicious activity"

    elif not target_acc:
        target_acc = trigger_val

    if not hypothesis:
        hypothesis = f"Evaluate fraud risk and network collusion for account {target_acc}"

    # Publish investigation.started
    await events_bus.publish_event(
        case_id=state.case_id,
        event_type=EventType.INVESTIGATION_STARTED,
        data={
            "case_id": state.case_id,
            "target_account": target_acc,
            "hypothesis": hypothesis,
            "trigger": trigger,
            "budget": state.budget,
        },
    )

    return {
        "target_account_id": target_acc,
        "hypothesis": hypothesis,
        "status": "PLANNING",
    }


async def plan_node(state: InvestigationState) -> Dict[str, Any]:
    """Plan next most informative GSQL query without repeats."""
    events_bus = get_events_bus()
    llm = get_llm_client()

    executed_tools = [str(q.get("tool_name")) for q in state.query_history if "tool_name" in q]

    plan = await llm.plan_next_tool(
        account_id=state.target_account_id,
        hypothesis=state.hypothesis,
        query_history=state.query_history,
        executed_tools=executed_tools,
        iteration=state.iteration,
    )

    await events_bus.publish_event(
        case_id=state.case_id,
        event_type=EventType.AGENT_PLANNING,
        data={
            "tool_name": plan.get("tool_name"),
            "depth": plan.get("depth", 2),
            "reasoning": plan.get("reasoning", ""),
            "iteration": state.iteration + 1,
        },
    )

    return {
        "pending_tool": plan,
        "status": "EXECUTING_TOOL",
    }


async def execute_tool_node(state: InvestigationState) -> Dict[str, Any]:
    """Execute whitelisted GSQL tool against TigerGraph with guardrails."""
    events_bus = get_events_bus()
    plan = state.pending_tool or {}
    tool_name = plan.get("tool_name", "neighborhood")
    depth = int(plan.get("depth", 2))

    await events_bus.publish_event(
        case_id=state.case_id,
        event_type=EventType.TOOL_STARTED,
        data={
            "tool_name": tool_name,
            "params": {"input_account": state.target_account_id, "depth": depth},
        },
    )

    try:
        tool_result = await execute_whitelisted_tool(
            tool_name=tool_name,
            account_id=state.target_account_id,
            depth=depth,
        )

        merged_graph = merge_normalized_graphs(state.graph, tool_result.graph)

        query_record = {
            "tool_name": tool_name,
            "params": tool_result.params,
            "nodes_discovered": tool_result.graph.summary.total_nodes,
            "edges_discovered": tool_result.graph.summary.total_edges,
            "duration_ms": tool_result.execution_time_ms,
            "synthetic": tool_result.synthetic,
            "status": "SUCCESS",
        }
        updated_history = list(state.query_history) + [query_record]

        await events_bus.publish_event(
            case_id=state.case_id,
            event_type=EventType.TOOL_COMPLETED,
            data={
                "tool_name": tool_name,
                "nodes_count": tool_result.graph.summary.total_nodes,
                "edges_count": tool_result.graph.summary.total_edges,
                "duration_ms": tool_result.execution_time_ms,
                "synthetic": tool_result.synthetic,
            },
        )

        return {
            "graph": merged_graph,
            "query_history": updated_history,
            "status": "UPDATING_BELIEF",
        }

    except Exception as exc:
        logger.error(f"Tool execution failed: {exc}", extra={"tool": tool_name, "error": str(exc)})
        error_record = {
            "tool_name": tool_name,
            "status": "FAILED",
            "error": str(exc),
        }
        return {
            "query_history": list(state.query_history) + [error_record],
            "status": "UPDATING_BELIEF",
            "error": str(exc),
        }


async def update_belief_node(state: InvestigationState) -> Dict[str, Any]:
    """Extract evidence items, update missing/conflicts, and recompute Bayesian belief."""
    events_bus = get_events_bus()

    # If graph is empty, pass through
    if state.graph is None:
        return {"iteration": state.iteration + 1, "status": "CHECKING_STOP"}

    # Extract latest query info
    latest_query = state.query_history[-1] if state.query_history else {}
    query_name = latest_query.get("tool_name", "neighborhood")

    # Extract evidence, missing info, and conflicts
    extracted = extract_evidence_from_graph(
        query_name=query_name,
        params=latest_query.get("params", {"input_account": state.target_account_id}),
        graph=state.graph,
    )

    # Accumulate evidence without duplicates (matching by name)
    existing_evidence_map = {e.name: e for e in state.evidence}
    new_discovered_names = []

    for item in extracted.evidence_items:
        if item.name not in existing_evidence_map or (item.present and not existing_evidence_map[item.name].present):
            existing_evidence_map[item.name] = item
            if item.present:
                new_discovered_names.append(item.name)

    updated_evidence = list(existing_evidence_map.values())

    # Deterministic confidence recalculation (Pure Python - Rule 1)
    new_belief = compute_noisy_or(prior=0.05, evidence_items=updated_evidence)

    # Accumulate missing information and conflicts
    missing_codes = {m.code for m in state.missing}
    updated_missing = list(state.missing)
    for m in extracted.missing_information:
        if m.code not in missing_codes:
            updated_missing.append(m)
            missing_codes.add(m.code)

    conflict_types = {c.conflict_type for c in state.conflicts}
    updated_conflicts = list(state.conflicts)
    for c in extracted.conflicting_signals:
        if c.conflict_type not in conflict_types:
            updated_conflicts.append(c)
            conflict_types.add(c.conflict_type)

    # Emit evidence and belief events
    if new_discovered_names:
        await events_bus.publish_event(
            case_id=state.case_id,
            event_type=EventType.EVIDENCE_DISCOVERED,
            data={"new_evidence": new_discovered_names},
        )

    await events_bus.publish_event(
        case_id=state.case_id,
        event_type=EventType.BELIEF_UPDATED,
        data={
            "confidence_score": new_belief.final_confidence,
            "prior": new_belief.prior,
            "items_count": len(new_belief.items),
            "breakdown": [item.model_dump() for item in new_belief.items],
        },
    )

    return {
        "evidence": updated_evidence,
        "belief": new_belief,
        "missing": updated_missing,
        "conflicts": updated_conflicts,
        "iteration": state.iteration + 1,
        "status": "CHECKING_STOP",
    }


def check_stop_condition(state: InvestigationState) -> Literal["decide", "loop"]:
    """Conditional edge determining whether to continue exploring or finalize decision."""
    # 1. Budget exhausted
    if state.iteration >= state.budget:
        return "decide"

    # 2. All 5 core queries executed
    executed_tools = {str(q.get("tool_name")) for q in state.query_history}
    core_tools = {"detect_shared_entities", "detect_cycles", "detect_mules", "detect_rings", "neighborhood"}
    if core_tools.issubset(executed_tools):
        return "decide"

    # 3. High confidence confirmed (>= 0.82) with no high-severity conflicts
    has_high_conflict = any(c.severity == "HIGH" for c in state.conflicts)
    if state.belief.final_confidence >= 0.82 and not has_high_conflict and state.iteration >= 2:
        return "decide"

    # 4. Low risk confirmed (<= 0.08) after exploring infrastructure
    if state.belief.final_confidence <= 0.08 and state.iteration >= 3:
        return "decide"

    return "loop"


async def decide_node(state: InvestigationState) -> Dict[str, Any]:
    """Retrieve policies, run deterministic decision engine, and synthesize explanation."""
    events_bus = get_events_bus()
    policy_rag = get_policy_rag()
    llm = get_llm_client()

    # 1. Retrieve top matching policies from ChromaDB
    query_text = f"{state.hypothesis} " + " ".join(e.name for e in state.evidence if e.present)
    policies = policy_rag.retrieve_relevant_policies(query=query_text, top_k=2)

    await events_bus.publish_event(
        case_id=state.case_id,
        event_type=EventType.POLICY_RETRIEVED,
        data={
            "policies": [
                {"id": p["policy_id"], "title": p["title"], "relevance": p["relevance_score"]}
                for p in policies
            ]
        },
    )

    # 2. Deterministic Decision Engine
    decision_result = evaluate_decision(
        belief=state.belief,
        missing_info=state.missing,
        conflicts=state.conflicts,
        policy_citations=policies,
    )

    # 3. User-facing explanation referencing evidence IDs
    evidence_names = [item.name for item in state.belief.items if item.present]
    missing_codes = [m.code for m in state.missing]
    conflict_types = [c.conflict_type for c in state.conflicts]
    policy_ids = [p["policy_id"] for p in policies]

    explanation = await llm.explain_decision(
        action=decision_result.action.value,
        confidence=decision_result.confidence_score,
        evidence_names=evidence_names,
        missing_codes=missing_codes,
        conflicts=conflict_types,
        policy_ids=policy_ids,
    )

    # 4. Emit final recommendation and completion events
    await events_bus.publish_event(
        case_id=state.case_id,
        event_type=EventType.RECOMMENDATION_CREATED,
        data={
            "action": decision_result.action.value,
            "confidence_score": decision_result.confidence_score,
            "requires_human_approval": decision_result.requires_human_approval,
            "decision_summary": decision_result.decision_summary,
            "primary_factors": decision_result.primary_factors,
            "policy_citations": decision_result.policy_citations,
            "explanation": explanation,
        },
    )

    await events_bus.publish_event(
        case_id=state.case_id,
        event_type=EventType.INVESTIGATION_COMPLETED,
        data={
            "case_id": state.case_id,
            "target_account": state.target_account_id,
            "final_action": decision_result.action.value,
            "final_confidence": decision_result.confidence_score,
            "iterations_executed": state.iteration,
            "total_nodes_in_graph": state.graph.summary.total_nodes if state.graph else 0,
            "total_edges_in_graph": state.graph.summary.total_edges if state.graph else 0,
            "synthetic": state.graph.synthetic if state.graph else False,
        },
    )

    return {
        "policies": policies,
        "decision": decision_result,
        "explanation": explanation,
        "status": "COMPLETED",
    }
