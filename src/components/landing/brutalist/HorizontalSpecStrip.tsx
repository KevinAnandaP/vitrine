import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ToolId } from '../../../types/studio.ts';

interface HorizontalSpecStripProps {
  onOpenStudio: (tool?: ToolId) => void;
}

interface SpecPanelData {
  index: string;
  metric: string;
  unit: string;
  title: string;
  formula: string;
  detail: string;
  cta: string;
  tool: ToolId;
  items: string[];
}

const PANELS: SpecPanelData[] = [
  {
    index: '01',
    metric: '09',
    unit: 'LAYOUTS',
    title: 'Parametric spatial matrices',
    formula: 'x = R cos(theta) / y = A sin(2*theta)',
    detail:
      'Every frame coordinate derives from deterministic orbital math. Switch formations at runtime or layer float, breathe, and sway.',
    cta: 'LOAD LAYOUT TOOL',
    tool: 'layout',
    items: ['CAROUSEL DRUM', 'ORBIT WAVE', 'HELIX RIBBON', 'CASCADE FALL', 'SPHERE CLUSTER', 'ACCORDION FOLD'],
  },
  {
    index: '02',
    metric: '08',
    unit: 'FRAMES',
    title: 'Physical 3D hardware shells',
    formula: 'bevel = 1.5mm / fit = COVER | CONTAIN',
    detail:
      'Wrap screenshots inside extruded alloy, acrylic glass, vinyl jackets, or gallery molding with custom hex chassis finishes.',
    cta: 'LOAD FRAME TOOL',
    tool: 'frame',
    items: ['GLASS SLAB', 'PHONE', 'BROWSER', 'TABLET', 'POLAROID', 'VINYL SLEEVE', 'FRAMED POSTER', 'FLAT PRINT'],
  },
  {
    index: '03',
    metric: '06',
    unit: 'CAMERAS',
    title: 'Keyframed dolly & orbit rigs',
    formula: 'fov = 38..44 / ease = CUBIC | LINEAR',
    detail:
      'Apply engineered camera sweeps in one click, lock a 360 degree turntable orbit, or capture custom Start and End angles from the viewport.',
    cta: 'LOAD CAMERA TOOL',
    tool: 'camera',
    items: ['HERO PUSH-IN', 'TURNTABLE ORBIT', 'CRANE REVEAL', 'DIAGONAL FLYBY', 'PENDULUM DRIFT', 'OVERHEAD TILT'],
  },
  {
    index: '04',
    metric: '60',
    unit: 'FPS MP4',
    title: 'Deterministic local encoding',
    formula: 'codec = AVC H.264 / fallback = WEBM',
    detail:
      'Frames step manually off-screen through WebCodecs and mp4-muxer at 720p or 1080p. Zero dropped frames, zero cloud upload queue.',
    cta: 'OPEN STUDIO TO EXPORT',
    tool: 'presets',
    items: ['1080P 60FPS', '720P 30FPS', 'ALPHA WEBM', 'AUDIO ENVELOPE', '16:9 / 9:16 / 1:1', 'EMBED IFRAME'],
  },
];

function RawPanelWireframe({ index }: { index: string }) {
  if (index === '01') {
    return (
      <svg viewBox="0 0 360 150" aria-hidden="true" className="h-auto w-full">
        <line x1="0" y1="75" x2="360" y2="75" stroke="var(--br-line)" strokeWidth="1" />
        <ellipse cx="180" cy="75" rx="145" ry="44" fill="none" stroke="var(--br-accent)" strokeWidth="1.4" strokeDasharray="6 4" />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          const x = 180 + Math.cos(a) * 130;
          const y = 75 + Math.sin(a) * 38;
          return (
            <rect
              key={i}
              x={x - 16}
              y={y - 24}
              width="32"
              height="48"
              fill="var(--br-bg)"
              stroke={i === 1 ? 'var(--br-accent)' : 'var(--br-ink)'}
              strokeWidth={i === 1 ? 2 : 1.2}
            />
          );
        })}
      </svg>
    );
  }
  if (index === '02') {
    return (
      <svg viewBox="0 0 360 150" aria-hidden="true" className="h-auto w-full">
        {[0, 1, 2, 3].map((layer) => (
          <rect
            key={layer}
            x={90 + layer * 30}
            y={46 - layer * 10}
            width="92"
            height="92"
            fill={layer === 0 ? 'var(--br-surface-alt)' : 'none'}
            stroke={layer === 2 ? 'var(--br-accent)' : 'var(--br-ink)'}
            strokeWidth={layer === 2 ? 2 : 1.2}
            strokeDasharray={layer === 3 ? '4 4' : undefined}
          />
        ))}
        <line x1="40" y1="138" x2="320" y2="16" stroke="var(--br-line-strong)" strokeWidth="1" />
      </svg>
    );
  }
  if (index === '03') {
    return (
      <svg viewBox="0 0 360 150" aria-hidden="true" className="h-auto w-full">
        <path d="M 30 120 Q 180 10 330 112" fill="none" stroke="var(--br-accent)" strokeWidth="2" />
        <polygon points="102,68 184,56 184,96" fill="var(--br-accent)" opacity="0.24" />
        <rect x="86" y="60" width="20" height="16" fill="var(--br-bg)" stroke="var(--br-ink)" strokeWidth="1.6" />
        <rect x="166" y="48" width="44" height="58" fill="none" stroke="var(--br-ink)" strokeWidth="1.6" />
        <line x1="30" y1="136" x2="330" y2="136" stroke="var(--br-line)" strokeWidth="1" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 360 150" aria-hidden="true" className="h-auto w-full">
      {Array.from({ length: 24 }, (_, i) => {
        const h = 16 + Math.abs(Math.sin(i * 0.65)) * 78;
        return (
          <rect
            key={i}
            x={16 + i * 14}
            y={75 - h / 2}
            width="8"
            height={h}
            fill={i < 16 ? 'var(--br-accent)' : 'var(--br-line-strong)'}
          />
        );
      })}
      <line x1="234" y1="10" x2="234" y2="140" stroke="var(--br-ink)" strokeWidth="2" />
    </svg>
  );
}

