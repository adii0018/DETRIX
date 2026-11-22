/**
 * DETRIX Design System Tokens
 * Single source of truth for colors, typography, entity styling, and motion timings.
 * Shared across DOM (Tailwind/CSS), 3D WebGL (Three.js), and Graph (Cytoscape.js).
 */

export const PALETTE = {
  deepSpace: '#080B12',
  surface: '#111827',
  surfaceLight: '#1F2937',
  neonCyan: '#00E5FF',
  electricViolet: '#8B5CF6',
  magenta: '#EC4899',
  criticalRed: '#EF4444',
  successGreen: '#34D399',
  warningAmber: '#FBBF24',
  textMain: '#F8FAFC',
  textMuted: '#A1A1AA',
  borderDark: '#1E293B',
} as const;

export type EntityType = 'account' | 'device' | 'ip' | 'phone' | 'transaction';

export interface EntityDesignConfig {
  type: EntityType;
  label: string;
  color: string;
  cytoscapeShape: 'round-rectangle' | 'hexagon' | 'ellipse' | 'polygon' | 'diamond';
  threeShape: 'rounded-box' | 'hexagon' | 'sphere' | 'pentagon' | 'octahedron';
  threeScale: [number, number, number];
}

export const ENTITY_TOKENS: Record<EntityType, EntityDesignConfig> = {
  account: {
    type: 'account',
    label: 'Account',
    color: '#00E5FF', // Neon Cyan
    cytoscapeShape: 'round-rectangle',
    threeShape: 'rounded-box',
    threeScale: [1, 1, 1],
  },
  device: {
    type: 'device',
    label: 'Device',
    color: '#8B5CF6', // Electric Violet
    cytoscapeShape: 'hexagon',
    threeShape: 'hexagon',
    threeScale: [0.9, 0.9, 0.9],
  },
  ip: {
    type: 'ip',
    label: 'IP Address',
    color: '#60A5FA', // Blue
    cytoscapeShape: 'ellipse',
    threeShape: 'sphere',
    threeScale: [0.85, 0.85, 0.85],
  },
  phone: {
    type: 'phone',
    label: 'Phone',
    color: '#2DD4BF', // Teal
    cytoscapeShape: 'polygon', // Pentagon in Cytoscape polygon definition
    threeShape: 'pentagon',
    threeScale: [0.9, 0.9, 0.9],
  },
  transaction: {
    type: 'transaction',
    label: 'Transaction',
    color: '#E2E8F0', // Slate
    cytoscapeShape: 'diamond',
    threeShape: 'octahedron',
    threeScale: [0.8, 0.8, 0.8],
  },
};

export const RISK_OVERLAYS = {
  suspicious: PALETTE.criticalRed,
  cleared: PALETTE.successGreen,
  monitoring: PALETTE.warningAmber,
} as const;

export const FONT_TOKENS = {
  display: '"Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif',
  body: '"Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  nav: '"Satoshi", -apple-system, BlinkMacSystemFont, sans-serif',
  mono: '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  subhead: '"Space Grotesk Variable", "Space Grotesk", sans-serif',
} as const;

export const MOTION_TOKENS = {
  durationFast: '150ms',
  durationNormal: '300ms',
  durationSlow: '600ms',
  easeReveal: 'cubic-bezier(0.16, 1, 0.3, 1)', // expo.out
  easeScrub: 'cubic-bezier(0.65, 0, 0.35, 1)',  // power3.inOut
} as const;
