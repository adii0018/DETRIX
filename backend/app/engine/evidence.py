"""Evidence Mapper, Missing-Information & Conflicting-Signal Detection for DETRIX.

Translates GSQL query results into auditable EvidenceItem objects, enforces
provenance tracing (Rule 2), and detects epistemic uncertainty (missing information)
and behavioral contradictions (conflicting signals).
"""

from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

from app.engine.noisy_or import EvidenceInput
from app.schemas.graph_schema import NormalizedGraph

DEFAULT_EVIDENCE_WEIGHTS: Dict[str, float] = {
    "shared_device": 0.45,
    "shared_ip": 0.30,
    "shared_phone": 0.25,
    "circular_flow": 0.55,
    "mule_fan_pattern": 0.50,
    "ring_membership": 0.40,
    "prior": 0.05,
}


class MissingInformation(BaseModel):
    """Represents an unobserved or truncated data attribute that creates epistemic uncertainty."""

    code: str = Field(..., description="Machine-readable code: KYC_UNVERIFIED, TRAVERSAL_TRUNCATED, etc.")
    description: str = Field(..., description="Human-readable explanation of missing context")
    severity: str = Field(..., description="Severity level: LOW, MEDIUM, HIGH, CRITICAL")
    remediation_hint: str = Field(..., description="Recommended action to resolve uncertainty")


class ConflictingSignal(BaseModel):
    """Represents conflicting or contradictory risk signals in evidence."""

    conflict_type: str = Field(..., description="Category: ATO_SUSPECTED, INFRASTRUCTURE_CONTRADICTION, etc.")
    description: str = Field(..., description="Specific explanation of why signals contradict")
    entities_involved: List[str] = Field(default_factory=list, description="IDs of conflicting entities")
    severity: str = Field(..., description="Severity level: LOW, MEDIUM, HIGH")
    impact: str = Field(..., description="Analytical implication, e.g. may indicate Account Takeover")


class EvidenceExtractionResult(BaseModel):
    """Output bundle from evidence extraction and diagnostic analysis."""

    evidence_items: List[EvidenceInput] = Field(default_factory=list)
    missing_information: List[MissingInformation] = Field(default_factory=list)
    conflicting_signals: List[ConflictingSignal] = Field(default_factory=list)


