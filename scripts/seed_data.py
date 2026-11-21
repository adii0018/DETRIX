"""DETRIX Seed Data Generator.

Generates:
1. Baseline legitimate banking traffic (accounts, devices, IPs, phones, transactions).
2. Injected Fraud Patterns:
   - Shared-Device Fraud (multiple high-risk accounts on a single rooted device/VPN).
   - Circular Flows (A -> B -> C -> A money routing).
   - Mule Fan-In / Fan-Out (rapid multi-source deposits followed by immediate drain).
   - Fraud Ring (collusion network sharing burner phones, devices, and cross-transacting).
3. Strictly tags EVERY record with synthetic=True (Rule 3).
4. Supports direct TigerGraph loading, CSV export for GSQL loading jobs,
   and JSON fixture export for DEMO_MODE.
"""

import argparse
import json
import os
import random
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Dict, List

from faker import Faker

fake = Faker()
Faker.seed(42)
random.seed(42)


def generate_seed_data() -> Dict[str, Any]:
    """Generate the complete synthetic fraud graph dataset."""
    now = datetime.now(timezone.utc)

    vertices: Dict[str, List[Dict[str, Any]]] = {
        "Account": [],
        "Transaction": [],
        "Device": [],
        "IP": [],
        "Phone": [],
    }

    edges: Dict[str, List[Dict[str, Any]]] = {
        "USES_DEVICE": [],
        "USES_IP": [],
        "HAS_PHONE": [],
        "SENDS": [],
        "TO": [],
    }

    # =========================================================================
    # 1. Baseline Legitimate Entities
    # =========================================================================
    legit_account_ids = []
    for i in range(1, 51):
        acc_id = f"ACC_LEGIT_{i:04d}"
        legit_account_ids.append(acc_id)
        created_at = now - timedelta(days=random.randint(60, 1000))
        vertices["Account"].append({
            "id": acc_id,
            "account_number": f"NL91ABNA{random.randint(1000000000, 9999999999)}",
            "kyc_status": "VERIFIED",
            "account_age_days": (now - created_at).days,
            "risk_score": round(random.uniform(0.01, 0.20), 4),
            "status": "ACTIVE",
            "created_at": created_at.isoformat(),
            "is_synthetic": True,
        })

        # Legit phone
        phone_id = f"PHONE_LEGIT_{i:04d}"
        vertices["Phone"].append({
            "id": phone_id,
            "phone_number": fake.phone_number(),
            "carrier": random.choice(["Verizon", "AT&T", "T-Mobile", "Vodafone"]),
            "is_prepaid": False,
            "country_code": "+1",
            "is_synthetic": True,
        })
        edges["HAS_PHONE"].append({
            "from_id": acc_id,
            "to_id": phone_id,
            "is_primary": True,
            "verified": True,
            "is_synthetic": True,
        })

        # Legit device
        dev_id = f"DEV_LEGIT_{i:04d}"
        dev_first_seen = created_at + timedelta(days=random.randint(1, 10))
        vertices["Device"].append({
            "id": dev_id,
            "device_fingerprint": fake.sha256()[:32],
            "device_type": random.choice(["iPhone 15", "Samsung Galaxy S24", "MacBook Pro", "Windows 11 PC"]),
            "os": random.choice(["iOS 17.4", "Android 14", "macOS 14", "Windows 11"]),
            "is_rooted": False,
            "first_seen": dev_first_seen.isoformat(),
            "last_seen": now.isoformat(),
            "is_synthetic": True,
        })
        edges["USES_DEVICE"].append({
            "from_id": acc_id,
            "to_id": dev_id,
            "first_used": dev_first_seen.isoformat(),
            "last_used": now.isoformat(),
            "login_count": random.randint(20, 300),
            "is_synthetic": True,
        })

        # Legit residential IP
        ip_id = f"IP_LEGIT_{i:04d}"
        vertices["IP"].append({
            "id": ip_id,
            "ip_address": fake.ipv4(),
            "country": "US",
            "is_vpn": False,
            "is_tor": False,
            "isp": random.choice(["Comcast Cable", "Verizon Fios", "AT&T Internet", "Charter Spectrum"]),
            "is_synthetic": True,
        })
        edges["USES_IP"].append({
            "from_id": acc_id,
            "to_id": ip_id,
            "first_used": dev_first_seen.isoformat(),
            "last_used": now.isoformat(),
            "request_count": random.randint(50, 800),
            "is_synthetic": True,
        })

    # Baseline legitimate transactions among legit accounts
    for t_idx in range(1, 120):
        src_acc = random.choice(legit_account_ids)
        dst_acc = random.choice([a for a in legit_account_ids if a != src_acc])
        t_id = f"TXN_LEGIT_{t_idx:04d}"
        t_time = now - timedelta(days=random.randint(1, 60), hours=random.randint(1, 23))
        amount = round(random.uniform(15.0, 1250.0), 2)

        vertices["Transaction"].append({
            "id": t_id,
            "amount": amount,
            "currency": "USD",
            "timestamp": t_time.isoformat(),
            "channel": random.choice(["MOBILE_APP", "WEB_PORTAL", "POS"]),
            "status": "COMPLETED",
            "is_fraud": False,
            "is_synthetic": True,
        })
        edges["SENDS"].append({
            "from_id": src_acc,
            "to_id": t_id,
            "timestamp": t_time.isoformat(),
            "is_synthetic": True,
        })
        edges["TO"].append({
            "from_id": t_id,
            "to_id": dst_acc,
            "timestamp": (t_time + timedelta(seconds=random.randint(1, 10))).isoformat(),
            "is_synthetic": True,
        })

    # =========================================================================
    # 2. Injected Pattern 1: Shared-Device & Shared-IP Fraud
    # =========================================================================
    shared_dev_id = "DEV_FRAUD_ROOTED_999"
    shared_ip_id = "IP_FRAUD_VPN_999"

    vertices["Device"].append({
        "id": shared_dev_id,
        "device_fingerprint": "FRAUD_HARDWARE_ID_FA892B10",
        "device_type": "OnePlus 9 (Rooted)",
        "os": "Android 12 (Magisk Root)",
        "is_rooted": True,
        "first_seen": (now - timedelta(days=15)).isoformat(),
        "last_seen": now.isoformat(),
        "is_synthetic": True,
    })
    vertices["IP"].append({
        "id": shared_ip_id,
        "ip_address": "198.51.100.77",
        "country": "NL",
        "is_vpn": True,
        "is_tor": False,
        "isp": "M247 Ltd VPN Hosting",
        "is_synthetic": True,
    })

    shared_acc_ids = ["ACC_FRAUD_SHDEV_01", "ACC_FRAUD_SHDEV_02", "ACC_FRAUD_SHDEV_03"]
    for s_idx, s_acc in enumerate(shared_acc_ids, 1):
        vertices["Account"].append({
            "id": s_acc,
            "account_number": f"NL02INGB000{s_idx}882910",
            "kyc_status": "TIER_1_BASIC" if s_idx == 1 else "FAILED",
            "account_age_days": 8 * s_idx,
            "risk_score": 0.86,
            "status": "SUSPICIOUS",
            "created_at": (now - timedelta(days=8 * s_idx)).isoformat(),
            "is_synthetic": True,
        })
        edges["USES_DEVICE"].append({
            "from_id": s_acc,
            "to_id": shared_dev_id,
            "first_used": (now - timedelta(days=5)).isoformat(),
            "last_used": now.isoformat(),
            "login_count": 28 * s_idx,
            "is_synthetic": True,
        })
        edges["USES_IP"].append({
            "from_id": s_acc,
            "to_id": shared_ip_id,
            "first_used": (now - timedelta(days=5)).isoformat(),
            "last_used": now.isoformat(),
            "request_count": 84 * s_idx,
            "is_synthetic": True,
        })

    # =========================================================================
    # 3. Injected Pattern 2: Circular Money Flow (A -> B -> C -> A)
    # =========================================================================
    cyc_a = "ACC_CYC_A"
    cyc_b = "ACC_CYC_B"
    cyc_c = "ACC_CYC_C"
    cycle_accounts = [cyc_a, cyc_b, cyc_c]

    for c_acc in cycle_accounts:
        vertices["Account"].append({
            "id": c_acc,
            "account_number": f"US89CHAS{random.randint(10000000, 99999999)}",
            "kyc_status": "VERIFIED",
            "account_age_days": 180,
            "risk_score": 0.74,
            "status": "ACTIVE",
            "created_at": (now - timedelta(days=180)).isoformat(),
            "is_synthetic": True,
        })

    # Transfers: A -> B ($8,000), B -> C ($7,950), C -> A ($7,900)
    cycle_triplets = [
        (cyc_a, cyc_b, "TXN_CYC_01", 8000.0, timedelta(hours=6)),
        (cyc_b, cyc_c, "TXN_CYC_02", 7950.0, timedelta(hours=4)),
        (cyc_c, cyc_a, "TXN_CYC_03", 7900.0, timedelta(hours=2)),
    ]
    for src, dst, t_id, amt, time_offset in cycle_triplets:
        t_time = now - time_offset
        vertices["Transaction"].append({
            "id": t_id,
            "amount": amt,
            "currency": "USD",
            "timestamp": t_time.isoformat(),
            "channel": "WIRE_TRANSFER",
            "status": "COMPLETED",
            "is_fraud": True,
            "is_synthetic": True,
        })
        edges["SENDS"].append({
            "from_id": src,
            "to_id": t_id,
            "timestamp": t_time.isoformat(),
            "is_synthetic": True,
        })
        edges["TO"].append({
            "from_id": t_id,
            "to_id": dst,
            "timestamp": (t_time + timedelta(minutes=5)).isoformat(),
            "is_synthetic": True,
        })

    # =========================================================================
    # 4. Injected Pattern 3: Mule Fan-In / Fan-Out Velocity
    # =========================================================================
    mule_acc = "ACC_MULE_MAIN"
    mule_drain_dest = "ACC_MULE_OFFSHORE_DRAIN"

    vertices["Account"].append({
        "id": mule_acc,
        "account_number": "GB29BARC20201599881122",
        "kyc_status": "UNVERIFIED",
        "account_age_days": 9,
        "risk_score": 0.93,
        "status": "ACTIVE",
        "created_at": (now - timedelta(days=9)).isoformat(),
        "is_synthetic": True,
    })
    vertices["Account"].append({
        "id": mule_drain_dest,
        "account_number": "CY88CYPR19283746501928",
        "kyc_status": "UNVERIFIED",
        "account_age_days": 4,
        "risk_score": 0.96,
        "status": "FLAGGED",
        "created_at": (now - timedelta(days=4)).isoformat(),
        "is_synthetic": True,
    })

    # 6 victim accounts deposit funds to mule within 12 hours
    total_mule_in = 0.0
    for v_idx in range(1, 7):
        v_acc = f"ACC_VICTIM_P3_{v_idx}"
        vertices["Account"].append({
            "id": v_acc,
            "account_number": f"NL{v_idx:02d}RABO9918273645",
            "kyc_status": "VERIFIED",
            "account_age_days": 400,
            "risk_score": 0.05,
            "status": "ACTIVE",
            "created_at": (now - timedelta(days=400)).isoformat(),
            "is_synthetic": True,
        })
        t_id = f"TXN_MULE_IN_{v_idx}"
        in_amt = 950.0 + (v_idx * 25.0)
        total_mule_in += in_amt
        t_time = now - timedelta(hours=14 - v_idx)
        vertices["Transaction"].append({
            "id": t_id,
            "amount": in_amt,
            "currency": "EUR",
            "timestamp": t_time.isoformat(),
            "channel": "FASTER_PAYMENTS",
            "status": "COMPLETED",
            "is_fraud": True,
            "is_synthetic": True,
        })
        edges["SENDS"].append({
            "from_id": v_acc,
            "to_id": t_id,
            "timestamp": t_time.isoformat(),
            "is_synthetic": True,
        })
        edges["TO"].append({
            "from_id": t_id,
            "to_id": mule_acc,
            "timestamp": (t_time + timedelta(seconds=30)).isoformat(),
            "is_synthetic": True,
        })

    # Immediate single drain transaction from mule
    drain_txn_id = "TXN_MULE_OUT_DRAIN_TOTAL"
    drain_time = now - timedelta(hours=2)
    vertices["Transaction"].append({
        "id": drain_txn_id,
        "amount": round(total_mule_in * 0.96, 2),  # 96% drained
        "currency": "EUR",
        "timestamp": drain_time.isoformat(),
        "channel": "CRYPTO_CASHOUT",
        "status": "COMPLETED",
        "is_fraud": True,
        "is_synthetic": True,
    })
    edges["SENDS"].append({
        "from_id": mule_acc,
        "to_id": drain_txn_id,
        "timestamp": drain_time.isoformat(),
        "is_synthetic": True,
    })
    edges["TO"].append({
        "from_id": drain_txn_id,
        "to_id": mule_drain_dest,
        "timestamp": (drain_time + timedelta(seconds=15)).isoformat(),
        "is_synthetic": True,
    })

    # =========================================================================
    # 5. Injected Pattern 4: Collusion Fraud Ring
    # =========================================================================
    ring_members = ["ACC_RING_LEAD", "ACC_RING_M1", "ACC_RING_M2", "ACC_RING_M3", "ACC_RING_M4"]
    burner_phone_1 = "PHONE_RING_BURNER_01"
    burner_phone_2 = "PHONE_RING_BURNER_02"
    ring_dev_1 = "DEV_RING_EMULATOR_01"
    ring_dev_2 = "DEV_RING_EMULATOR_02"
    tor_exit_ip = "IP_RING_TOR_EXIT_01"

    vertices["Phone"].extend([
        {"id": burner_phone_1, "phone_number": "+12025550143", "carrier": "Mint Mobile (Prepaid)", "is_prepaid": True, "country_code": "+1", "is_synthetic": True},
        {"id": burner_phone_2, "phone_number": "+12025550189", "carrier": "Lycamobile (Prepaid)", "is_prepaid": True, "country_code": "+1", "is_synthetic": True},
    ])
    vertices["Device"].extend([
        {"id": ring_dev_1, "device_fingerprint": "EMULATOR_NOX_UUID_99", "device_type": "Nox App Player (PC)", "os": "Android 9 (Emulated)", "is_rooted": True, "first_seen": (now - timedelta(days=20)).isoformat(), "last_seen": now.isoformat(), "is_synthetic": True},
        {"id": ring_dev_2, "device_fingerprint": "EMULATOR_BLUESTACKS_UUID_01", "device_type": "BlueStacks 5 (PC)", "os": "Android 11 (Emulated)", "is_rooted": True, "first_seen": (now - timedelta(days=20)).isoformat(), "last_seen": now.isoformat(), "is_synthetic": True},
    ])
    vertices["IP"].append({
        "id": tor_exit_ip,
        "ip_address": "185.220.101.5",
        "country": "DE",
        "is_vpn": False,
        "is_tor": True,
        "isp": "Tor Exit Relay Network",
        "is_synthetic": True,
    })

    for r_idx, r_acc in enumerate(ring_members):
        vertices["Account"].append({
            "id": r_acc,
            "account_number": f"DE44DB9900112233{r_idx:02d}",
            "kyc_status": "SUSPICIOUS",
            "account_age_days": 15,
            "risk_score": 0.89,
            "status": "ACTIVE",
            "created_at": (now - timedelta(days=15)).isoformat(),
            "is_synthetic": True,
        })
        # Share burner phones
        edges["HAS_PHONE"].append({
            "from_id": r_acc,
            "to_id": burner_phone_1 if r_idx % 2 == 0 else burner_phone_2,
            "is_primary": True,
            "verified": False,
            "is_synthetic": True,
        })
        # Share emulator devices
        edges["USES_DEVICE"].append({
            "from_id": r_acc,
            "to_id": ring_dev_1 if r_idx < 3 else ring_dev_2,
            "first_used": (now - timedelta(days=10)).isoformat(),
            "last_used": now.isoformat(),
            "login_count": 45,
            "is_synthetic": True,
        })
        # Share Tor exit relay
        edges["USES_IP"].append({
            "from_id": r_acc,
            "to_id": tor_exit_ip,
            "first_used": (now - timedelta(days=10)).isoformat(),
            "last_used": now.isoformat(),
            "request_count": 120,
            "is_synthetic": True,
        })

    # Internal cross-transfers within the ring
    for ring_tx_idx in range(1, 8):
        s_mem = ring_members[ring_tx_idx % len(ring_members)]
        d_mem = ring_members[(ring_tx_idx + 1) % len(ring_members)]
        t_id = f"TXN_RING_INTERNAL_{ring_tx_idx:02d}"
        t_time = now - timedelta(days=2, hours=ring_tx_idx * 3)
        vertices["Transaction"].append({
            "id": t_id,
            "amount": round(3200.0 + (ring_tx_idx * 150.0), 2),
            "currency": "EUR",
            "timestamp": t_time.isoformat(),
            "channel": "INSTANT_SEPA",
            "status": "COMPLETED",
            "is_fraud": True,
            "is_synthetic": True,
        })
        edges["SENDS"].append({
            "from_id": s_mem,
            "to_id": t_id,
            "timestamp": t_time.isoformat(),
            "is_synthetic": True,
        })
        edges["TO"].append({
            "from_id": t_id,
            "to_id": d_mem,
            "timestamp": (t_time + timedelta(minutes=1)).isoformat(),
            "is_synthetic": True,
        })

    return {"vertices": vertices, "edges": edges, "generated_at": now.isoformat(), "synthetic": True}


