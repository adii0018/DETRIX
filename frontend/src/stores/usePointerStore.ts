import { create } from 'zustand';

export interface PointerStoreState {
  x: number; // Normalized -1 .. 1
  y: number; // Normalized -1 .. 1
  rawX: number;
  rawY: number;
  setPointer: (x: number, y: number, rawX: number, rawY: number) => void;
}

export const usePointerStore = create<PointerStoreState>((set) => ({
  x: 0,
  y: 0,
  rawX: 0,
  rawY: 0,
  setPointer: (x, y, rawX, rawY) => set({ x, y, rawX, rawY }),
}));

/**
 * Initializes global window pointer listener to update store outside React cycle.
 * useFrame in R3F directly queries usePointerStore.getState().
 */
export function initGlobalPointerListener(): () => void {
  if (typeof window === 'undefined') return () => {};

  const handlePointerMove = (e: PointerEvent) => {
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = -(e.clientY / window.innerHeight) * 2 + 1;
    usePointerStore.getState().setPointer(x, y, e.clientX, e.clientY);
  };

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  return () => {
    window.removeEventListener('pointermove', handlePointerMove);
  };
}
