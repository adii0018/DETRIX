import { describe, it, expect } from 'vitest';
import { PALETTE, ENTITY_TOKENS, RISK_OVERLAYS } from '../src/styles/tokens';

describe('Design Tokens System', () => {
  it('defines the core palette accurately', () => {
    expect(PALETTE.deepSpace).toBe('#080B12');
    expect(PALETTE.surface).toBe('#111827');
    expect(PALETTE.neonCyan).toBe('#00E5FF');
    expect(PALETTE.electricViolet).toBe('#8B5CF6');
    expect(PALETTE.criticalRed).toBe('#EF4444');
    expect(PALETTE.successGreen).toBe('#34D399');
  });

  it('binds entity shapes and colors consistently for Three.js & Cytoscape', () => {
    // Account: cyan / rounded-rectangle
    expect(ENTITY_TOKENS.account.color).toBe('#00E5FF');
    expect(ENTITY_TOKENS.account.cytoscapeShape).toBe('round-rectangle');

    // Device: violet / hexagon
    expect(ENTITY_TOKENS.device.color).toBe('#8B5CF6');
    expect(ENTITY_TOKENS.device.cytoscapeShape).toBe('hexagon');

    // IP: blue / ellipse
    expect(ENTITY_TOKENS.ip.color).toBe('#60A5FA');
    expect(ENTITY_TOKENS.ip.cytoscapeShape).toBe('ellipse');

    // Phone: teal / pentagon
    expect(ENTITY_TOKENS.phone.color).toBe('#2DD4BF');
    expect(ENTITY_TOKENS.phone.cytoscapeShape).toBe('polygon');

    // Transaction: slate / diamond
    expect(ENTITY_TOKENS.transaction.color).toBe('#E2E8F0');
    expect(ENTITY_TOKENS.transaction.cytoscapeShape).toBe('diamond');
  });

  it('restricts red overlay to risk states only', () => {
    expect(RISK_OVERLAYS.suspicious).toBe('#EF4444');
    expect(RISK_OVERLAYS.cleared).toBe('#34D399');
  });
});
