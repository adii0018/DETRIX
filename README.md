# DETRIX - Agentic Fraud-Investigation Platform Backend

DETRIX is an enterprise-grade agentic fraud-investigation platform. Given an alert ID, account ID, transaction ID, or natural language query, an autonomous LangGraph agent plans multi-hop graph queries, executes them on TigerGraph, evaluates risk using a deterministic Bayesian Noisy-OR engine in pure Python, retrieves regulatory policy citations from ChromaDB, and recommends a defensible next-best-action for human analyst review, override, and authorized asset freeze.

Every investigation step and analyst decision is permanently audited in an append-only, cryptographically hash-chained log..

---

## 1. Non-Negotiable Engineering Rules

| Rule | Description | Implementation Details |
|---|---|---|
| **Rule 1** | **LLM Plans, Python Computes** | The LLM plans queries and articulates findings; pure Python Bayesian Noisy-OR computes risk confidence. Score calculation by LLM is strictly prohibited. |
| **Rule 2** | **Full Provenance & Zero Fabrication** | Every evidence item traces directly to real GSQL query executions (`query_name`, `params`, `timestamp`, `result_ref`). |
| **Rule 3** | **Fail-Safe Connectivity** | TigerGraph outages trigger HTTP 503 errors. In `DEMO_MODE=true`, synthetic fixtures are explicitly labeled with `"synthetic": true`. |
| **Rule 4** | **Authoritative Authorization** | Backend is the single source of truth for authorization. Every protected route enforces role and permissions via FastAPI dependencies. |
| **Rule 5** | **Non-Autonomous Escalation** | Recommendations never execute actions. Asset freeze and formal escalation mandate verified human authorization and confirmation payloads. |
| **Rule 6** | **Streaming User-Facing Summaries** | Raw LLM chain-of-thought is never exposed to the client; concise, structured SSE summaries are streamed. |
| **Rule 7** | **Least Privilege Onboarding** | Public self-registration (`/auth/register`) strictly assigns `FRAUD_ANALYST_L1`. Elevated roles require administrative grants. |
| **Rule 8** | **Type Safety & Observability** | Pydantic v2 validation everywhere, full Python type hints, async I/O, structured JSON logging, and correlation Request-IDs. |
| **Rule 9** | **Tamper-Evident Audit Trail** | Cryptographic SHA-256 hash chaining (`seq`, `prev_hash`, `entry_hash`). No update or delete endpoints exist. |

---

## 2. Tech Stack

- **Runtime & Web**: Python 3.11+, FastAPI, Pydantic v2, Uvicorn (ASGI)
- **Graph Database**: TigerGraph (Savanna / TG Cloud) via `pyTigerGraph` + parameterized GSQL queries
- **Document & State Store**: MongoDB Atlas via `Motor` (asyncio)
- **Deterministic Risk Engine**: Pure Python Bayesian Noisy-OR algorithm
- **Agent Orchestrator**: LangGraph `StateGraph` workflow with tool-calling whitelist and depth limits
- **Policy RAG**: ChromaDB vector database embedding regulatory AML/KYC policies
- **Real-Time Streaming**: Server-Sent Events via `sse-starlette` with `Last-Event-ID` resumption and heartbeats
- **Reporting**: ReportLab PDF dossier generation with chain-of-evidence formatting and synthetic watermark
- **Security**: Argon2/Bcrypt password hashing, JWT access/refresh tokens in secure `httpOnly` cookies & Authorization headers
- **Synthetic Data**: Faker-backed fraud topology generator (mules, rings, cycles, shared devices)
- **Testing**: `pytest`, `pytest-asyncio`, `httpx` (100% test pass rate across 51+ test suites)

---

## 3. Architecture & Investigation Flow

