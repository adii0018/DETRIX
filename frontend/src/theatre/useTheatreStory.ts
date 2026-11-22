import { create } from 'zustand';
import { onChange } from '@theatre/core';
import { storySheet, storyObject, cameraObject } from './project';

export const SEQUENCE_LENGTH = 10; // 10 seconds sequence

export interface StoryValues {
  progress: number;
  coreExplode: number;
  cyclePulseIntensity: number;
  activeStation: number;
  sceneDim: number;
  resolveProgress: number;
}

export interface CameraValues {
  position: { x: number; y: number; z: number };
  target: { x: number; y: number; z: number };
  fov: number;
}

// Global cached values for useFrame zero-allocation reads
export const currentStoryValues: StoryValues = {
  progress: 0,
  coreExplode: 0,
  cyclePulseIntensity: 0,
  activeStation: 0,
  sceneDim: 0,
  resolveProgress: 0,
};

export const currentCameraValues: CameraValues = {
  position: { x: 0, y: 0, z: 7.5 },
  target: { x: 0, y: 0, z: 0 },
  fov: 45,
};

interface TheatreStoryStore {
  storyValues: StoryValues;
  cameraValues: CameraValues;
  scrubProgress: (progress: number) => void;
}

export const useTheatreStoryStore = create<TheatreStoryStore>(() => ({
  storyValues: currentStoryValues,
  cameraValues: currentCameraValues,
  scrubProgress: (progress: number) => {
    const clamped = Math.max(0, Math.min(1, progress));
    const targetPos = clamped * SEQUENCE_LENGTH;
    try {
      storySheet.sequence.position = targetPos;
    } catch {
      // Graceful fallback if sheet not yet fully ready
    }
  },
}));

// Initialize listeners for Theatre object changes
let listenersInitialized = false;

export function initTheatreListeners(): () => void {
  if (listenersInitialized) return () => {};
  listenersInitialized = true;

  const unsubStory = onChange(storyObject.props, (values) => {
    currentStoryValues.progress = values.progress;
    currentStoryValues.coreExplode = values.coreExplode;
    currentStoryValues.cyclePulseIntensity = values.cyclePulseIntensity;
    currentStoryValues.activeStation = values.activeStation;
    currentStoryValues.sceneDim = values.sceneDim;
    currentStoryValues.resolveProgress = values.resolveProgress;
  });

  const unsubCamera = onChange(cameraObject.props, (values) => {
    currentCameraValues.position.x = values.position.x;
    currentCameraValues.position.y = values.position.y;
    currentCameraValues.position.z = values.position.z;

    currentCameraValues.target.x = values.target.x;
    currentCameraValues.target.y = values.target.y;
    currentCameraValues.target.z = values.target.z;

    currentCameraValues.fov = values.fov;
  });

  return () => {
    unsubStory();
    unsubCamera();
    listenersInitialized = false;
  };
}

export function scrubStory(progress: number): void {
  useTheatreStoryStore.getState().scrubProgress(progress);
}
