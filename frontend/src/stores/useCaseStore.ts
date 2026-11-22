import { create } from 'zustand';
import {
  CaseDocket,
  CaseDocketSchema,
  AuditLogEntry,
  DecisionSubmission,
  PolicyCitation,
} from '@/schemas/decisions';
import { User, UserRole } from '@/schemas/auth';
import { computeSha256Hex } from '@/lib/crypto';

export interface CaseStoreState {
  cases: CaseDocket[];
  auditLogs: AuditLogEntry[];
  selectedCaseId: string | null;
  activePolicyCitation: PolicyCitation | null;

  // Actions
  selectCase: (caseId: string | null) => void;
  openPolicyCitation: (citation: PolicyCitation) => void;
  closePolicyCitation: () => void;
  getCaseById: (caseId: string) => CaseDocket | undefined;
  submitDecision: (
    submission: DecisionSubmission,
    user: User
  ) => Promise<{ success: boolean; entry: AuditLogEntry }>;
  verifyChainIntegrity: () => Promise<{ isValid: boolean; brokenAtSeq?: number }>;
  resetToInitialFixtures: () => void;
}

const INITIAL_POLICIES: PolicyCitation[] = [
  {
    id: 'AML-RULE-2026-SEC4',
    title: 'Rapid Velocity Multi-Hop Fund Splitting',
    category: 'BSA / AML',
    similarity: 0.942,
    statute: '31 CFR § 1010.311 & FATF Recommendation 16',
    excerpt:
      'Where funds traverse three or more distinct legal entity nodes within an elapsed duration of less than 60 minutes with an aggregate amount exceeding $10,000, investigators must initiate immediate secondary review and consider asset preservation hold.',
  },
  {
    id: 'FINCEN-SAR-31CFR',
    title: 'Mandatory Suspicious Activity Reporting (SAR)',
    category: 'FinCEN SAR',
    similarity: 0.918,
    statute: '31 U.S.C. 5318(g)',
    excerpt:
      'A financial institution must file a Suspicious Activity Report (Form SAR) no later than 30 calendar days after initial detection of facts that constitute a basis for filing, including suspected structuring, layering, and identity obfuscation.',
  },
  {
    id: 'OFAC-FRZ-03',
    title: 'Emergency Asset Freeze & Sanctions Escalation Protocol',
    category: 'Sanctions & Asset Hold',
    similarity: 0.885,
    statute: 'OFAC 31 CFR Part 501',
    excerpt:
      'Requires immediate freezing of all accounts, property, and interests in property that come within the possession or control of any financial institution upon confirmation of designated entity nexus or sanctioned jurisdictional routing.',
  },
  {
    id: 'KYC-CIP-02',
    title: 'Hardware & Network Collusion Discrepancies',
    category: 'KYC / Digital Identity',
    similarity: 0.824,
    statute: 'FFIEC IT Examination Handbook - Authentication § 3',
    excerpt:
      'Concurrent authentication sessions across disparate beneficial ownership profiles originating from identical hardware MAC/fingerprints or proxy autonomous systems indicate syndicate collusion requiring supervisory escalation.',
  },
];

