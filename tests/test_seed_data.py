"""Tests for Synthetic Seed Data Generator and Injected Fraud Patterns."""

from scripts.seed_data import generate_seed_data


def test_seed_data_structure_and_synthetic_flag():
    """Verify generated dataset contains all required vertex and edge sets with synthetic flag."""
    data = generate_seed_data()

    assert data["synthetic"] is True
    vertices = data["vertices"]
    edges = data["edges"]

    # Verify vertex types
    for v_type in ["Account", "Transaction", "Device", "IP", "Phone"]:
        assert v_type in vertices
        assert len(vertices[v_type]) > 0
        for item in vertices[v_type]:
            assert item.get("is_synthetic") is True

    # Verify edge types
    for e_type in ["USES_DEVICE", "USES_IP", "HAS_PHONE", "SENDS", "TO"]:
        assert e_type in edges
        assert len(edges[e_type]) > 0
        for item in edges[e_type]:
            assert item.get("is_synthetic") is True


def test_injected_shared_device_pattern():
    """Verify presence of shared-device and shared-IP fraud cluster."""
    data = generate_seed_data()
    acc_ids = {a["id"] for a in data["vertices"]["Account"]}
    dev_ids = {d["id"] for d in data["vertices"]["Device"]}

    assert "ACC_FRAUD_SHDEV_01" in acc_ids
    assert "ACC_FRAUD_SHDEV_02" in acc_ids
    assert "ACC_FRAUD_SHDEV_03" in acc_ids
    assert "DEV_FRAUD_ROOTED_999" in dev_ids

    # Check rooted device attribute
    dev = next(d for d in data["vertices"]["Device"] if d["id"] == "DEV_FRAUD_ROOTED_999")
    assert dev["is_rooted"] is True

    # Check edges to shared device
    dev_edges = [
        e for e in data["edges"]["USES_DEVICE"]
        if e["to_id"] == "DEV_FRAUD_ROOTED_999"
    ]
    connected_accounts = {e["from_id"] for e in dev_edges}
    assert {"ACC_FRAUD_SHDEV_01", "ACC_FRAUD_SHDEV_02", "ACC_FRAUD_SHDEV_03"}.issubset(connected_accounts)


def test_injected_circular_flow_pattern():
    """Verify presence of circular money routing (A -> B -> C -> A)."""
    data = generate_seed_data()
    sends = data["edges"]["SENDS"]
    tos = data["edges"]["TO"]

    # Map: src_acc -> txn_id
    src_to_txn = {e["from_id"]: e["to_id"] for e in sends if e["from_id"].startswith("ACC_CYC_")}
    # Map: txn_id -> dst_acc
    txn_to_dst = {e["from_id"]: e["to_id"] for e in tos if e["to_id"].startswith("ACC_CYC_")}

    assert "ACC_CYC_A" in src_to_txn
    assert "ACC_CYC_B" in src_to_txn
    assert "ACC_CYC_C" in src_to_txn

    tx_a = src_to_txn["ACC_CYC_A"]
    tx_b = src_to_txn["ACC_CYC_B"]
    tx_c = src_to_txn["ACC_CYC_C"]

    assert txn_to_dst[tx_a] == "ACC_CYC_B"
    assert txn_to_dst[tx_b] == "ACC_CYC_C"
    assert txn_to_dst[tx_c] == "ACC_CYC_A"


def test_injected_mule_fan_in_out_pattern():
    """Verify presence of mule fan-in deposits and high velocity drain."""
    data = generate_seed_data()
    acc_ids = {a["id"] for a in data["vertices"]["Account"]}

    assert "ACC_MULE_MAIN" in acc_ids
    assert "ACC_MULE_OFFSHORE_DRAIN" in acc_ids

    # Find incoming transactions to ACC_MULE_MAIN
    incoming_to_mule = [
        e["from_id"] for e in data["edges"]["TO"]
        if e["to_id"] == "ACC_MULE_MAIN"
    ]
    assert len(incoming_to_mule) >= 5  # Fan-in

    # Find drain transaction from ACC_MULE_MAIN
    drain_txns = [
        e["to_id"] for e in data["edges"]["SENDS"]
        if e["from_id"] == "ACC_MULE_MAIN"
    ]
    assert len(drain_txns) == 1

    # Verify drain transaction goes to offshore account
    drain_to = next(
        e["to_id"] for e in data["edges"]["TO"]
        if e["from_id"] == drain_txns[0]
    )
    assert drain_to == "ACC_MULE_OFFSHORE_DRAIN"


def test_injected_fraud_ring_pattern():
    """Verify presence of organized fraud ring sharing burner phones and emulators."""
    data = generate_seed_data()
    acc_ids = {a["id"] for a in data["vertices"]["Account"]}
    assert "ACC_RING_LEAD" in acc_ids

    ring_accounts = {"ACC_RING_LEAD", "ACC_RING_M1", "ACC_RING_M2", "ACC_RING_M3", "ACC_RING_M4"}
    assert ring_accounts.issubset(acc_ids)

    # Check shared burner phones
    burner_edges = [
        e for e in data["edges"]["HAS_PHONE"]
        if e["to_id"] in ("PHONE_RING_BURNER_01", "PHONE_RING_BURNER_02")
    ]
    assert len(burner_edges) >= 4
