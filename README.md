# DETRIX - Agentic Fraud-Investigation Platform Backend

DETRIX is an enterprise fraud-investigation backend that orchestrates graph-based intelligence, deterministic Bayesian evidence scoring, compliance policy retrieval, and human-in-the-loop analyst decisions.

---

## Phase 1 Architecture Overview

- **Framework**: FastAPI (async I/O, Pydantic v2, Uvicorn)
- **Graph Store**: TigerGraph (Savanna / TG Cloud) via `pyTigerGraph` and parameterized GSQL queries
- **Document Store**: MongoDB Atlas via `Motor` (asyncio)
- **Normalized Graph**: Standardized Cytoscape-compatible schema `{nodes, edges, summary, synthetic}`
- **Deterministic Reliability (Rule 3)**: Unreachable TigerGraph triggers clear errors in production; explicitly enabled `DEMO_MODE=true` yields verified synthetic fixtures with every entity tagged `"synthetic": true`.

---

## Directory Structure

```
DETRIX/
├── backend/
│   ├── .env.example              # Template environment variables
│   ├── .env                      # Local environment configuration
│   ├── requirements.txt          # Python dependencies
│   └── app/
│       ├── main.py               # FastAPI application lifecycle & middleware
│       ├── core/
│       │   ├── config.py         # Pydantic Settings configuration
│       │   └── logging.py        # Structured JSON logger
│       ├── api/
│       │   └── routes_health.py  # /health, /health/live, /health/ready endpoints
│       ├── db/
│       │   ├── mongo_client.py   # Motor client & connection health check
│       │   └── tigergraph_client.py # pyTigerGraph client, token manager & normalizer
│       └── schemas/
│           ├── graph_schema.py   # Cytoscape-ready NormalizedGraph schema
│           └── health_schema.py  # Health and subsystem diagnostic schema
├── gsql/
│   ├── schema.gsql               # Vertices, edges, reverse edges & graph definition
│   ├── detect_shared_entities.gsql # 2-hop shared device/IP/phone detection
│   ├── detect_cycles.gsql        # Circular fund flow detection (A->B->C->A)
│   ├── detect_mules.gsql         # Fan-in deposits & rapid disbursement detection
│   ├── detect_rings.gsql         # Multi-entity collusion communities & internal txns
│   ├── neighborhood.gsql         # Local subgraph extractor for Cytoscape visualization
│   └── data/                     # Generated CSV files and load_data.gsql
├── scripts/
│   └── seed_data.py              # Synthetic fraud generator (Faker-backed)
└── tests/
    ├── conftest.py               # Asynchronous pytest fixtures & environment
    ├── test_health.py            # Health probe tests (demo mode & production)
    ├── test_seed_data.py         # Synthetic dataset & fraud injection tests
    └── test_tigergraph_client.py # Normalizer & Rule 3 enforcement tests
```

---

## Setup & Running Guide

### 1. Environment Configuration

Copy the example environment file and configure credentials:
```bash
cp backend/.env.example backend/.env
```

Key environment variables:
- `DEMO_MODE=true`: Enables high-fidelity synthetic fixtures when live TigerGraph/Mongo instances are not reachable. Every node, edge, and response carries `"synthetic": true`.
- `MONGODB_URL`: Connection string to MongoDB instance (e.g. `mongodb://localhost:27017` or Atlas URI).
- `TIGERGRAPH_HOST`: TigerGraph host (e.g. `https://your-domain.i.tgcloud.io` or `http://localhost`).
- `TIGERGRAPH_REST_PORT`: REST++ port (`443` for TG Cloud, `9000` for on-prem).
- `TIGERGRAPH_GRAPH_NAME`: Target graph name (defaults to `FraudNet`).

### 2. Install Dependencies

```bash
pip install -r backend/requirements.txt
```

---

## TigerGraph Setup: Schema, Queries, and Data Seeding

### Step A: Create Graph Schema

Run the schema script in the GSQL console or via TigerGraph Cloud:
```bash
gsql gsql/schema.gsql
```
This creates:
- Vertices: `Account`, `Transaction`, `Device`, `IP`, `Phone`
- Edges: `USES_DEVICE`, `USES_IP`, `HAS_PHONE`, `SENDS`, `TO` (with reverse edges)
- Graph: `FraudNet`

### Step B: Generate Synthetic Seed Data

Run the generator:
```bash
python scripts/seed_data.py --export-fixtures --export-csv gsql/data
```
This generates:
1. Baseline legitimate banking traffic (50+ accounts, residential IPs, legitimate devices).
2. Four injected fraud patterns:
   - **Shared-Device Fraud**: Accounts sharing a rooted Android device and VPN.
   - **Circular Money Routing**: `ACC_CYC_A -> ACC_CYC_B -> ACC_CYC_C -> ACC_CYC_A`.
   - **Mule Fan-In/Fan-Out**: 6 rapid deposits followed by a 96% offshore cash-out drain.
   - **Fraud Ring**: 5 colluding accounts sharing burner phones, Nox emulators, and Tor exit relays.
3. Every single record is tagged with `"synthetic": true` / `is_synthetic: true`.

#### Direct Loading into Running TigerGraph:
```bash
python scripts/seed_data.py --load-tigergraph
```
Or via GSQL loading job:
```bash
gsql -g FraudNet gsql/data/load_data.gsql
gsql -g FraudNet "RUN LOADING JOB load_fraud_synthetic"
```

### Step C: Install GSQL Queries

Install each parameterized query in TigerGraph:
```bash
gsql -g FraudNet gsql/detect_shared_entities.gsql
gsql -g FraudNet gsql/detect_cycles.gsql
gsql -g FraudNet gsql/detect_mules.gsql
gsql -g FraudNet gsql/detect_rings.gsql
gsql -g FraudNet gsql/neighborhood.gsql
gsql -g FraudNet "INSTALL QUERY ALL"
```

---

## Running the Application & Health Checks

### Start Backend Server

```bash
python -m uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port 8000 --reload
```

Interactive OpenAPI docs: `http://localhost:8000/api/v1/docs`

### Health Check Probes

1. Subsystem Diagnostic:
```bash
curl -X GET http://localhost:8000/health
```
Example Response:
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "environment": "development",
  "demo_mode": true,
  "timestamp": "2026-11-21T05:14:55.123456Z",
  "components": {
    "mongodb": {
      "status": "healthy",
      "latency_ms": 1.25,
      "details": { "database": "detrix", "connected": true },
      "synthetic": false
    },
    "tigergraph": {
      "status": "healthy",
      "latency_ms": 3.84,
      "details": { "host": "http://localhost", "graph": "FraudNet" },
      "synthetic": false
    }
  }
}
```

2. Liveness:
```bash
curl -X GET http://localhost:8000/health/live
```

3. Readiness:
```bash
curl -X GET http://localhost:8000/health/ready
```

---

## Running Automated Tests

Run the test suite with pytest:
```bash
python -m pytest -v
```
Tests cover:
- Health and readiness endpoints under both `DEMO_MODE=true` and `DEMO_MODE=false`.
- TigerGraph normalizer against raw GSQL responses.
- Non-negotiable Rule 3: Error raising when TigerGraph is down in production mode vs synthetic fixtures in demo mode.
- Seed data integrity and all four injected fraud scenarios.
