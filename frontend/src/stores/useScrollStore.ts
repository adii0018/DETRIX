import { create } from 'zustand';

export interface SectionScrollState {
  progress: number;
  active: boolean;
}

export interface ScrollStoreState {
  progress: number;
  velocity: number;
  activeSection: string;
  sections: Record<string, SectionScrollState>;
  setScrollState: (progress: number, velocity: number) => void;
  setSectionState: (id: string, progress: number, active: boolean) => void;
  setActiveSection: (id: string) => void;
}

export const useScrollStore = create<ScrollStoreState>((set) => ({
  progress: 0,
  velocity: 0,
  activeSection: 'hero',
  sections: {
    hero: { progress: 0, active: true },
    problem: { progress: 0, active: false },
    workflow: { progress: 0, active: false },
    capabilities: { progress: 0, active: false },
    demo: { progress: 0, active: false },
    cta: { progress: 0, active: false },
  },
  setScrollState: (progress, velocity) =>
    set({ progress, velocity }),
  setSectionState: (id, progress, active) =>
    set((state) => ({
      sections: {
        ...state.sections,
        [id]: { progress, active },
      },
      ...(active ? { activeSection: id } : {}),
    })),
  setActiveSection: (activeSection) => set({ activeSection }),
}));
