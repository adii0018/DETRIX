import { create } from 'zustand';

export type IntroPhase = 'loading' | 'intro' | 'done' | 'skipped';

export interface IntroStoreState {
  phase: IntroPhase;
  hasSeenIntro: boolean;
  setPhase: (phase: IntroPhase) => void;
  skipIntro: () => void;
  markDone: () => void;
}

const STORAGE_KEY = 'detrix_intro_seen';

function getInitialPhase(): { phase: IntroPhase; hasSeenIntro: boolean } {
  if (typeof window === 'undefined') {
    return { phase: 'done', hasSeenIntro: true };
  }
  const hasSeen = window.sessionStorage.getItem(STORAGE_KEY) === 'true';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (hasSeen || prefersReduced) {
    return { phase: 'done', hasSeenIntro: true };
  }
  return { phase: 'loading', hasSeenIntro: false };
}

const initial = getInitialPhase();

export const useIntroStore = create<IntroStoreState>((set) => ({
  phase: initial.phase,
  hasSeenIntro: initial.hasSeenIntro,
  setPhase: (phase) => set({ phase }),
  skipIntro: () => {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(STORAGE_KEY, 'true');
    }
    set({ phase: 'skipped', hasSeenIntro: true });
  },
  markDone: () => {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(STORAGE_KEY, 'true');
    }
    set({ phase: 'done', hasSeenIntro: true });
  },
}));
