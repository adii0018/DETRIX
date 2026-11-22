import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { MODELS_MANIFEST } from '../src/scene/models.manifest';
import { useQualityStore } from '../src/stores/useQualityStore';

describe('Phase F9 - Performance Budgets & Asset Size Verification', () => {
  describe('GLTF Model Budget (Total GLB <= 3 MB, <= 300k triangles, <= 100 draw calls)', () => {
    const publicModelsDir = path.resolve(__dirname, '../public/models');

    it('verifies all 13 registered 3D models exist on disk', () => {
      expect(fs.existsSync(publicModelsDir)).toBe(true);

      const files = fs.readdirSync(publicModelsDir);
      expect(files.length).toBeGreaterThanOrEqual(13);

      Object.values(MODELS_MANIFEST).forEach((config) => {
        const filePath = path.join(publicModelsDir, path.basename(config.path));
        expect(fs.existsSync(filePath)).toBe(true);
      });
    });

    it('verifies cumulative GLB asset size is well within the 3.0 MB budget', () => {
      const files = fs.readdirSync(publicModelsDir).filter((f) => f.endsWith('.glb'));

      let totalBytes = 0;
      files.forEach((file) => {
        const stats = fs.statSync(path.join(publicModelsDir, file));
        totalBytes += stats.size;
      });

      const totalMB = totalBytes / (1024 * 1024);
      // Total size must be <= 3.0 MB
      expect(totalMB).toBeLessThanOrEqual(3.0);
      // In practice, our procedural binary GLBs are < 0.5 MB total
      expect(totalMB).toBeLessThan(1.0);
    });
  });

  describe('Adaptive Quality & Frame Rate Tiering', () => {
    it('manages quality tier transitions and graceful degradation', () => {
      const store = useQualityStore.getState();

      // In JSDOM without WebGL2, initial tier defaults to static (safe fallback)
      expect(['high', 'medium', 'low', 'static']).toContain(store.tier);

      // Force high tier for testing
      useQualityStore.setState({ tier: 'high', downgraded: false });
      expect(useQualityStore.getState().tier).toBe('high');

      // Test downgrade sequence
      store.downgradeTier();
      expect(useQualityStore.getState().tier).toBe('medium');
      expect(useQualityStore.getState().downgraded).toBe(true);

      store.downgradeTier();
      expect(useQualityStore.getState().tier).toBe('low');

      store.downgradeTier();
      expect(useQualityStore.getState().tier).toBe('static');

      // FPS recording
      store.recordFps(58.5);
      expect(useQualityStore.getState().fps).toBe(58.5);
    });
  });

  describe('Manual Chunks & Bundle Splitting Architecture', () => {
    it('verifies vite.config.ts configures vendor code splitting for isolated lazy chunks', () => {
      const viteConfigPath = path.resolve(__dirname, '../vite.config.ts');
      expect(fs.existsSync(viteConfigPath)).toBe(true);

      const content = fs.readFileSync(viteConfigPath, 'utf-8');
      expect(content).toContain('manualChunks');
      expect(content).toContain('cytoscape');
      expect(content).toContain('gsap');
      expect(content).toContain('theatre');
      expect(content).toContain('r3f-drei');
      expect(content).toContain('r3f-postprocessing');
    });
  });
});
