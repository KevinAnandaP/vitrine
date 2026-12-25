import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useStudioStore } from '../../../store/useStudioStore.ts';
import type { FrameStyleId, ToolId } from '../../../types/studio.ts';

interface ExplodedFrameActProps {
  onOpenStudio: (tool?: ToolId) => void;
}

interface FrameBlueprintMeta {
  id: FrameStyleId;
  name: string;
  spec: string;
  aspect: 'portrait' | 'landscape' | 'square';
  chassisNote: string;
  bezelNote: string;
}

const FRAME_BLUEPRINTS: FrameBlueprintMeta[] = [
  {
    id: 'glass-slab',
    name: 'Glass Slab',
    spec: 'Translucent acrylic block with metallic inner edge trim.',
    aspect: 'portrait',
    chassisNote: '18mm acrylic slab core',
    bezelNote: 'Metallic inner perimeter rail',
  },
  {
    id: 'phone',
    name: 'Phone',
    spec: 'Flat-faced metallic smartphone chassis with compensated micro-bevel.',
    aspect: 'portrait',
    chassisNote: 'Machined alloy phone chassis',
    bezelNote: 'Top speaker pill & slim screen lip',
  },
  {
    id: 'browser',
    name: 'Browser',
    spec: 'Desktop window casing with top toolbar bar for web UI captures.',
    aspect: 'landscape',
    chassisNote: 'Desktop window backing shell',
    bezelNote: 'Window controls & address bar',
  },
  {
    id: 'vinyl-sleeve',
    name: 'Vinyl Sleeve',
    spec: 'Square record jacket with a grooved LP disc sliding out the side.',
    aspect: 'square',
    chassisNote: 'Cardstock sleeve + grooved LP disc',
    bezelNote: 'Square spine & center disc label',
  },
  {
    id: 'framed-poster',
    name: 'Framed Poster',
    spec: 'Museum gallery molding with recessed archival matting border.',
    aspect: 'portrait',
    chassisNote: 'Mitered gallery outer molding',
    bezelNote: 'Recessed archival cotton mat',
  },
  {
    id: 'tablet',
    name: 'Tablet',
    spec: 'Landscape aluminum slate with symmetric edge bezels.',
    aspect: 'landscape',
    chassisNote: 'Unibody landscape aluminum back',
    bezelNote: 'Symmetric bezel & front lens',
  },
  {
    id: 'polaroid',
    name: 'Polaroid',
    spec: 'Matte instant-film card with signature weighted bottom chin.',
    aspect: 'portrait',
    chassisNote: 'Thick matte paper print board',
    bezelNote: 'Classic deep bottom chin frame',
  },
  {
    id: 'flat',
    name: 'Flat Print',
    spec: 'Clean rounded artboard with zero hardware chrome.',
    aspect: 'portrait',
    chassisNote: 'Rigid edge-finished board',
    bezelNote: 'Minimal flush hairline border',
  },
];

const SCROLL_FRAME_SEQUENCE: FrameStyleId[] = [
  'glass-slab',
  'phone',
  'browser',
  'vinyl-sleeve',
  'framed-poster',
];

const FINISH_SWATCHES = [
  { id: 'graphite', label: 'Graphite', hex: '#232326', stroke: '#4A4A50' },
  { id: 'bone', label: 'Warm Bone', hex: '#E8E4DA', stroke: '#8A857B' },
  { id: 'vermilion', label: 'Vermilion', hex: '#B63D24', stroke: '#7D2614' },
  { id: 'silver', label: 'Brushed Silver', hex: '#C6CBD2', stroke: '#6E747E' },
];

