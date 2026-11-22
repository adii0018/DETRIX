import { getProject, types } from '@theatre/core';
import storyState from '../../public/theatre/detrix-story.state.json';

// Initialize Theatre.js Project and Sheet
export const project = getProject('DETRIX Public', {
  state: storyState,
});

export const storySheet = project.sheet('Story Sheet');

// Story Object: drives the narrative arc parameters
export const storyObject = storySheet.object('story', {
  progress: types.number(0, { range: [0, 1] }),
  coreExplode: types.number(0, { range: [0, 1] }),
  cyclePulseIntensity: types.number(0, { range: [0, 1] }),
  activeStation: types.number(0, { range: [0, 6] }),
  sceneDim: types.number(0, { range: [0, 1] }),
  resolveProgress: types.number(0, { range: [0, 1] }),
});

// Camera Object: controls cinematic camera splines & target tracking
export const cameraObject = storySheet.object('camera', {
  position: types.compound({
    x: types.number(0, { range: [-20, 20] }),
    y: types.number(0, { range: [-20, 20] }),
    z: types.number(7.5, { range: [-20, 20] }),
  }),
  target: types.compound({
    x: types.number(0, { range: [-10, 10] }),
    y: types.number(0, { range: [-10, 10] }),
    z: types.number(0, { range: [-10, 10] }),
  }),
  fov: types.number(45, { range: [20, 90] }),
});

export type StorySheetObject = typeof storyObject;
export type CameraSheetObject = typeof cameraObject;

// Dynamic studio loading in DEV ONLY (tree-shaken out in production)
if (import.meta.env.DEV && typeof window !== 'undefined') {
  const urlParams = new URLSearchParams(window.location.search);
  const enableStudio =
    urlParams.get('theatre') === 'true' ||
    localStorage.getItem('detrix_theatre') === 'true';

  if (enableStudio) {
    import('@theatre/studio')
      .then((studioModule) => {
        const studio = studioModule.default;
        studio.initialize();
        console.info('Theatre.js Studio initialized (?theatre=true)');
      })
      .catch((err) => {
        console.error('Failed to initialize Theatre.js Studio:', err);
      });
  }
}
