<h1 align="center">DETRIX</h1>

<p align="center"><strong>Follow connected activity. Understand the evidence. Keep decisions human.</strong></p>

<p align="center">
  An evidence-led financial crime investigation workspace for analysts.
</p>

<p align="center">
  <a href="https://detrix-ai.vercel.app/"><img src="https://img.shields.io/website?url=https%3A%2F%2Fdetrix-ai.vercel.app&label=live%20demo&style=for-the-badge&logo=vercel" alt="Live demo status"></a>
  <a href="https://github.com/adii0018/DETRIX/stargazers"><img src="https://img.shields.io/github/stars/adii0018/DETRIX?style=for-the-badge&logo=github&label=stars" alt="GitHub stars"></a>
  <a href="https://github.com/adii0018/DETRIX/network/members"><img src="https://img.shields.io/github/forks/adii0018/DETRIX?style=for-the-badge&logo=github&label=forks" alt="GitHub forks"></a>
  <a href="https://github.com/adii0018/DETRIX/commits/main"><img src="https://img.shields.io/github/last-commit/adii0018/DETRIX?style=for-the-badge&logo=git&label=updated" alt="Latest commit"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/adii0018/DETRIX?style=for-the-badge&label=license" alt="MIT license"></a>
</p>

<p align="center">
  <a href="https://detrix-ai.vercel.app/"><img src="readme-banner.svg" alt="DETRIX — Investigate. Connect. Prevent." width="100%"></a>
</p>

<p align="center">
  <a href="https://detrix-ai.vercel.app/">Open the live preview ↗</a>
  &nbsp;·&nbsp;
  <a href="#quick-start">Run locally</a>
  &nbsp;·&nbsp;
  <a href="#architecture">Architecture</a>
</p>

> **Preview data:** The included Render configuration uses `DEMO_MODE=true`. In this mode, unavailable graph or database services use clearly marked synthetic data.

## What is DETRIX?

DETRIX turns an alert, account, transaction, or analyst query into a traceable investigation. It connects related financial activity, scores evidence with a deterministic Bayesian engine, surfaces policy citations, and records the analyst's decision.

Sensitive actions stay with authorized people. DETRIX can recommend a next step; it does not freeze an account on its own.

## What analysts can do

| Capability | What it provides |
| --- | --- |
| **Investigate connections** | Follow relationships between accounts, transactions, devices, IPs, and phone numbers. |
| **Review risk evidence** | See the signals behind a deterministic Noisy-OR risk score. |
| **Check policy guidance** | Retrieve relevant AML/KYC guidance with source citations. |
| **Make governed decisions** | Assign, approve, reject, override, or escalate cases with role checks. |
| **Keep an audit trail** | Record decisions in an append-only, SHA-256 hash-chained log. |
| **Stream investigation progress** | Follow concise SSE updates without exposing internal chain-of-thought. |

## Architecture

```mermaid
flowchart LR
    A[Alert or analyst query] --> B[LangGraph planner]
    B --> C[Whitelisted GSQL tools]
    C --> D[(TigerGraph)]
    C --> E[Verified evidence]
    E --> F[Python Bayesian Noisy-OR]
    F --> G[Policy retrieval and citations]
    G --> H[Human review]
    H --> I[Hash-chained audit log]
```

## Engineering guardrails

- **Python computes risk.** The LLM can plan and explain; it never calculates confidence scores.
- **Evidence keeps provenance.** Findings trace back to named graph queries and their parameters. Demo fixtures are labeled synthetic.
- **People authorize sensitive actions.** Freeze and escalation actions require the correct role and explicit confirmation.
- **Registration stays least-privileged.** Public sign-up can create only `FRAUD_ANALYST_L1` accounts.
- **The audit trail is tamper-evident.** Entries link to the previous SHA-256 hash; the API has no audit update or delete route.

## Tech stack

| Area | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, Cytoscape.js |
| API | Python 3.11+, FastAPI, Pydantic v2, Uvicorn |
| Agent workflow | LangGraph with a whitelisted tool set |
| Graph data | TigerGraph and parameterized GSQL queries |
| State and policy | MongoDB Atlas, ChromaDB |
| Risk and audit | Python Bayesian Noisy-OR, SHA-256 hash chain |
| Delivery | Vercel frontend, Render Docker service |

## Quick start

### 1. Configure the backend

```bash
git clone https://github.com/adii0018/DETRIX.git
cd DETRIX
cp backend/.env.example backend/.env
python -m pip install -r backend/requirements.txt
```

On Windows PowerShell, copy the template with:

```powershell
Copy-Item backend/.env.example backend/.env
```

Start the API from the `backend` folder:

```bash
cd backend
python -m uvicorn app.main:app --reload
```

### 2. Start the frontend

In a second terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api` requests to the API at `http://localhost:8000`.

### Docker Compose

From the repository root, run `docker compose up --build` to start the containerized API and its local services.

## Deployments

| App | Platform | URL |
| --- | --- | --- |
| DETRIX web app | Vercel | [detrix-ai.vercel.app](https://detrix-ai.vercel.app/) |
| DETRIX API | Render | Use the service URL shown in the Render dashboard. |

### Vercel frontend

- Root directory: `frontend`
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: `VITE_API_BASE_URL=https://<render-service>.onrender.com/api/v1` and `VITE_USE_MOCKS=false`

The SPA rewrite and security headers are configured in `frontend/vercel.json`.

### Render backend

The root `render.yaml` describes the Docker web service, its `/health/live` check, and demo environment. Set `CORS_ORIGINS` to the exact Vercel origin, without a trailing slash or path. For live data, configure the MongoDB and TigerGraph connection values and set `DEMO_MODE=false` only after those services are ready.

## Risk scoring

DETRIX computes risk in Python using Bayesian Noisy-OR. The LLM never calculates the score.

$$P(\text{fraud} \mid E) = 1 - (1 - p_0) \prod_{i=1}^{n}(1 - w_i e_i)$$

- `p₀`: prior probability (default `0.05`)
- `eᵢ`: presence of a verified evidence item (`0` or `1`)
- `wᵢ`: governed evidence weight (`0` to `1`)

Default weights: `circular_flow` 0.55, `mule_fan_pattern` 0.50, `shared_device` 0.45, `ring_membership` 0.40, `shared_ip` 0.30, `shared_phone` 0.25.

## Roles and permissions

| Permission | Analyst L1 | Investigator L2 | Ops manager |
| --- | :---: | :---: | :---: |
| Read cases | ✓ | ✓ | ✓ |
| Approve or reject | ✓ | ✓ | ✓ |
| Assign or override cases | — | ✓ | ✓ |
| Execute a freeze | — | — | ✓ |
| Edit weights or manage users | — | — | ✓ |
| Read global audit logs | — | — | ✓ |

## Audit integrity

Each audit entry hashes its sequence, actor, case, action, timestamp, previous hash, resulting state, and comment. The verification endpoint is `GET /api/v1/admin/audit/verify`.

## Tests

Run the full backend suite from the repository root:

```bash
python -m pytest tests/ -v
```

Run focused risk-engine tests:

```bash
python -m pytest tests/test_noisy_or.py tests/test_evidence.py tests/test_decision.py -v
```

## License

DETRIX is available under the [MIT License](LICENSE).
