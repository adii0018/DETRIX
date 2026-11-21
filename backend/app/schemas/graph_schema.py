"""Uniform Graph Schemas for DETRIX.

Normalizes pyTigerGraph responses and graph queries into a standardized
Cytoscape-compatible JSON structure:
{
    "nodes": [{"id": ..., "type": ..., "props": {...}}],
    "edges": [{"id": ..., "source": ..., "target": ..., "type": ..., "props": {...}}],
    "summary": {...},
    "synthetic": true/false
}
"""

from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class GraphNode(BaseModel):
    """Represents a vertex in the fraud graph."""

    id: str = Field(..., description="Unique entity ID (e.g. account number, device hash, IP)")
    type: str = Field(..., description="Vertex type: Account, Transaction, Device, IP, Phone")
    props: Dict[str, Any] = Field(default_factory=dict, description="Vertex attributes and metadata")


class GraphEdge(BaseModel):
    """Represents a directed or undirected relationship between vertices."""

    id: str = Field(..., description="Unique edge identifier")
    source: str = Field(..., description="Source vertex ID")
    target: str = Field(..., description="Target vertex ID")
    type: str = Field(..., description="Edge type: USES_DEVICE, USES_IP, HAS_PHONE, SENDS, TO")
    props: Dict[str, Any] = Field(default_factory=dict, description="Edge attributes (e.g. timestamp, amount)")


class GraphSummary(BaseModel):
    """Aggregated structural metrics of the extracted subgraph."""

    total_nodes: int = Field(default=0, description="Total count of vertices")
    total_edges: int = Field(default=0, description="Total count of edges")
    node_counts_by_type: Dict[str, int] = Field(default_factory=dict, description="Counts broken down by vertex type")
    edge_counts_by_type: Dict[str, int] = Field(default_factory=dict, description="Counts broken down by edge type")
    query_name: Optional[str] = Field(default=None, description="Name of the GSQL query that produced this graph")
    query_params: Optional[Dict[str, Any]] = Field(default=None, description="Query execution parameters")
    execution_time_ms: Optional[float] = Field(default=None, description="Query execution duration in ms")
    metadata: Dict[str, Any] = Field(default_factory=dict, description="Additional query-specific analytical outputs")


class NormalizedGraph(BaseModel):
    """Authoritative normalized graph format returned by DETRIX backend."""

    nodes: List[GraphNode] = Field(default_factory=list, description="List of vertices")
    edges: List[GraphEdge] = Field(default_factory=list, description="List of edges")
    summary: GraphSummary = Field(default_factory=GraphSummary, description="Aggregated graph summary")
    synthetic: bool = Field(
        default=False,
        description="Whether this graph was produced from synthetic fixtures in DEMO_MODE",
    )
