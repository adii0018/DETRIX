import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import {
  CaseDocketSchema,
  DecisionSubmissionSchema,
  DecisionActionSchema,
} from '../src/schemas/decisions';
import { useCaseStore } from '../src/stores/useCaseStore';
import { useAuthStore } from '../src/stores/useAuthStore';
import { useToastStore } from '../src/stores/useToastStore';
import { DecisionModal } from '../src/components/decisions/DecisionModal';
import { PolicyRAGDrawer } from '../src/components/compliance/PolicyRAGDrawer';
import { DecisionsPage } from '../src/pages/app/DecisionsPage';
import { CasesPage } from '../src/pages/app/CasesPage';
import { AuditLogsPage } from '../src/pages/app/AuditLogsPage';
import { CompliancePage } from '../src/pages/app/CompliancePage';

describe('Phase F8 - Decision Center, Policy RAG & Human-in-the-Loop Workbench', () => {
  beforeEach(() => {
    useCaseStore.getState().resetToInitialFixtures();
    useToastStore.getState().clearToasts();
    useAuthStore.getState().setUser({
      id: 'usr_investigator_02',
      email: 'investigator@detrix.ai',
      full_name: 'Marcus Vance',
      role: 'SENIOR_INVESTIGATOR_L2',
      is_active: true,
    });
  });

  describe('Decision & Policy Schemas', () => {
    it('validates decision actions enum', () => {
      const actions = [
        'FREEZE_ASSETS',
        'FILE_SAR',
        'ESCALATE_L2',
        'REQUEST_MORE_INFO',
        'CLOSE_FALSE_POSITIVE',
      ];
      actions.forEach((act) => {
        expect(DecisionActionSchema.safeParse(act).success).toBe(true);
      });
      expect(DecisionActionSchema.safeParse('DELETE_ACCOUNT').success).toBe(false);
    });

    it('enforces min 15-character regulatory rationale on DecisionSubmission', () => {
      const invalid = DecisionSubmissionSchema.safeParse({
        caseId: 'CASE-84920',
        action: 'FREEZE_ASSETS',
        rationale: 'Too short',
        policyConfirmed: true,
      });
      expect(invalid.success).toBe(false);

      const valid = DecisionSubmissionSchema.safeParse({
        caseId: 'CASE-84920',
        action: 'FREEZE_ASSETS',
        rationale: 'Confirmed circular smurfing cycle under AML-RULE-2026.',
        policyConfirmed: true,
      });
      expect(valid.success).toBe(true);
    });

    it('validates CaseDocketSchema requires synthetic: true and valid confidence score', () => {
      const docket = useCaseStore.getState().cases[0]!;
      expect(CaseDocketSchema.safeParse(docket).success).toBe(true);
      expect(docket.synthetic).toBe(true);
      expect(docket.noisyOrScore).toBe(0.884);
    });
  });

  describe('RBAC & Four-Eyes Decision Store Logic', () => {
    it('blocks FRAUD_ANALYST_L1 from direct high-risk asset freezing (Rule 2 & 5)', async () => {
      const l1User = {
        id: 'usr_analyst_01',
        email: 'analyst@detrix.ai',
        full_name: 'Alex Mercer',
        role: 'FRAUD_ANALYST_L1' as const,
        is_active: true,
      };

      await expect(
        useCaseStore.getState().submitDecision(
          {
            caseId: 'CASE-84920',
            action: 'FREEZE_ASSETS',
            rationale: 'Attempting freeze as an L1 analyst without supervisory sign-off',
            policyConfirmed: true,
          },
          l1User
        )
      ).rejects.toThrow(/Permission Denied: Role FRAUD_ANALYST_L1 cannot execute FREEZE_ASSETS/i);
    });

    it('allows FRAUD_ANALYST_L1 to escalate docket to L2', async () => {
      const l1User = {
        id: 'usr_analyst_01',
        email: 'analyst@detrix.ai',
        full_name: 'Alex Mercer',
        role: 'FRAUD_ANALYST_L1' as const,
        is_active: true,
      };

      const result = await useCaseStore.getState().submitDecision(
        {
          caseId: 'CASE-MULE-901',
          action: 'ESCALATE_L2',
          rationale: 'Forwarding rapid fan-out disbursements to Senior Investigator for freeze approval',
          policyConfirmed: true,
        },
        l1User
      );

      expect(result.success).toBe(true);
      expect(result.entry.action).toBe('ESCALATE_L2');
      expect(result.entry.actorRole).toBe('FRAUD_ANALYST_L1');

      const updated = useCaseStore.getState().getCaseById('CASE-MULE-901');
      expect(updated?.status).toBe('ESCALATED');
    });

    it('allows SENIOR_INVESTIGATOR_L2 to execute asset freeze and chains SHA-256 block', async () => {
      const l2User = {
        id: 'usr_investigator_02',
        email: 'investigator@detrix.ai',
        full_name: 'Marcus Vance',
        role: 'SENIOR_INVESTIGATOR_L2' as const,
        is_active: true,
      };

      const prevLogsCount = useCaseStore.getState().auditLogs.length;
      const lastEntryHash = useCaseStore.getState().auditLogs[prevLogsCount - 1]!.entryHash;

      const result = await useCaseStore.getState().submitDecision(
        {
          caseId: 'CASE-84920',
          action: 'FREEZE_ASSETS',
          rationale: 'Verified 3-hop cycle #find_cycles_v2 and colluding device DEV-f3a9. Asset freeze confirmed.',
          policyConfirmed: true,
        },
        l2User
      );

      expect(result.success).toBe(true);
      expect(result.entry.action).toBe('FREEZE_ASSETS');
      expect(result.entry.prevHash).toBe(lastEntryHash);
      expect(result.entry.entryHash.length).toBe(64);

      const updatedCase = useCaseStore.getState().getCaseById('CASE-84920');
      expect(updatedCase?.status).toBe('FROZEN');

      // Verify chain integrity passes
      const integrity = await useCaseStore.getState().verifyChainIntegrity();
      expect(integrity.isValid).toBe(true);
    });
  });

  describe('DecisionModal Component', () => {
    it('displays case details, allows action selection, enforces rationale, and submits', async () => {
      const docket = useCaseStore.getState().cases[0]!;
      const onClose = vi.fn();

      render(
        <DecisionModal
          caseDocket={docket}
          isOpen={true}
          onClose={onClose}
        />
      );

      expect(screen.getByText(/Case Decision:/i)).toBeInTheDocument();
      expect(screen.getByText(docket.targetEntityName)).toBeInTheDocument();
      expect(screen.getByText(/88.4%/i)).toBeInTheDocument();

      // Enter rationale
      const rationaleInput = screen.getByLabelText(/Regulatory Justification/i);
      fireEvent.change(rationaleInput, {
        target: { value: 'Verified circular laundering loop and executing authorized freeze.' },
      });

      // Confirm compliance checkbox
      const checkbox = screen.getByRole('checkbox');
      fireEvent.click(checkbox);
      expect(checkbox).toBeChecked();

      // Submit
      const submitBtn = screen.getByRole('button', { name: /^Authorize Freeze Target Assets$/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(onClose).toHaveBeenCalled();
      });
    });

    it('shows role restriction alert when an L1 user views restricted actions', () => {
      useAuthStore.getState().setUser({
        id: 'usr_analyst_01',
        email: 'analyst@detrix.ai',
        full_name: 'Alex Mercer',
        role: 'FRAUD_ANALYST_L1',
        is_active: true,
      });

      const docket = useCaseStore.getState().cases[0]!;

      render(
        <DecisionModal
          caseDocket={docket}
          isOpen={true}
          onClose={() => {}}
        />
      );

      // Select Freeze Assets (option button)
      const freezeOption = screen.getByRole('button', { name: /^Freeze Target Assets/i });
      fireEvent.click(freezeOption);

      expect(screen.getByText(/Role Restriction: FRAUD_ANALYST_L1/i)).toBeInTheDocument();
      expect(screen.getByText(/Under DETRIX Governance, L1 analysts cannot execute direct asset freezes/i)).toBeInTheDocument();

      // Click switch to escalate
      const switchBtn = screen.getByRole('button', { name: /Switch to Escalate to L2/i });
      fireEvent.click(switchBtn);

      expect(screen.queryByText(/Role Restriction: FRAUD_ANALYST_L1/i)).not.toBeInTheDocument();
    });
  });

  describe('PolicyRAGDrawer Component', () => {
    it('renders policy citation details, semantic similarity, and copy action', () => {
      const citation = useCaseStore.getState().cases[0]!.policies[0]!;
      const onClose = vi.fn();

      render(
        <PolicyRAGDrawer
          citation={citation}
          onClose={onClose}
        />
      );

      expect(screen.getByText(citation.id)).toBeInTheDocument();
      expect(screen.getByText(citation.title)).toBeInTheDocument();
      expect(screen.getByText(/94.2% match/i)).toBeInTheDocument();
      expect(screen.getByText(new RegExp(citation.statute, 'i'))).toBeInTheDocument();

      const copyBtn = screen.getByRole('button', { name: /Copy Legal Citation/i });
      expect(copyBtn).toBeInTheDocument();
      fireEvent.click(copyBtn);

      const doneBtn = screen.getByRole('button', { name: /Done/i });
      fireEvent.click(doneBtn);
      expect(onClose).toHaveBeenCalled();
    });
  });

  describe('App Pages Integration', () => {
    it('renders DecisionsPage with active review dockets and historical decisions', () => {
      render(
        <MemoryRouter>
          <DecisionsPage />
        </MemoryRouter>
      );

      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Decision Governance Center/i);
      expect(screen.getByText(/Apex Liquidity Services Ltd/i)).toBeInTheDocument();
      expect(screen.getByText(/Active Review Dockets/i)).toBeInTheDocument();
      expect(screen.getByText(/Executed & Resolved Decisions/i)).toBeInTheDocument();
    });

    it('renders CasesPage and filters by priority', () => {
      render(
        <MemoryRouter>
          <CasesPage />
        </MemoryRouter>
      );

      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Investigation Case Queue/i);
      expect(screen.getByText('CASE-84920')).toBeInTheDocument();

      // Filter by Priority: CRITICAL
      const prioritySelect = screen.getByLabelText(/Priority:/i, { selector: 'select' });
      fireEvent.change(prioritySelect, { target: { value: 'CRITICAL' } });

      expect(screen.getByText('CASE-84920')).toBeInTheDocument();
      expect(screen.getByText('CASE-RING-110')).toBeInTheDocument();
      expect(screen.queryByText('CASE-MONITOR-05')).not.toBeInTheDocument();
    });

    it('renders AuditLogsPage and executes hash chain verification', async () => {
      render(
        <MemoryRouter>
          <AuditLogsPage />
        </MemoryRouter>
      );

      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Immutable Forensic Audit Trail/i);
      expect(screen.getByText(/SHA-256 CHAIN: 100% VALID/i)).toBeInTheDocument();

      const verifyBtn = screen.getByRole('button', { name: /Verify Integrity/i });
      fireEvent.click(verifyBtn);

      await waitFor(() => {
        expect(screen.getByText(/SHA-256 CHAIN: 100% VALID/i)).toBeInTheDocument();
      });
    });

    it('renders CompliancePage with indexed policies and search filter', () => {
      render(
        <MemoryRouter>
          <CompliancePage />
        </MemoryRouter>
      );

      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Regulatory Compliance & Policy RAG/i);
      expect(screen.getByText('AML-RULE-2026-SEC4')).toBeInTheDocument();
      expect(screen.getByText('OFAC-FRZ-03')).toBeInTheDocument();

      // Search
      const searchInput = screen.getByPlaceholderText(/Search semantic policy index/i);
      fireEvent.change(searchInput, { target: { value: 'sanctions' } });

      expect(screen.getByText('OFAC-FRZ-03')).toBeInTheDocument();
      expect(screen.queryByText('KYC-CIP-02')).not.toBeInTheDocument();
    });
  });
});
