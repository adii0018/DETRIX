import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import {
  GraphNodeTypeSchema,
  GraphNodeSchema,
  GraphEdgeSchema,
  GraphDataSchema,
} from '../src/schemas/graph';
import { getCytoscapeStylesheet } from '../src/components/graph/cytoscapeStyles';
import { ENTITY_TOKENS, PALETTE } from '../src/styles/tokens';
import { EntityInspector } from '../src/components/graph/EntityInspector';
import { GraphToolbar } from '../src/components/graph/GraphToolbar';
import { CASE_84920_GRAPH } from '../src/components/graph/mockInvestigationData';
import { InvestigationPage } from '../src/pages/app/InvestigationPage';
import { useToastStore } from '../src/stores/useToastStore';

describe('Phase F7 - Core Graph Investigation Workspace & Cytoscape.js', () => {
  beforeEach(() => {
    useToastStore.getState().clearToasts();
  });

  describe('Graph Forensic Schemas & Token Mappings', () => {
    it('validates all 5 entity types in GraphNodeTypeSchema', () => {
      const types = ['account', 'device', 'ip', 'phone', 'transaction'];
      types.forEach((type) => {
        expect(GraphNodeTypeSchema.safeParse(type).success).toBe(true);
      });
      expect(GraphNodeTypeSchema.safeParse('satellite').success).toBe(false);
    });

    it('validates node schema with default riskState and properties', () => {
      const parsed = GraphNodeSchema.parse({
        id: 'ACC-001',
        type: 'account',
        label: 'Test Account',
      });
      expect(parsed.riskState).toBe('none');
      expect(parsed.props).toEqual({});
    });

    it('validates edge schema with cycle flag and transfer amount', () => {
      const parsed = GraphEdgeSchema.parse({
        id: 'E-01',
        source: 'ACC-001',
        target: 'TX-001',
        type: 'SENDS',
        label: 'SENDS $10,000',
        isCycle: true,
        amount: 10000,
      });
      expect(parsed.isCycle).toBe(true);
      expect(parsed.amount).toBe(10000);
    });

    it('validates complete synthetic case graph fixture CASE-84920', () => {
      const result = GraphDataSchema.safeParse(CASE_84920_GRAPH);
      expect(result.success).toBe(true);
      expect(CASE_84920_GRAPH.synthetic).toBe(true);
      expect(CASE_84920_GRAPH.nodes.length).toBeGreaterThanOrEqual(10);
      expect(CASE_84920_GRAPH.edges.some((e) => e.isCycle)).toBe(true);
    });
  });

  describe('Cytoscape Stylesheet & Design Tokens', () => {
    const stylesheet = getCytoscapeStylesheet();

    it('generates a valid stylesheet array', () => {
      expect(Array.isArray(stylesheet)).toBe(true);
      expect(stylesheet.length).toBeGreaterThan(5);
    });

    it('maps entity types to strict DETRIX design token shapes and colors', () => {
      // Account -> round-rectangle, #00E5FF
      const accountStyle = stylesheet.find((s) => s.selector === 'node[type = "account"]')?.style as any;
      expect(accountStyle?.shape).toBe(ENTITY_TOKENS.account.cytoscapeShape);
      expect(accountStyle?.['border-color']).toBe(ENTITY_TOKENS.account.color);

      // Device -> hexagon, #8B5CF6
      const deviceStyle = stylesheet.find((s) => s.selector === 'node[type = "device"]')?.style as any;
      expect(deviceStyle?.shape).toBe(ENTITY_TOKENS.device.cytoscapeShape);
      expect(deviceStyle?.['border-color']).toBe(ENTITY_TOKENS.device.color);

      // IP -> ellipse, #60A5FA
      const ipStyle = stylesheet.find((s) => s.selector === 'node[type = "ip"]')?.style as any;
      expect(ipStyle?.shape).toBe(ENTITY_TOKENS.ip.cytoscapeShape);
      expect(ipStyle?.['border-color']).toBe(ENTITY_TOKENS.ip.color);

      // Phone -> polygon
      const phoneStyle = stylesheet.find((s) => s.selector === 'node[type = "phone"]')?.style as any;
      expect(phoneStyle?.shape).toBe('polygon');
      expect(phoneStyle?.['border-color']).toBe(ENTITY_TOKENS.phone.color);

      // Transaction -> diamond, #E2E8F0
      const txStyle = stylesheet.find((s) => s.selector === 'node[type = "transaction"]')?.style as any;
      expect(txStyle?.shape).toBe(ENTITY_TOKENS.transaction.cytoscapeShape);
      expect(txStyle?.['border-color']).toBe(ENTITY_TOKENS.transaction.color);
    });

    it('enforces Rule 2: Critical Red strictly for suspicious overlays and cycles', () => {
      const suspiciousStyle = stylesheet.find(
        (s) => s.selector === 'node[riskState = "suspicious"]'
      )?.style as any;
      expect(suspiciousStyle?.['border-color']).toBe(PALETTE.criticalRed);

      const cycleEdgeStyle = stylesheet.find((s) => s.selector === 'edge[?isCycle]')?.style as any;
      expect(cycleEdgeStyle?.['line-color']).toBe(PALETTE.criticalRed);
    });

    it('enforces Success Green for cleared nodes', () => {
      const clearedStyle = stylesheet.find((s) => s.selector === 'node[riskState = "cleared"]')?.style as any;
      expect(clearedStyle?.['border-color']).toBe(PALETTE.successGreen);
    });
  });

  describe('EntityInspector Component', () => {
    it('renders overview metrics when no entity is selected', () => {
      render(
        <EntityInspector
          selectedNode={null}
          selectedEdge={null}
          onClose={() => {}}
          summaryStats={{
            totalNodes: 12,
            totalEdges: 12,
            cyclesCount: 6,
            suspiciousCount: 8,
          }}
        />
      );

      expect(screen.getByText('Graph Forensics')).toBeInTheDocument();
      expect(screen.getByText('Active Entities')).toBeInTheDocument();
      expect(screen.getAllByText('12').length).toBe(2);
      expect(screen.getByText('Cycles Detected')).toBeInTheDocument();
      expect(screen.getByText('6')).toBeInTheDocument();
    });

    it('renders selected node details and attributes', () => {
      const node = CASE_84920_GRAPH.nodes[0]!;
      const onIsolate = vi.fn();
      const onQuery = vi.fn();

      render(
        <EntityInspector
          selectedNode={node}
          selectedEdge={null}
          onClose={() => {}}
          onIsolateNode={onIsolate}
          onQueryNeighbors={onQuery}
        />
      );

      expect(screen.getByText(node.label)).toBeInTheDocument();
      expect(screen.getAllByText(node.id).length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText(/SUSPICIOUS/i)).toBeInTheDocument();
      expect(screen.getByText(/Forensic Attributes/i)).toBeInTheDocument();

      // Action buttons
      const isolateBtn = screen.getByRole('button', { name: /Isolate 1-Hop Neighborhood/i });
      fireEvent.click(isolateBtn);
      expect(onIsolate).toHaveBeenCalledWith(node.id);

      const queryBtn = screen.getByRole('button', { name: /Execute GSQL 2-Hop Trace/i });
      fireEvent.click(queryBtn);
      expect(onQuery).toHaveBeenCalledWith(node.id);
    });

    it('renders selected edge details and highlights laundering cycles', () => {
      const cycleEdge = CASE_84920_GRAPH.edges.find((e) => e.isCycle)!;

      render(
        <EntityInspector
          selectedNode={null}
          selectedEdge={cycleEdge}
          onClose={() => {}}
        />
      );

      expect(screen.getAllByText(cycleEdge.type).length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText(cycleEdge.source)).toBeInTheDocument();
      expect(screen.getByText(cycleEdge.target)).toBeInTheDocument();
      expect(screen.getByText(/Critical Laundering Cycle Edge/i)).toBeInTheDocument();
    });
  });

  describe('GraphToolbar Component', () => {
    it('handles search input, filter toggle, layout change, and viewport actions', () => {
      const onSearch = vi.fn();
      const onToggleFilter = vi.fn();
      const onToggleCycles = vi.fn();
      const onLayout = vi.fn();
      const onZoomIn = vi.fn();
      const onZoomOut = vi.fn();
      const onFit = vi.fn();
      const onReset = vi.fn();
      const onExportPng = vi.fn();

      render(
        <GraphToolbar
          searchQuery=""
          onSearchChange={onSearch}
          selectedFilterTypes={[]}
          onToggleFilterType={onToggleFilter}
          highlightCyclesOnly={false}
          onToggleHighlightCycles={onToggleCycles}
          layoutName="concentric"
          onLayoutChange={onLayout}
          onFit={onFit}
          onZoomIn={onZoomIn}
          onZoomOut={onZoomOut}
          onReset={onReset}
          onExportPng={onExportPng}
        />
      );

      // Search input
      const searchInput = screen.getByPlaceholderText(/Search Node \/ Entity ID/i);
      fireEvent.change(searchInput, { target: { value: 'ACC-84920' } });
      expect(onSearch).toHaveBeenCalledWith('ACC-84920');

      // Filter toggle (e.g. Accounts)
      const accountChip = screen.getByRole('button', { name: /Toggle Accounts filter/i });
      fireEvent.click(accountChip);
      expect(onToggleFilter).toHaveBeenCalledWith('account');

      // Cycles toggle
      const cyclesBtn = screen.getByRole('button', { name: /Toggle laundering cycles filter/i });
      fireEvent.click(cyclesBtn);
      expect(onToggleCycles).toHaveBeenCalledTimes(1);

      // Viewport action buttons
      fireEvent.click(screen.getByRole('button', { name: /Zoom In/i }));
      expect(onZoomIn).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getByRole('button', { name: /Zoom Out/i }));
      expect(onZoomOut).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getByRole('button', { name: /Fit to Screen/i }));
      expect(onFit).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getByRole('button', { name: /Reset View/i }));
      expect(onReset).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getByRole('button', { name: /Export Graph as PNG/i }));
      expect(onExportPng).toHaveBeenCalledTimes(1);
    });
  });

  describe('Investigation Console Integration', () => {
    it('renders the investigation workbench with synthetic badge and Noisy-OR metrics', () => {
      render(
        <MemoryRouter initialEntries={['/app/cases/CASE-84920']}>
          <Routes>
            <Route path="/app/cases/:caseId" element={<InvestigationPage />} />
          </Routes>
        </MemoryRouter>
      );

      // Header verification
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/CASE-84920/);
      expect(screen.getByText('SYNTHETIC GRAPH')).toBeInTheDocument();
      expect(screen.getByText('RISK 88.4%')).toBeInTheDocument();

      // Tab navigation
      expect(screen.getByRole('button', { name: /Entity Inspector/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Bayesian Risk/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Telemetry Stream/i })).toBeInTheDocument();

      // Switch to Bayesian Risk Tab
      const riskTab = screen.getByRole('button', { name: /Bayesian Risk/i });
      fireEvent.click(riskTab);

      expect(screen.getByText(/Deterministic Confidence/i)).toBeInTheDocument();
      expect(screen.getByText(/3-Hop Circular Fund Flow/i)).toBeInTheDocument();
      expect(screen.getByText(/find_cycles_v2/i)).toBeInTheDocument();

      // Rule 5: Human in the loop confirmation button
      const freezeBtn = screen.getByRole('button', { name: /Authorize Asset Freeze/i });
      expect(freezeBtn).toBeInTheDocument();
      fireEvent.click(freezeBtn);

      // Modal appears
      expect(screen.getByText(/Confirm Asset Freeze Authorization/i)).toBeInTheDocument();
      const confirmBtn = screen.getByRole('button', { name: /Confirm & Execute Freeze/i });
      fireEvent.click(confirmBtn);

      // Modal closed and toast recorded
      expect(
        useToastStore.getState().toasts.some((t) => t.title.includes('Asset Freeze Initiated'))
      ).toBe(true);
    });
  });
});