def export_json_fixtures(data: Dict[str, Any], output_path: Path) -> None:
    """Save dataset to JSON fixture file for DEMO_MODE fallback and testing."""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)
    print(f"[+] Saved synthetic fixtures to: {output_path}")


def export_csv_for_gsql(data: Dict[str, Any], output_dir: Path) -> None:
    """Export CSV files and GSQL loading job script for TigerGraph bulk loading."""
    output_dir.mkdir(parents=True, exist_ok=True)

    # 1. Export Vertices CSVs
    for v_type, v_list in data["vertices"].items():
        if not v_list:
            continue
        csv_file = output_dir / f"{v_type}.csv"
        headers = list(v_list[0].keys())
        with open(csv_file, "w", encoding="utf-8") as f:
            f.write(",".join(headers) + "\n")
            for item in v_list:
                row = [str(item.get(h, "")) for h in headers]
                f.write(",".join(row) + "\n")
        print(f"[+] Exported vertex CSV: {csv_file} ({len(v_list)} rows)")

    # 2. Export Edges CSVs
    for e_type, e_list in data["edges"].items():
        if not e_list:
            continue
        csv_file = output_dir / f"{e_type}.csv"
        headers = list(e_list[0].keys())
        with open(csv_file, "w", encoding="utf-8") as f:
            f.write(",".join(headers) + "\n")
            for item in e_list:
                row = [str(item.get(h, "")) for h in headers]
                f.write(",".join(row) + "\n")
        print(f"[+] Exported edge CSV: {csv_file} ({len(e_list)} rows)")

    # 3. Write load_data.gsql
    loading_gsql = f"""// ============================================================================
// TigerGraph Loading Job for Synthetic FraudNet Data
// Generated by scripts/seed_data.py
// ============================================================================

USE GRAPH FraudNet

DROP JOB load_fraud_synthetic

CREATE LOADING JOB load_fraud_synthetic FOR GRAPH FraudNet {{
    DEFINE FILENAME f_account = "$sys.data_root/Account.csv";
    DEFINE FILENAME f_transaction = "$sys.data_root/Transaction.csv";
    DEFINE FILENAME f_device = "$sys.data_root/Device.csv";
    DEFINE FILENAME f_ip = "$sys.data_root/IP.csv";
    DEFINE FILENAME f_phone = "$sys.data_root/Phone.csv";

    DEFINE FILENAME f_uses_device = "$sys.data_root/USES_DEVICE.csv";
    DEFINE FILENAME f_uses_ip = "$sys.data_root/USES_IP.csv";
    DEFINE FILENAME f_has_phone = "$sys.data_root/HAS_PHONE.csv";
    DEFINE FILENAME f_sends = "$sys.data_root/SENDS.csv";
    DEFINE FILENAME f_to = "$sys.data_root/TO.csv";

    // Load Vertices
    LOAD f_account TO VERTEX Account VALUES($0, $1, $2, $3, $4, $5, $6, $7) USING header="true", separator=",";
    LOAD f_transaction TO VERTEX Transaction VALUES($0, $1, $2, $3, $4, $5, $6, $7) USING header="true", separator=",";
    LOAD f_device TO VERTEX Device VALUES($0, $1, $2, $3, $4, $5, $6, $7) USING header="true", separator=",";
    LOAD f_ip TO VERTEX IP VALUES($0, $1, $2, $3, $4, $5, $6) USING header="true", separator=",";
    LOAD f_phone TO VERTEX Phone VALUES($0, $1, $2, $3, $4, $5) USING header="true", separator=",";

    // Load Edges
    LOAD f_uses_device TO EDGE USES_DEVICE VALUES($0, $1, $2, $3, $4) USING header="true", separator=",";
    LOAD f_uses_ip TO EDGE USES_IP VALUES($0, $1, $2, $3, $4) USING header="true", separator=",";
    LOAD f_has_phone TO EDGE HAS_PHONE VALUES($0, $1, $2, $3) USING header="true", separator=",";
    LOAD f_sends TO EDGE SENDS VALUES($0, $1, $2) USING header="true", separator=",";
    LOAD f_to TO EDGE TO VALUES($0, $1, $2) USING header="true", separator=",";
}}
"""
    load_script = output_dir / "load_data.gsql"
    with open(load_script, "w", encoding="utf-8") as f:
        f.write(loading_gsql)
    print(f"[+] Generated GSQL loading script: {load_script}")