export function ExplodedFrameAct({ onOpenStudio }: ExplodedFrameActProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const manualOverrideRef = useRef(false);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  const [activeFrame, setActiveFrame] = useState<FrameStyleId>('glass-slab');
  const [explode, setExplode] = useState(0.55);
  const [swatch, setSwatch] = useState(FINISH_SWATCHES[0]!);
  const [manualMode, setManualMode] = useState(false);

  const animateExplodeTo = useCallback((target: number) => {
    manualOverrideRef.current = true;
    setManualMode(true);
    tweenRef.current?.kill();
    const proxy = { v: explode };
    tweenRef.current = gsap.to(proxy, {
      v: target,
      duration: 0.55,
      ease: 'power3.out',
      onUpdate: () => setExplode(proxy.v),
    });
  }, [explode]);

  const handleSelectFrame = (id: FrameStyleId) => {
    manualOverrideRef.current = true;
    setManualMode(true);
    setActiveFrame(id);
    if (explode < 0.25) {
      animateExplodeTo(0.85);
    }
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(section);

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
      const proxy = { p: 0 };

      gsap.to(proxy, {
        p: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: isDesktop ? 'top top' : 'top 80%',
          end: isDesktop ? '+=210%' : 'bottom 35%',
          scrub: 0.45,
          pin: isDesktop,
          anticipatePin: isDesktop ? 1 : 0,
          onUpdate: (self) => {
            if (manualOverrideRef.current) return;
            const p = self.progress;
            // Explode 0 -> 1 in first 30%, stay exploded while cycling frames, snap shut 78% -> 100%
            let nextExplode = 1;
            if (p < 0.3) {
              nextExplode = p / 0.3;
            } else if (p > 0.78) {
              nextExplode = Math.max(0, 1 - (p - 0.78) / 0.22);
            }
            setExplode(nextExplode);

            // Cycle frames smoothly across middle range
            const frameT = Math.min(0.999, Math.max(0, (p - 0.14) / 0.72));
            const idx = Math.floor(frameT * SCROLL_FRAME_SEQUENCE.length);
            const nextId = SCROLL_FRAME_SEQUENCE[idx] ?? 'glass-slab';
            setActiveFrame((prev) => (prev === nextId ? prev : nextId));
          },
        },
      });
    });

    return () => {
      tweenRef.current?.kill();
      mm.revert();
    };
  }, []);

  const meta = FRAME_BLUEPRINTS.find((f) => f.id === activeFrame) ?? FRAME_BLUEPRINTS[0]!;

  // Frame silhouette dimensions inside the isometric SVG stage
  const dims =
    meta.aspect === 'landscape'
      ? { w: 236, h: 158, r: activeFrame === 'tablet' ? 16 : 9 }
      : meta.aspect === 'square'
        ? { w: 184, h: 184, r: 6 }
        : { w: 162, h: 224, r: activeFrame === 'phone' ? 24 : activeFrame === 'polaroid' ? 4 : 10 };

  // Isometric layer separation vector scaled by explode [0..1]
  const stepX = explode * 44;
  const stepY = explode * -26;
  const baseX = 320 - stepX * 1.5;
  const baseY = 248 - stepY * 1.5;
  const leaderDraw = Math.max(0, Math.min(1, (explode - 0.12) / 0.65));

  const handleOpenFrameInStudio = () => {
    useStudioStore.getState().updateStage({
      frameStyle: activeFrame,
      frameTint: swatch.hex,
    });
    onOpenStudio('frame');
  };

  return (
    <section
      id="frames"
      ref={sectionRef}
      aria-label="Scroll-driven exploded 3D frame blueprint"
      className="scroll-mt-16 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
    >
      <div className="mx-auto flex min-h-dvh max-w-7xl flex-col justify-center px-4 pt-20 pb-8 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Interactive Isometric Exploded Blueprint SVG */}
          <div className="order-2 lg:order-1 lg:col-span-7">
            <div className="relative overflow-hidden rounded-[var(--radius-panel)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:p-4">
              <div className="mb-2 flex items-center justify-between text-[11px] text-[var(--ink-secondary)]">
                <span className="font-mono-num">
                  ISOMETRIC ASSEMBLY ({Math.round(explode * 100)}% EXPANDED)
                </span>
                <span className="font-mono-num text-[var(--accent)]">
                  {meta.name.toUpperCase()}
                </span>
              </div>

              <svg
                viewBox="0 0 680 450"
                role="img"
                aria-label={`Exploded 4-layer blueprint of ${meta.name} frame`}
                className="h-auto w-full select-none"
              >
                {/* Isometric ground alignment axis */}
                <line
                  x1="120"
                  y1="365"
                  x2="560"
                  y2="115"
                  stroke="var(--border-subtle)"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                  opacity="0.7"
                />

                {/* LAYER 1: Back Chassis (+ Vinyl Disc when Vinyl Sleeve) */}
                <g transform={`translate(${baseX.toFixed(1)} ${baseY.toFixed(1)}) skewY(-10)`}>
                  {activeFrame === 'vinyl-sleeve' && (
                    <g transform={`translate(${(dims.w * 0.42 + explode * 26).toFixed(1)} 0)`}>
                      <circle
                        cx="0"
                        cy="0"
                        r={dims.h * 0.44}
                        fill="#1B1B1D"
                        stroke="var(--ink-secondary)"
                        strokeWidth="1.5"
                      />
                      <circle cx="0" cy="0" r={dims.h * 0.34} fill="none" stroke="#3A3A40" strokeWidth="1" />
                      <circle cx="0" cy="0" r={dims.h * 0.25} fill="none" stroke="#3A3A40" strokeWidth="1" />
                      <circle cx="0" cy="0" r={dims.h * 0.14} fill="var(--accent)" />
                      <circle cx="0" cy="0" r="4" fill="var(--bg-surface)" />
                    </g>
                  )}

                  <rect
                    x={-dims.w / 2}
                    y={-dims.h / 2}
                    width={dims.w}
                    height={dims.h}
                    rx={dims.r}
                    fill={swatch.hex}
                    stroke={swatch.stroke}
                    strokeWidth="2"
                  />

                  {activeFrame === 'phone' && (
                    <rect
                      x={dims.w / 2 - 2}
                      y={-42}
                      width="5"
                      height="32"
                      rx="2"
                      fill={swatch.stroke}
                    />
                  )}
                </g>

                {/* LAYER 2: Inner Trim / Bezel / Matting */}
                <g
                  transform={`translate(${(baseX + stepX).toFixed(1)} ${(baseY + stepY).toFixed(1)}) skewY(-10)`}
                >
                  <rect
                    x={-dims.w / 2 + 4}
                    y={-dims.h / 2 + 4}
                    width={dims.w - 8}
                    height={dims.h - 8}
                    rx={Math.max(3, dims.r - 3)}
                    fill="var(--bg-canvas)"
                    fillOpacity="0.92"
                    stroke="var(--ink-primary)"
                    strokeWidth="1.5"
                  />

                  {activeFrame === 'browser' && (
                    <g>
                      <line
                        x1={-dims.w / 2 + 4}
                        y1={-dims.h / 2 + 26}
                        x2={dims.w / 2 - 4}
                        y2={-dims.h / 2 + 26}
                        stroke="var(--border-control)"
                        strokeWidth="1.2"
                      />
                      <circle cx={-dims.w / 2 + 18} cy={-dims.h / 2 + 15} r="3.5" fill="var(--accent)" />
                      <circle cx={-dims.w / 2 + 30} cy={-dims.h / 2 + 15} r="3.5" fill="var(--border-control)" />
                      <circle cx={-dims.w / 2 + 42} cy={-dims.h / 2 + 15} r="3.5" fill="var(--border-control)" />
                      <rect
                        x={-dims.w / 2 + 58}
                        y={-dims.h / 2 + 10}
                        width={dims.w - 84}
                        height="10"
                        rx="3"
                        fill="var(--bg-surface-muted)"
                      />
                    </g>
                  )}

                  {activeFrame === 'phone' && (
                    <rect
                      x="-22"
                      y={-dims.h / 2 + 13}
                      width="44"
                      height="7"
                      rx="3.5"
                      fill="var(--ink-primary)"
                      opacity="0.85"
                    />
                  )}

                  {activeFrame === 'polaroid' && (
                    <rect
                      x={-dims.w / 2 + 14}
                      y={-dims.h / 2 + 14}
                      width={dims.w - 28}
                      height={dims.h - 54}
                      rx="2"
                      fill="none"
                      stroke="var(--border-control)"
                      strokeWidth="1.2"
                    />
                  )}

                  {activeFrame === 'framed-poster' && (
                    <rect
                      x={-dims.w / 2 + 20}
                      y={-dims.h / 2 + 22}
                      width={dims.w - 40}
                      height={dims.h - 44}
                      rx="1"
                      fill="none"
                      stroke="var(--ink-secondary)"
                      strokeWidth="1.4"
                    />
                  )}
                </g>

                {/* LAYER 3: User Artwork Plate + Cover/Contain Crop Guides */}
                <g
                  transform={`translate(${(baseX + stepX * 2).toFixed(1)} ${(baseY + stepY * 2).toFixed(1)}) skewY(-10)`}
                >
                  <rect
                    x={-dims.w / 2 + 14}
                    y={-dims.h / 2 + (activeFrame === 'browser' ? 32 : 16)}
                    width={dims.w - 28}
                    height={
                      dims.h -
                      (activeFrame === 'polaroid' ? 60 : activeFrame === 'browser' ? 44 : 32)
                    }
                    rx="4"
                    fill="var(--bg-surface-muted)"
                    stroke="var(--accent)"
                    strokeWidth="1.5"
                  />
                  {/* Editorial artwork motif inside plate */}
                  <circle cx="0" cy="-6" r="24" fill="var(--accent)" opacity="0.82" />
                  <rect
                    x={-dims.w / 2 + 26}
                    y="26"
                    width={dims.w - 52}
                    height="6"
                    rx="2"
                    fill="var(--ink-primary)"
                    opacity="0.72"
                  />
                  <rect
                    x={-dims.w / 2 + 26}
                    y="38"
                    width={dims.w - 78}
                    height="4"
                    rx="2"
                    fill="var(--ink-secondary)"
                    opacity="0.55"
                  />
                </g>

                {/* LAYER 4: Front Optical Glass Sheen */}
                <g
                  transform={`translate(${(baseX + stepX * 3).toFixed(1)} ${(baseY + stepY * 3).toFixed(1)}) skewY(-10)`}
                >
                  <rect
                    x={-dims.w / 2 + 4}
                    y={-dims.h / 2 + 4}
                    width={dims.w - 8}
                    height={dims.h - 8}
                    rx={Math.max(3, dims.r - 3)}
                    fill="var(--bg-surface)"
                    fillOpacity="0.2"
                    stroke="var(--ink-primary)"
                    strokeWidth="1.2"
                    strokeDasharray="6 4"
                    opacity={0.45 + explode * 0.55}
                  />
                  {/* Diagonal optical reflection streak */}
                  <path
                    d={`M ${-dims.w / 2 + 18} ${dims.h / 2 - 22} L ${dims.w / 2 - 28} ${-dims.h / 2 + 18}`}
                    stroke="var(--accent)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    opacity={0.35 + explode * 0.45}
                  />
                </g>

                {/* Animated Technical Callout Leader Lines */}
                <g opacity={leaderDraw}>
                  {/* 01 Chassis */}
                  <polyline
                    points={`${(baseX - dims.w / 2).toFixed(1)},${(baseY + 24).toFixed(1)} 95,${(baseY + 24).toFixed(1)} 75,392`}
                    fill="none"
                    stroke="var(--border-control)"
                    strokeWidth="1.2"
                    strokeDasharray="240"
                    strokeDashoffset={(240 * (1 - leaderDraw)).toFixed(1)}
                  />
                  <text x="24" y="410" fill="var(--ink-primary)" fontSize="11" fontFamily="var(--font-mono)">
                    01 CHASSIS
                  </text>
                  <text x="24" y="426" fill="var(--ink-secondary)" fontSize="10" fontFamily="var(--font-sans)">
                    {meta.chassisNote}
                  </text>

                  {/* 02 Bezel */}
                  <polyline
                    points={`${(baseX + stepX - dims.w / 2 + 6).toFixed(1)},${(baseY + stepY - 50).toFixed(1)} 105,112 36,112`}
                    fill="none"
                    stroke="var(--border-control)"
                    strokeWidth="1.2"
                    strokeDasharray="240"
                    strokeDashoffset={(240 * (1 - leaderDraw)).toFixed(1)}
                  />
                  <text x="24" y="92" fill="var(--ink-primary)" fontSize="11" fontFamily="var(--font-mono)">
                    02 BEZEL / TRIM
                  </text>
                  <text x="24" y="106" fill="var(--ink-secondary)" fontSize="10" fontFamily="var(--font-sans)">
                    {meta.bezelNote}
                  </text>

                  {/* 03 Artwork */}
                  <polyline
                    points={`${(baseX + stepX * 2 + dims.w / 2 - 14).toFixed(1)},${(baseY + stepY * 2 + 40).toFixed(1)} 565,332 648,332`}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="1.3"
                    strokeDasharray="240"
                    strokeDashoffset={(240 * (1 - leaderDraw)).toFixed(1)}
                  />
                  <text x="518" y="352" fill="var(--accent)" fontSize="11" fontFamily="var(--font-mono)">
                    03 ARTWORK PLATE
                  </text>
                  <text x="518" y="367" fill="var(--ink-secondary)" fontSize="10" fontFamily="var(--font-sans)">
                    Cover / Contain crop fit
                  </text>

                  {/* 04 Glass */}
                  <polyline
                    points={`${(baseX + stepX * 3 + dims.w / 2 - 6).toFixed(1)},${(baseY + stepY * 3 - 45).toFixed(1)} 565,78 648,78`}
                    fill="none"
                    stroke="var(--border-control)"
                    strokeWidth="1.2"
                    strokeDasharray="240"
                    strokeDashoffset={(240 * (1 - leaderDraw)).toFixed(1)}
                  />
                  <text x="518" y="64" fill="var(--ink-primary)" fontSize="11" fontFamily="var(--font-mono)">
                    04 OPTICAL SHEEN
                  </text>
                  <text x="518" y="96" fill="var(--ink-secondary)" fontSize="10" fontFamily="var(--font-sans)">
                    PBR reflection & chamfer
                  </text>
                </g>
              </svg>
            </div>
          </div>

          {/* Right: Interactive Frame Selector, Swatches, and Manual Explode Control */}
          <div className="order-1 flex flex-col gap-5 lg:order-2 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-num text-xs font-medium text-[var(--accent)]">
                ACT 03 / 05
              </span>
              {manualMode && (
                <button
                  type="button"
                  onClick={() => {
                    manualOverrideRef.current = false;
                    setManualMode(false);
                  }}
                  className="rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)]"
                >
                  Resume scroll sync
                </button>
              )}
            </div>

            <div>
              <h2 className="text-[clamp(1.75rem,3.3vw,2.6rem)] font-semibold leading-[1.08] tracking-tight text-[var(--ink-primary)]">
                8 physical 3D casings built layer by layer.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {meta.spec} Scroll to separate and snap the physical layers together, or switch
                casings and finish colors below.
              </p>
            </div>

            {/* Interactive 8-Frame Selector */}
            <div
              className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-2"
              role="radiogroup"
              aria-label="Physical 3D frame blueprints"
            >
              {FRAME_BLUEPRINTS.map((frame) => {
                const isActive = frame.id === activeFrame;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => handleSelectFrame(frame.id)}
                    className={`min-h-11 rounded-[var(--radius-control)] border px-3 py-1.5 text-left text-xs font-medium transition-colors sm:min-h-9 ${
                      isActive
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--border-control)] hover:bg-[var(--bg-surface-muted)]'
                    }`}
                  >
                    {frame.name}
                  </button>
                );
              })}
            </div>

            {/* Finish Swatch + Explode Controls */}
            <div className="space-y-3 rounded-[var(--radius-panel)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--ink-primary)]">
                  Chassis Finish: <span className="text-[var(--ink-secondary)]">{swatch.label}</span>
                </span>
                <div className="flex items-center gap-2" role="radiogroup" aria-label="Chassis finish color">
                  {FINISH_SWATCHES.map((sw) => {
                    const selected = sw.id === swatch.id;
                    return (
                      <button
                        key={sw.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={`Select ${sw.label} chassis finish`}
                        onClick={() => setSwatch(sw)}
                        className={`h-7 w-7 rounded-full border-2 transition-transform ${
                          selected ? 'scale-110 border-[var(--accent)]' : 'border-[var(--border-control)]'
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[var(--border-subtle)] pt-3">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label htmlFor="explode-depth-slider" className="text-xs font-medium text-[var(--ink-primary)]">
                    Layer Separation
                  </label>
                  <button
                    type="button"
                    onClick={() => animateExplodeTo(explode > 0.5 ? 0 : 1)}
                    className="font-mono-num text-[11px] font-medium text-[var(--accent)] hover:underline"
                  >
                    {explode > 0.5 ? 'Snap Assembled' : 'Explode Layers'}
                  </button>
                </div>
                <input
                  id="explode-depth-slider"
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(explode * 100)}
                  onChange={(e) => {
                    manualOverrideRef.current = true;
                    setManualMode(true);
                    setExplode(Number(e.target.value) / 100);
                  }}
                  className="vitrine-range w-full"
                />
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={handleOpenFrameInStudio}
                className="inline-flex min-h-11 items-center rounded-[var(--radius-control)] bg-[var(--ink-primary)] px-4 text-xs font-semibold text-[var(--bg-canvas)] hover:opacity-90"
              >
                Open {meta.name} in Studio
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
