import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ThemeMode, ToolId } from '../../../types/studio.ts';
import { HeroPreviewCanvas } from '../HeroPreviewCanvas.tsx';

interface ApertureHeroActProps {
  theme: ThemeMode;
  onOpenStudio: (tool?: ToolId) => void;
}

const DEGREE_TICKS = Array.from({ length: 25 }, (_, i) => (i - 12) * 5);

export function ApertureHeroAct({ theme, onOpenStudio }: ApertureHeroActProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageShellRef = useRef<HTMLDivElement | null>(null);
  const introCopyRef = useRef<HTMLDivElement | null>(null);
  const apertureSvgRef = useRef<SVGSVGElement | null>(null);
  const apertureReadoutRef = useRef<HTMLSpanElement | null>(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(section);

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Mount entrance for title block (strictly isolated on [data-hero-enter] nodes)
      gsap.from('[data-hero-enter]', {
        y: 18,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
      const svg = apertureSvgRef.current;
      const bladeTL = svg?.querySelector('[data-aperture-blade="tl"]');
      const bladeTR = svg?.querySelector('[data-aperture-blade="tr"]');
      const bladeBL = svg?.querySelector('[data-aperture-blade="bl"]');
      const bladeBR = svg?.querySelector('[data-aperture-blade="br"]');
      const rulerTop = svg?.querySelector('[data-ruler-top]');
      const rulerBottom = svg?.querySelector('[data-ruler-bottom]');
      const ring = svg?.querySelector('[data-aperture-ring]');
      const crosshair = svg?.querySelector('[data-aperture-crosshair]');

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: isDesktop ? '+=115%' : 'bottom top',
          scrub: 0.55,
          pin: isDesktop,
          anticipatePin: isDesktop ? 1 : 0,
          onUpdate: (self) => {
            scrollProgressRef.current = self.progress;
            if (apertureReadoutRef.current) {
              const pct = Math.round(self.progress * 100);
              const deg = Math.round(self.progress * 42);
              apertureReadoutRef.current.textContent = `APERTURE ${String(pct).padStart(3, '0')}% / ORBIT +${String(deg).padStart(2, '0')}°`;
            }
          },
        },
      });

      // 4 SVG aperture blades open diagonally outward on scroll, reverse cleanly on scroll-up
      if (bladeTL) tl.fromTo(bladeTL, { x: 0, y: 0 }, { x: -34, y: -24 }, 0);
      if (bladeTR) tl.fromTo(bladeTR, { x: 0, y: 0 }, { x: 34, y: -24 }, 0);
      if (bladeBL) tl.fromTo(bladeBL, { x: 0, y: 0 }, { x: -34, y: 24 }, 0);
      if (bladeBR) tl.fromTo(bladeBR, { x: 0, y: 0 }, { x: 34, y: 24 }, 0);

      // Dual degree rulers glide in opposing parallax
      if (rulerTop) tl.fromTo(rulerTop, { x: 0 }, { x: -90 }, 0);
      if (rulerBottom) tl.fromTo(rulerBottom, { x: 0 }, { x: 90 }, 0);

      // Optical ring expands and rotates like a cinema lens focus barrel
      if (ring) {
        tl.fromTo(
          ring,
          { scale: 0.94, rotation: 0, opacity: 0.65, transformOrigin: '50% 50%' },
          { scale: 1.32, rotation: 48, opacity: 0.14, transformOrigin: '50% 50%' },
          0,
        );
      }
      if (crosshair) {
        tl.fromTo(
          crosshair,
          { scale: 1, opacity: 0.48, transformOrigin: '50% 50%' },
          { scale: 1.18, opacity: 0.08, transformOrigin: '50% 50%' },
          0,
        );
      }

      // Stage shell expands slightly into focus while desktop hero headline gently lifts
      if (stageShellRef.current) {
        tl.fromTo(
          stageShellRef.current,
          { scale: 0.98 },
          { scale: 1.02 },
          0,
        );
      }
      if (introCopyRef.current && isDesktop) {
        tl.fromTo(
          introCopyRef.current,
          { y: 0, opacity: 1 },
          { y: -26, opacity: 0.18 },
          0.15,
        );
      }
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Vitrine optical stage hero"
      className="relative mx-auto flex min-h-[calc(100dvh-4rem)] max-w-7xl flex-col justify-between px-4 pt-6 pb-8 sm:px-6 lg:px-8"
    >
      {/* Top headline + CTA bar: crisp architectural framing above the live optical stage */}
      <div
        ref={introCopyRef}
        className="relative z-10 grid items-end gap-5 pb-5 lg:grid-cols-12 lg:gap-8"
      >
        <div className="lg:col-span-7">
          <h1
            data-hero-enter
            className="text-[clamp(2.1rem,4.6vw,3.85rem)] font-semibold leading-[1.03] tracking-tight text-[var(--ink-primary)]"
          >
            Turn static screenshots into 3D showcase videos.
          </h1>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5 lg:items-end lg:text-right">
          <p
            data-hero-enter
            className="max-w-md text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base"
          >
            Stage real designs inside physical 3D frames, drive camera paths and audio reactivity,
            and export frame-accurate MP4 clips locally in your browser.
          </p>

          <div data-hero-enter className="flex flex-wrap items-center gap-2.5 lg:justify-end">
            <button
              type="button"
              onClick={() => onOpenStudio()}
              className="inline-flex min-h-11 items-center rounded-[var(--radius-control)] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
            >
              Open Studio
            </button>
            <a
              href="#choreography"
              className="inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)]"
            >
              Operate Stage
            </a>
          </div>
        </div>
      </div>

      {/* Main Kinetic Optical Stage: WebGL 3D cards + Custom GLSL shader + Living Aperture SVG */}
      <div className="relative flex-1">
        <div
          ref={stageShellRef}
          className="relative h-[54dvh] min-h-[340px] w-full sm:h-[58dvh] lg:h-[63dvh]"
        >
          <HeroPreviewCanvas theme={theme} scrollProgressRef={scrollProgressRef} fullStage />

          {/* Living Optical Viewfinder & Aperture SVG Overlay */}
          <svg
            ref={apertureSvgRef}
            viewBox="0 0 1200 640"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            {/* Top calibrated optical degree ruler */}
            <g data-ruler-top>
              <line
                x1="140"
                y1="20"
                x2="1060"
                y2="20"
                stroke="var(--border-control)"
                strokeWidth="1"
                opacity="0.55"
              />
              {DEGREE_TICKS.map((deg, idx) => {
                const x = 180 + idx * 35;
                const major = deg % 15 === 0;
                return (
                  <g key={`top-${deg}`}>
                    <line
                      x1={x}
                      y1={major ? 12 : 16}
                      x2={x}
                      y2={24}
                      stroke={deg === 0 ? 'var(--accent)' : 'var(--ink-secondary)'}
                      strokeWidth={deg === 0 ? 1.8 : 1}
                      opacity={major ? 0.7 : 0.35}
                    />
                  </g>
                );
              })}
            </g>

            {/* Bottom calibrated ruler sliding in opposing parallax */}
            <g data-ruler-bottom>
              {DEGREE_TICKS.map((deg, idx) => {
                const x = 180 + idx * 35;
                const major = deg % 15 === 0;
                return (
                  <line
                    key={`bot-${deg}`}
                    x1={x}
                    y1={618}
                    x2={x}
                    y2={major ? 628 : 624}
                    stroke={deg === 0 ? 'var(--accent)' : 'var(--ink-secondary)'}
                    strokeWidth={deg === 0 ? 1.8 : 1}
                    opacity={major ? 0.65 : 0.3}
                  />
                );
              })}
            </g>

            {/* Rotating focus barrel aperture ring */}
            <g data-aperture-ring opacity="0.65">
              <circle
                cx="600"
                cy="320"
                r="210"
                fill="none"
                stroke="var(--border-control)"
                strokeWidth="1.2"
                strokeDasharray="10 14"
              />
              <circle
                cx="600"
                cy="320"
                r="176"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.2"
                strokeDasharray="44 190"
                opacity="0.7"
              />
            </g>

            {/* Subtle optical crosshair */}
            <g data-aperture-crosshair opacity="0.45">
              <line x1="582" y1="320" x2="618" y2="320" stroke="var(--accent)" strokeWidth="1.2" />
              <line x1="600" y1="302" x2="600" y2="338" stroke="var(--accent)" strokeWidth="1.2" />
            </g>

            {/* 4 Articulated Corner Shutter Blades */}
            <g data-aperture-blade="tl">
              <path
                d="M16 74 L16 16 L74 16"
                fill="none"
                stroke="var(--ink-primary)"
                strokeWidth="2.4"
                strokeLinecap="square"
              />
              <path
                d="M28 52 L28 28 L52 28"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.4"
              />
            </g>
            <g data-aperture-blade="tr">
              <path
                d="M1126 16 L1184 16 L1184 74"
                fill="none"
                stroke="var(--ink-primary)"
                strokeWidth="2.4"
                strokeLinecap="square"
              />
              <path
                d="M1148 28 L1172 28 L1172 52"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.4"
              />
            </g>
            <g data-aperture-blade="bl">
              <path
                d="M16 566 L16 624 L74 624"
                fill="none"
                stroke="var(--ink-primary)"
                strokeWidth="2.4"
                strokeLinecap="square"
              />
              <path
                d="M28 588 L28 612 L52 612"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.4"
              />
            </g>
            <g data-aperture-blade="br">
              <path
                d="M1126 624 L1184 624 L1184 566"
                fill="none"
                stroke="var(--ink-primary)"
                strokeWidth="2.4"
                strokeLinecap="square"
              />
              <path
                d="M1148 612 L1172 612 L1172 588"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.4"
              />
            </g>
          </svg>

          {/* Top-left live optical telemetry pill */}
          <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 px-2.5 py-1 sm:top-5 sm:left-6">
            <span
              ref={apertureReadoutRef}
              className="font-mono-num text-[11px] font-medium text-[var(--ink-primary)]"
            >
              APERTURE 000% / ORBIT +00°
            </span>
          </div>

          {/* Top-right drag hint */}
          <div className="pointer-events-none absolute top-4 right-4 hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 px-2.5 py-1 sm:top-5 sm:right-6 sm:block">
            <span className="text-[11px] font-medium text-[var(--ink-secondary)]">
              Drag 3D stage or scroll to open aperture
            </span>
          </div>
        </div>
      </div>

      {/* Subtle bottom strip */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
        <span>Runs locally in your browser. No account or server upload required.</span>
        <span className="font-mono-num">ACT 01 / 05</span>
      </div>
    </section>
  );
}
