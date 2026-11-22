import { create } from 'zustand';

export type QualityTier = 'high' | 'medium' | 'low' | 'static';

export interface QualityStoreState {
  tier: QualityTier;
  downgraded: boolean;
  fps: number;
  setTier: (tier: QualityTier) => void;
  recordFps: (fps: number) => void;
  downgradeTier: () => void;
}

const TIER_ORDER: QualityTier[] = ['static', 'low', 'medium', 'high'];

function getInitialTier(): QualityTier {
  if (typeof window === 'undefined') return 'high';

  // Check reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return 'static';
  }

  // Check WebGL2 availability
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return 'static';
  } catch {
    return 'static';
  }

  // Mobile / Coarse pointer heuristics
  const isMobile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as unknown as { deviceMemory?: number }).deviceMemory || 8;

  if (isMobile || cores <= 4 || memory <= 4) {
    return 'medium';
  }

  return 'high';
}

export const useQualityStore = create<QualityStoreState>((set, get) => ({
  tier: getInitialTier(),
  downgraded: false,
  fps: 60,
  setTier: (tier) => {
    const state = get();
    // Prevent auto-upgrades if previously downgraded (anti-flip-flop hysteresis)
    if (state.downgraded) {
      const currentIndex = TIER_ORDER.indexOf(state.tier);
      const newIndex = TIER_ORDER.indexOf(tier);
      if (newIndex > currentIndex) return;
    }
    set({ tier });
  },
  recordFps: (fps) => set({ fps }),
  downgradeTier: () => {
    const state = get();
    if (state.tier === 'high') {
      set({ tier: 'medium', downgraded: true });
    } else if (state.tier === 'medium') {
      set({ tier: 'low', downgraded: true });
    } else if (state.tier === 'low') {
      set({ tier: 'static', downgraded: true });
    }
  },
}));
