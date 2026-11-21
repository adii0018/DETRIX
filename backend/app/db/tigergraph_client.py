"""TigerGraph Savanna Client & GSQL Query Runner for DETRIX.

Handles:
1. pyTigerGraph connection & automated secret-based token acquisition/refresh.
2. Parameterized installed query execution with timeout & exponential backoff retries.
3. Uniform graph normalizer converting raw GSQL responses to Cytoscape-compatible
   NormalizedGraph ({nodes, edges, summary, synthetic}).
4. Strict enforcement of Non-negotiable Rule 3:
   - If TigerGraph is unreachable and DEMO_MODE is FALSE -> raises TigerGraphConnectionError.
   - If TigerGraph is unreachable and DEMO_MODE is TRUE -> serves clearly labeled
     synthetic fixtures where EVERY response, node, edge, and summary carries "synthetic": true.
"""

import asyncio
import time
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple, Union

try:
    import pyTigerGraph as tg
except ImportError:
    tg = None

from app.core.config import get_settings
from app.core.logging import get_logger
from app.schemas.graph_schema import (
    GraphEdge,
    GraphNode,
    GraphSummary,
    NormalizedGraph,
)
from app.schemas.health_schema import ComponentHealth

logger = get_logger(__name__)


class TigerGraphError(Exception):
    """Base exception for TigerGraph operations."""
    pass


class TigerGraphConnectionError(TigerGraphError):
    """Raised when TigerGraph cannot be reached or ping fails."""
    pass


class TigerGraphAuthError(TigerGraphError):
    """Raised when authentication or token acquisition fails."""
    pass


class TigerGraphQueryError(TigerGraphError):
    """Raised when an installed GSQL query fails to execute."""
    pass


