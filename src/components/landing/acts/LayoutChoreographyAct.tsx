import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { evaluateCardTransform } from '../../../engine/layouts.ts';
import { useStudioStore } from '../../../store/useStudioStore.ts';
import type { LayoutParams, LayoutPresetId, ToolId } from '../../../types/studio.ts';

interface LayoutChoreographyActProps {
  onOpenStudio: (tool?: ToolId) => void;
}

interface LayoutMeta {
  id: LayoutPresetId;
  name: string;
  formula: string;
  summary: string;
}

const ALL_LAYOUTS: LayoutMeta[] = [
  {
    id: 'carousel-drum',
    name: 'Carousel Drum',
    formula: 'x = R cos(theta), z = R sin(theta)',
    summary: 'Cylindrical ring facing outward, built for continuous showcase reels.',
  },
  {
    id: 'orbit-wave',
    name: 'Orbit Wave',
    formula: 'y = A sin(2*theta), bank = dz/dtheta',
    summary: 'Inclined ellipse with sinusoidal vertical wave and gentle banking.',
  },
  {
    id: 'helix-ribbon',
    name: 'Helix Ribbon',
    formula: 'y = strand(i) + H cos(theta)',
    summary: 'Dual-strand vertical wave twisting smoothly around a central axis.',
  },
  {
    id: 'cascade-fall',
    name: 'Cascade Fall',
    formula: 'p(u) = diag(u) + depthStagger(i)',
    summary: 'Diagonal waterfall sweep with smooth depth stagger across the frame.',
  },
  {
    id: 'accordion-fold',
    name: 'Accordion Fold',
    formula: 'rotY = (-1)^i * foldAngle(t)',
    summary: 'Rhythmic hinged screen wall breathing open and closed in unison.',
  },
  {
    id: 'sphere-cluster',
    name: 'Sphere Cluster',
    formula: 'phi = goldenAngle * i, r = R',
    summary: 'Fibonacci sphere distribution suited to larger multi-slide portfolios.',
  },
  {
    id: 'gallery-wall',
    name: 'Gallery Wall',
    formula: 'x = track(u), z = -curve(x^2)',
    summary: 'Curved exhibition track sliding across the frame with depth parallax.',
  },
  {
    id: 'deck-stack',
    name: 'Deck Stack',
    formula: 'slot = (i - t) mod N',
    summary: 'Overlapping card stack where the front slide swings cleanly to the back.',
  },
  {
    id: 'tilted-arc',
    name: 'Tilted Arc',
    formula: 'arc = R * angle(u), pitch = tilt',
    summary: 'Wide curved amphitheater arc panning steadily across the viewer.',
  },
];

// 6 flagship formations choreographed sequentially on scroll
const SCROLL_SEQUENCE: LayoutPresetId[] = [
  'carousel-drum',
  'orbit-wave',
  'helix-ribbon',
  'cascade-fall',
  'accordion-fold',
  'sphere-cluster',
];

const SVG_LAYOUT_PARAMS: LayoutParams = {
  speed: 1,
  tilt: 8,
  cardScale: 0.94,
  radius: 3.1,
  spread: 0.72,
  ambientMotion: 'none',
  motionIntensity: 0,
};

interface ProjectedCard {
  index: number;
  cx: number;
  cy: number;
  z: number;
  scaleX: number;
  scaleY: number;
  rotDeg: number;
  opacity: number;
  rawX: number;
  rawY: number;
  rawZ: number;
}

const CARD_COUNT = 6;
const VIEW_W = 720;
const VIEW_H = 440;

function projectPoint(x: number, y: number, z: number) {
  const camZ = 9.2;
  const fov = 560;
  const dz = Math.max(2.2, camZ - z);
  const persp = fov / dz;
  return {
    sx: VIEW_W * 0.5 + x * persp * 0.95,
    sy: VIEW_H * 0.5 - y * persp * 0.95,
    scale: persp / 65,
  };
}