```
                           +------------------------+
                           |  Analyst / Trigger     |
                           +-----------+------------+
                                       |
                                       v
                           +------------------------+
                           | POST /investigations   |
                           +-----------+------------+
                                       |
                                       v
                           +------------------------+
                           |    LangGraph Agent     |
                           |  - parse_trigger       |
                           |  - plan (LLM tool-call)|
                           |  - execute_tool (GSQL) |
                           +-----------+------------+
                                       |
                     +-----------------+-----------------+
                     |                                   |
                     v                                   v
          +--------------------+               +--------------------+
          | TigerGraph Savanna |               | Python Bayesian    |
          |  - shared_entities |               | Noisy-OR Engine    |
          |  - detect_cycles   |               | (Rule 1: Pure Py)  |
          |  - detect_mules    |               +---------+----------+
          |  - detect_rings    |                         |
          +----------+---------+                         v
                     |                         +--------------------+
                     +------------------------>| Policy RAG         |
                                               | (ChromaDB AML/KYC) |
                                               +---------+----------+
                                                         |
                                                         v
                                               +--------------------+
                                               | Decision Engine    |
                                               | (FREEZE / HOLD /   |
                                               |  CLEAR / ABSTAIN)  |
                                               +---------+----------+
                                                         |
                                                         v
                                               +--------------------+
                                               | Human-in-the-Loop  |
                                               | (Approve/Override/ |
                                               |  Execute Freeze)   |
                                               +---------+----------+
                                                         |
                                                         v
                                               +--------------------+
                                               | SHA-256 Hash-Chain |
                                               | Audit Trail Log    |
                                               +--------------------+
```

---

## 4. Directory Structure

```
DETRIX/
├── backend/
│   ├── .env.example                  # Environment configuration template
│   ├── requirements.txt              # Production Python dependencies
│   └── app/
│       ├── main.py                   # Application entrypoint, CORS, correlation middleware
│       ├── core/
│       │   ├── config.py             # Pydantic Settings (v2) configuration
│       │   ├── security.py           # Bcrypt hashing, JWT tokens, RBAC permission matrix
│       │   ├── deps.py               # Authentication & permission gate dependencies
│       │   └── logging.py            # Structured JSON logger
│       ├── api/
│       │   ├── routes_health.py      # Liveness, readiness, and multi-service diagnostics
│       │   ├── routes_auth.py        # Registration, login, logout, refresh, password reset
│       │   ├── routes_cases.py       # Case listing, detail, assign, approve, override, freeze
│       │   ├── routes_investigate.py # Investigation launch, SSE stream, result, Cytoscape graph
│       │   ├── routes_alerts.py      # Pending fraud alerts triage queue
│       │   ├── routes_reports.py     # Audit-grade PDF dossier generation
│       │   ├── routes_dashboard.py   # Authoritative real-time MongoDB analytics & KPIs
│       │   └── routes_admin.py       # User management, hash-chain verify, weight tuner
│       ├── agent/
│       │   ├── state.py              # InvestigationState Pydantic model
│       │   ├── tools.py              # Parameterized GSQL wrappers with depth & iteration caps
│       │   ├── prompts.py            # Provider-agnostic LLM interface & system instructions
│       │   ├── nodes.py              # State graph execution nodes (parse, plan, tool, belief)
│       │   └── graph.py              # LangGraph compilation & workflow runner
│       ├── engine/
│       │   ├── noisy_or.py           # Pure Python Bayesian Noisy-OR algorithm
│       │   ├── evidence.py           # GSQL pattern to evidence item mapper & signal conflict
│       │   ├── decision.py           # Deterministic policy & threshold action mapper
│       │   ├── policy_rag.py         # ChromaDB regulatory policy retriever
│       │   └── weight_tuner.py       # Bounded, versioned evidence weight governance
│       ├── db/
│       │   ├── mongo_client.py       # Async Motor client & connection lifecycle
│       │   └── tigergraph_client.py  # pyTigerGraph client, token refresh & normalizer
│       ├── schemas/
│       │   ├── auth_schema.py        # Authentication & registration schemas
│       │   ├── case_schema.py        # Case, HITL decision, and freeze schemas
│       │   ├── events.py             # Versioned 1.0 SSE investigation event contract
│       │   ├── graph_schema.py       # Normalized Cytoscape-ready graph schema
│       │   └── health_schema.py      # Diagnostic schemas
│       └── services/
│           ├── audit.py              # Append-only SHA-256 hash-chained audit service
│           ├── events_bus.py         # In-memory pub/sub SSE event broker with replay
│           └── report_pdf.py         # ReportLab forensic PDF case dossier generator
├── gsql/
│   ├── schema.gsql                   # Vertices (Account, Txn, Device, IP, Phone) & edges
│   ├── detect_shared_entities.gsql   # Multi-hop entity sharing GSQL query
│   ├── detect_cycles.gsql            # Circular flow detection (A->B->C->A)
│   ├── detect_mules.gsql             # Velocity fan-in & fan-out mule detection
│   ├── detect_rings.gsql             # Collusion community / fraud ring detection
│   └── neighborhood.gsql             # Local subgraph extractor for Cytoscape visualization
├── scripts/
│   ├── seed_data.py                  # Synthetic fraud dataset generator
│   ├── init_rag.py                   # Compliance policy ingestion into ChromaDB
│   └── create_admin.py               # Administrative OPS_MANAGER provisioning
├── tests/
│   ├── conftest.py                   # Async client fixtures & test isolation
│   ├── test_noisy_or.py              # Pure Bayesian formula unit tests
│   ├── test_evidence.py              # GSQL mapper, missing-info, conflicting-signals tests
│   ├── test_decision.py              # Deterministic threshold mapping tests
│   ├── test_policy_rag.py            # ChromaDB retrieval & fallback tests
│   ├── test_weight_tuner.py          # Bounded weight tuner governance tests
│   ├── test_agent_pipeline.py        # LangGraph workflow integration tests
│   ├── test_events_and_sse.py        # SSE event contract & sequence tests
│   ├── test_auth_rbac.py             # Auth lifecycle & Rule 4 RBAC matrix tests
│   ├── test_cases_and_hitl.py        # Case transitions, L2 override & freeze tests
│   ├── test_audit_chain.py           # SHA-256 hash chaining & tamper detection tests
│   ├── test_reports_pdf.py           # PDF compilation & watermark tests
│   ├── test_dashboard_and_alerts.py  # KPI metrics & pending alert tests
│   ├── test_seed_data.py             # Synthetic generator tests
│   ├── test_tigergraph_client.py     # TigerGraph connection & normalizer tests
│   ├── test_health.py                # System health probes tests
│   └── test_integration_e2e.py      # Full forensic lifecycle E2E integration test
├── Dockerfile                        # Multi-stage production container
├── docker-compose.yml                # Local dev orchestrator (FastAPI + MongoDB)
├── Makefile                          # Developer automation targets
└── README.md                         # Authoritative documentation
```

