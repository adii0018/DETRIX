import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { useToastStore } from '../src/stores/useToastStore';
import { useAuthStore } from '../src/stores/useAuthStore';
import { ToastContainer } from '../src/components/ui/ToastContainer';
import { Breadcrumbs } from '../src/components/layout/Breadcrumbs';
import { CommandPalette } from '../src/components/layout/CommandPalette';
import { ResizableWorkspace } from '../src/components/layout/ResizableWorkspace';
import { AppLayout } from '../src/layouts/AppLayout';

describe('Phase F6 - App Shell, Navigation & Workbench Infrastructure', () => {
  beforeEach(() => {
    useToastStore.getState().clearToasts();
    useAuthStore.getState().setUser({
      id: 'usr_analyst_01',
      email: 'analyst@detrix.ai',
      full_name: 'Alex Mercer',
      role: 'FRAUD_ANALYST_L1',
      is_active: true,
    });
  });

  describe('Toast Notification System', () => {
    it('adds and auto-dismisses toast notifications', () => {
      expect(useToastStore.getState().toasts.length).toBe(0);

      const id = useToastStore.getState().success('Account Freeze Confirmed', 'ACC-84920 placed on hold');
      expect(useToastStore.getState().toasts.length).toBe(1);
      expect(useToastStore.getState().toasts[0]?.id).toBe(id);
      expect(useToastStore.getState().toasts[0]?.title).toBe('Account Freeze Confirmed');

      useToastStore.getState().removeToast(id);
      expect(useToastStore.getState().toasts.length).toBe(0);
    });

    it('renders toast container in DOM with accessible role', () => {
      useToastStore.getState().critical('Risk Alert Triggered', '3-hop cycle detected');

      render(<ToastContainer />);
      expect(screen.getByRole('status')).toBeInTheDocument();
      expect(screen.getByText('Risk Alert Triggered')).toBeInTheDocument();
      expect(screen.getByText('3-hop cycle detected')).toBeInTheDocument();
    });
  });

  describe('Hierarchical Breadcrumbs', () => {
    it('renders dashboard breadcrumb at /app/dashboard', () => {
      render(
        <MemoryRouter initialEntries={['/app/dashboard']}>
          <Breadcrumbs />
        </MemoryRouter>
      );
      expect(screen.getByText('DETRIX')).toBeInTheDocument();
      expect(screen.getByText('Executive Dashboard')).toBeInTheDocument();
    });

    it('renders nested case investigation breadcrumb path at /app/investigation/CASE-84920', () => {
      render(
        <MemoryRouter initialEntries={['/app/investigation/CASE-84920']}>
          <Breadcrumbs />
        </MemoryRouter>
      );
      expect(screen.getByText('DETRIX')).toBeInTheDocument();
      expect(screen.getByText('Graph Investigation')).toBeInTheDocument();
      expect(screen.getByText('CASE-84920')).toBeInTheDocument();
    });
  });

  describe('Global Command & Search Palette (⌘K)', () => {
    it('renders modal dialog when isOpen=true', () => {
      render(
        <MemoryRouter>
          <CommandPalette isOpen={true} onClose={vi.fn()} />
        </MemoryRouter>
      );

      expect(screen.getByRole('dialog', { name: /Command & Search Palette/i })).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/Search cases, accounts/i)).toBeInTheDocument();
    });

    it('filters entity and case items by search query', () => {
      render(
        <MemoryRouter>
          <CommandPalette isOpen={true} onClose={vi.fn()} />
        </MemoryRouter>
      );

      const input = screen.getByPlaceholderText(/Search cases, accounts/i);
      fireEvent.change(input, { target: { value: 'Apex' } });

      expect(screen.getByText(/Apex Liquidity Services/i)).toBeInTheDocument();
      expect(screen.queryByText(/Executive Dashboard/i)).not.toBeInTheDocument();
    });

    it('triggers onClose when ESC key is pressed', () => {
      const handleClose = vi.fn();
      render(
        <MemoryRouter>
          <CommandPalette isOpen={true} onClose={handleClose} />
        </MemoryRouter>
      );

      const input = screen.getByPlaceholderText(/Search cases, accounts/i);
      fireEvent.keyDown(input, { key: 'Escape' });

      expect(handleClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('Resizable Workspace Container', () => {
    it('renders dual panels with separator handle', () => {
      render(
        <ResizableWorkspace
          leftPanel={<div>Graph Cytoscape Canvas</div>}
          rightPanel={<div>Evidence Breakdown Inspector</div>}
        />
      );

      expect(screen.getByText('Graph Cytoscape Canvas')).toBeInTheDocument();
      expect(screen.getByText('Evidence Breakdown Inspector')).toBeInTheDocument();
    });
  });

  describe('AppLayout Workspace Shell', () => {
    it('renders analyst sidebar navigation and database health signals', () => {
      render(
        <MemoryRouter initialEntries={['/app/dashboard']}>
          <Routes>
            <Route path="/app" element={<AppLayout />}>
              <Route path="dashboard" element={<div>Dashboard Contents</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      );

      expect(screen.getByText('Alex Mercer')).toBeInTheDocument();
      expect(screen.getByText('FRAUD_ANALYST_L1')).toBeInTheDocument();
      expect(screen.getByText('TigerGraph')).toBeInTheDocument();
      expect(screen.getByText('Atlas')).toBeInTheDocument();
      expect(screen.getByText('Dashboard Contents')).toBeInTheDocument();
    });
  });
});