def load_into_live_tigergraph(data: Dict[str, Any]) -> None:
    """Directly insert synthetic data into a running TigerGraph instance via pyTigerGraph."""
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backend"))
    from app.db.tigergraph_client import get_tigergraph_client

    client = get_tigergraph_client()
    conn = client._get_connection()

    print("[*] Connecting to live TigerGraph to upsert synthetic dataset...")
    # Upsert vertices
    for v_type, v_list in data["vertices"].items():
        formatted_vertices = []
        for v in v_list:
            v_id = v["id"]
            attrs = {k: val for k, val in v.items() if k != "id"}
            formatted_vertices.append((v_id, attrs))
        count = conn.upsertVertices(v_type, formatted_vertices)
        print(f"  [+] Upserted {count} vertices of type {v_type}")

    # Upsert edges
    for e_type, e_list in data["edges"].items():
        formatted_edges = []
        for e in e_list:
            src = e["from_id"]
            dst = e["to_id"]
            attrs = {k: val for k, val in e.items() if k not in ("from_id", "to_id")}
            formatted_edges.append((src, dst, attrs))
        count = conn.upsertEdges(e_type, formatted_edges)
        print(f"  [+] Upserted {count} edges of type {e_type}")

    print("[*] Direct TigerGraph loading complete!")


