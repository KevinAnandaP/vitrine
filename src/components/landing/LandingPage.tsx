import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useStudioStore } from '../../store/useStudioStore.ts';
import type { ThemeMode, ToolId } from '../../types/studio.ts';
import { CloseIcon, MenuIcon, MoonIcon, SunIcon } from '../ui/Icons.tsx';
import './brutalist/brutalist.css';
import { CommandConsole } from './brutalist/CommandConsole.tsx';
import { HorizontalSpecStrip } from './brutalist/HorizontalSpecStrip.tsx';
import { WireframeMatrixCanvas, type MatrixTelemetry } from './brutalist/WireframeMatrixCanvas.tsx';

interface LandingPageProps {
  onOpenStudio: (tool?: ToolId) => void;
}

const NAV_ITEMS = [
  { href: '#specs', label: 'SPECS' },
  { href: '#console', label: 'CONSOLE' },
  { href: '#launch', label: 'LAUNCH' },
];

const SHORTCUTS = [
  { k: 'DRAG', d: 'Orbit 3D stage' },
  { k: 'SCROLL', d: 'Zoom camera' },
  { k: 'RIGHT-DRAG', d: 'Pan stage target' },
  { k: 'SPACE', d: 'Play / pause' },
  { k: 'CTRL+Z', d: 'Undo change' },
  { k: 'ESC', d: 'Close panel' },
];

