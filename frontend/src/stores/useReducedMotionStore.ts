import { create } from 'zustand';
import { useQualityStore } from './useQualityStore';

export interface ReducedMotionStoreState {
  prefersReducedMotion: boolean;
  setPrefersReducedMotion: (prefers: boolean) => void;
}

export const useReducedMotionStore = create<ReducedMotionStoreState>((set) => ({
  prefersReducedMotion:
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  setPrefersReducedMotion: (prefersReducedMotion) => set({ prefersReducedMotion }),
}));

/**
 * Initializes live listener for prefers-reduced-motion media query.
 */
export function initReducedMotionListener(): () => void {
  if (typeof window === 'undefined') return () => {};

  const mql = window.matchMedia('(prefers-reduced-motion: reduce)');

  const handleChange = (e: MediaQueryListEvent) => {
    useReducedMotionStore.getState().setPrefersReducedMotion(e.matches);
    if (e.matches) {
      useQualityStore.getState().setTier('static');
    }
  };

  mql.addEventListener('change', handleChange);
  return () => {
    mql.removeEventListener('change', handleChange);
  };
}
