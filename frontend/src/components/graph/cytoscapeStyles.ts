import { StylesheetStyle } from 'cytoscape';
import { ENTITY_TOKENS, PALETTE, RISK_OVERLAYS } from '@/styles/tokens';

export function getCytoscapeStylesheet(): StylesheetStyle[] {
  return [
    // 1. Base Nodes
    {
      selector: 'node',
      style: {
        label: 'data(label)',
        'font-family': '"Geist Mono", monospace',
        'font-size': '10px',
        color: PALETTE.textMain,
        'text-valign': 'bottom',
        'text-margin-y': 6,
        'text-outline-color': PALETTE.deepSpace,
        'text-outline-width': 2,
        'background-color': PALETTE.surface,
        'border-width': 2,
        'border-color': PALETTE.neonCyan,
        'transition-property': 'background-color, border-color, border-width, opacity',
        'transition-duration': 200,
      },
    },

    // 2. Entity Types & Token Shapes
    {
      selector: 'node[type = "account"]',
      style: {
        shape: ENTITY_TOKENS.account.cytoscapeShape,
        'border-color': ENTITY_TOKENS.account.color,
        width: 44,
        height: 44,
      },
    },
    {
      selector: 'node[type = "device"]',
      style: {
        shape: ENTITY_TOKENS.device.cytoscapeShape,
        'border-color': ENTITY_TOKENS.device.color,
        width: 44,
        height: 44,
      },
    },
    {
      selector: 'node[type = "ip"]',
      style: {
        shape: ENTITY_TOKENS.ip.cytoscapeShape,
        'border-color': ENTITY_TOKENS.ip.color,
        width: 40,
        height: 40,
      },
    },
    {
      selector: 'node[type = "phone"]',
      style: {
        shape: 'polygon',
        'shape-polygon-points': '-0.951 0.309 -0.588 0.809 0.588 0.809 0.951 0.309 0 -1',
        'border-color': ENTITY_TOKENS.phone.color,
        width: 42,
        height: 42,
      },
    },
    {
      selector: 'node[type = "transaction"]',
      style: {
        shape: ENTITY_TOKENS.transaction.cytoscapeShape,
        'border-color': ENTITY_TOKENS.transaction.color,
        width: 38,
        height: 38,
      },
    },

    // 3. Risk Overlays (Rule 2: Red strictly for risk, Green for cleared)
    {
      selector: 'node[riskState = "suspicious"]',
      style: {
        'border-color': RISK_OVERLAYS.suspicious,
        'border-width': 3.5,
        'background-color': 'rgba(239, 68, 68, 0.25)',
      },
    },
    {
      selector: 'node[riskState = "cleared"]',
      style: {
        'border-color': RISK_OVERLAYS.cleared,
        'border-width': 2.5,
        'background-color': 'rgba(52, 211, 153, 0.15)',
      },
    },

    // 4. Selected Node Highlight
    {
      selector: 'node:selected',
      style: {
        'border-color': PALETTE.neonCyan,
        'border-width': 4,
        'overlay-color': PALETTE.neonCyan,
        'overlay-opacity': 0.2,
        'overlay-padding': 6,
      },
    },

    // 5. Base Edges
    {
      selector: 'edge',
      style: {
        'curve-style': 'bezier',
        'target-arrow-shape': 'triangle',
        'target-arrow-color': '#475569',
        'line-color': '#334155',
        width: 1.5,
        label: 'data(label)',
        'font-family': '"Geist Mono", monospace',
        'font-size': '8px',
        color: '#94A3B8',
        'text-rotation': 'autorotate',
        'text-margin-y': -6,
        'text-outline-color': PALETTE.deepSpace,
        'text-outline-width': 2,
        'arrow-scale': 0.8,
        'transition-property': 'line-color, target-arrow-color, width',
        'transition-duration': 200,
      },
    },

    // 6. Critical Laundering Cycle Edges (A -> B -> C -> A)
    {
      selector: 'edge[?isCycle]',
      style: {
        'line-color': PALETTE.criticalRed,
        'target-arrow-color': PALETTE.criticalRed,
        width: 3,
        color: PALETTE.criticalRed,
        'font-weight': 'bold',
      },
    },

    // 7. Selected Edge Highlight
    {
      selector: 'edge:selected',
      style: {
        'line-color': PALETTE.neonCyan,
        'target-arrow-color': PALETTE.neonCyan,
        width: 3,
      },
    },
  ];
}