export function LandingPage({ onOpenStudio }: LandingPageProps) {
  // Brutalist workstation defaults to high-contrast dark matte (#090909) with full inverted light mode.
  const [brTheme, setBrTheme] = useState<ThemeMode>('dark');
  const [menuOpen, setMenuOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const cursorRef = useRef({ x: 0, y: 0 });
  const lastCursorRef = useRef({ x: 0, y: 0 });
  const velocityRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);
  const telemetryRef = useRef<MatrixTelemetry>({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    scroll: 0,
    tiltDeg: 0,
    depthZ: -2.4,
  });

  // DOM refs for zero-rerender 60fps telemetry readouts
  const readCursorRef = useRef<HTMLSpanElement | null>(null);
  const readTiltRef = useRef<HTMLSpanElement | null>(null);
  const readDepthRef = useRef<HTMLSpanElement | null>(null);
  const readVelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = brTheme;
  }, [brTheme]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  // Smooth scrolling (Lenis on desktop) + GSAP ScrollTrigger + telemetry loop
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    let lenis: Lenis | null = null;
    let rafLenis: ((time: number) => void) | null = null;

    if (!reduced && finePointer) {
      lenis = new Lenis({
        duration: 0.95,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      rafLenis = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(rafLenis);
      gsap.ticker.lagSmoothing(0);
    }

    const mm = gsap.matchMedia(root);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (progressBarRef.current) {
        gsap.fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.15,
            },
          },
        );
      }

      if (heroRef.current) {
        const proxy = { p: 0 };
        gsap.to(proxy, {
          p: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.25,
            onUpdate: (self) => {
              scrollRef.current = self.progress;
            },
          },
        });
      }
    });

    // Update live workstation telemetry rail directly in DOM without React re-renders
    let uiRaf = 0;
    const tickTelemetry = () => {
      const t = telemetryRef.current;
      if (readCursorRef.current) {
        readCursorRef.current.textContent = `${t.x >= 0 ? '+' : ''}${t.x.toFixed(2)} / ${t.y >= 0 ? '+' : ''}${t.y.toFixed(2)}`;
      }
      if (readTiltRef.current) {
        readTiltRef.current.textContent = `${t.tiltDeg >= 0 ? '+' : ''}${t.tiltDeg.toFixed(1)} DEG`;
      }
      if (readDepthRef.current) {
        readDepthRef.current.textContent = `${t.depthZ.toFixed(2)} M`;
      }
      if (readVelRef.current) {
        readVelRef.current.textContent = `${Math.hypot(t.vx, t.vy).toFixed(2)} U/S`;
      }
      uiRaf = window.requestAnimationFrame(tickTelemetry);
    };
    if (!reduced) {
      uiRaf = window.requestAnimationFrame(tickTelemetry);
    }

    const refreshId = window.requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      window.cancelAnimationFrame(uiRaf);
      window.cancelAnimationFrame(refreshId);
      mm.revert();
      if (rafLenis) gsap.ticker.remove(rafLenis);
      lenis?.destroy();
    };
  }, []);

  const handleToggleTheme = () => {
    const next: ThemeMode = brTheme === 'dark' ? 'light' : 'dark';
    setBrTheme(next);
    useStudioStore.getState().setTheme(next);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    const dx = nx - lastCursorRef.current.x;
    const dy = ny - lastCursorRef.current.y;
    velocityRef.current.x = Math.max(-2.5, Math.min(2.5, velocityRef.current.x + dx * 6));
    velocityRef.current.y = Math.max(-2.5, Math.min(2.5, velocityRef.current.y + dy * 6));
    lastCursorRef.current.x = nx;
    lastCursorRef.current.y = ny;
    cursorRef.current.x = nx;
    cursorRef.current.y = ny;
  };

  const handlePointerLeave = () => {
    cursorRef.current.x = 0;
    cursorRef.current.y = 0;
  };

  return (
    <div ref={rootRef} id="top" data-br-theme={brTheme} className="brutalist-root">
      {/* Hard-edged top workstation bar (zero blur, zero radius) */}
      <header className="sticky top-0 z-40 border-b border-[var(--br-line)] bg-[var(--br-bg)]">
        <div className="flex h-14 items-stretch justify-between">
          <a
            href="#top"
            className="brutalist-mono flex items-center border-r border-[var(--br-line)] px-4 text-xs font-bold tracking-widest text-[var(--br-ink)] sm:px-6"
          >
            VITRINE
            <span className="ml-2 text-[var(--br-accent)]">//3D</span>
          </a>

          <nav aria-label="Primary navigation" className="hidden items-stretch md:flex">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="brutalist-mono flex items-center border-l border-[var(--br-line)] px-5 text-[11px] font-semibold tracking-wider text-[var(--br-ink-muted)] transition-colors hover:bg-[var(--br-surface)] hover:text-[var(--br-ink)]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-stretch">
            <button
              type="button"
              aria-label={brTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={handleToggleTheme}
              className="flex min-w-12 items-center justify-center border-l border-[var(--br-line)] px-3 text-[var(--br-ink)] transition-colors hover:bg-[var(--br-surface)]"
            >
              {brTheme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>

            <button
              type="button"
              onClick={() => onOpenStudio()}
              className="brutalist-btn-primary brutalist-mono flex items-center px-4 text-[11px] uppercase tracking-wider sm:px-6"
            >
              Launch Studio
            </button>

            <button
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
              className="flex min-w-12 items-center justify-center border-l border-[var(--br-line)] text-[var(--br-ink)] md:hidden"
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {/* 2px signal vermilion scroll progress hairline */}
        <div
          ref={progressBarRef}
          aria-hidden="true"
          className="h-[2px] w-full origin-left scale-x-0 bg-[var(--br-accent)]"
        />

        {menuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[var(--br-line)] bg-[var(--br-surface)] md:hidden"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="brutalist-mono flex min-h-12 items-center border-b border-[var(--br-line)] px-4 text-xs font-semibold text-[var(--br-ink)] hover:bg-[var(--br-surface-alt)]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main>
        {/* ZONE 1: Full-viewport cursor-reactive WebGL spatial wireframe matrix hero */}
        <section
          ref={heroRef}
          aria-label="Vitrine brutalist wireframe workstation hero"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="relative grid min-h-[calc(100dvh-3.5rem)] grid-rows-[1fr_auto] border-b border-[var(--br-line)] lg:grid-cols-[1fr_280px] lg:grid-rows-1"
        >
          {/* Full-bleed WebGL wireframe field behind stark giant typography */}
          <div className="relative flex flex-col justify-between overflow-hidden px-4 py-8 sm:px-8 sm:py-10 lg:border-r lg:border-[var(--br-line)]">
            <div className="pointer-events-none absolute inset-0 z-0">
              <WireframeMatrixCanvas
                theme={brTheme}
                cursorRef={cursorRef}
                velocityRef={velocityRef}
                scrollRef={scrollRef}
                telemetryRef={telemetryRef}
              />
            </div>

            <div className="relative z-10 flex items-center justify-between gap-4">
              <span className="brutalist-mono border border-[var(--br-line-strong)] bg-[var(--br-bg)]/85 px-2.5 py-1 text-[11px] font-semibold text-[var(--br-accent)]">
                01 // SPATIAL MATRIX
              </span>
              <span className="brutalist-mono hidden text-[11px] text-[var(--br-ink-muted)] sm:block">
                LOCAL WEBCODECS READY
              </span>
            </div>

            <div className="relative z-10 my-10">
              <h1 className="brutalist-display text-[clamp(3.1rem,9.2vw,8.2rem)] text-[var(--br-ink)]">
                STAGE
                <br />
                MOTION
                <br />
                <span className="text-[var(--br-accent)]">EXPORT.</span>
              </h1>
              <p className="mt-6 max-w-lg border-l-2 border-[var(--br-accent)] bg-[var(--br-bg)]/80 py-1 pl-4 text-sm leading-relaxed text-[var(--br-ink-muted)] sm:text-base">
                Browser-native 3D showcase workstation. Drop screenshots onto physical frames, drive
                keyframed camera rigs, and encode 60 FPS MP4 clips with zero server uploads.
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenStudio()}
                className="brutalist-btn-primary brutalist-mono min-h-12 px-7 text-xs uppercase tracking-wider"
              >
                Launch Studio
              </button>
              <a
                href="#console"
                className="brutalist-btn-ghost brutalist-mono flex min-h-12 items-center bg-[var(--br-bg)]/85 px-6 text-xs uppercase tracking-wider"
              >
                Open Command Console
              </a>
            </div>
          </div>

          {/* Right flanking live spatial telemetry rail */}
          <aside className="grid grid-cols-2 divide-x divide-y divide-[var(--br-line)] border-t border-[var(--br-line)] bg-[var(--br-surface)] lg:flex lg:flex-col lg:divide-x-0 lg:border-t-0">
            <div className="flex flex-col justify-between p-4 lg:flex-1 lg:p-5">
              <span className="brutalist-mono text-[10px] text-[var(--br-ink-muted)]">
                CURSOR X / Y
              </span>
              <span
                ref={readCursorRef}
                className="brutalist-mono mt-2 text-lg font-bold text-[var(--br-ink)]"
              >
                +0.00 / +0.00
              </span>
            </div>

            <div className="flex flex-col justify-between p-4 lg:flex-1 lg:p-5">
              <span className="brutalist-mono text-[10px] text-[var(--br-ink-muted)]">
                MATRIX TILT
              </span>
              <span
                ref={readTiltRef}
                className="brutalist-mono mt-2 text-lg font-bold text-[var(--br-accent)]"
              >
                +0.0 DEG
              </span>
            </div>

            <div className="flex flex-col justify-between p-4 lg:flex-1 lg:p-5">
              <span className="brutalist-mono text-[10px] text-[var(--br-ink-muted)]">
                DEPTH Z
              </span>
              <span
                ref={readDepthRef}
                className="brutalist-mono mt-2 text-lg font-bold text-[var(--br-ink)]"
              >
                -2.40 M
              </span>
            </div>

            <div className="flex flex-col justify-between p-4 lg:flex-1 lg:p-5">
              <span className="brutalist-mono text-[10px] text-[var(--br-ink-muted)]">
                VELOCITY
              </span>
              <span
                ref={readVelRef}
                className="brutalist-mono mt-2 text-lg font-bold text-[var(--br-ink)]"
              >
                0.00 U/S
              </span>
            </div>

            <div className="col-span-2 flex flex-col justify-between bg-[var(--br-bg)] p-4 lg:p-5">
              <span className="brutalist-mono text-[10px] text-[var(--br-ink-muted)]">
                STORAGE / PRIVACY
              </span>
              <span className="brutalist-mono mt-1.5 text-xs font-semibold text-[var(--br-ink)]">
                INDEXEDDB LOCAL ONLY
              </span>
              <span className="mt-1 text-[11px] text-[var(--br-ink-muted)]">
                Zero cloud uploads. No login required.
              </span>
            </div>
          </aside>
        </section>

        {/* ZONE 2: Scroll-scrubbed horizontal brutalist specification rail */}
        <HorizontalSpecStrip onOpenStudio={onOpenStudio} />

        {/* ZONE 3: Functional workstation command console & live feature filter */}
        <CommandConsole onOpenStudio={onOpenStudio} />

        {/* ZONE 4: Edge-to-edge inverted brutalist launch band */}
        <section
          id="launch"
          aria-label="Open Vitrine Studio"
          className="scroll-mt-14 border-t border-[var(--br-line)] bg-[var(--br-inverted-bg)] text-[var(--br-inverted-ink)]"
        >
          <div className="grid lg:grid-cols-12">
            <div className="px-4 py-14 sm:px-8 sm:py-20 lg:col-span-8 lg:border-r lg:border-[var(--br-line-strong)]">
              <span className="brutalist-mono text-xs font-semibold text-[var(--br-accent)]">
                04 // READY TO RENDER
              </span>
              <h2 className="brutalist-display mt-3 text-[clamp(2.4rem,6vw,5.2rem)]">
                OPEN VITRINE
                <br />
                STUDIO.
              </h2>
              <p className="mt-5 max-w-md text-sm opacity-80 sm:text-base">
                Drop your screenshots, pick a formation, sweep the camera, and export frame-accurate
                MP4 clips right from this browser tab.
              </p>
            </div>

            <div className="flex flex-col justify-center gap-4 border-t border-[var(--br-line-strong)] px-4 py-10 sm:px-8 lg:col-span-4 lg:border-t-0">
              <button
                type="button"
                onClick={() => onOpenStudio()}
                className="brutalist-btn-primary brutalist-mono min-h-14 w-full px-6 text-sm uppercase tracking-wider"
              >
                Launch Studio
              </button>
              <a
                href="#top"
                className="brutalist-mono flex min-h-12 w-full items-center justify-center border border-current text-xs font-semibold uppercase tracking-wider opacity-85 hover:opacity-100"
              >
                Return to Matrix
              </a>
            </div>
          </div>

          {/* Single-row keyboard shortcut strip */}
          <div className="grid grid-cols-2 border-t border-[var(--br-line-strong)] sm:grid-cols-3 lg:grid-cols-6">
            {SHORTCUTS.map((s) => (
              <div
                key={s.k}
                className="border-r border-b border-[var(--br-line-strong)] px-4 py-3 last:border-r-0 lg:border-b-0"
              >
                <div className="brutalist-mono text-[11px] font-bold text-[var(--br-accent)]">
                  {s.k}
                </div>
                <div className="mt-0.5 text-[11px] opacity-80">{s.d}</div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--br-line)] bg-[var(--br-bg)] px-4 py-5 sm:px-8">
        <div className="flex flex-col gap-2 text-[11px] text-[var(--br-ink-muted)] sm:flex-row sm:items-center sm:justify-between">
          <span className="brutalist-mono font-semibold text-[var(--br-ink)]">
            VITRINE // LOCAL 3D SHOWCASE WORKSTATION
          </span>
          <span className="brutalist-mono">
            IMAGES &amp; AUDIO PROCESSED LOCALLY IN BROWSER
          </span>
        </div>
      </footer>
    </div>
  );
}
