import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { Group } from 'three';
import { prefersReducedMotion } from '../../engine/clock.ts';
import { evaluateCardTransform } from '../../engine/layouts.ts';
import { getDemoSlides } from '../../scene/demoSlides.ts';
import { FrameMesh } from '../../scene/FrameMesh.tsx';
import type { FrameStyleId, LayoutParams, LayoutPresetId, ThemeMode } from '../../types/studio.ts';
import { PauseIcon, PlayIcon } from '../ui/Icons.tsx';

const PREVIEW_PARAMS: LayoutParams = {
  speed: 1,
  tilt: 6,
  cardScale: 0.92,
  radius: 3.1,
  spread: 0.65,
  ambientMotion: 'none',
  motionIntensity: 0,
};

const PREVIEW_LAYOUTS: { id: LayoutPresetId; label: string }[] = [
  { id: 'carousel-drum', label: 'Carousel Drum' },
  { id: 'orbit-wave', label: 'Orbit Wave' },
  { id: 'gallery-wall', label: 'Gallery Wall' },
];

const PREVIEW_FRAMES: { id: FrameStyleId; label: string }[] = [
  { id: 'glass-slab', label: 'Glass Slab' },
  { id: 'browser', label: 'Browser' },
  { id: 'phone', label: 'Phone' },
];

interface MiniStageProps {
  layout: LayoutPresetId;
  frameStyle: FrameStyleId;
  playing: boolean;
  theme: ThemeMode;
}

function MiniStage({ layout, frameStyle, playing, theme }: MiniStageProps) {
  const slides = getDemoSlides();
  const refs = useRef<(Group | null)[]>([]);
  const localTimeRef = useRef(0.35);

  useFrame((_state, delta) => {
    if (playing) {
      localTimeRef.current = (localTimeRef.current + Math.min(delta, 0.1)) % 8;
    }
    const progress = localTimeRef.current / 8;
    const count = slides.length;
    for (let i = 0; i < count; i += 1) {
      const grp = refs.current[i];
      if (!grp) continue;
      const t = evaluateCardTransform(layout, i, count, progress, PREVIEW_PARAMS);
      grp.position.set(t.position[0], t.position[1], t.position[2]);
      grp.rotation.set(t.rotation[0], t.rotation[1], t.rotation[2]);
      grp.scale.setScalar(t.scale);
    }
  });

  const bg = theme === 'dark' ? '#1A1917' : '#ECEAE2';

  return (
    <>
      <color attach="background" args={[bg]} />
      <ambientLight intensity={theme === 'dark' ? 0.65 : 0.85} />
      <directionalLight position={[6, 8, 6]} intensity={theme === 'dark' ? 1.5 : 1.25} />
      <directionalLight position={[-6, 3, -5]} intensity={0.5} />
      <Environment resolution={128} frames={1} environmentIntensity={0.55}>
        <Lightformer form="rect" intensity={1.8} color="#ffffff" scale={[12, 6, 1]} position={[0, 7, 2]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={1.1} color="#f7f6f2" scale={[4, 10, 1]} position={[7, 1, 3]} rotation={[0, -Math.PI / 2.2, 0]} />
      </Environment>
      <group>
        {slides.map((slide, index) => (
          <group
            key={slide.id}
            ref={(el) => {
              refs.current[index] = el;
            }}
          >
            <FrameMesh
              slide={slide}
              frameStyle={frameStyle}
              frameFit="cover"
              frameRadius={0.08}
            />
          </group>
        ))}
      </group>
      <ContactShadows
        position={[0, -2.15, 0]}
        opacity={theme === 'dark' ? 0.42 : 0.24}
        scale={16}
        blur={2.4}
        far={6}
        resolution={256}
        color="#171614"
      />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.08}
      />
    </>
  );
}

class PreviewErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--bg-surface-muted)] p-6 text-center">
          <p className="text-sm font-medium text-[var(--ink-primary)]">
            Interactive preview unavailable
          </p>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            WebGL is disabled in this browser context. You can still open the guide below.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

interface HeroPreviewCanvasProps {
  theme: ThemeMode;
}

export function HeroPreviewCanvas({ theme }: HeroPreviewCanvasProps) {
  const [layout, setLayout] = useState<LayoutPresetId>('carousel-drum');
  const [frameStyle, setFrameStyle] = useState<FrameStyleId>('glass-slab');
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [contextLost, setContextLost] = useState(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-panel)] border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] sm:aspect-[16/10]">
        <PreviewErrorBoundary>
          <div className="h-full w-full touch-none">
            <Canvas
              dpr={[1, 2]}
              camera={{ position: [0, 0.55, 9.6], fov: 40, near: 0.1, far: 80 }}
              gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
              onCreated={({ gl }) => {
                cleanupRef.current?.();
                const canvas = gl.domElement;
                const handleLost = (e: Event) => {
                  e.preventDefault();
                  setContextLost(true);
                };
                const handleRestored = () => setContextLost(false);
                canvas.addEventListener('webglcontextlost', handleLost, false);
                canvas.addEventListener('webglcontextrestored', handleRestored, false);
                cleanupRef.current = () => {
                  canvas.removeEventListener('webglcontextlost', handleLost, false);
                  canvas.removeEventListener('webglcontextrestored', handleRestored, false);
                };
              }}
            >
              <MiniStage layout={layout} frameStyle={frameStyle} playing={playing} theme={theme} />
            </Canvas>
          </div>
        </PreviewErrorBoundary>

        {contextLost && (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--bg-surface-muted)] p-4 text-center text-xs text-[var(--ink-secondary)]">
            3D preview paused because the graphics context reset.
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
          <span className="rounded-[var(--radius-sm)] bg-[var(--bg-surface)]/90 px-2 py-1 text-[11px] font-medium text-[var(--ink-secondary)]">
            Drag to rotate sample stage
          </span>
          <button
            type="button"
            aria-label={playing ? 'Pause preview animation' : 'Play preview animation'}
            onClick={() => setPlaying((p) => !p)}
            className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)] sm:h-8 sm:w-8"
          >
            {playing ? <PauseIcon className="h-3.5 w-3.5" /> : <PlayIcon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1" role="radiogroup" aria-label="Preview layout">
          {PREVIEW_LAYOUTS.map((opt) => {
            const active = layout === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setLayout(opt.id)}
                className={`min-h-10 rounded-[var(--radius-control)] border px-2.5 text-xs font-medium transition-colors sm:min-h-8 ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-subtle)] bg-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-1" role="radiogroup" aria-label="Preview frame style">
          {PREVIEW_FRAMES.map((opt) => {
            const active = frameStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setFrameStyle(opt.id)}
                className={`min-h-10 rounded-[var(--radius-control)] border px-2.5 text-xs font-medium transition-colors sm:min-h-8 ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-subtle)] bg-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
