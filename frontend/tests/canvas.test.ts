import { describe, it, expect } from 'vitest';
import { MODELS_MANIFEST, REQUIRED_MODEL_KEYS } from '../src/scene/models.manifest';
import { useQualityStore } from '../src/stores/useQualityStore';
import { ENTITY_TOKENS, PALETTE } from '../src/styles/tokens';
import { CyclePulseMaterial } from '../src/scene/CyclePulseEdge';
import * as THREE from 'three';

describe('Phase F2 - Canvas Engine & Scene Architecture', () => {
  describe('Models Manifest', () => {
    it('defines all required models for the narrative arc', () => {
      const manifestKeys = Object.keys(MODELS_MANIFEST);
      for (const requiredKey of REQUIRED_MODEL_KEYS) {
        expect(manifestKeys).toContain(requiredKey);
      }
    });

    it('configures procedural fallbacks for all models before GLB delivery', () => {
      Object.values(MODELS_MANIFEST).forEach((modelDef) => {
        expect(modelDef.proceduralPlaceholder).toBe(true);
        expect(modelDef.path).toMatch(/^\/models\/[a-z0-9_]+\.glb$/);
        expect(modelDef.proceduralShape).toBeDefined();
      });
    });

    it('maps entity model shapes to match design tokens', () => {
      expect(MODELS_MANIFEST.entity_account?.proceduralShape).toBe('rounded-box');
      expect(MODELS_MANIFEST.entity_device?.proceduralShape).toBe('cylinder');
      expect(MODELS_MANIFEST.entity_ip?.proceduralShape).toBe('sphere');
      expect(MODELS_MANIFEST.entity_phone?.proceduralShape).toBe('cone');
      expect(MODELS_MANIFEST.entity_transaction?.proceduralShape).toBe('octahedron');
    });
  });

  describe('Quality Tier Scaling & Anti-Flip-Flop Hysteresis', () => {
    it('initializes at high tier or appropriate baseline', () => {
      useQualityStore.setState({ tier: 'high', downgraded: false });
      expect(useQualityStore.getState().tier).toBe('high');
    });

    it('downgrades sequentially from high -> medium -> low -> static', () => {
      useQualityStore.setState({ tier: 'high', downgraded: false });

      useQualityStore.getState().downgradeTier();
      expect(useQualityStore.getState().tier).toBe('medium');
      expect(useQualityStore.getState().downgraded).toBe(true);

      useQualityStore.getState().downgradeTier();
      expect(useQualityStore.getState().tier).toBe('low');

      useQualityStore.getState().downgradeTier();
      expect(useQualityStore.getState().tier).toBe('static');

      // Static tier cannot downgrade further
      useQualityStore.getState().downgradeTier();
      expect(useQualityStore.getState().tier).toBe('static');
    });

    it('enforces anti-flip-flop hysteresis preventing automatic tier upgrades', () => {
      useQualityStore.setState({ tier: 'low', downgraded: true });

      // Attempting to upgrade tier while downgraded is ignored to prevent oscillation
      useQualityStore.getState().setTier('high');
      expect(useQualityStore.getState().tier).toBe('low');

      useQualityStore.getState().setTier('medium');
      expect(useQualityStore.getState().tier).toBe('low');
    });
  });

  describe('Cycle Pulse Edge Shader Material', () => {
    it('creates shader material with required uniforms', () => {
      const mat = new CyclePulseMaterial();
      expect(mat.uniforms.uProgress).toBeDefined();
      expect(mat.uniforms.uColor).toBeDefined();
      expect(mat.uniforms.uIntensity).toBeDefined();
      expect(mat.transparent).toBe(true);
      expect(mat.blending).toBe(THREE.AdditiveBlending);
    });

    it('initializes pulse color to critical red by default', () => {
      const mat = new CyclePulseMaterial();
      const colorUniform = mat.uniforms.uColor!.value as THREE.Color;
      expect(colorUniform.getHexString().toLowerCase()).toBe(PALETTE.criticalRed.replace('#', '').toLowerCase());
    });

    it('accepts custom neon cyan color and intensity', () => {
      const mat = new CyclePulseMaterial(PALETTE.neonCyan, 4.0);
      const colorUniform = mat.uniforms.uColor!.value as THREE.Color;
      expect(colorUniform.getHexString().toLowerCase()).toBe(PALETTE.neonCyan.replace('#', '').toLowerCase());
      expect(mat.uniforms.uIntensity!.value).toBe(4.0);
    });
  });

  describe('Entity 3D Visual Tokens', () => {
    it('provides consistent colors for Three.js materials matching tokens', () => {
      const accountColor = new THREE.Color(ENTITY_TOKENS.account.color);
      expect(accountColor.getHexString().toLowerCase()).toBe('00e5ff');

      const deviceColor = new THREE.Color(ENTITY_TOKENS.device.color);
      expect(deviceColor.getHexString().toLowerCase()).toBe('8b5cf6');

      const ipColor = new THREE.Color(ENTITY_TOKENS.ip.color);
      expect(ipColor.getHexString().toLowerCase()).toBe('60a5fa');

      const phoneColor = new THREE.Color(ENTITY_TOKENS.phone.color);
      expect(phoneColor.getHexString().toLowerCase()).toBe('2dd4bf');

      const txColor = new THREE.Color(ENTITY_TOKENS.transaction.color);
      expect(txColor.getHexString().toLowerCase()).toBe('e2e8f0');
    });
  });
});