const INITIAL_CASES: CaseDocket[] = [
  CaseDocketSchema.parse({
    id: 'CASE-84920',
    targetAccount: 'ACC-84920',
    targetEntityName: 'Apex Liquidity Services Ltd',
    priority: 'CRITICAL',
    status: 'PENDING_DECISION',
    noisyOrScore: 0.884,
    recommendation: 'FREEZE_ASSETS',
    evidenceCount: 3,
    assignedTo: 'Alex Mercer (L1)',
    updatedAt: '2026-11-21T11:45:00Z',
    synthetic: true,
    policies: [INITIAL_POLICIES[0]!, INITIAL_POLICIES[2]!],
    evidenceSummary: [
      {
        title: '3-Hop Circular Fund Flow',
        weight: 0.5,
        contributionPct: 42,
        queryRef: 'find_cycles_v2',
        summary: 'Apex -> Vortex -> Krona -> Apex ($450K cycle in 48m)',
      },
      {
        title: 'Shared Hardware Fingerprint',
        weight: 0.45,
        contributionPct: 24,
        queryRef: 'shared_device_fingerprints',
        summary: 'DEV-f3a9 logged onto Apex and Vortex simultaneously',
      },
      {
        title: 'VPN/Proxy Masking Gateway',
        weight: 0.3,
        contributionPct: 11,
        queryRef: 'ip_threat_intelligence',
        summary: 'Cloudflare proxy node 198.51.100.44',
      },
    ],
  }),
  CaseDocketSchema.parse({
    id: 'CASE-MULE-901',
    targetAccount: 'ACC-30412',
    targetEntityName: 'Vortex Pay Remittance',
    priority: 'HIGH',
    status: 'PENDING_DECISION',
    noisyOrScore: 0.792,
    recommendation: 'ESCALATE_L2',
    evidenceCount: 2,
    assignedTo: 'Alex Mercer (L1)',
    updatedAt: '2026-11-21T10:15:00Z',
    synthetic: true,
    policies: [INITIAL_POLICIES[0]!, INITIAL_POLICIES[1]!],
    evidenceSummary: [
      {
        title: 'Rapid Layering Remittance',
        weight: 0.45,
        contributionPct: 35,
        queryRef: 'detect_mules',
        summary: '12 high-velocity disbursements totaling $442K',
      },
      {
        title: 'Shared Hardware Collusion',
        weight: 0.45,
        contributionPct: 28,
        queryRef: 'shared_device_fingerprints',
        summary: 'Device DEV-f3a9 shared across counterparties',
      },
    ],
  }),
  CaseDocketSchema.parse({
    id: 'CASE-SHDEV-402',
    targetAccount: 'ACC-FRAUD-402',
    targetEntityName: 'Syndicate Terminal Cluster',
    priority: 'HIGH',
    status: 'INVESTIGATING',
    noisyOrScore: 0.741,
    recommendation: 'REQUEST_MORE_INFO',
    evidenceCount: 2,
    assignedTo: 'Marcus Vance (L2)',
    updatedAt: '2026-11-21T09:30:00Z',
    synthetic: true,
    policies: [INITIAL_POLICIES[3]!],
    evidenceSummary: [
      {
        title: 'Multi-Account Shared Fingerprint',
        weight: 0.4,
        contributionPct: 26,
        queryRef: 'shared_device_fingerprints',
        summary: '4 accounts created within 10 minutes on single device',
      },
    ],
  }),
  CaseDocketSchema.parse({
    id: 'CASE-RING-110',
    targetAccount: 'ACC-55912',
    targetEntityName: 'Krona Holdings LLC',
    priority: 'CRITICAL',
    status: 'FROZEN',
    noisyOrScore: 0.951,
    recommendation: 'FREEZE_ASSETS',
    evidenceCount: 4,
    assignedTo: 'Elena Rostova (Manager)',
    updatedAt: '2026-11-20T16:20:00Z',
    synthetic: true,
    policies: [INITIAL_POLICIES[0]!, INITIAL_POLICIES[1]!, INITIAL_POLICIES[2]!],
    evidenceSummary: [
      {
        title: 'Cross-Border Smurfing Laundering Ring',
        weight: 0.6,
        contributionPct: 55,
        queryRef: 'find_cycles_v2',
        summary: 'Confirmed multi-hop crypto-to-fiat circular loop',
      },
    ],
  }),
  CaseDocketSchema.parse({
    id: 'CASE-MONITOR-05',
    targetAccount: 'ACC-10901',
    targetEntityName: 'Clean Vendor Tech Ltd',
    priority: 'LOW',
    status: 'DISMISSED',
    noisyOrScore: 0.05,
    recommendation: 'CLOSE_FALSE_POSITIVE',
    evidenceCount: 0,
    assignedTo: 'Alex Mercer (L1)',
    updatedAt: '2026-11-19T14:00:00Z',
    synthetic: true,
    policies: [],
    evidenceSummary: [],
  }),
];

const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    seq: 1,
    id: 'AUD-001',
    action: 'CASE_INITIALIZED',
    actorEmail: 'system@detrix.ai',
    actorRole: 'OPS_MANAGER',
    caseId: 'CASE-RING-110',
    rationale: 'Autonomous ingestion of high-velocity TigerGraph cycle alert.',
    prevHash: '0000000000000000000000000000000000000000000000000000000000000000',
    entryHash: 'b4a8e29d71c356f901a4e58b19d20c34f5a6e78b90c1d2e3f4a5b6c7d8e9f0a1',
    timestamp: '2026-11-20T16:00:00Z',
    metadata: { queryRef: 'find_cycles_v2' },
  },
  {
    seq: 2,
    id: 'AUD-002',
    action: 'FREEZE_ASSETS',
    actorEmail: 'manager@detrix.ai',
    actorRole: 'OPS_MANAGER',
    caseId: 'CASE-RING-110',
    rationale: 'Confirmed circular smurfing cycle under AML-RULE-2026. Account blocked.',
    prevHash: 'b4a8e29d71c356f901a4e58b19d20c34f5a6e78b90c1d2e3f4a5b6c7d8e9f0a1',
    entryHash: 'c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8',
    timestamp: '2026-11-20T16:20:00Z',
    metadata: { policy: 'OFAC-FRZ-03', holdAmount: 620000 },
  },
  {
    seq: 3,
    id: 'AUD-003',
    action: 'INVESTIGATION_LAUNCHED',
    actorEmail: 'analyst@detrix.ai',
    actorRole: 'FRAUD_ANALYST_L1',
    caseId: 'CASE-84920',
    rationale: 'Assigned docket for multi-hop graph forensics investigation.',
    prevHash: 'c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8',
    entryHash: 'd1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2',
    timestamp: '2026-11-21T11:40:00Z',
    metadata: { initialScore: 0.884 },
  },
];

