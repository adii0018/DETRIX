import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { project, storySheet, storyObject, cameraObject } from '../src/theatre/project';
import { scrubStory, SEQUENCE_LENGTH } from '../src/theatre/useTheatreStory';
import { MODELS_MANIFEST, REQUIRED_MODEL_KEYS } from '../src/scene/models.manifest';

describe('Phase F3 - Theatre.js & 3D Assets Integration', () => {
  describe('Theatre Project and Sheet Architecture', () => {
    it('initializes the project under "DETRIX Public"', () => {
      expect(project.address.projectId).toBe('DETRIX Public');
    });

    it('initializes the main sheet under "Story Sheet"', () => {
      expect(storySheet.address.sheetId).toBe('Story Sheet');
    });

    it('registers story object with all required narrative properties', () => {
      expect(storyObject).toBeDefined();
      expect(storyObject.props.progress).toBeDefined();
      expect(storyObject.props.coreExplode).toBeDefined();
      expect(storyObject.props.cyclePulseIntensity).toBeDefined();
      expect(storyObject.props.activeStation).toBeDefined();
      expect(storyObject.props.sceneDim).toBeDefined();
      expect(storyObject.props.resolveProgress).toBeDefined();
    });

    it('registers camera object with position, target, and fov', () => {
      expect(cameraObject).toBeDefined();
      expect(cameraObject.props.position).toBeDefined();
      expect(cameraObject.props.target).toBeDefined();
      expect(cameraObject.props.fov).toBeDefined();
    });
  });

  describe('Sequence Scrubbing & Store Synchronization', () => {
    it('scrubs sheet sequence proportionally to scroll progress', () => {
      scrubStory(0.5);
      expect(storySheet.sequence.position).toBeCloseTo(0.5 * SEQUENCE_LENGTH, 1);

      scrubStory(0.8);
      expect(storySheet.sequence.position).toBeCloseTo(0.8 * SEQUENCE_LENGTH, 1);
    });

    it('clamps scrub progress within [0, 1] range', () => {
      scrubStory(-0.5);
      expect(storySheet.sequence.position).toBe(0);

      scrubStory(1.5);
      expect(storySheet.sequence.position).toBe(SEQUENCE_LENGTH);
    });
  });

  describe('Production 3D Model GLB Files on Disk', () => {
    const publicModelsDir = path.resolve(import.meta.dirname, '../public/models');

    it('verifies all 13 GLB binary model files exist on disk with valid byte sizes', () => {
      for (const modelKey of REQUIRED_MODEL_KEYS) {
        const manifestEntry = MODELS_MANIFEST[modelKey];
        expect(manifestEntry).toBeDefined();
        if (!manifestEntry) continue;
        expect(manifestEntry.placeholder).toBe(false);

        const fileName = path.basename(manifestEntry.path);
        const diskPath = path.join(publicModelsDir, fileName);

        expect(fs.existsSync(diskPath)).toBe(true);
        const stats = fs.statSync(diskPath);
        // Valid GLB files must have non-trivial byte size (> 1000 bytes)
        expect(stats.size).toBeGreaterThan(1000);
      }
    });

    it('verifies sentinel core GLB contains detailed crystal architecture', () => {
      const corePath = path.join(publicModelsDir, 'sentinel_core.glb');
      const stats = fs.statSync(corePath);
      expect(stats.size).toBeGreaterThan(20000);
    });

    it('verifies resolved shield lock GLB exists', () => {
      const shieldPath = path.join(publicModelsDir, 'shield_lock.glb');
      const stats = fs.statSync(shieldPath);
      expect(stats.size).toBeGreaterThan(15000);
    });
  });

  describe('Theatre State JSON Document', () => {
    it('verifies valid detrix-story.state.json exists in public/theatre', () => {
      const stateFilePath = path.resolve(import.meta.dirname, '../public/theatre/detrix-story.state.json');
      expect(fs.existsSync(stateFilePath)).toBe(true);

      const content = fs.readFileSync(stateFilePath, 'utf-8');
      const parsed = JSON.parse(content);
      expect(parsed.sheetsById['Story Sheet']).toBeDefined();
      expect(parsed.sheetsById['Story Sheet'].sequence.length).toBe(10);
    });
  });
});
