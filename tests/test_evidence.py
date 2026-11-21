"""Unit Tests for Evidence Extraction, Missing-Info, and Conflicting-Signal Detection."""

from app.engine.evidence import extract_evidence_from_graph
from app.schemas.graph_schema import GraphEdge, GraphNode, GraphSummary, NormalizedGraph


def test_evidence_shared_entities_extraction():
    """Verify detect_shared_entities graph extracts shared_device and shared_ip."""
    nodes = [
        GraphNode(id="ACC_TARGET", type="Account", props={"kyc_status": "VERIFIED", "account_age_days": 200}),
        GraphNode(id="DEV_99", type="Device", props={"device_type": "Android", "is_rooted": False}),
        GraphNode(id="ACC_PEER", type="Account", props={"kyc_status": "VERIFIED"}),
    ]
    edges = [
        GraphEdge(id="e1", source="ACC_TARGET", target="DEV_99", type="USES_DEVICE"),
        GraphEdge(id="e2", source="ACC_PEER", target="DEV_99", type="USES_DEVICE"),
    ]
    summary = GraphSummary(total_nodes=3, total_edges=2)
    graph = NormalizedGraph(nodes=nodes, edges=edges, summary=summary, synthetic=False)

    result = extract_evidence_from_graph(
        query_name="detect_shared_entities",
        params={"input_account": "ACC_TARGET"},
        graph=graph,
    )

    dev_item = next(i for i in result.evidence_items if i.name == "shared_device")
    assert dev_item.present is True
    assert dev_item.weight == 0.45
    assert dev_item.source_query_ref["query_name"] == "detect_shared_entities"
    assert dev_item.source_query_ref["synthetic"] is False


def test_missing_information_detection_unverified_kyc():
    """Verify unverified KYC generates a HIGH severity MissingInformation item."""
    nodes = [
        GraphNode(id="ACC_MULE", type="Account", props={"kyc_status": "UNVERIFIED", "account_age_days": 5}),
    ]
    graph = NormalizedGraph(nodes=nodes, edges=[], summary=GraphSummary(total_nodes=1, total_edges=0))

    result = extract_evidence_from_graph(
        query_name="detect_mules",
        params={"input_account": "ACC_MULE"},
        graph=graph,
    )

    kyc_missing = next((m for m in result.missing_information if m.code == "KYC_UNVERIFIED"), None)
    assert kyc_missing is not None
    assert kyc_missing.severity == "HIGH"

    new_acc_missing = next((m for m in result.missing_information if m.code == "NEW_ACCOUNT_SPARSE_HISTORY"), None)
    assert new_acc_missing is not None


def test_conflicting_signal_established_account_high_risk_flow():
    """Verify established account + circular flow triggers HIGH severity ATO conflict."""
    nodes = [
        GraphNode(
            id="ACC_VICTIM_ATO",
            type="Account",
            props={"kyc_status": "VERIFIED", "account_age_days": 450, "risk_score": 0.08},
        ),
    ]
    summary = GraphSummary(
        total_nodes=1,
        total_edges=0,
        metadata={"cycles_found": 1, "cycle_length": 3},
    )
    graph = NormalizedGraph(nodes=nodes, edges=[], summary=summary)

    result = extract_evidence_from_graph(
        query_name="detect_cycles",
        params={"input_account": "ACC_VICTIM_ATO"},
        graph=graph,
    )

    circ_flow = next(i for i in result.evidence_items if i.name == "circular_flow")
    assert circ_flow.present is True

    ato_conflict = next((c for c in result.conflicting_signals if c.conflict_type == "ESTABLISHED_ACCOUNT_SUDDEN_HIGH_RISK"), None)
    assert ato_conflict is not None
    assert ato_conflict.severity == "HIGH"
    assert "ACC_VICTIM_ATO" in ato_conflict.entities_involved
    assert "Account Takeover" in ato_conflict.impact
