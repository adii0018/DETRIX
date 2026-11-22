import React, { useState, useEffect, useRef, Component, ErrorInfo, ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei';
import { StoryScene } from './StoryScene';
import { PostprocessingStack } from './PostprocessingStack';
import { PosterFallback } from './PosterFallback';
import { useQualityStore } from '@/stores/useQualityStore';
import { useReducedMotionStore } from '@/stores/useReducedMotionStore';
import { Camera } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('SceneCanvas WebGL Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export const SceneCanvas: React.FC = () => {
  const tier = useQualityStore((s) => s.tier);
  const prefersReducedMotion = useReducedMotionStore((s) => s.prefersReducedMotion);
  const [contextLost, setContextLost] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Check WebGL2 Support upfront
  const [hasWebGL2, setHasWebGL2] = useState<boolean>(true);

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      const supported = !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
      setHasWebGL2(supported);
    } catch {
      setHasWebGL2(false);
    }
  }, []);

  // WebGL Context Loss Handlers
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleLoss = (e: Event) => {
      e.preventDefault();
      console.warn('WebGL context lost. Falling back to poster.');
      setContextLost(true);
    };

    const handleRestore = () => {
      console.info('WebGL context restored. Remounting scene.');
      setContextLost(false);
    };

    canvas.addEventListener('webglcontextlost', handleLoss, false);
    canvas.addEventListener('webglcontextrestored', handleRestore, false);

    return () => {
      canvas.removeEventListener('webglcontextlost', handleLoss);
      canvas.removeEventListener('webglcontextrestored', handleRestore);
    };
  }, []);

  // Dev: Capture Poster to /public/poster-hero.webp
  const handleCapturePoster = () => {
    const canvas = document.querySelector('#scene-canvas-container canvas') as HTMLCanvasElement;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/webp', 0.92);
      const link = document.createElement('a');
      link.download = 'poster-hero.webp';
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to capture poster:', err);
    }
  };

  // Immediate Poster Fallback if reduced motion, context lost, no WebGL2, or static tier
  if (prefersReducedMotion || !hasWebGL2 || contextLost || tier === 'static') {
    return <PosterFallback />;
  }

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <SceneErrorBoundary fallback={<PosterFallback />}>
      <div
        id="scene-canvas-container"
        className="fixed inset-0 h-[100lvh] z-0 pointer-events-none overflow-hidden select-none"
        aria-hidden="true"
      >
        <Canvas
          ref={canvasRef}
          resize={{ debounce: 200 }}
          dpr={[1, isMobile ? 1.25 : 1.5]}
          camera={{ position: [0, 0, 7.5], fov: 45 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            alpha: false,
            stencil: false,
            preserveDrawingBuffer: Boolean(import.meta.env.DEV),
          }}
        >
          {/* Performance Monitoring with anti-flip-flop hysteresis */}
          <PerformanceMonitor
            onDecline={() => {
              useQualityStore.getState().downgradeTier();
            }}
          />
          <AdaptiveDpr pixelated={false} />

          {/* Core Scene Elements */}
          <StoryScene />

          {/* Selective Bloom, Vignette & ToneMapping */}
          <PostprocessingStack />
        </Canvas>
      </div>

      {/* Dev-Only Poster Capture Button */}
      {import.meta.env.DEV && (
        <aside
          aria-label="Development Tools"
          className="fixed bottom-4 right-4 z-50 pointer-events-auto flex items-center gap-2"
        >
          <button
            onClick={handleCapturePoster}
            title="Capture current WebGL canvas as poster-hero.webp"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-surface border border-border-dark text-[11px] font-mono text-neon-cyan hover:bg-surface-light shadow-lg cursor-pointer transition-colors"
          >
            <Camera className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Capture Poster</span>
          </button>
          <div className="px-2 py-1 rounded bg-surface/80 border border-border-dark text-[10px] font-mono text-text-muted">
            Tier: <span className="text-neon-cyan font-bold uppercase">{tier}</span>
          </div>
        </aside>
      )}
    </SceneErrorBoundary>
  );
};