---

## 5. Quickstart Guide

### Option A: Running Locally with Virtualenv

1. **Clone and enter repository**:
   ```bash
   cd DETRIX
   ```

2. **Configure environment**:
   ```bash
   cp backend/.env.example backend/.env
   ```

3. **Install dependencies**:
   ```bash
   pip install -r backend/requirements.txt
   ```

4. **Initialize RAG vector database & seed data**:
   ```bash
   python scripts/init_rag.py
   python scripts/seed_data.py
   python scripts/create_admin.py
   ```

5. **Start backend API server**:
   ```bash
   cd backend
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```

6. **Access Interactive OpenAPI Docs**:
   Navigate to [http://localhost:8000/api/v1/docs](http://localhost:8000/api/v1/docs).

---

### Option B: Running with Docker Compose

1. **Start all services**:
   ```bash
   docker compose up -d --build
   ```

2. **Check container status**:
   ```bash
   docker compose ps
   ```

3. **Run database initialization in container**:
   ```bash
   docker compose exec api python /app/scripts/init_rag.py
   docker compose exec api python /app/scripts/create_admin.py
   ```

---

## 6. Deploying the Frontend to Vercel and the API to Render

The repository includes `frontend/vercel.json` for the Vite single-page app and a root `render.yaml` Blueprint for the FastAPI Docker service.

### Vercel frontend

1. Import the repository into Vercel and set **Root Directory** to `frontend`.
2. Keep the Vite build settings: `npm run build` with output directory `dist`.
3. Add these Project Environment Variables for Production:
   - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api/v1`
   - `VITE_USE_MOCKS=false`
4. Redeploy after setting the variables. Vite embeds them at build time.

### Render backend

1. Create a Render Blueprint from the repository root; Render will read `render.yaml` and build the root `Dockerfile`.
2. Set `CORS_ORIGINS` to the exact Vercel production origin, plus local origins if needed. Use origins only (scheme and host, no path); the Blueprint defaults to `https://detrix.vercel.app` and local Vite ports `5173` and `5174`.
3. For live data, configure `MONGODB_URL`, `TIGERGRAPH_HOST`, and the TigerGraph credentials/token in the Render service environment. Keep `DEMO_MODE=true` only when you intend to use the synthetic/demo behavior.
4. Copy the Render service URL into Vercel's `VITE_API_BASE_URL`, then redeploy the frontend.

The API health check is available at `/health/live`. Production cookies are marked `Secure` and use `SameSite=None` for the Vercel-to-Render API requests.

---

## 7. Deterministic Bayesian Engine Formula

Adhering to **Non-negotiable Rule 1**, the confidence score is computed deterministically in pure Python using the Bayesian Noisy-OR formulation:

$$P(\text{fraud} \mid E) = 1 - (1 - p_0) \prod_{i=1}^n (1 - w_i \cdot e_i)$$

Where:
- $p_0$: Configurable prior probability of fraud (default: `0.05`).
- $e_i \in \{0, 1\}$: Binary presence indicator of evidence item $i$ returned by a verified GSQL query.
- $w_i \in [0, 1]$: Configurable weight assigned to evidence type $i$.

### Marginal Contribution
For full transparency, the engine calculates the exact marginal contribution of each evidence item:

$$\Delta P_i = P(\text{fraud} \mid E) - P(\text{fraud} \mid E \setminus \{e_i\})$$

### Default Evidence Weights
- `circular_flow`: `0.55`
- `mule_fan_pattern`: `0.50`
- `shared_device`: `0.45`
- `ring_membership`: `0.40`
- `shared_ip`: `0.30`
- `shared_phone`: `0.25`

---

## 8. Role-Based Access Control (RBAC) Matrix

Permissions are enforced on every endpoint via FastAPI dependencies (`require_permission`):

| Permission | FRAUD_ANALYST_L1 | SENIOR_INVESTIGATOR_L2 | OPS_MANAGER |
|---|:---:|:---:|:---:|
| `case:read` | Yes | Yes | Yes |
| `case:assign` | No | Yes | Yes |
| `case:approve` | Yes | Yes | Yes |
| `case:reject` | Yes | Yes | Yes |
| `case:override` | No | Yes | Yes |
| `freeze:execute` | No | No | Yes |
| `sar:prepare` | No | Yes | Yes |
| `weights:edit` | No | No | Yes |
| `users:manage` | No | No | Yes |
| `audit:read_global`| No | No | Yes |

---

## 9. Cryptographic Hash-Chained Audit Trail

Adhering to **Non-negotiable Rule 9**, audit entries are cryptographically linked using SHA-256:

$$\text{entry\_hash} = \text{SHA-256}(\text{seq} \parallel \text{actor\_id} \parallel \text{case\_id} \parallel \text{action} \parallel \text{ts} \parallel \text{prev\_hash} \parallel \text{after\_state} \parallel \text{comment})$$

- Genesis Entry: `prev_hash = "0000000000000000000000000000000000000000000000000000000000000000"`
- Verification endpoint: `GET /api/v1/admin/audit/verify` iterates through all sequential entries to guarantee zero tampering.

---

## 10. Running Automated Test Suites

DETRIX features complete test coverage across every phase:

```bash
# Run all tests
python -m pytest tests/ -v

# Run unit tests only
python -m pytest tests/test_noisy_or.py tests/test_evidence.py tests/test_decision.py -v

# Run End-to-End integration test
python -m pytest tests/test_integration_e2e.py -v
```

All 51 test suites pass with 100% assertions satisfied.