class TigerGraphClient:
    """Manages connection, token lifecycle, and queries against TigerGraph."""

    def __init__(self) -> None:
        self.settings = get_settings()
        self._conn: Optional[Any] = None
        self._token: Optional[str] = self.settings.TIGERGRAPH_API_TOKEN
        self._token_expires_at: Optional[float] = None
        self._is_connected: bool = False
        self._synthetic_fixture_store: Optional[Dict[str, Any]] = None

    def _get_connection(self) -> Any:
        """Create or return an underlying pyTigerGraph connection."""
        if tg is None:
            raise TigerGraphConnectionError("pyTigerGraph library is not installed.")

        if self._conn is None:
            try:
                self._conn = tg.TigerGraphConnection(
                    host=self.settings.TIGERGRAPH_HOST,
                    restppPort=self.settings.TIGERGRAPH_REST_PORT,
                    graphname=self.settings.TIGERGRAPH_GRAPH_NAME,
                    username=self.settings.TIGERGRAPH_USERNAME,
                    password=self.settings.TIGERGRAPH_PASSWORD,
                    apiToken=self._token if self._token else "",
                )
            except Exception as exc:
                logger.error("Failed to initialize TigerGraph connection instance", extra={"error": str(exc)})
                raise TigerGraphConnectionError(f"TigerGraph init error: {exc}") from exc

        return self._conn

    async def ensure_token(self) -> str:
        """Ensure a valid REST++ authentication token is active."""
        if self._token and (self._token_expires_at is None or time.time() < self._token_expires_at - 60):
            return self._token

        # If a secret is provided, request a fresh token
        if self.settings.TIGERGRAPH_SECRET:
            conn = self._get_connection()
            try:
                loop = asyncio.get_running_loop()
                token = await loop.run_in_executor(
                    None,
                    lambda: conn.getToken(self.settings.TIGERGRAPH_SECRET),
                )
                if isinstance(token, tuple):
                    token = token[0]
                self._token = token
                self._token_expires_at = time.time() + 86400  # Default 24h lifetime
                conn.apiToken = self._token
                logger.info("Acquired fresh TigerGraph auth token")
                return self._token
            except Exception as exc:
                logger.error("Failed to acquire TigerGraph token with secret", extra={"error": str(exc)})
                raise TigerGraphAuthError(f"TigerGraph token generation failed: {exc}") from exc

        return self._token or ""

    async def check_health(self) -> ComponentHealth:
        """Check TigerGraph cluster health and response latency."""
        start_time = time.perf_counter()
        try:
            conn = self._get_connection()
            loop = asyncio.get_running_loop()
            # conn.echo() queries REST++ server status
            echo_resp = await asyncio.wait_for(
                loop.run_in_executor(None, conn.echo),
                timeout=float(self.settings.TIGERGRAPH_TIMEOUT_SECONDS),
            )
            latency_ms = round((time.perf_counter() - start_time) * 1000, 2)
            self._is_connected = True
            return ComponentHealth(
                status="healthy",
                latency_ms=latency_ms,
                details={
                    "host": self.settings.TIGERGRAPH_HOST,
                    "graph": self.settings.TIGERGRAPH_GRAPH_NAME,
                    "echo": echo_resp,
                },
                synthetic=False,
            )
        except Exception as exc:
            latency_ms = round((time.perf_counter() - start_time) * 1000, 2)
            self._is_connected = False
            error_msg = f"TigerGraph connection failed: {str(exc)}"
            logger.warning("TigerGraph health check failed", extra={"error": str(exc), "latency_ms": latency_ms})

            if self.settings.DEMO_MODE:
                return ComponentHealth(
                    status="degraded",
                    latency_ms=latency_ms,
                    details={
                        "host": self.settings.TIGERGRAPH_HOST,
                        "graph": self.settings.TIGERGRAPH_GRAPH_NAME,
                        "mode": "DEMO_MODE active - synthetic fixtures enabled",
                    },
                    error=error_msg,
                    synthetic=True,
                )

            return ComponentHealth(
                status="unhealthy",
                latency_ms=latency_ms,
                details={
                    "host": self.settings.TIGERGRAPH_HOST,
                    "graph": self.settings.TIGERGRAPH_GRAPH_NAME,
                },
                error=error_msg,
                synthetic=False,
            )

    async def run_installed_query(
        self,
        query_name: str,
        params: Optional[Dict[str, Any]] = None,
        timeout: Optional[int] = None,
    ) -> NormalizedGraph:
        """Execute an installed GSQL query with retries and return normalized graph.

        Adheres strictly to Rule 2 (traceability) and Rule 3 (no fabricated data without DEMO_MODE).
        """
        params = params or {}
        effective_timeout = timeout or self.settings.TIGERGRAPH_TIMEOUT_SECONDS
        max_retries = self.settings.TIGERGRAPH_MAX_RETRIES
        delay = 0.5
        last_error: Optional[Exception] = None

        start_time = time.perf_counter()

        for attempt in range(1, max_retries + 1):
            try:
                conn = self._get_connection()
                await self.ensure_token()

                loop = asyncio.get_running_loop()
                raw_result = await asyncio.wait_for(
                    loop.run_in_executor(
                        None,
                        lambda: conn.runInstalledQuery(
                            query_name,
                            params=params,
                            timeout=effective_timeout * 1000,
                        ),
                    ),
                    timeout=float(effective_timeout) + 2.0,
                )

                duration_ms = round((time.perf_counter() - start_time) * 1000, 2)
                logger.info(
                    f"GSQL query {query_name} executed successfully",
                    extra={"query": query_name, "duration_ms": duration_ms, "params": params},
                )
                return self.normalize_query_result(
                    raw_data=raw_result,
                    query_name=query_name,
                    params=params,
                    execution_time_ms=duration_ms,
                    synthetic=False,
                )

            except Exception as exc:
                last_error = exc
                logger.warning(
                    f"GSQL query {query_name} attempt {attempt}/{max_retries} failed: {exc}",
                    extra={"query": query_name, "attempt": attempt, "error": str(exc)},
                )
                if attempt < max_retries:
                    await asyncio.sleep(delay)
                    delay *= 2  # Exponential backoff

        # All retries failed
        duration_ms = round((time.perf_counter() - start_time) * 1000, 2)

        if not self.settings.DEMO_MODE:
            # Rule 3: Fail clearly. Never fabricate data when DEMO_MODE is False.
            raise TigerGraphConnectionError(
                f"TigerGraph query '{query_name}' failed after {max_retries} attempts: {last_error}"
            ) from last_error

        # DEMO_MODE is explicitly enabled: serve verified synthetic fixtures
        logger.info(
            f"TigerGraph unavailable. Serving synthetic fixture for query '{query_name}' (DEMO_MODE=True)",
            extra={"query": query_name, "params": params, "synthetic": True},
        )
        return self._generate_synthetic_fixture(
            query_name=query_name,
            params=params,
            execution_time_ms=duration_ms,
        )

    def normalize_query_result(
        self,
        raw_data: Any,
        query_name: str,
        params: Dict[str, Any],
        execution_time_ms: float,
        synthetic: bool = False,
    ) -> NormalizedGraph:
        """Convert heterogeneous GSQL output structures into uniform Cytoscape-ready NormalizedGraph."""
        nodes_dict: Dict[str, GraphNode] = {}
        edges_dict: Dict[str, GraphEdge] = {}
        metadata: Dict[str, Any] = {}

        self._extract_entities_recursive(raw_data, nodes_dict, edges_dict, metadata)

        # Count node & edge types
        node_counts: Dict[str, int] = {}
        for node in nodes_dict.values():
            node_counts[node.type] = node_counts.get(node.type, 0) + 1

        edge_counts: Dict[str, int] = {}
        for edge in edges_dict.values():
            edge_counts[edge.type] = edge_counts.get(edge.type, 0) + 1

        summary = GraphSummary(
            total_nodes=len(nodes_dict),
            total_edges=len(edges_dict),
            node_counts_by_type=node_counts,
            edge_counts_by_type=edge_counts,
            query_name=query_name,
            query_params=params,
            execution_time_ms=execution_time_ms,
            metadata=metadata,
        )

        return NormalizedGraph(
            nodes=list(nodes_dict.values()),
            edges=list(edges_dict.values()),
            summary=summary,
            synthetic=synthetic,
        )

    def _extract_entities_recursive(
        self,
        obj: Any,
        nodes: Dict[str, GraphNode],
        edges: Dict[str, GraphEdge],
        metadata: Dict[str, Any],
    ) -> None:
        """Deeply traverse pyTigerGraph responses and extract vertices and edges."""
        if isinstance(obj, list):
            for item in obj:
                self._extract_entities_recursive(item, nodes, edges, metadata)
        elif isinstance(obj, dict):
            # Check if this dictionary represents a vertex
            # Standard pyTigerGraph vertex representation: {"v_id": ..., "v_type": ..., "attributes": {...}}
            if "v_id" in obj and "v_type" in obj:
                v_id = str(obj["v_id"])
                v_type = str(obj["v_type"])
                props = obj.get("attributes", {})
                if not isinstance(props, dict):
                    props = {"value": props}
                nodes[v_id] = GraphNode(id=v_id, type=v_type, props=props)
                return

            # Check if this dictionary represents an edge
            # Standard pyTigerGraph edge representation: {"from_id": ..., "to_id": ..., "e_type": ..., "attributes": {...}}
            if "from_id" in obj and "to_id" in obj and "e_type" in obj:
                source = str(obj["from_id"])
                target = str(obj["to_id"])
                e_type = str(obj["e_type"])
                edge_id = f"{source}-{e_type}->{target}"
                props = obj.get("attributes", {})
                if not isinstance(props, dict):
                    props = {"value": props}
                edges[edge_id] = GraphEdge(
                    id=edge_id,
                    source=source,
                    target=target,
                    type=e_type,
                    props=props,
                )
                return

            # Otherwise, traverse sub-keys or capture summary keys
            for key, val in obj.items():
                if isinstance(val, (list, dict)):
                    self._extract_entities_recursive(val, nodes, edges, metadata)
                elif isinstance(val, (int, float, str, bool)):
                    metadata[key] = val

    def _generate_synthetic_fixture(
        self,
        query_name: str,
        params: Dict[str, Any],
        execution_time_ms: float,
    ) -> NormalizedGraph:
        """Generate high-fidelity synthetic fixtures matching seed data patterns.

        Every item returned has synthetic=True to comply with Rule 3.
        """
        account_id = str(params.get("input_account") or params.get("account_id") or "ACC_MULE_1")

        nodes: List[GraphNode] = []
        edges: List[GraphEdge] = []
        metadata: Dict[str, Any] = {"synthetic": True, "fixture_reason": "TigerGraph offline (DEMO_MODE=True)"}

        # Root target account node
        nodes.append(
            GraphNode(
                id=account_id,
                type="Account",
                props={
                    "account_number": account_id,
                    "kyc_status": "VERIFIED" if "MULE" not in account_id else "TIER_1_BASIC",
                    "account_age_days": 180 if "LEGIT" in account_id else 14,
                    "risk_score": 0.85 if "FRAUD" in account_id or "MULE" in account_id else 0.15,
                    "status": "ACTIVE",
                    "synthetic": True,
                },
            )
        )

        if query_name == "detect_shared_entities":
            # Shared device and IP scenario
            dev_id = "DEV_SYNTH_FINGERPRINT_99"
            ip_id = "IP_198.51.100.42"
            peer_acc = f"ACC_SHARED_{account_id[-4:] if len(account_id) >= 4 else '99'}"

            nodes.extend([
                GraphNode(id=dev_id, type="Device", props={"device_type": "Android", "is_rooted": True, "synthetic": True}),
                GraphNode(id=ip_id, type="IP", props={"ip_address": "198.51.100.42", "is_vpn": True, "synthetic": True}),
                GraphNode(id=peer_acc, type="Account", props={"risk_score": 0.88, "kyc_status": "SUSPENDED", "synthetic": True}),
            ])

            edges.extend([
                GraphEdge(id=f"{account_id}-USES_DEVICE->{dev_id}", source=account_id, target=dev_id, type="USES_DEVICE", props={"login_count": 12, "synthetic": True}),
                GraphEdge(id=f"{peer_acc}-USES_DEVICE->{dev_id}", source=peer_acc, target=dev_id, type="USES_DEVICE", props={"login_count": 45, "synthetic": True}),
                GraphEdge(id=f"{account_id}-USES_IP->{ip_id}", source=account_id, target=ip_id, type="USES_IP", props={"request_count": 8, "synthetic": True}),
                GraphEdge(id=f"{peer_acc}-USES_IP->{ip_id}", source=peer_acc, target=ip_id, type="USES_IP", props={"request_count": 30, "synthetic": True}),
            ])
            metadata["shared_devices_count"] = 1
            metadata["shared_ips_count"] = 1
            metadata["shared_accounts_count"] = 1

        elif query_name == "detect_cycles":
            # Circular money routing: A -> B -> C -> A
            b_acc = "ACC_CYCLE_NODE_B"
            c_acc = "ACC_CYCLE_NODE_C"
            t1 = "TXN_CYC_1"
            t2 = "TXN_CYC_2"
            t3 = "TXN_CYC_3"

            nodes.extend([
                GraphNode(id=b_acc, type="Account", props={"risk_score": 0.75, "synthetic": True}),
                GraphNode(id=c_acc, type="Account", props={"risk_score": 0.78, "synthetic": True}),
                GraphNode(id=t1, type="Transaction", props={"amount": 4900.0, "currency": "USD", "synthetic": True}),
                GraphNode(id=t2, type="Transaction", props={"amount": 4850.0, "currency": "USD", "synthetic": True}),
                GraphNode(id=t3, type="Transaction", props={"amount": 4800.0, "currency": "USD", "synthetic": True}),
            ])

            edges.extend([
                GraphEdge(id=f"{account_id}-SENDS->{t1}", source=account_id, target=t1, type="SENDS", props={"synthetic": True}),
                GraphEdge(id=f"{t1}-TO->{b_acc}", source=t1, target=b_acc, type="TO", props={"synthetic": True}),
                GraphEdge(id=f"{b_acc}-SENDS->{t2}", source=b_acc, target=t2, type="SENDS", props={"synthetic": True}),
                GraphEdge(id=f"{t2}-TO->{c_acc}", source=t2, target=c_acc, type="TO", props={"synthetic": True}),
                GraphEdge(id=f"{c_acc}-SENDS->{t3}", source=c_acc, target=t3, type="SENDS", props={"synthetic": True}),
                GraphEdge(id=f"{t3}-TO->{account_id}", source=t3, target=account_id, type="TO", props={"synthetic": True}),
            ])
            metadata["cycles_found"] = 1
            metadata["cycle_length"] = 3
            metadata["cycled_volume_usd"] = 4800.0

        elif query_name == "detect_mules":
            # Fan-in velocity followed by single fast fan-out
            dest_acc = "ACC_MULE_EXIT"
            nodes.append(GraphNode(id=dest_acc, type="Account", props={"risk_score": 0.92, "synthetic": True}))

            in_txns = []
            for i in range(1, 6):
                src_acc = f"ACC_VICTIM_{i}"
                txn_in = f"TXN_MULE_IN_{i}"
                nodes.append(GraphNode(id=src_acc, type="Account", props={"risk_score": 0.10, "synthetic": True}))
                nodes.append(GraphNode(id=txn_in, type="Transaction", props={"amount": 950.0, "synthetic": True}))
                edges.append(GraphEdge(id=f"{src_acc}-SENDS->{txn_in}", source=src_acc, target=txn_in, type="SENDS", props={"synthetic": True}))
                edges.append(GraphEdge(id=f"{txn_in}-TO->{account_id}", source=txn_in, target=account_id, type="TO", props={"synthetic": True}))
                in_txns.append(txn_in)

            # Fast fan out
            txn_out = "TXN_MULE_OUT_DRAIN"
            nodes.append(GraphNode(id=txn_out, type="Transaction", props={"amount": 4650.0, "synthetic": True}))
            edges.append(GraphEdge(id=f"{account_id}-SENDS->{txn_out}", source=account_id, target=txn_out, type="SENDS", props={"synthetic": True}))
            edges.append(GraphEdge(id=f"{txn_out}-TO->{dest_acc}", source=txn_out, target=dest_acc, type="TO", props={"synthetic": True}))

            metadata["fan_in_count"] = 5
            metadata["fan_out_count"] = 1
            metadata["velocity_ratio"] = 0.98
            metadata["rapid_turnaround_hours"] = 1.8
            metadata["mule_pattern_detected"] = True

        elif query_name == "detect_rings":
            # Collusion ring with shared device & cross transfers
            r_dev = "DEV_RING_SHARED_TERMINAL"
            nodes.append(GraphNode(id=r_dev, type="Device", props={"synthetic": True, "device_type": "Desktop", "is_rooted": False}))
            edges.append(GraphEdge(id=f"{account_id}-USES_DEVICE->{r_dev}", source=account_id, target=r_dev, type="USES_DEVICE", props={"synthetic": True}))

            for k in range(1, 4):
                ring_member = f"ACC_RING_MEMBER_{k}"
                nodes.append(GraphNode(id=ring_member, type="Account", props={"risk_score": 0.85, "synthetic": True}))
                edges.append(GraphEdge(id=f"{ring_member}-USES_DEVICE->{r_dev}", source=ring_member, target=r_dev, type="USES_DEVICE", props={"synthetic": True}))

            metadata["ring_members_count"] = 4
            metadata["community_id"] = "COMM_RING_SYNTH_01"
            metadata["ring_density"] = 0.82

        else:
            # neighborhood fallback
            dev_id = "DEV_NEIGHBORHOOD_1"
            phone_id = "PHONE_NEIGHBORHOOD_1"
            nodes.extend([
                GraphNode(id=dev_id, type="Device", props={"device_type": "Mobile", "synthetic": True}),
                GraphNode(id=phone_id, type="Phone", props={"phone_number": "+15550199", "synthetic": True}),
            ])
            edges.extend([
                GraphEdge(id=f"{account_id}-USES_DEVICE->{dev_id}", source=account_id, target=dev_id, type="USES_DEVICE", props={"synthetic": True}),
                GraphEdge(id=f"{account_id}-HAS_PHONE->{phone_id}", source=account_id, target=phone_id, type="HAS_PHONE", props={"synthetic": True}),
            ])
            metadata["neighborhood_hops"] = 1

        node_counts = {}
        for n in nodes:
            node_counts[n.type] = node_counts.get(n.type, 0) + 1

        edge_counts = {}
        for e in edges:
            edge_counts[e.type] = edge_counts.get(e.type, 0) + 1

        summary = GraphSummary(
            total_nodes=len(nodes),
            total_edges=len(edges),
            node_counts_by_type=node_counts,
            edge_counts_by_type=edge_counts,
            query_name=query_name,
            query_params=params,
            execution_time_ms=execution_time_ms,
            metadata=metadata,
        )

        return NormalizedGraph(
            nodes=nodes,
            edges=edges,
            summary=summary,
            synthetic=True,
        )


_tg_client_instance: Optional[TigerGraphClient] = None


def get_tigergraph_client() -> TigerGraphClient:
    """Retrieve or initialize the active TigerGraph client singleton."""
    global _tg_client_instance
    if _tg_client_instance is None:
        _tg_client_instance = TigerGraphClient()
    return _tg_client_instance