def main() -> None:
    parser = argparse.ArgumentParser(description="DETRIX Synthetic Seed Data Generator")
    parser.add_argument(
        "--export-fixtures",
        action="store_true",
        default=True,
        help="Export JSON fixtures to tests/fixtures/synthetic_graph.json",
    )
    parser.add_argument(
        "--export-csv",
        type=str,
        default="gsql/data",
        help="Export CSV files and loading GSQL to specified folder",
    )
    parser.add_argument(
        "--load-tigergraph",
        action="store_true",
        help="Directly upsert into live TigerGraph instance via pyTigerGraph",
    )
    args = parser.parse_args()

    print("=" * 60)
    print("DETRIX Synthetic Fraud Dataset Generator")
    print("All records generated will be marked with 'synthetic': True")
    print("=" * 60)

    data = generate_seed_data()

    total_vertices = sum(len(v) for v in data["vertices"].values())
    total_edges = sum(len(e) for e in data["edges"].values())
    print(f"Generated {total_vertices} total vertices and {total_edges} total edges.")

    if args.export_fixtures:
        fixture_path = Path("tests/fixtures/synthetic_graph.json")
        export_json_fixtures(data, fixture_path)

    if args.export_csv:
        csv_dir = Path(args.export_csv)
        export_csv_for_gsql(data, csv_dir)

    if args.load_tigergraph:
        try:
            load_into_live_tigergraph(data)
        except Exception as exc:
            print(f"[-] Live TigerGraph upsert failed: {exc}", file=sys.stderr)


if __name__ == "__main__":
    main()