def extract_evidence_from_graph(
    query_name: str,
    params: Dict[str, Any],
    graph: NormalizedGraph,
    weights: Optional[Dict[str, float]] = None,
    timestamp: Optional[str] = None,
) -> EvidenceExtractionResult:
    """Extract standard evidence items, missing information, and conflicting signals from GSQL graph.

    Adheres strictly to Rule 2:
    "Never fabricate results, metrics, or evidence. Every evidence item must trace
     to a real GSQL query result (store query name, params, timestamp, result ref)."
    """
    active_weights = weights or DEFAULT_EVIDENCE_WEIGHTS
    ts = timestamp or datetime.now(timezone.utc).isoformat()
    acc_id = str(params.get("input_account") or params.get("account_id") or "UNKNOWN")

    result_ref = f"{query_name}:{acc_id}:{graph.summary.total_nodes}n_{graph.summary.total_edges}e"
    query_ref = {
        "query_name": query_name,
        "params": params,
        "timestamp": ts,
        "result_ref": result_ref,
        "synthetic": graph.synthetic,
    }

    evidence_items: List[EvidenceInput] = []
    missing_info: List[MissingInformation] = []
    conflicts: List[ConflictingSignal] = []

    # -------------------------------------------------------------------------
    # 1. Query-Specific Evidence Mapping
    # -------------------------------------------------------------------------
    if query_name == "detect_shared_entities":
        shared_devs = [n for n in graph.nodes if n.type == "Device"]
        shared_ips = [n for n in graph.nodes if n.type == "IP"]
        shared_phones = [n for n in graph.nodes if n.type == "Phone"]
        peer_accounts = [n for n in graph.nodes if n.type == "Account" and n.id != acc_id]

        evidence_items.append(
            EvidenceInput(
                name="shared_device",
                present=len(shared_devs) > 0 and len(peer_accounts) > 0,
                weight=active_weights.get("shared_device", 0.45),
                source_query_ref=query_ref,
            )
        )
        evidence_items.append(
            EvidenceInput(
                name="shared_ip",
                present=len(shared_ips) > 0 and len(peer_accounts) > 0,
                weight=active_weights.get("shared_ip", 0.30),
                source_query_ref=query_ref,
            )
        )
        evidence_items.append(
            EvidenceInput(
                name="shared_phone",
                present=len(shared_phones) > 0 and len(peer_accounts) > 0,
                weight=active_weights.get("shared_phone", 0.25),
                source_query_ref=query_ref,
            )
        )

    elif query_name == "detect_cycles":
        cycles_found = (
            graph.summary.metadata.get("cycles_found", 0) > 0
            or graph.summary.metadata.get("cycles_count", 0) > 0
        )
        evidence_items.append(
            EvidenceInput(
                name="circular_flow",
                present=bool(cycles_found),
                weight=active_weights.get("circular_flow", 0.55),
                source_query_ref=query_ref,
            )
        )

    elif query_name == "detect_mules":
        is_mule = (
            graph.summary.metadata.get("mule_pattern_detected", False)
            or graph.summary.metadata.get("is_mule_pattern", False)
            or (
                graph.summary.metadata.get("fan_in_count", 0) >= 3
                and graph.summary.metadata.get("velocity_ratio", 0.0) >= 0.8
            )
        )
        evidence_items.append(
            EvidenceInput(
                name="mule_fan_pattern",
                present=bool(is_mule),
                weight=active_weights.get("mule_fan_pattern", 0.50),
                source_query_ref=query_ref,
            )
        )

    elif query_name == "detect_rings":
        ring_count = graph.summary.metadata.get("ring_members_count", 0)
        is_ring = (
            graph.summary.metadata.get("is_fraud_ring", False)
            or ring_count >= 3
        )
        evidence_items.append(
            EvidenceInput(
                name="ring_membership",
                present=bool(is_ring),
                weight=active_weights.get("ring_membership", 0.40),
                source_query_ref=query_ref,
            )
        )

    # -------------------------------------------------------------------------
    # 2. Missing-Information Detection
    # -------------------------------------------------------------------------
    # Check target account metadata
    target_node = next((n for n in graph.nodes if n.type == "Account" and n.id == acc_id), None)

    if target_node:
        kyc = target_node.props.get("kyc_status", "").upper()
        if kyc in ("UNVERIFIED", "PENDING", "TIER_1_BASIC", "FAILED", ""):
            missing_info.append(
                MissingInformation(
                    code="KYC_UNVERIFIED",
                    description=f"Target account {acc_id} has incomplete KYC verification status: '{kyc or 'NOT_PROVIDED'}'",
                    severity="HIGH" if kyc in ("UNVERIFIED", "FAILED") else "MEDIUM",
                    remediation_hint="Request primary government photo ID and proof of residential address",
                )
            )

        account_age = target_node.props.get("account_age_days")
        if account_age is not None and account_age < 14:
            missing_info.append(
                MissingInformation(
                    code="NEW_ACCOUNT_SPARSE_HISTORY",
                    description=f"Account is only {account_age} days old; baseline transaction patterns are unformed",
                    severity="MEDIUM",
                    remediation_hint="Monitor transaction velocity over 30-day seasoning window",
                )
            )

    # Check graph traversal limits
    max_depth_param = params.get("max_depth") or params.get("depth")
    if max_depth_param and int(max_depth_param) <= 2:
        missing_info.append(
            MissingInformation(
                code="TRAVERSAL_DEPTH_LIMITED",
                description=f"Graph traversal restricted to depth {max_depth_param}; higher-hop connections uninspected",
                severity="LOW",
                remediation_hint="Expand traversal depth to 3 or 4 hops if boundary nodes exhibit high risk",
            )
        )

    if graph.summary.total_nodes <= 1:
        missing_info.append(
            MissingInformation(
                code="ISOLATED_ENTITY",
                description=f"No neighboring entities discovered for {acc_id} in query {query_name}",
                severity="MEDIUM",
                remediation_hint="Check if entity is active on other digital payment rails or core banking channels",
            )
        )

    # -------------------------------------------------------------------------
    # 3. Conflicting-Signal Detection
    # -------------------------------------------------------------------------
    if target_node:
        age = target_node.props.get("account_age_days", 0)
        kyc = target_node.props.get("kyc_status", "").upper()
        hist_risk = target_node.props.get("risk_score", 0.0)

        # Conflict 1: Established, fully verified account showing sudden severe fraud pattern (ATO indicator)
        has_severe_fraud_evidence = any(
            item.present for item in evidence_items
            if item.name in ("circular_flow", "mule_fan_pattern", "ring_membership")
        )
        if age > 180 and kyc == "VERIFIED" and hist_risk < 0.3 and has_severe_fraud_evidence:
            conflicts.append(
                ConflictingSignal(
                    conflict_type="ESTABLISHED_ACCOUNT_SUDDEN_HIGH_RISK",
                    description=(
                        f"Account {acc_id} is well-established ({age} days, VERIFIED KYC, low baseline risk {hist_risk}) "
                        "yet displays acute high-velocity or circular routing patterns."
                    ),
                    entities_involved=[acc_id],
                    severity="HIGH",
                    impact="Strongly suggests Account Takeover (ATO) or credential theft rather than deliberate first-party fraud.",
                )
            )

    # Conflict 2: Clean residential IP vs rooted/emulated device
    clean_ips = [n for n in graph.nodes if n.type == "IP" and not n.props.get("is_vpn") and not n.props.get("is_tor")]
    rooted_devs = [n for n in graph.nodes if n.type == "Device" and n.props.get("is_rooted")]
    if clean_ips and rooted_devs:
        conflicts.append(
            ConflictingSignal(
                conflict_type="CLEAN_IP_WITH_ROOTED_DEVICE",
                description="Transaction originated from residential ISP but on a rooted/emulated hardware environment.",
                entities_involved=[clean_ips[0].id, rooted_devs[0].id],
                severity="MEDIUM",
                impact="May indicate advanced proxy masking or malware running on consumer hardware.",
            )
        )

    return EvidenceExtractionResult(
        evidence_items=evidence_items,
        missing_information=missing_info,
        conflicting_signals=conflicts,
    )
