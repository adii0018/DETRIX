export interface NavItem {
  label: string;
  href: string;
  isExternal?: boolean;
}

export interface BentoFeature {
  id: string;
  title: string;
  description: string;
  badge: string;
  span: 'wide' | 'tall' | 'standard';
  metric?: string;
  metricLabel?: string;
}

export interface WorkflowStep {
  step: string;
  title: string;
  subtitle: string;
  description: string;
  tech: string;
  codePreview: string;
}

export interface TechGroup {
  category: string;
  items: { name: string; role: string }[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const siteConfig = {
  brand: {
    name: 'DETRIX',
    tagline: 'Investigate. Connect. Prevent.',
    description:
      'Autonomous graph fraud-investigation platform combining TigerGraph multi-hop traversal, deterministic Bayesian Noisy-OR scoring, and cryptographic auditability.',
  },
  theme: {
    mode: 'light' as const,
    accent: '#FF4A1C',
    accentForeground: '#FFFFFF',
    background: '#FAFAF8',
    surface: '#FFFFFF',
    primaryText: '#18181B',
    secondaryText: '#71717A',
    border: '#E4E4E7',
    mutedSurface: '#F4F4F5',
  },
  announcement: {
    badge: 'v4.1',
    message: 'TigerGraph Savanna + Deterministic Python Noisy-OR Engine is live for AML triage.',
    ctaLabel: 'Explore Architecture',
    ctaHref: '/#how-it-works',
  },
  navigation: [
    { label: 'Intelligence', href: '/#intelligence' },
    { label: 'Architecture', href: '/#how-it-works' },
    { label: 'Workbench', href: '/#technology' },
    { label: 'Stack', href: '/#stack' },
    { label: 'FAQ', href: '/#faq' },
    { label: 'Type Lab', href: '/type-lab' },
  ] as NavItem[],
  sections: {
    announcement: true,
    trust: true,
    problemSolution: true,
    features: true,
    showcase: true,
    storytelling: true,
    howItWorks: true,
    technology: true,
    impact: true,
    faq: true,
    finalCTA: true,
  },
  hero: {
    eyebrow: 'Autonomous Graph Fraud Intelligence',
    titlePrefix: 'The Living Network of',
    titleEmphasis: 'Fraud Intelligence',
    description:
      'Detect multi-hop laundering syndicates in sub-40ms across millions of transactions. Every risk score is computed by deterministic Python Noisy-OR math and traced to verified GSQL queries.',
    primaryCTA: { label: 'Request Access', href: '/register' },
    secondaryCTA: { label: 'Sign In to Workbench', href: '/login' },
    metrics: [
      { value: '1.28M+', label: 'Tx / Sec Monitored' },
      { value: '0.040s', label: 'Graph Query Latency' },
      { value: '100%', label: 'Deterministic Math' },
    ],
  },
  trustSignals: [
    { label: 'Graph Engine', value: 'TigerGraph Savanna GSQL' },
    { label: 'Risk Scoring', value: 'Python Bayesian Noisy-OR' },
    { label: 'Policy Grounding', value: 'ChromaDB 384-Dim RAG' },
    { label: 'Governance', value: 'Rule 5 Four-Eyes Sign-Off' },
    { label: 'Audit Trail', value: 'SHA-256 Hash Chain' },
  ],
  bentoFeatures: [
    {
      id: 'gsql-traversal',
      title: 'Sub-40ms 4-Hop Graph Traversal',
      description:
        'Parameterized TigerGraph GSQL queries uncover circular velocity rings, shared device fingerprints, and mule fan-in corridors that relational SQL joins miss.',
      badge: 'TigerGraph GSQL',
      span: 'wide',
      metric: '14ms',
      metricLabel: 'Median 3-hop cycle query',
    },
    {
      id: 'noisy-or',
      title: 'Deterministic Python Noisy-OR',
      description:
        'LLMs plan queries and articulate findings—never invent probabilities. Risk confidence is calculated purely in auditable Python.',
      badge: 'Rule 1 Determinism',
      span: 'standard',
      metric: '0%',
      metricLabel: 'LLM score hallucination',
    },
    {
      id: 'policy-rag',
      title: 'ChromaDB Regulatory Policy RAG',
      description:
        'Every recommended action is grounded in live statutory citations across BSA/AML, FinCEN SAR 31 CFR, OFAC, and FATF Rec 16.',
      badge: 'ChromaDB Vector',
      span: 'standard',
      metric: '384-dim',
      metricLabel: 'Semantic statute index',
    },
    {
      id: 'human-governance',
      title: 'Four-Eyes Human Governance',
      description:
        'High-impact asset freezes and SAR filings are strictly gated by role-based L1/L2 escalation and verified analyst sign-off.',
      badge: 'Rule 4 & 5 RBAC',
      span: 'tall',
      metric: 'L1 → L2',
      metricLabel: 'Mandatory dual oversight',
    },
    {
      id: 'sha256-ledger',
      title: 'Tamper-Evident SHA-256 Audit Chain',
      description:
        'Every investigation decision is cryptographically chained to its predecessor hash, providing regulator-ready provenance.',
      badge: 'Rule 9 Ledger',
      span: 'wide',
      metric: 'SHA-256',
      metricLabel: 'Immutable block verification',
    },
  ] as BentoFeature[],
  workflow: [
    {
      step: '01',
      title: 'Multi-Modal Ingestion',
      subtitle: 'Real-Time Stream Normalization',
      description:
        'Transactions, device hashes, IP telemetry, and KYC attributes normalize into unified graph vertices and directed edges.',
      tech: 'FastAPI + Pydantic v2',
      codePreview: 'POST /api/v1/alerts -> Vertex(ACC-84920)',
    },
    {
      step: '02',
      title: 'LangGraph Autonomous Planner',
      subtitle: 'Bounded Tool Orchestration',
      description:
        'The planner selects parameterized GSQL investigations based on alert topology without ever fabricating probabilities.',
      tech: 'LangGraph StateMachine',
      codePreview: 'plan_next_hop(depth=3, signal="velocity_ring")',
    },
    {
      step: '03',
      title: 'TigerGraph Savanna GSQL Engine',
      subtitle: 'Deep Topology Execution',
      description:
        'Parallel MPP graph traversal executes cycle detection and shared-hardware overlap queries across millions of edges.',
      tech: 'pyTigerGraph + GSQL',
      codePreview: 'RUN QUERY find_cycles_v2("ACC-84920", 3)',
    },
    {
      step: '04',
      title: 'Deterministic Python Noisy-OR',
      subtitle: 'Pure Mathematical Risk',
      description:
        'Independent graph evidence weights combine via leaky Noisy-OR to produce an exact, reproducible posterior score.',
      tech: 'Python Risk Engine',
      codePreview: 'P(Fraud|E) = 1 - (1-p0) * Π(1 - w_i) = 0.894',
    },
    {
      step: '05',
      title: 'Policy RAG & Recommendation',
      subtitle: 'Statutory Citation Retrieval',
      description:
        'ChromaDB retrieves matching AML statutes and drafts a plain-language dossier with full evidence provenance.',
      tech: 'ChromaDB Vector RAG',
      codePreview: 'AML-RULE-2026-SEC4 (0.942 cosine match)',
    },
    {
      step: '06',
      title: 'Human Approval & Hash-Chain Audit',
      subtitle: 'Supervised Sign-Off',
      description:
        'Authorized L2 investigators review the graph, execute freeze or SAR decisions, and seal the immutable SHA-256 chain.',
      tech: 'RBAC + SHA-256 Ledger',
      codePreview: 'block_hash = sha256(prev_hash + payload)',
    },
  ] as WorkflowStep[],
  technologies: [
    {
      category: 'Frontend & Visualization',
      items: [
        { name: 'React 19 + TypeScript', role: 'Strict typed UI' },
        { name: 'Cytoscape.js', role: 'Interactive graph topology' },
        { name: 'Tailwind CSS v4', role: 'AURA design tokens' },
        { name: 'GSAP + Motion + Lenis', role: 'Scroll & micro-interactions' },
      ],
    },
    {
      category: 'Backend & Orchestration',
      items: [
        { name: 'FastAPI (Async ASGI)', role: 'Typed REST + SSE streaming' },
        { name: 'LangGraph', role: 'Agentic query planning' },
        { name: 'Python Noisy-OR', role: 'Deterministic risk scoring' },
        { name: 'JWT + RBAC Matrix', role: 'Rule 4 & 7 enforcement' },
      ],
    },
    {
      category: 'Graph, Data & Vector',
      items: [
        { name: 'TigerGraph Savanna', role: 'MPP GSQL graph engine' },
        { name: 'MongoDB Motor', role: 'Cases & SHA-256 audit store' },
        { name: 'ChromaDB', role: '384-dim policy vector RAG' },
        { name: 'Docker + Render + Vercel', role: 'Cloud deployment stack' },
      ],
    },
  ] as TechGroup[],
  faq: [
    {
      question: 'Does an LLM calculate fraud risk scores in DETRIX?',
      answer:
        'No. Under Rule 1 (Strict Determinism), the LangGraph agent only plans which parameterized GSQL queries to run and summarizes verified evidence. The actual risk probability is computed purely by a deterministic Python Noisy-OR engine.',
    },
    {
      question: 'Can DETRIX automatically freeze customer bank accounts?',
      answer:
        'Never. Under Rule 5 (Non-Autonomous Escalation), DETRIX recommends actions backed by graph provenance and statutory policy citations, but executing an account freeze or filing a SAR requires explicit human authorization from an L2 Investigator or Ops Manager.',
    },
    {
      question: 'How does DETRIX prevent false-positive alert fatigue?',
      answer:
        'Instead of scoring isolated transactions, DETRIX traverses 2-to-4-hop relationships across accounts, devices, IPs, and phone numbers in TigerGraph. Legitimate high-volume merchants without shared-entity collusion or circular velocity loops are cleanly separated.',
    },
    {
      question: 'How is regulatory auditability guaranteed for compliance teams?',
      answer:
        'Every decision recorded in DETRIX is linked to the exact GSQL query results, ChromaDB statute excerpts, and actor role, then hashed into an append-only SHA-256 chain verifiable at any time from the Audit Logs console.',
    },
  ] as FaqItem[],
  footer: {
    copyright: '© 2026 DETRIX Intelligence Systems. Built for deterministic financial forensics.',
  },
};
