import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useScrollStore } from '@/stores/useScrollStore';
import { scrubStory } from '@/theatre/useTheatreStory';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

let lenisInstance: Lenis | null = null;
let tickerFn: ((time: number) => void) | null = null;

export function initPublicSmoothScroll(prefersReducedMotion: boolean): Lenis | null {
  if (typeof window === 'undefined') return null;

  // Rule 4: under reduced motion, do NOT start Lenis smooth scroll
  if (prefersReducedMotion) {
    destroyPublicSmoothScroll();
    return null;
  }

  if (lenisInstance) return lenisInstance;

  lenisInstance = new Lenis({
    autoRaf: false, // Driven strictly by GSAP ticker
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
  });

  // Sync with ScrollTrigger & Theatre.js sequence scrubbing
  lenisInstance.on('scroll', (e) => {
    ScrollTrigger.update();
    useScrollStore.getState().setScrollState(e.progress, e.velocity);
    scrubStory(e.progress);
  });

  // GSAP Ticker synchronization
  tickerFn = (time: number) => {
    lenisInstance?.raf(time * 1000);
  };
  gsap.ticker.add(tickerFn);
  gsap.ticker.lagSmoothing(0);

  return lenisInstance;
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function destroyPublicSmoothScroll(): void {
  if (tickerFn) {
    gsap.ticker.remove(tickerFn);
    tickerFn = null;
  }
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
  ScrollTrigger.refresh();
}