export function HorizontalSpecStrip({ onOpenStudio }: HorizontalSpecStripProps) {
  const wrapRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const counterRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const track = trackRef.current;
    if (!wrap || !track || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(wrap);

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const getShift = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const panels = gsap.utils.toArray<HTMLElement>('[data-spec-panel]');

      const tween = gsap.to(track, {
        x: () => -getShift(),
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top 56px',
          end: () => `+=${Math.max(1200, getShift() * 1.1)}`,
          scrub: 0.45,
          pin: true,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (counterRef.current) {
              const idx = Math.min(PANELS.length, Math.max(1, Math.floor(self.progress * PANELS.length) + 1));
              counterRef.current.textContent = `RAIL 0${idx} / 0${PANELS.length} // ${Math.round(self.progress * 100)}%`;
            }
          },
        },
      });

      // Skew + clip-path kinetic reveal on each panel wireframe as it slides into view
      panels.forEach((panel, i) => {
        if (i === 0) return;
        const wire = panel.querySelector('[data-spec-wire]');
        if (!wire) return;
        gsap.fromTo(
          wire,
          { clipPath: 'inset(0% 100% 0% 0%)', skewX: -8 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            skewX: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: panel,
              containerAnimation: tween,
              start: 'left 92%',
              end: 'left 45%',
              scrub: 0.4,
            },
          },
        );
      });
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section
      id="specs"
      ref={wrapRef}
      aria-label="Scroll-driven brutalist system specification rail"
      className="relative scroll-mt-14 border-t border-[var(--br-line)] bg-[var(--br-bg)]"
    >
      {/* Top persistent rail header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--br-line)] bg-[var(--br-surface)] px-4 py-3 sm:px-8">
        <span className="brutalist-mono text-[11px] uppercase text-[var(--br-ink)]">
          02 // HORIZONTAL SPEC MATRIX
        </span>
        <span ref={counterRef} className="brutalist-mono text-[11px] text-[var(--br-accent)]">
          RAIL 01 / 04 // 0%
        </span>
      </div>

      {/* Horizontal pinned rail on desktop (>= 1024px); clean vertical stack on mobile/tablet */}
      <div
        ref={trackRef}
        className="flex flex-col lg:w-max lg:flex-row lg:items-stretch"
      >
        {PANELS.map((panel) => (
          <article
            key={panel.index}
            data-spec-panel
            className="flex w-full flex-col justify-between border-b border-[var(--br-line)] bg-[var(--br-bg)] px-4 py-10 sm:px-8 lg:min-h-[calc(100dvh-7.5rem)] lg:w-[76vw] lg:max-w-[980px] lg:shrink-0 lg:border-r lg:border-b-0 lg:px-12 lg:py-12"
          >
            <div>
              <div className="flex items-start justify-between gap-4 border-b border-[var(--br-line)] pb-6">
                <div className="flex items-baseline gap-4">
                  <span className="brutalist-display text-[clamp(3.6rem,8vw,6.8rem)] text-[var(--br-accent)]">
                    {panel.metric}
                  </span>
                  <span className="brutalist-mono text-sm font-semibold tracking-wider text-[var(--br-ink)] sm:text-base">
                    {panel.unit}
                  </span>
                </div>
                <span className="brutalist-mono border border-[var(--br-line-strong)] px-2.5 py-1 text-[11px] text-[var(--br-ink-muted)]">
                  SPEC-{panel.index}
                </span>
              </div>

              <div className="mt-8 grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <h2 className="text-[clamp(1.6rem,3vw,2.5rem)] font-bold leading-[1.04] tracking-tight text-[var(--br-ink)]">
                    {panel.title}
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-[var(--br-ink-muted)] sm:text-base">
                    {panel.detail}
                  </p>
                  <code className="brutalist-mono mt-5 block border-l-2 border-[var(--br-accent)] pl-3 text-xs text-[var(--br-ink)]">
                    {panel.formula}
                  </code>
                </div>

                <div
                  data-spec-wire
                  className="border border-[var(--br-line)] bg-[var(--br-surface)] p-4 lg:col-span-6"
                >
                  <RawPanelWireframe index={panel.index} />
                </div>
              </div>
            </div>

            <div className="mt-10 flex flex-col gap-5 border-t border-[var(--br-line)] pt-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {panel.items.map((item) => (
                  <span
                    key={item}
                    className="brutalist-mono border border-[var(--br-line)] bg-[var(--br-surface)] px-2 py-1 text-[10px] text-[var(--br-ink-muted)]"
                  >
                    {item}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onOpenStudio(panel.tool)}
                className="brutalist-btn-ghost brutalist-mono min-h-11 shrink-0 px-5 text-xs uppercase"
              >
                {panel.cta}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
