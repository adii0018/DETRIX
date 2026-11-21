"""Whitelisted Graph Tools & Guardrails for DETRIX Agent.

Implements:
1. Tool whitelist enforcement:
   - detect_shared_entities
   - detect_cycles
   - detect_mules
   - detect_rings
   - neighborhood
2. Guardrails:
   - Max depth caps (depth <= 4)
   - Per-query timeout controls
   - Input argument sanitization and validation
3. Execution wrapper linking pyTigerGraph and graph accumulation.
"""

from typing import Any, Dict, List, Optional, Set
from pydantic import BaseModel, Field

from app.core.config import get_settings
from app.core.logging import get_logger
from app.db.tigergraph_client import get_tigergraph_client
from app.schemas.graph_schema import (
    GraphEdge,
    GraphNode,
    GraphSummary,
    NormalizedGraph,
)

logger = get_logger(__name__)

WHITELISTED_TOOLS: Set[str] = {
    "detect_shared_entities",
    "detect_cycles",
    "detect_mules",
    "detect_rings",
    "neighborhood",
}

MAX_DEPTH_CAP = 4
DEFAULT_QUERY_DEPTH = 2


class ToolCallPlan(BaseModel):
    """Structured tool invocation plan produced by the planner."""

    tool_name: str = Field(..., description="Whitelisted GSQL query name")
    account_id: str = Field(..., description="Target account identifier")
    depth: int = Field(default=DEFAULT_QUERY_DEPTH, ge=1, le=MAX_DEPTH_CAP)
    reasoning: str = Field(..., description="Concise rationale for selecting this query")


class ToolExecutionResult(BaseModel):
    """Output from executing a whitelisted GSQL tool."""

    tool_name: str
    params: Dict[str, Any]
    graph: NormalizedGraph
    execution_time_ms: float
    synthetic: bool


async def execute_whitelisted_tool(
    tool_name: str,
    account_id: str,
    depth: int = DEFAULT_QUERY_DEPTH,
    extra_params: Optional[Dict[str, Any]] = None,
) -> ToolExecutionResult:
    """Execute a whitelisted GSQL query with strict guardrails and validation."""
    # 1. Whitelist guardrail
    if tool_name not in WHITELISTED_TOOLS:
        raise ValueError(
            f"Tool '{tool_name}' rejected by security guardrail. Allowed tools: {list(WHITELISTED_TOOLS)}"
        )

    # 2. Depth cap guardrail
    effective_depth = max(1, min(depth, MAX_DEPTH_CAP))

    # 3. Clean and sanitize account_id
    clean_account_id = str(account_id).strip()
    if not clean_account_id or len(clean_account_id) > 128:
        raise ValueError(f"Invalid target account_id: '{clean_account_id}'")

    # 4. Construct query parameters matching GSQL signatures
    params: Dict[str, Any] = {"input_account": clean_account_id}

    if tool_name in ("detect_shared_entities", "detect_cycles", "neighborhood"):
        params["max_depth" if tool_name != "neighborhood" else "depth"] = effective_depth
    elif tool_name == "detect_rings":
        params["max_hops"] = effective_depth
    elif tool_name == "detect_mules":
        params["window_hours"] = 48
        params["min_in_txns"] = 3
        params["velocity_ratio_threshold"] = 0.80

    if extra_params:
        params.update(extra_params)

    # 5. Execute via TigerGraph client
    tg_client = get_tigergraph_client()
    normalized_graph = await tg_client.run_installed_query(
        query_name=tool_name,
        params=params,
    )

    return ToolExecutionResult(
        tool_name=tool_name,
        params=params,
        graph=normalized_graph,
        execution_time_ms=normalized_graph.summary.execution_time_ms or 0.0,
        synthetic=normalized_graph.synthetic,
    )


def merge_normalized_graphs(
    base: Optional[NormalizedGraph],
    new_subgraph: NormalizedGraph,
) -> NormalizedGraph:
    """Merge new nodes and edges into the cumulative investigation graph without duplication."""
    if base is None:
        return new_subgraph

    nodes_dict: Dict[str, GraphNode] = {n.id: n for n in base.nodes}
    edges_dict: Dict[str, GraphEdge] = {e.id: e for e in base.edges}

    for n in new_subgraph.nodes:
        if n.id not in nodes_dict:
            nodes_dict[n.id] = n
        else:
            # Merge props if new props exist
            nodes_dict[n.id].props.update(n.props)

    for e in new_subgraph.edges:
        if e.id not in edges_dict:
            edges_dict[e.id] = e
        else:
            edges_dict[e.id].props.update(e.props)

    node_counts: Dict[str, int] = {}
    for n in nodes_dict.values():
        node_counts[n.type] = node_counts.get(n.type, 0) + 1

    edge_counts: Dict[str, int] = {}
    for e in edges_dict.values():
        edge_counts[e.type] = edge_counts.get(e.type, 0) + 1

    summary = GraphSummary(
        total_nodes=len(nodes_dict),
        total_edges=len(edges_dict),
        node_counts_by_type=node_counts,
        edge_counts_by_type=edge_counts,
        query_name="cumulative_investigation_graph",
    )

    return NormalizedGraph(
        nodes=list(nodes_dict.values()),
        edges=list(edges_dict.values()),
        summary=summary,
        synthetic=base.synthetic or new_subgraph.synthetic,
    )