export const useCaseStore = create<CaseStoreState>((set, get) => ({
  cases: INITIAL_CASES,
  auditLogs: INITIAL_AUDIT_LOGS,
  selectedCaseId: 'CASE-84920',
  activePolicyCitation: null,

  selectCase: (caseId) => set({ selectedCaseId: caseId }),

  openPolicyCitation: (citation) => set({ activePolicyCitation: citation }),

  closePolicyCitation: () => set({ activePolicyCitation: null }),

  getCaseById: (caseId) => get().cases.find((c) => c.id === caseId),

  submitDecision: async (submission, user) => {
    // 1. Role-Based Authorization Checks (Rule 2 & Rule 5)
    const { action, caseId, rationale } = submission;
    const isL1 = user.role === 'FRAUD_ANALYST_L1';

    if (isL1 && (action === 'FREEZE_ASSETS' || action === 'FILE_SAR' || action === 'CLOSE_FALSE_POSITIVE')) {
      throw new Error(
        `Permission Denied: Role FRAUD_ANALYST_L1 cannot execute ${action}. Please select ESCALATE_L2 or request supervisor authorization.`
      );
    }

    // 2. Map Action to Target Case Status
    let newStatus: CaseDocket['status'] = 'INVESTIGATING';
    if (action === 'FREEZE_ASSETS') newStatus = 'FROZEN';
    else if (action === 'FILE_SAR') newStatus = 'SAR_FILED';
    else if (action === 'ESCALATE_L2') newStatus = 'ESCALATED';
    else if (action === 'CLOSE_FALSE_POSITIVE') newStatus = 'DISMISSED';
    else if (action === 'REQUEST_MORE_INFO') newStatus = 'INVESTIGATING';

    // 3. Compute Cryptographic Audit Entry (SHA-256 Chained)
    const currentLogs = get().auditLogs;
    const lastEntry = currentLogs[currentLogs.length - 1];
    const seq = (lastEntry?.seq ?? 0) + 1;
    const prevHash =
      lastEntry?.entryHash ?? '0000000000000000000000000000000000000000000000000000000000000000';
    const timestamp = new Date().toISOString();

    const payloadToHash = JSON.stringify({
      seq,
      action,
      actorEmail: user.email,
      actorRole: user.role,
      caseId,
      rationale,
      prevHash,
      timestamp,
    });

    const entryHash = await computeSha256Hex(payloadToHash);

    const newAuditEntry: AuditLogEntry = {
      seq,
      id: `AUD-${String(seq).padStart(3, '0')}`,
      action,
      actorEmail: user.email,
      actorRole: user.role as UserRole,
      caseId,
      rationale,
      prevHash,
      entryHash,
      timestamp,
      metadata: { policyConfirmed: true },
    };

    // 4. Update State Atomically
    set((state) => ({
      cases: state.cases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              status: newStatus,
              updatedAt: timestamp,
            }
          : c
      ),
      auditLogs: [...state.auditLogs, newAuditEntry],
    }));

    return { success: true, entry: newAuditEntry };
  },

  verifyChainIntegrity: async () => {
    const logs = get().auditLogs;
    if (logs.length === 0) return { isValid: true };

    for (let i = 1; i < logs.length; i++) {
      const prev = logs[i - 1]!;
      const curr = logs[i]!;

      if (curr.prevHash !== prev.entryHash) {
        return { isValid: false, brokenAtSeq: curr.seq };
      }
    }
    return { isValid: true };
  },

  resetToInitialFixtures: () => {
    set({
      cases: INITIAL_CASES,
      auditLogs: INITIAL_AUDIT_LOGS,
      selectedCaseId: 'CASE-84920',
      activePolicyCitation: null,
    });
  },
}));