function sampleCards(
  layoutA: LayoutPresetId,
  layoutB: LayoutPresetId,
  blend: number,
  phase: number,
): { cards: ProjectedCard[]; railPath: string } {
  const easeBlend = blend * blend * (3 - 2 * blend);
  const cards: ProjectedCard[] = [];

  for (let i = 0; i < CARD_COUNT; i += 1) {
    const a = evaluateCardTransform(layoutA, i, CARD_COUNT, phase, SVG_LAYOUT_PARAMS);
    const b =
      easeBlend > 0.001 && layoutA !== layoutB
        ? evaluateCardTransform(layoutB, i, CARD_COUNT, phase, SVG_LAYOUT_PARAMS)
        : a;

    const x = a.position[0] + (b.position[0] - a.position[0]) * easeBlend;
    const y = a.position[1] + (b.position[1] - a.position[1]) * easeBlend;
    const z = a.position[2] + (b.position[2] - a.position[2]) * easeBlend;
    const rotY = a.rotation[1] + (b.rotation[1] - a.rotation[1]) * easeBlend;
    const rotZ = a.rotation[2] + (b.rotation[2] - a.rotation[2]) * easeBlend;
    const s = a.scale + (b.scale - a.scale) * easeBlend;

    const p = projectPoint(x, y, z);
    const cosY = Math.max(0.32, Math.abs(Math.cos(rotY)));
    const depthAlpha = Math.max(0.42, Math.min(1, 0.52 + (z + 3.4) / 6.2));

    cards.push({
      index: i,
      cx: p.sx,
      cy: p.sy,
      z,
      scaleX: p.scale * s * cosY,
      scaleY: p.scale * s,
      rotDeg: (-rotZ * 180) / Math.PI,
      opacity: depthAlpha,
      rawX: x,
      rawY: y,
      rawZ: z,
    });
  }

  // Sort back-to-front so nearer SVG cards naturally overlap farther ones
  cards.sort((m, n) => m.z - n.z);

  // Sample trajectory rail along card 0's path for visual clarity
  const railSamples = 32;
  const pts: string[] = [];
  for (let step = 0; step <= railSamples; step += 1) {
    const u = step / railSamples;
    const a = evaluateCardTransform(layoutA, 0, CARD_COUNT, u, SVG_LAYOUT_PARAMS);
    const b =
      easeBlend > 0.001 && layoutA !== layoutB
        ? evaluateCardTransform(layoutB, 0, CARD_COUNT, u, SVG_LAYOUT_PARAMS)
        : a;
    const x = a.position[0] + (b.position[0] - a.position[0]) * easeBlend;
    const y = a.position[1] + (b.position[1] - a.position[1]) * easeBlend;
    const z = a.position[2] + (b.position[2] - a.position[2]) * easeBlend;
    const p = projectPoint(x, y, z);
    pts.push(`${step === 0 ? 'M' : 'L'} ${p.sx.toFixed(1)} ${p.sy.toFixed(1)}`);
  }

  return { cards, railPath: pts.join(' ') };
}

