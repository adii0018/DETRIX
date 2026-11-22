import { describe, it, expect } from 'vitest';
import { useScrollStore } from '../src/stores/useScrollStore';
import { usePointerStore } from '../src/stores/usePointerStore';
import { useQualityStore } from '../src/stores/useQualityStore';
import { useIntroStore } from '../src/stores/useIntroStore';

describe('Global Zustand Stores', () => {
  it('updates scroll progress and section state', () => {
    useScrollStore.getState().setScrollState(0.45, 1.2);
    expect(useScrollStore.getState().progress).toBe(0.45);
    expect(useScrollStore.getState().velocity).toBe(1.2);

    useScrollStore.getState().setSectionState('problem', 0.8, true);
    expect(useScrollStore.getState().sections.problem?.progress).toBe(0.8);
    expect(useScrollStore.getState().sections.problem?.active).toBe(true);
    expect(useScrollStore.getState().activeSection).toBe('problem');
  });

  it('updates pointer store coordinates', () => {
    usePointerStore.getState().setPointer(0.5, -0.2, 500, 300);
    expect(usePointerStore.getState().x).toBe(0.5);
    expect(usePointerStore.getState().y).toBe(-0.2);
    expect(usePointerStore.getState().rawX).toBe(500);
    expect(usePointerStore.getState().rawY).toBe(300);
  });

  it('enforces quality tier anti-flip-flop hysteresis on downgrade', () => {
    useQualityStore.getState().setTier('high');
    expect(useQualityStore.getState().tier).toBe('high');

    // Downgrade to medium
    useQualityStore.getState().downgradeTier();
    expect(useQualityStore.getState().tier).toBe('medium');
    expect(useQualityStore.getState().downgraded).toBe(true);

    // Attempting to auto-upgrade back to high should be blocked
    useQualityStore.getState().setTier('high');
    expect(useQualityStore.getState().tier).toBe('medium');
  });

  it('handles intro phase state', () => {
    useIntroStore.getState().setPhase('intro');
    expect(useIntroStore.getState().phase).toBe('intro');

    useIntroStore.getState().skipIntro();
    expect(useIntroStore.getState().phase).toBe('skipped');
    expect(useIntroStore.getState().hasSeenIntro).toBe(true);
  });
});
