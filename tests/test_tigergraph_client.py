"""Unit and Integration Tests for TigerGraph Client and Normalizer."""

from unittest.mock import MagicMock, patch
import pytest

from app.core.config import get_settings
from app.db.tigergraph_client import (
    TigerGraphClient,
    TigerGraphConnectionError,
    get_tigergraph_client,
)
from app.schemas.graph_schema import NormalizedGraph


def test_normalizer_with_raw_gsql_data():
    """Verify normalizer properly parses pyTigerGraph vertex and edge dictionaries."""
    client = TigerGraphClient()

    raw_gsql_output = [
        {
            "Start": [
                {
                    "v_id": "ACC_1001",
                    "v_type": "Account",
                    "attributes": {
                        "account_number": "NL91ABNA0102030405",
                        "risk_score": 0.45,
                        "kyc_status": "VERIFIED",
                    },
                }
            ],
            "Devs": [
                {
                    "v_id": "DEV_FINGERPRINT_A",
                    "v_type": "Device",
                    "attributes": {
                        "device_type": "iPhone 15",
                        "is_rooted": False,
                    },
                }
            ],
            "@@connecting_edges": [
                {
                    "from_id": "ACC_1001",
                    "to_id": "DEV_FINGERPRINT_A",
                    "e_type": "USES_DEVICE",
                    "attributes": {
                        "login_count": 14,
                    },
                }
            ],
            "metrics": {
                "shared_count": 1,
            },
        }
    ]

    normalized: NormalizedGraph = client.normalize_query_result(
        raw_data=raw_gsql_output,
        query_name="detect_shared_entities",
        params={"input_account": "ACC_1001"},
        execution_time_ms=12.5,
        synthetic=False,
    )

    assert isinstance(normalized, NormalizedGraph)
    assert normalized.synthetic is False
    assert len(normalized.nodes) == 2
    assert len(normalized.edges) == 1

    node_ids = {n.id for n in normalized.nodes}
    assert "ACC_1001" in node_ids
    assert "DEV_FINGERPRINT_A" in node_ids

    edge = normalized.edges[0]
    assert edge.source == "ACC_1001"
    assert edge.target == "DEV_FINGERPRINT_A"
    assert edge.type == "USES_DEVICE"
    assert edge.props["login_count"] == 14

    assert normalized.summary.total_nodes == 2
    assert normalized.summary.total_edges == 1
    assert normalized.summary.node_counts_by_type["Account"] == 1
    assert normalized.summary.node_counts_by_type["Device"] == 1
    assert normalized.summary.edge_counts_by_type["USES_DEVICE"] == 1
    assert normalized.summary.execution_time_ms == 12.5


@pytest.mark.asyncio
async def test_tigergraph_rule_3_fail_when_demo_mode_false():
    """Non-negotiable Rule 3: If TigerGraph is unreachable and DEMO_MODE=False, raise error. Never fabricate data."""
    client = TigerGraphClient()
    client.settings.DEMO_MODE = False

    # Force connection failure
    mock_conn = MagicMock()
    mock_conn.runInstalledQuery.side_effect = Exception("Connection refused by host: 127.0.0.1:9000")
    client._conn = mock_conn

    with pytest.raises(TigerGraphConnectionError) as exc_info:
        await client.run_installed_query("detect_cycles", {"input_account": "ACC_001"})

    assert f"failed after {client.settings.TIGERGRAPH_MAX_RETRIES} attempts" in str(exc_info.value)


@pytest.mark.asyncio
async def test_tigergraph_rule_3_synthetic_fixtures_when_demo_mode_true():
    """Non-negotiable Rule 3: If DEMO_MODE=True, return synthetic fixtures with every item tagged synthetic: true."""
    client = TigerGraphClient()
    client.settings.DEMO_MODE = True

    # Force connection failure
    mock_conn = MagicMock()
    mock_conn.runInstalledQuery.side_effect = Exception("Connection refused")
    client._conn = mock_conn

    # 1. detect_shared_entities
    res_shared = await client.run_installed_query("detect_shared_entities", {"input_account": "ACC_TEST_01"})
    assert res_shared.synthetic is True
    assert all(n.props.get("synthetic") is True for n in res_shared.nodes)
    assert all(e.props.get("synthetic") is True for e in res_shared.edges)
    assert "shared_devices_count" in res_shared.summary.metadata

    # 2. detect_cycles
    res_cycles = await client.run_installed_query("detect_cycles", {"input_account": "ACC_CYC_A"})
    assert res_cycles.synthetic is True
    assert res_cycles.summary.metadata["cycles_found"] >= 1
    assert res_cycles.summary.metadata["cycle_length"] == 3

    # 3. detect_mules
    res_mules = await client.run_installed_query("detect_mules", {"input_account": "ACC_MULE_1"})
    assert res_mules.synthetic is True
    assert res_mules.summary.metadata["mule_pattern_detected"] is True
    assert res_mules.summary.metadata["fan_in_count"] >= 3
    assert res_mules.summary.metadata["velocity_ratio"] > 0.8

    # 4. detect_rings
    res_rings = await client.run_installed_query("detect_rings", {"input_account": "ACC_RING_01"})
    assert res_rings.synthetic is True
    assert res_rings.summary.metadata["ring_members_count"] >= 3
    assert "community_id" in res_rings.summary.metadata

    # 5. neighborhood
    res_neigh = await client.run_installed_query("neighborhood", {"input_account": "ACC_01"})
    assert res_neigh.synthetic is True
    assert len(res_neigh.nodes) >= 2
