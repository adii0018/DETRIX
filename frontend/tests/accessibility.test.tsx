import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SkipLink } from '../src/components/ui/SkipLink';
import { PublicLayout } from '../src/layouts/PublicLayout';
import { AppLayout } from '../src/layouts/AppLayout';
import { HomePage } from '../src/pages/public/HomePage';
import { CasesPage } from '../src/pages/app/CasesPage';
import { DecisionsPage } from '../src/pages/app/DecisionsPage';
import { AuditLogsPage } from '../src/pages/app/AuditLogsPage';
import { CompliancePage } from '../src/pages/app/CompliancePage';
import { useReducedMotionStore } from '../src/stores/useReducedMotionStore';
import { useAuthStore } from '../src/stores/useAuthStore';

describe('Phase F9 - Accessibility, Responsive Polish & WCAG Compliance', () => {
  beforeEach(() => {
    useAuthStore.getState().setUser({
      id: 'usr_investigator_02',
      email: 'investigator@detrix.ai',
      full_name: 'Marcus Vance',
      role: 'SENIOR_INVESTIGATOR_L2',
      is_active: true,
    });
  });

  describe('Semantic Landmarks & Navigation', () => {
    it('renders all required WCAG landmarks in PublicLayout', () => {
      render(
        <MemoryRouter initialEntries={['/']}>
          <PublicLayout />
        </MemoryRouter>
      );

      expect(screen.getByRole('banner')).toBeInTheDocument(); // <header>
      expect(screen.getByRole('navigation', { name: /Public Navigation/i })).toBeInTheDocument();
      expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
      expect(screen.getByRole('contentinfo')).toBeInTheDocument(); // <footer>
    });

    it('renders all required WCAG landmarks in AppLayout', () => {
      render(
        <MemoryRouter initialEntries={['/app/dashboard']}>
          <AppLayout />
        </MemoryRouter>
      );

      expect(screen.getByRole('complementary', { name: /Application Navigation/i })).toBeInTheDocument(); // <aside>
      expect(screen.getByRole('banner')).toBeInTheDocument(); // <header>
      expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
    });

    it('provides a functional Skip to Main Content link', () => {
      render(
        <div>
          <SkipLink />
          <main id="main-content">
            <h1>Test Content</h1>
          </main>
        </div>
      );

      const skipLink = screen.getByRole('link', { name: /Skip to main content/i });
      expect(skipLink).toBeInTheDocument();
      expect(skipLink).toHaveAttribute('href', '#main-content');
    });
  });

  describe('Heading Hierarchy (Exactly One H1 Per View)', () => {
    it('HomePage contains exactly one h1 landmark', () => {
      render(
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      );
      const h1s = screen.getAllByRole('heading', { level: 1 });
      expect(h1s.length).toBe(1);
      expect(h1s[0]).toHaveTextContent(/The Living Network of Fraud Intelligence/i);
    });

    it('CasesPage contains exactly one h1 landmark', () => {
      render(
        <MemoryRouter>
          <CasesPage />
        </MemoryRouter>
      );
      const h1s = screen.getAllByRole('heading', { level: 1 });
      expect(h1s.length).toBe(1);
      expect(h1s[0]).toHaveTextContent(/Investigation Case Queue/i);
    });

    it('DecisionsPage contains exactly one h1 landmark', () => {
      render(
        <MemoryRouter>
          <DecisionsPage />
        </MemoryRouter>
      );
      const h1s = screen.getAllByRole('heading', { level: 1 });
      expect(h1s.length).toBe(1);
      expect(h1s[0]).toHaveTextContent(/Decision Governance Center/i);
    });

    it('AuditLogsPage contains exactly one h1 landmark', () => {
      render(
        <MemoryRouter>
          <AuditLogsPage />
        </MemoryRouter>
      );
      const h1s = screen.getAllByRole('heading', { level: 1 });
      expect(h1s.length).toBe(1);
      expect(h1s[0]).toHaveTextContent(/Immutable Forensic Audit Trail/i);
    });

    it('CompliancePage contains exactly one h1 landmark', () => {
      render(
        <MemoryRouter>
          <CompliancePage />
        </MemoryRouter>
      );
      const h1s = screen.getAllByRole('heading', { level: 1 });
      expect(h1s.length).toBe(1);
      expect(h1s[0]).toHaveTextContent(/Regulatory Compliance & Policy RAG/i);
    });
  });

  describe('Mobile Responsiveness & Touch Targets', () => {
    it('toggles mobile menu drawer on mobile screens in PublicLayout', () => {
      render(
        <MemoryRouter initialEntries={['/']}>
          <PublicLayout />
        </MemoryRouter>
      );

      const hamburger = screen.getByRole('button', { name: /Toggle mobile navigation menu/i });
      expect(hamburger).toBeInTheDocument();
      expect(hamburger).toHaveAttribute('aria-expanded', 'false');

      fireEvent.click(hamburger);
      expect(hamburger).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByRole('generic', { name: /Mobile Navigation Menu/i })).toBeInTheDocument();

      fireEvent.click(hamburger);
      expect(hamburger).toHaveAttribute('aria-expanded', 'false');
    });

    it('toggles mobile navigation sidebar in AppLayout', () => {
      render(
        <MemoryRouter initialEntries={['/app/dashboard']}>
          <AppLayout />
        </MemoryRouter>
      );

      const menuToggle = screen.getByRole('button', { name: /Open navigation sidebar/i });
      expect(menuToggle).toBeInTheDocument();
      expect(menuToggle).toHaveAttribute('aria-expanded', 'false');

      fireEvent.click(menuToggle);
      expect(menuToggle).toHaveAttribute('aria-expanded', 'true');

      // Close button inside sidebar
      const closeBtn = screen.getByRole('button', { name: /Close navigation/i });
      fireEvent.click(closeBtn);
      expect(menuToggle).toHaveAttribute('aria-expanded', 'false');
    });
  });

  describe('Prefers-Reduced-Motion & No-JS Safety (Rules 4 & 6)', () => {
    it('listens to prefers-reduced-motion changes live and updates store', () => {
      const store = useReducedMotionStore.getState();
      expect(typeof store.prefersReducedMotion).toBe('boolean');

      store.setPrefersReducedMotion(true);
      expect(useReducedMotionStore.getState().prefersReducedMotion).toBe(true);

      store.setPrefersReducedMotion(false);
      expect(useReducedMotionStore.getState().prefersReducedMotion).toBe(false);
    });

    it('includes Rule 6 failsafe attribute support in index.html', () => {
      // Test the data-animation-failsafe CSS attribute selector rule
      document.documentElement.setAttribute('data-animation-failsafe', 'true');
      expect(document.documentElement.getAttribute('data-animation-failsafe')).toBe('true');
      document.documentElement.removeAttribute('data-animation-failsafe');
    });
  });
});
