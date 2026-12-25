import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { useStudioStore } from '../store/useStudioStore.ts';
import { StageScene } from './StageScene.tsx';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class CanvasErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'WebGL rendering failed.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="flex h-full w-full flex-col items-center justify-center bg-[var(--bg-canvas)] p-6 text-center"
        >
          <p className="text-base font-semibold text-[var(--ink-primary)]">
            3D viewport could not start
          </p>
          <p className="mt-2 max-w-md text-sm text-[var(--ink-secondary)]">
            {this.state.message} Enable hardware acceleration or reload the page to retry.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-[var(--radius-control)] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
          >
            Reload studio
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function VitrineCanvas() {
  const transparentBg = useStudioStore((s) => s.stage.transparentBg);
  const [contextLost, setContextLost] = useState(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  return (
    <CanvasErrorBoundary>
      <div
        className={`relative h-full w-full touch-none ${transparentBg ? 'checkerboard-bg' : ''}`}
      >
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0.6, 10.2], fov: 42, near: 0.1, far: 100 }}
          gl={{
            antialias: true,
            alpha: true,
            preserveDrawingBuffer: true,
            powerPreference: 'high-performance',
          }}
          onCreated={({ gl }) => {
            cleanupRef.current?.();
            const canvas = gl.domElement;
            const handleLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
            };
            const handleRestored = () => {
              setContextLost(false);
            };
            canvas.addEventListener('webglcontextlost', handleLost, false);
            canvas.addEventListener('webglcontextrestored', handleRestored, false);
            cleanupRef.current = () => {
              canvas.removeEventListener('webglcontextlost', handleLost, false);
              canvas.removeEventListener('webglcontextrestored', handleRestored, false);
            };
          }}
        >
          <StageScene />
        </Canvas>

        {contextLost && (
          <div
            role="alert"
            className="absolute inset-0 flex flex-col items-center justify-center bg-[var(--bg-canvas)]/95 p-6 text-center"
          >
            <p className="text-base font-semibold text-[var(--ink-primary)]">
              WebGL context lost
            </p>
            <p className="mt-2 max-w-sm text-sm text-[var(--ink-secondary)]">
              Your graphics driver reset the 3D canvas. Reload to restore your scene.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-[var(--radius-control)] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--accent-ink)]"
            >
              Restore viewport
            </button>
          </div>
        )}
      </div>
    </CanvasErrorBoundary>
  );
}
