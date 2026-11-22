import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Magnet } from '../src/components/ui/Magnet';
import { ScrambleText } from '../src/components/typography/ScrambleText';
import { SplitHeadline } from '../src/components/typography/SplitHeadline';
import { SplitParagraph } from '../src/components/typography/SplitParagraph';
import { GridBackdrop } from '../src/components/ui/GridBackdrop';
import { HeroSection } from '../src/components/landing/HeroSection';
import { ProblemSection } from '../src/components/landing/ProblemSection';
import { WorkflowSection } from '../src/components/landing/WorkflowSection';
import { CapabilitiesDemoSection } from '../src/components/landing/CapabilitiesDemoSection';
import { FinalCtaSection } from '../src/components/landing/FinalCtaSection';

const renderWithRouter = (ui: React.ReactElement) => {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('Phase F4 - Kinetic Typography & Public Narrative Sections', () => {
  describe('Kinetic Typography Components', () => {
    it('renders ScrambleText with data attribute and target content', () => {
      render(<ScrambleText text="ACC-84920" chars="0123456789" triggerOnScroll={false} />);
      const el = screen.getByText('ACC-84920');
      expect(el).toBeInTheDocument();
      expect(el).toHaveAttribute('data-scramble', 'ACC-84920');
    });

    it('renders SplitHeadline with correct semantic heading level', () => {
      const { container } = render(<SplitHeadline as="h2">Audit Trail Resolution</SplitHeadline>);
      const h2 = container.querySelector('h2');
      expect(h2).toBeInTheDocument();
      expect(h2?.textContent).toBe('Audit Trail Resolution');
    });

    it('renders SplitParagraph with paragraph semantics', () => {
      const { container } = render(<SplitParagraph>Deterministic Bayesian engine calculates confidence.</SplitParagraph>);
      const p = container.querySelector('p');
      expect(p).toBeInTheDocument();
      expect(p?.textContent).toContain('Deterministic Bayesian engine');
    });

    it('renders Magnet wrapping child without breaking layout', () => {
      render(
        <Magnet>
          <button>Request Platform Access</button>
        </Magnet>
      );
      expect(screen.getByRole('button', { name: /Request Platform Access/i })).toBeInTheDocument();
    });

    it('renders GridBackdrop with SVG cybernetic pattern', () => {
      const { container } = render(<GridBackdrop />);
      const pattern = container.querySelector('#cyber-grid-pattern');
      expect(pattern).toBeInTheDocument();
    });
  });

  describe('Hero Section', () => {
    it('enforces accessibility rule with exactly one h1 headline', () => {
      const { container } = renderWithRouter(<HeroSection />);
      const h1Elements = container.querySelectorAll('h1');
      expect(h1Elements.length).toBe(1);
      expect(h1Elements[0]?.textContent).toContain('The Living Network of Fraud Intelligence');
    });

    it('displays platform action CTAs and real-time live metrics bar', () => {
      renderWithRouter(<HeroSection />);
      expect(screen.getByRole('link', { name: /Request Access/i })).toBeInTheDocument();
      expect(screen.getByText(/Tx \/ Sec Monitored/i)).toBeInTheDocument();
      expect(screen.getByText(/Deterministic Math/i)).toBeInTheDocument();
    });
  });

  describe('Problem Section', () => {
    it('articulates all 4 failure mode story beats', () => {
      renderWithRouter(<ProblemSection />);
      expect(screen.getByText(/Fragmented Relational Tables/i)).toBeInTheDocument();
      expect(screen.getByText(/Shared Entity Camouflage/i)).toBeInTheDocument();
      expect(screen.getByText(/A → B → C → A Velocity Loops/i)).toBeInTheDocument();
      expect(screen.getByText(/The Black-Box Hallucination Trap/i)).toBeInTheDocument();
    });
  });

  describe('Workflow Section', () => {
    it('articulates all 6 forensic investigation stations', () => {
      renderWithRouter(<WorkflowSection />);
      expect(screen.getByText(/Multi-Modal Ingestion/i)).toBeInTheDocument();
      expect(screen.getByText(/LangGraph Autonomous Planner/i)).toBeInTheDocument();
      expect(screen.getByText(/TigerGraph Savanna GSQL Engine/i)).toBeInTheDocument();
      expect(screen.getByText(/Deterministic Python Noisy-OR/i)).toBeInTheDocument();
      expect(screen.getByText(/Policy RAG & Recommendation/i)).toBeInTheDocument();
      expect(screen.getByText(/Human Approval & Hash-Chain Audit/i)).toBeInTheDocument();
    });
  });

  describe('Capabilities & Interactive Workbench Demo', () => {
    it('carries visible synthetic data label banner (Rule 3)', () => {
      renderWithRouter(<CapabilitiesDemoSection />);
      expect(screen.getByText(/Product preview — synthetic data for demonstration/i)).toBeInTheDocument();
    });

    it('displays deterministic confidence gauge and Noisy-OR evidence decomposition', () => {
      renderWithRouter(<CapabilitiesDemoSection />);
      expect(screen.getByText(/Apex Liquidity Services Ltd/i)).toBeInTheDocument();
      expect(screen.getAllByText(/89.4%/i)[0]).toBeInTheDocument();
      expect(screen.getByText(/FREEZE_ACCOUNT_AND_ESCALATE_L2/i)).toBeInTheDocument();
      expect(screen.getByText(/shared_device_fingerprint/i)).toBeInTheDocument();
    });
  });

  describe('Final CTA Section', () => {
    it('renders final shield lock resolution call-to-action with trust badges', () => {
      renderWithRouter(<FinalCtaSection />);
      expect(screen.getByRole('heading', { name: /Secure Your Financial Topology/i })).toBeInTheDocument();
      expect(screen.getByText(/SOC2 Type II Aligned/i)).toBeInTheDocument();
      expect(screen.getByText(/Zero Synthetic Hallucinations/i)).toBeInTheDocument();
      expect(screen.getByText(/SHA-256 Tamper-Evident Chain/i)).toBeInTheDocument();
    });
  });
});