export function LayoutChoreographyAct({ onOpenStudio }: LayoutChoreographyActProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const manualOverrideRef = useRef(false);
  const morphTweenRef = useRef<gsap.core.Tween | null>(null);
  const stateRef = useRef<{
    layoutA: LayoutPresetId;
    layoutB: LayoutPresetId;
    blend: number;
    phase: number;
  }>({
    layoutA: 'carousel-drum',
    layoutB: 'carousel-drum',
    blend: 0,
    phase: 0.08,
  });

  const [activeLayout, setActiveLayout] = useState<LayoutPresetId>('carousel-drum');
  const [manualMode, setManualMode] = useState(false);
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [renderData, setRenderData] = useState(() =>
    sampleCards('carousel-drum', 'carousel-drum', 0, 0.08),
  );

  const commitFrame = useCallback(() => {
    const s = stateRef.current;
    setRenderData(sampleCards(s.layoutA, s.layoutB, s.blend, s.phase));
  }, []);

  const selectFormation = useCallback(
    (nextLayout: LayoutPresetId) => {
      manualOverrideRef.current = true;
      setManualMode(true);
      const fromLayout =
        stateRef.current.blend > 0.5 ? stateRef.current.layoutB : stateRef.current.layoutA;
      setActiveLayout(nextLayout);

      morphTweenRef.current?.kill();
      const proxy = { blend: 0, phaseStart: stateRef.current.phase };
      stateRef.current.layoutA = fromLayout;
      stateRef.current.layoutB = nextLayout;
      stateRef.current.blend = 0;

      morphTweenRef.current = gsap.to(proxy, {
        blend: 1,
        duration: 0.65,
        ease: 'power3.out',
        onUpdate: () => {
          stateRef.current.blend = proxy.blend;
          stateRef.current.phase = (proxy.phaseStart + proxy.blend * 0.14) % 1;
          commitFrame();
        },
        onComplete: () => {
          stateRef.current.layoutA = nextLayout;
          stateRef.current.layoutB = nextLayout;
          stateRef.current.blend = 0;
          commitFrame();
        },
      });
    },
    [commitFrame],
  );

  const resumeScrollSync = useCallback(() => {
    manualOverrideRef.current = false;
    setManualMode(false);
  }, []);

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
          end: isDesktop ? '+=230%' : 'bottom 35%',
          scrub: 0.45,
          pin: isDesktop,
          anticipatePin: isDesktop ? 1 : 0,
          onUpdate: (self) => {
            if (manualOverrideRef.current) return;
            const totalSegs = SCROLL_SEQUENCE.length - 1;
            const scaled = self.progress * totalSegs;
            const segIdx = Math.min(totalSegs - 1, Math.floor(scaled));
            const localBlend = Math.min(1, Math.max(0, scaled - segIdx));
            const layA = SCROLL_SEQUENCE[segIdx] ?? 'carousel-drum';
            const layB = SCROLL_SEQUENCE[segIdx + 1] ?? layA;

            stateRef.current.layoutA = layA;
            stateRef.current.layoutB = layB;
            stateRef.current.blend = localBlend;
            stateRef.current.phase = (0.08 + self.progress * 1.45) % 1;

            const nearest = localBlend >= 0.5 ? layB : layA;
            setActiveLayout((prev) => (prev === nearest ? prev : nearest));
            commitFrame();
          },
        },
      });
    });

    return () => {
      morphTweenRef.current?.kill();
      mm.revert();
    };
  }, [commitFrame]);

  const activeMeta = ALL_LAYOUTS.find((l) => l.id === activeLayout) ?? ALL_LAYOUTS[0]!;
  const focusedCard =
    hoveredCard !== null
      ? renderData.cards.find((c) => c.index === hoveredCard) ?? renderData.cards[renderData.cards.length - 1]
      : renderData.cards[renderData.cards.length - 1];

  const handleOpenInStudio = () => {
    useStudioStore.getState().setLayoutPreset(activeLayout);
    onOpenStudio('layout');
  };

  return (
    <section
      id="choreography"
      ref={sectionRef}
      aria-label="Scroll-driven parametric layout choreography"
      className="scroll-mt-16 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
    >
      <div className="mx-auto flex min-h-dvh max-w-7xl flex-col justify-center px-4 pt-20 pb-8 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left control column */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-num text-xs font-medium text-[var(--accent)]">
                ACT 02 / 05
              </span>
              {manualMode && (
                <button
                  type="button"
                  onClick={resumeScrollSync}
                  className="rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)]"
                >
                  Resume scroll sync
                </button>
              )}
            </div>

            <div>
              <h2 className="text-[clamp(1.75rem,3.3vw,2.6rem)] font-semibold leading-[1.08] tracking-tight text-[var(--ink-primary)]">
                9 parametric formations driven by math.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Scroll to watch the 6 cards morph through Vitrine&apos;s real 3D layout engine, or
                click any formation below to trigger an immediate transition.
              </p>
            </div>

            {/* Active formation telemetry box */}
            <div className="rounded-[var(--radius-panel)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                  {activeMeta.name}
                </h3>
                <span className="font-mono-num text-[11px] text-[var(--ink-secondary)]">
                  {ALL_LAYOUTS.findIndex((l) => l.id === activeMeta.id) + 1} / 9
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {activeMeta.summary}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
                <code className="font-mono-num text-[11px] text-[var(--ink-primary)]">
                  {activeMeta.formula}
                </code>
                {focusedCard && (
                  <span className="font-mono-num text-[10px] text-[var(--accent)]">
                    CARD 0{focusedCard.index + 1} ({focusedCard.rawX.toFixed(1)},{' '}
                    {focusedCard.rawY.toFixed(1)}, {focusedCard.rawZ.toFixed(1)})
                  </span>
                )}
              </div>
            </div>

            {/* Interactive 9-layout switcher */}
            <div
              className="grid grid-cols-3 gap-1.5"
              role="radiogroup"
              aria-label="Interactive layout formations"
            >
              {ALL_LAYOUTS.map((item) => {
                const isActive = item.id === activeLayout;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => selectFormation(item.id)}
                    className={`min-h-11 rounded-[var(--radius-control)] border px-2 py-1.5 text-left text-xs font-medium transition-colors sm:min-h-9 ${
                      isActive
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--border-control)] hover:bg-[var(--bg-surface-muted)]'
                    }`}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleOpenInStudio}
                className="inline-flex min-h-11 items-center rounded-[var(--radius-control)] bg-[var(--ink-primary)] px-4 text-xs font-semibold text-[var(--bg-canvas)] hover:opacity-90"
              >
                Open {activeMeta.name} in Studio
              </button>
              <span className="text-xs text-[var(--ink-secondary)]">
                Hover any SVG card to inspect coordinates
              </span>
            </div>
          </div>

          {/* Right interactive living 3D-projected SVG machine */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-[var(--radius-panel)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:p-4">
              <div className="mb-2 flex items-center justify-between text-[11px] text-[var(--ink-secondary)]">
                <span className="font-mono-num">VECTOR PROJECTION ENGINE</span>
                <span className="font-mono-num text-[var(--accent)]">
                  {manualMode ? 'MANUAL LOCK' : 'SCROLL CHOREOGRAPHY'}
                </span>
              </div>

              <svg
                viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
                role="img"
                aria-label={`Interactive SVG diagram of ${activeMeta.name} 3D formation`}
                className="h-auto w-full select-none"
              >
                {/* Perspective floor ellipse and cross-axis */}
                <ellipse
                  cx={VIEW_W / 2}
                  cy={VIEW_H * 0.78}
                  rx="240"
                  ry="42"
                  fill="none"
                  stroke="var(--border-subtle)"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
                <line
                  x1="60"
                  y1={VIEW_H / 2}
                  x2={VIEW_W - 60}
                  y2={VIEW_H / 2}
                  stroke="var(--border-subtle)"
                  strokeWidth="1"
                  opacity="0.65"
                />
                <line
                  x1={VIEW_W / 2}
                  y1="44"
                  x2={VIEW_W / 2}
                  y2={VIEW_H - 44}
                  stroke="var(--border-subtle)"
                  strokeWidth="1"
                  opacity="0.65"
                />

                {/* Live mathematical orbital trajectory path */}
                <path
                  d={renderData.railPath}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.6"
                  strokeDasharray="6 6"
                  opacity="0.6"
                />

                {/* Depth-sorted projected SVG slide cards */}
                {renderData.cards.map((card) => {
                  const isFocused = hoveredCard === card.index;
                  const cardW = 92;
                  const cardH = 122;
                  return (
                    <g
                      key={card.index}
                      transform={`translate(${card.cx.toFixed(1)} ${card.cy.toFixed(1)}) rotate(${card.rotDeg.toFixed(1)}) scale(${card.scaleX.toFixed(3)} ${card.scaleY.toFixed(3)})`}
                      opacity={isFocused ? 1 : card.opacity}
                      onPointerEnter={() => setHoveredCard(card.index)}
                      onPointerLeave={() => setHoveredCard(null)}
                      onClick={() => setHoveredCard(card.index)}
                      className="cursor-pointer"
                    >
                      {/* Drop contact hairline */}
                      <rect
                        x={-cardW / 2 + 4}
                        y={-cardH / 2 + 6}
                        width={cardW}
                        height={cardH}
                        rx="8"
                        fill="var(--ink-primary)"
                        opacity="0.08"
                      />
                      {/* Physical card body */}
                      <rect
                        x={-cardW / 2}
                        y={-cardH / 2}
                        width={cardW}
                        height={cardH}
                        rx="8"
                        fill="var(--bg-canvas)"
                        stroke={isFocused ? 'var(--accent)' : 'var(--ink-primary)'}
                        strokeWidth={isFocused ? 2.4 : 1.5}
                      />
                      {/* Inner editorial mini-composition */}
                      <rect
                        x={-cardW / 2 + 8}
                        y={-cardH / 2 + 10}
                        width={cardW - 16}
                        height={cardH * 0.54}
                        rx="4"
                        fill={card.index % 2 === 0 ? 'var(--bg-surface-muted)' : 'var(--bg-surface)'}
                        stroke="var(--border-subtle)"
                        strokeWidth="1"
                      />
                      {card.index % 3 === 0 && (
                        <circle
                          cx="0"
                          cy={-16}
                          r="16"
                          fill="var(--accent)"
                          opacity={isFocused ? 0.95 : 0.78}
                        />
                      )}
                      {card.index % 3 === 1 && (
                        <g>
                          <rect x="-22" y="-34" width="18" height="32" rx="2" fill="var(--ink-primary)" opacity="0.22" />
                          <rect x="2" y="-34" width="20" height="14" rx="2" fill="var(--accent)" opacity="0.78" />
                          <rect x="2" y="-16" width="20" height="14" rx="2" fill="var(--ink-primary)" opacity="0.16" />
                        </g>
                      )}
                      {card.index % 3 === 2 && (
                        <path
                          d="M-24 -6 Q0 -38 24 -6"
                          fill="none"
                          stroke="var(--accent)"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                      )}
                      {/* Card footer metadata lines */}
                      <line
                        x1={-cardW / 2 + 10}
                        y1="28"
                        x2={cardW / 2 - 22}
                        y2="28"
                        stroke="var(--ink-primary)"
                        strokeWidth="2.2"
                        opacity="0.7"
                      />
                      <line
                        x1={-cardW / 2 + 10}
                        y1="38"
                        x2={cardW / 2 - 36}
                        y2="38"
                        stroke="var(--ink-secondary)"
                        strokeWidth="1.4"
                        opacity="0.6"
                      />
                      <text
                        x={cardW / 2 - 10}
                        y={cardH / 2 - 10}
                        textAnchor="end"
                        fill={isFocused ? 'var(--accent)' : 'var(--ink-secondary)'}
                        fontSize="10"
                        fontFamily="var(--font-mono)"
                      >
                        0{card.index + 1}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
