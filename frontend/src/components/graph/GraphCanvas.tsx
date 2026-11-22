import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import cytoscape, { Core, NodeSingular, EdgeSingular, LayoutOptions } from 'cytoscape';
import { GraphData, GraphNode, GraphEdge } from '@/schemas/graph';
import { EntityType, ENTITY_TOKENS, PALETTE } from '@/styles/tokens';
import { getCytoscapeStylesheet } from './cytoscapeStyles';

export interface GraphCanvasRef {
  fit: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
  exportPng: () => string | null;
}

export interface GraphCanvasProps {
  data: GraphData;
  layoutName?: 'concentric' | 'cose' | 'circle' | 'breadthfirst' | 'grid';
  selectedNodeId?: string | null;
  onSelectNode?: (node: GraphNode | null) => void;
  onSelectEdge?: (edge: GraphEdge | null) => void;
  highlightCyclesOnly?: boolean;
  filterTypes?: EntityType[];
  className?: string;
}

export const GraphCanvas = forwardRef<GraphCanvasRef, GraphCanvasProps>(
  (
    {
      data,
      layoutName = 'concentric',
      selectedNodeId,
      onSelectNode,
      onSelectEdge,
      highlightCyclesOnly = false,
      filterTypes,
      className = '',
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const cyRef = useRef<Core | null>(null);

    // Imperative Controls
    useImperativeHandle(ref, () => ({
      fit: () => {
        cyRef.current?.fit(undefined, 40);
      },
      zoomIn: () => {
        if (!cyRef.current) return;
        cyRef.current.zoom({
          level: cyRef.current.zoom() * 1.25,
          renderedPosition: {
            x: cyRef.current.width() / 2,
            y: cyRef.current.height() / 2,
          },
        });
      },
      zoomOut: () => {
        if (!cyRef.current) return;
        cyRef.current.zoom({
          level: cyRef.current.zoom() * 0.8,
          renderedPosition: {
            x: cyRef.current.width() / 2,
            y: cyRef.current.height() / 2,
          },
        });
      },
      reset: () => {
        cyRef.current?.reset();
        cyRef.current?.fit(undefined, 40);
      },
      exportPng: () => {
        if (!cyRef.current) return null;
        return cyRef.current.png({ bg: PALETTE.deepSpace, full: true, scale: 2 });
      },
    }));

    // Initialize Cytoscape directly in useEffect (strictly without external wrappers)
    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      // Filter nodes based on filterTypes
      const activeNodes = data.nodes.filter((node) => {
        if (filterTypes && filterTypes.length > 0 && !filterTypes.includes(node.type)) {
          return false;
        }
        return true;
      });

      const activeNodeIds = new Set(activeNodes.map((n) => n.id));

      // Filter edges where both endpoints are active
      const activeEdges = data.edges.filter((edge) => {
        if (!activeNodeIds.has(edge.source) || !activeNodeIds.has(edge.target)) {
          return false;
        }
        if (highlightCyclesOnly && !edge.isCycle) {
          return false;
        }
        return true;
      });

      // Construct Cytoscape elements
      const elements = [
        ...activeNodes.map((node) => ({
          group: 'nodes' as const,
          data: {
            id: node.id,
            label: node.label,
            type: node.type,
            riskState: node.riskState,
            color: ENTITY_TOKENS[node.type]?.color || PALETTE.neonCyan,
            rawNode: node,
          },
        })),
        ...activeEdges.map((edge) => ({
          group: 'edges' as const,
          data: {
            id: edge.id,
            source: edge.source,
            target: edge.target,
            label: edge.label,
            isCycle: edge.isCycle,
            type: edge.type,
            rawEdge: edge,
          },
        })),
      ];

      // Layout options
      const layoutOptions: LayoutOptions = {
        name: layoutName,
        animate: false,
        padding: 40,
        ...(layoutName === 'concentric'
          ? {
              concentric: (node: NodeSingular) => {
                const type = node.data('type');
                if (type === 'account') return 4;
                if (type === 'transaction') return 3;
                if (type === 'device') return 2;
                return 1;
              },
              levelWidth: () => 1,
            }
          : {}),
      };

      const cy = cytoscape({
        container,
        elements,
        style: getCytoscapeStylesheet(),
        layout: layoutOptions,
        minZoom: 0.2,
        maxZoom: 3.5,
        boxSelectionEnabled: false,
      });

      cyRef.current = cy;

      // Node selection handler
      cy.on('tap', 'node', (evt) => {
        const node = evt.target as NodeSingular;
        const rawNode = node.data('rawNode') as GraphNode;
        onSelectNode?.(rawNode);
      });

      // Edge selection handler
      cy.on('tap', 'edge', (evt) => {
        const edge = evt.target as EdgeSingular;
        const rawEdge = edge.data('rawEdge') as GraphEdge;
        onSelectEdge?.(rawEdge);
      });

      // Background tap clears selection
      cy.on('tap', (evt) => {
        if (evt.target === cy) {
          onSelectNode?.(null);
          onSelectEdge?.(null);
        }
      });

      // Handle ResizeObserver
      const resizeObserver = new ResizeObserver(() => {
        cy.resize();
      });
      resizeObserver.observe(container);

      // Clean Teardown
      return () => {
        resizeObserver.disconnect();
        cy.destroy();
        cyRef.current = null;
      };
    }, [data, layoutName, highlightCyclesOnly, filterTypes, onSelectNode, onSelectEdge]);

    // Synchronize programmatic selection (selectedNodeId)
    useEffect(() => {
      const cy = cyRef.current;
      if (!cy) return;

      cy.nodes().unselect();
      if (selectedNodeId) {
        const target = cy.$id(selectedNodeId);
        if (target.length > 0) {
          target.select();
        }
      }
    }, [selectedNodeId]);

    return (
      <div
        ref={containerRef}
        className={`w-full h-full relative select-none bg-deep-space ${className}`}
        aria-label="Interactive Graph Forensics Cytoscape Canvas"
      />
    );
  }
);

GraphCanvas.displayName = 'GraphCanvas';
