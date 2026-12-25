import { Component, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { Color, ShaderMaterial, Vector2, type Group } from 'three';
import { prefersReducedMotion } from '../../engine/clock.ts';
import { evaluateCardTransform } from '../../engine/layouts.ts';
import { getDemoSlides } from '../../scene/demoSlides.ts';
import { FrameMesh } from '../../scene/FrameMesh.tsx';
import type { FrameStyleId, LayoutParams, LayoutPresetId, ThemeMode } from '../../types/studio.ts';
import { PauseIcon, PlayIcon } from '../ui/Icons.tsx';

const PREVIEW_PARAMS: LayoutParams = {
  speed: 1,
  tilt: 6,
  cardScale: 0.94,
  radius: 3.15,
  spread: 0.65,
  ambientMotion: 'float',
  motionIntensity: 0.35,
};

const PREVIEW_LAYOUTS: { id: LayoutPresetId; label: string }[] = [
  { id: 'carousel-drum', label: 'Carousel Drum' },
  { id: 'orbit-wave', label: 'Orbit Wave' },
  { id: 'helix-ribbon', label: 'Helix Ribbon' },
  { id: 'gallery-wall', label: 'Gallery Wall' },
];

const PREVIEW_FRAMES: { id: FrameStyleId; label: string }[] = [
  { id: 'glass-slab', label: 'Glass Slab' },
  { id: 'phone', label: 'Phone' },
  { id: 'browser', label: 'Browser' },
  { id: 'vinyl-sleeve', label: 'Vinyl Sleeve' },
];

const OPTICAL_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

const OPTICAL_FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uAccent;
  uniform float uDark;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec2 uv = vUv;
    vec2 centered = uv - 0.5;
    float dist = length(centered);

    // Subtle moving architectural light sweep driven by scroll and pointer
    vec2 lightCenter = vec2(
      0.5 + uPointer.x * 0.14 + sin(uTime * 0.25 + uScroll * 2.4) * 0.08,
      0.46 + uPointer.y * 0.10 - uScroll * 0.14
    );
    float lightField = exp(-distance(uv, lightCenter) * (2.6 - uScroll * 0.45));

    // Concentric optical aperture caustic wave
    float rings = sin(dist * 22.0 - uScroll * 8.0 - uTime * 0.6) * 0.5 + 0.5;
    float caustic = pow(rings, 4.0) * smoothstep(0.75, 0.12, dist) * (0.035 + uScroll * 0.045);

    vec3 base = mix(uColorB, uColorA, clamp(lightField * 0.85 + (1.0 - dist * 0.95) * 0.35, 0.0, 1.0));
    float accentStrength = mix(0.055, 0.09, uDark) * (0.4 + uScroll * 0.8);
    vec3 col = mix(base, uAccent, caustic + lightField * accentStrength * smoothstep(0.65, 0.0, dist));

    // Gentle optical vignette and whisper-fine film grain
    float vignette = smoothstep(0.92, 0.22, dist);
    col = mix(uColorB * (uDark > 0.5 ? 0.86 : 0.96), col, vignette);
    float grain = (hash(uv * 420.0 + fract(uTime * 0.05)) - 0.5) * 0.014;
    col += grain;

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface OpticalStageBackdropProps {
  theme: ThemeMode;
  scrollProgressRef?: MutableRefObject<number>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
}

function OpticalStageBackdrop({ theme, scrollProgressRef, pointerRef }: OpticalStageBackdropProps) {
  const material = useMemo(() => {
    return new ShaderMaterial({
      vertexShader: OPTICAL_VERTEX_SHADER,
      fragmentShader: OPTICAL_FRAGMENT_SHADER,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uPointer: { value: new Vector2(0, 0) },
        uColorA: { value: new Color('#F5F3EE') },
        uColorB: { value: new Color('#E3E0D6') },
        uAccent: { value: new Color('#B63D24') },
        uDark: { value: 0 },
      },
    });
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      material.uniforms.uColorA!.value.set('#22201D');
      material.uniforms.uColorB!.value.set('#121210');
      material.uniforms.uAccent!.value.set('#E86A4A');
      material.uniforms.uDark!.value = 1;
    } else {
      material.uniforms.uColorA!.value.set('#F5F4EF');
      material.uniforms.uColorB!.value.set('#E4E1D7');
      material.uniforms.uAccent!.value.set('#B63D24');
      material.uniforms.uDark!.value = 0;
    }
  }, [theme, material]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((_state, delta) => {
    material.uniforms.uTime!.value += Math.min(delta, 0.05);
    const targetScroll = scrollProgressRef ? scrollProgressRef.current : 0;
    const currentScroll = material.uniforms.uScroll!.value as number;
    material.uniforms.uScroll!.value = currentScroll + (targetScroll - currentScroll) * 0.14;
    const ptr = material.uniforms.uPointer!.value as Vector2;
    ptr.x += (pointerRef.current.x - ptr.x) * 0.08;
    ptr.y += (pointerRef.current.y - ptr.y) * 0.08;
  });

  return (
    <mesh frustumCulled={false} renderOrder={-100}>
      <planeGeometry args={[2, 2]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

interface MiniStageProps {
  layout: LayoutPresetId;
  frameStyle: FrameStyleId;
  playing: boolean;
  theme: ThemeMode;
  scrollProgressRef?: MutableRefObject<number>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
}

function MiniStage({
  layout,
  frameStyle,
  playing,
  theme,
  scrollProgressRef,
  pointerRef,
}: MiniStageProps) {
  const slides = getDemoSlides();
  const refs = useRef<(Group | null)[]>([]);
  const rigRef = useRef<Group | null>(null);
  const localTimeRef = useRef(0.35);
  const { camera } = useThree();

  useFrame((_state, delta) => {
    if (playing) {
      localTimeRef.current = (localTimeRef.current + Math.min(delta, 0.1)) % 8;
    }
    const scroll = scrollProgressRef ? scrollProgressRef.current : 0;
    const progress = (localTimeRef.current / 8 + scroll * 0.45) % 1;
    const count = slides.length;
    for (let i = 0; i < count; i += 1) {
      const grp = refs.current[i];
      if (!grp) continue;
      const t = evaluateCardTransform(layout, i, count, progress, PREVIEW_PARAMS);
      grp.position.set(t.position[0], t.position[1], t.position[2]);
      grp.rotation.set(t.rotation[0], t.rotation[1], t.rotation[2]);
      grp.scale.setScalar(t.scale);
    }

    if (rigRef.current) {
      const targetRotY = scroll * 0.95 + pointerRef.current.x * 0.16;
      const targetRotX = -0.04 + scroll * 0.18 - pointerRef.current.y * 0.09;
      rigRef.current.rotation.y += (targetRotY - rigRef.current.rotation.y) * 0.1;
      rigRef.current.rotation.x += (targetRotX - rigRef.current.rotation.x) * 0.1;
    }

    // Subtle scroll-driven optical dolly closer to the 3D stage
    const targetZ = 9.8 - scroll * 2.1;
    const targetY = 0.55 - scroll * 0.25;
    camera.position.z += (targetZ - camera.position.z) * 0.08;
    camera.position.y += (targetY - camera.position.y) * 0.08;
  });

  return (
    <>
      <OpticalStageBackdrop
        theme={theme}
        scrollProgressRef={scrollProgressRef}
        pointerRef={pointerRef}
      />
      <ambientLight intensity={theme === 'dark' ? 0.68 : 0.88} />
      <directionalLight position={[6, 8, 6]} intensity={theme === 'dark' ? 1.55 : 1.25} />
      <directionalLight position={[-6, 3, -5]} intensity={0.55} />
      <Environment resolution={128} frames={1} environmentIntensity={0.58}>
        <Lightformer
          form="rect"
          intensity={1.85}
          color="#ffffff"
          scale={[12, 6, 1]}
          position={[0, 7, 2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#f7f6f2"
          scale={[4, 10, 1]}
          position={[7, 1, 3]}
          rotation={[0, -Math.PI / 2.2, 0]}
        />
      </Environment>
      <group ref={rigRef}>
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
        position={[0, -2.25, 0]}
        opacity={theme === 'dark' ? 0.45 : 0.24}
        scale={16}
        blur={2.5}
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
            Interactive 3D stage unavailable
          </p>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            WebGL is disabled in this browser context. Scroll down to explore the interactive SVG
            blueprints below.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export interface HeroPreviewCanvasProps {
  theme: ThemeMode;
  scrollProgressRef?: MutableRefObject<number>;
  fullStage?: boolean;
}

export function HeroPreviewCanvas({
  theme,
  scrollProgressRef,
  fullStage = false,
}: HeroPreviewCanvasProps) {
  const [layout, setLayout] = useState<LayoutPresetId>('carousel-drum');
  const [frameStyle, setFrameStyle] = useState<FrameStyleId>('glass-slab');
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [contextLost, setContextLost] = useState(false);
  const cleanupRef = useRef<(() => void) | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerRef.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
  };

  return (
    <div
      className={fullStage ? 'relative flex h-full w-full flex-col' : 'space-y-3'}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        pointerRef.current.x = 0;
        pointerRef.current.y = 0;
      }}
    >
      <div
        className={
          fullStage
            ? 'relative h-full w-full overflow-hidden rounded-[var(--radius-panel)] border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]'
            : 'relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-panel)] border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] sm:aspect-[16/10]'
        }
      >
        <PreviewErrorBoundary>
          <div className="h-full w-full touch-none">
            <Canvas
              dpr={[1, 2]}
              camera={{ position: [0, 0.55, 9.8], fov: 40, near: 0.1, far: 80 }}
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
              <MiniStage
                layout={layout}
                frameStyle={frameStyle}
                playing={playing}
                theme={theme}
                scrollProgressRef={scrollProgressRef}
                pointerRef={pointerRef}
              />
            </Canvas>
          </div>
        </PreviewErrorBoundary>

        {contextLost && (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--bg-surface-muted)] p-4 text-center text-xs text-[var(--ink-secondary)]">
            3D preview paused because the graphics context reset.
          </div>
        )}

        {/* Live stage toolbar docked cleanly inside the aperture frame */}
        <div className="pointer-events-none absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2 sm:inset-x-6 sm:bottom-5">
          <div
            className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 p-1"
            role="radiogroup"
            aria-label="Preview layout"
          >
            {PREVIEW_LAYOUTS.map((opt) => {
              const active = layout === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setLayout(opt.id)}
                  className={`min-h-8 rounded-[6px] px-2 text-[11px] font-medium transition-colors ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <div
              className="hidden items-center gap-1 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 p-1 sm:flex"
              role="radiogroup"
              aria-label="Preview frame style"
            >
              {PREVIEW_FRAMES.map((opt) => {
                const active = frameStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setFrameStyle(opt.id)}
                    className={`min-h-8 rounded-[6px] px-2 text-[11px] font-medium transition-colors ${
                      active
                        ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-label={playing ? 'Pause preview animation' : 'Play preview animation'}
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)] sm:h-9 sm:w-9"
            >
              {playing ? <PauseIcon className="h-3.5 w-3.5" /> : <PlayIcon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
