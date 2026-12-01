import React, { useState, useRef, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { GraphCanvas, GraphCanvasRef } from '@/components/graph/GraphCanvas';
import { GraphToolbar } from '@/components/graph/GraphToolbar';
import { CaseDossierPanel } from '@/components/graph/CaseDossierPanel';
import { ResizableWorkspace } from '@/components/layout/ResizableWorkspace';
import { CASE_84920_GRAPH } from '@/components/graph/mockInvestigationData';
import { GraphNode, GraphEdge } from '@/schemas/graph';
import { EntityType } from '@/styles/tokens';
import { useToastStore } from '@/stores/useToastStore';
import { Network } from 'lucide-react';

export const InvestigationPage: React.FC = () => {
  const { caseId } = useParams<{ caseId: string }>();
  const graphRef = useRef<GraphCanvasRef>(null);
  const toast = useToastStore();

  // Graph state
  const [graphData, setGraphData] = useState(CASE_84920_GRAPH);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<GraphEdge | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilterTypes, setSelectedFilterTypes] = useState<EntityType[]>([]);
  const [highlightCyclesOnly, setHighlightCyclesOnly] = useState(false);
  const [layoutName, setLayoutName] = useState<
    'concentric' | 'cose' | 'circle' | 'breadthfirst' | 'grid'
  >('concentric');

  // Compute graph summary metrics
  const summaryStats = useMemo(() => {
    const totalNodes = graphData.nodes.length;
    const totalEdges = graphData.edges.length;
    const cyclesCount = graphData.edges.filter((e) => e.isCycle).length;
    const suspiciousCount = graphData.nodes.filter((n) => n.riskState === 'suspicious').length;
    return { totalNodes, totalEdges, cyclesCount, suspiciousCount };
  }, [graphData]);

  // Handle Search Input -> Select or Highlight Node
  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) return;

    const lower = query.toLowerCase();
    const matched = graphData.nodes.find(
      (n) => n.id.toLowerCase().includes(lower) || n.label.toLowerCase().includes(lower)
    );
    if (matched) {
      setSelectedNode(matched);
      setSelectedEdge(null);
    }
  };

  // Toggle Entity Type Filters
  const handleToggleFilterType = (type: EntityType) => {
    setSelectedFilterTypes((prev) => {
      if (prev.includes(type)) {
        return prev.filter((t) => t !== type);
      }
      return [...prev, type];
    });
  };

  // Export PNG Handler
  const handleExportPng = () => {
    const dataUrl = graphRef.current?.exportPng();
    if (!dataUrl) {
      toast.warning('Export Failed', 'Graph canvas is still rendering.');
      return;
    }

    const link = document.createElement('a');
    link.download = `detrix_graph_${caseId || 'CASE-84920'}.png`;
    link.href = dataUrl;
    link.click();
    toast.success('Graph Exported', 'High-resolution PNG downloaded.');
  };

  // Isolate 1-Hop Neighborhood
  const handleIsolateNode = (nodeId: string) => {
    const incidentEdgeSources = new Set(
      CASE_84920_GRAPH.edges.filter((e) => e.target === nodeId).map((e) => e.source)
    );
    const incidentEdgeTargets = new Set(
      CASE_84920_GRAPH.edges.filter((e) => e.source === nodeId).map((e) => e.target)
    );

    const neighborIds = new Set([nodeId, ...incidentEdgeSources, ...incidentEdgeTargets]);

    const isolatedNodes = CASE_84920_GRAPH.nodes.filter((n) => neighborIds.has(n.id));
    const isolatedEdges = CASE_84920_GRAPH.edges.filter(
      (e) => neighborIds.has(e.source) && neighborIds.has(e.target)
    );

    setGraphData({
      ...CASE_84920_GRAPH,
      nodes: isolatedNodes,
      edges: isolatedEdges,
    });

    toast.info('Connections focused', 'The view now shows this account and its direct connections.');
    setTimeout(() => graphRef.current?.fit(), 100);
  };

  // Expand the visible network to include nearby accounts and devices.
  const handleQueryNeighbors = (nodeId: string) => {
    const visibleIds = new Set([nodeId]);
    let frontier = new Set([nodeId]);

    for (let depth = 0; depth < 2; depth += 1) {
      const next = new Set<string>();
      CASE_84920_GRAPH.edges.forEach((edge) => {
        if (frontier.has(edge.source) && !visibleIds.has(edge.target)) next.add(edge.target);
        if (frontier.has(edge.target) && !visibleIds.has(edge.source)) next.add(edge.source);
      });
      next.forEach((id) => visibleIds.add(id));
      frontier = next;
    }

    setGraphData({
      ...CASE_84920_GRAPH,
      nodes: CASE_84920_GRAPH.nodes.filter((node) => visibleIds.has(node.id)),
      edges: CASE_84920_GRAPH.edges.filter(
        (edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target)
      ),
    });
    setTimeout(() => graphRef.current?.fit(), 100);
    toast.info('Nearby connections shown', 'The view now includes related accounts and devices.');
  };

  // Reset Graph to Full Baseline
  const handleResetGraph = () => {
    setGraphData(CASE_84920_GRAPH);
    setSelectedNode(null);
    setSelectedEdge(null);
    setSelectedFilterTypes([]);
    setHighlightCyclesOnly(false);
    setSearchQuery('');
    graphRef.current?.reset();
            toast.info('View reset', 'All case connections are shown again.');
  };

  return (
    <div className="h-full flex flex-col space-y-3 pb-2">
      {/* Case Header Dossier Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2.5 border-b border-border-dark shrink-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <Network className="w-5 h-5 text-ember" />
            <h1 className="font-display font-bold text-lg text-text-main">
              Connections for case{' '}
              <span className="font-mono text-ember">{caseId || 'CASE-84920'}</span>
            </h1>
          </div>
          <Badge variant="synthetic">SAMPLE DATA</Badge>
          <Badge variant="risk">HIGH RISK · 88.4%</Badge>
          <Badge variant="entity" entityType="account">
            APEX LIQUIDITY LTD
          </Badge>
        </div>

        <span className="text-xs text-text-muted">Select a connection to review its details.</span>
      </div>

      {/* Main Forensic Console (Resizable Panels) */}
      <div className="flex-1 min-h-0">
        <ResizableWorkspace
          defaultLayout={[68, 32]}
          minLeftSize={45}
          minRightSize={25}
          className="h-full"
          leftPanel={
            <div className="h-full flex flex-col bg-deep-space relative">
              <GraphToolbar
                searchQuery={searchQuery}
                onSearchChange={handleSearchChange}
                selectedFilterTypes={selectedFilterTypes}
                onToggleFilterType={handleToggleFilterType}
                highlightCyclesOnly={highlightCyclesOnly}
                onToggleHighlightCycles={() => setHighlightCyclesOnly((prev) => !prev)}
                layoutName={layoutName}
                onLayoutChange={setLayoutName}
                onFit={() => graphRef.current?.fit()}
                onZoomIn={() => graphRef.current?.zoomIn()}
                onZoomOut={() => graphRef.current?.zoomOut()}
                onReset={handleResetGraph}
                onExportPng={handleExportPng}
              />
              <div className="flex-1 min-h-0 relative">
                <GraphCanvas
                  ref={graphRef}
                  data={graphData}
                  layoutName={layoutName}
                  selectedNodeId={selectedNode?.id}
                  onSelectNode={(node) => {
                    setSelectedNode(node);
                    setSelectedEdge(null);
                  }}
                  onSelectEdge={(edge) => {
                    setSelectedEdge(edge);
                    setSelectedNode(null);
                  }}
                  highlightCyclesOnly={highlightCyclesOnly}
                  filterTypes={selectedFilterTypes.length > 0 ? selectedFilterTypes : undefined}
                />
              </div>
            </div>
          }
          rightPanel={
            <CaseDossierPanel
              selectedNode={selectedNode}
              selectedEdge={selectedEdge}
              onClearSelection={() => {
                setSelectedNode(null);
                setSelectedEdge(null);
              }}
              onIsolateNode={handleIsolateNode}
              onQueryNeighbors={handleQueryNeighbors}
              summaryStats={summaryStats}
            />
          }
        />
      </div>
    </div>
  );
};
