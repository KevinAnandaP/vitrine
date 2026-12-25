import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useStudioStore } from '../../store/useStudioStore.ts';
import type { ToolId } from '../../types/studio.ts';
import { CloseIcon, MenuIcon, MoonIcon, SunIcon } from '../ui/Icons.tsx';
import { ApertureHeroAct } from './acts/ApertureHeroAct.tsx';
import { DirectorTimelineAct } from './acts/DirectorTimelineAct.tsx';
import { ExplodedFrameAct } from './acts/ExplodedFrameAct.tsx';
import { InteractiveGuideAct } from './acts/InteractiveGuideAct.tsx';
import { LayoutChoreographyAct } from './acts/LayoutChoreographyAct.tsx';

interface LandingPageProps {
  onOpenStudio: (tool?: ToolId) => void;
}

const NAV_LINKS = [
  { href: '#choreography', label: 'Layouts' },
  { href: '#frames', label: 'Frames' },
  { href: '#director', label: 'Director' },
  { href: '#guide', label: 'Guide' },
  { href: '#shortcuts', label: 'Shortcuts' },
];

export function LandingPage({ onOpenStudio }: LandingPageProps) {
  const theme = useStudioStore((s) => s.theme);
  const toggleTheme = useStudioStore((s) => s.toggleTheme);
  const [menuOpen, setMenuOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const scrollBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  // Wire Lenis smooth scrolling + GSAP ScrollTrigger global progress hairline
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    let lenis: Lenis | null = null;
    let rafCallback: ((time: number) => void) | null = null;

    if (!reduced && finePointer) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      rafCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const mm = gsap.matchMedia(root);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (scrollBarRef.current) {
        gsap.fromTo(
          scrollBarRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.2,
            },
          },
        );
      }
    });

    // Refresh ScrollTrigger positions once child pinned timelines finish mounting
    const refreshId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(refreshId);
      mm.revert();
      if (rafCallback) {
        gsap.ticker.remove(rafCallback);
      }
      lenis?.destroy();
    };
  }, []);

  return (
    <div ref={rootRef} id="top" className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Sticky Top Header (single glassmorphism element per DESIGN.md R-10) */}
      <header className="vitrine-dock-glass sticky top-0 z-40 border-b border-[var(--border-subtle)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="text-base font-semibold tracking-tight text-[var(--ink-primary)]"
          >
            Vitrine
          </a>

          <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              onClick={toggleTheme}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] sm:h-9 sm:w-9"
            >
              {theme === 'light' ? <MoonIcon /> : <SunIcon />}
            </button>

            <button
              type="button"
              onClick={() => onOpenStudio()}
              className="inline-flex min-h-11 items-center rounded-[var(--radius-control)] bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] sm:min-h-9 sm:text-sm"
            >
              Open Studio
            </button>

            <button
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] md:hidden"
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {/* Continuous scroll-driven progress hairline */}
        <div
          ref={scrollBarRef}
          aria-hidden="true"
          className="h-[2px] w-full origin-left scale-x-0 bg-[var(--accent)]"
        />

        {menuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-11 items-center rounded-[var(--radius-control)] px-3 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)]"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main>
        <ApertureHeroAct theme={theme} onOpenStudio={onOpenStudio} />
        <LayoutChoreographyAct onOpenStudio={onOpenStudio} />
        <ExplodedFrameAct onOpenStudio={onOpenStudio} />
        <DirectorTimelineAct onOpenStudio={onOpenStudio} />
        <InteractiveGuideAct onOpenStudio={onOpenStudio} />
      </main>

      <footer className="border-t border-[var(--border-subtle)] py-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <p className="text-sm font-semibold text-[var(--ink-primary)]">Vitrine</p>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              Browser-based 3D showcase and motion studio. Local processing, no server uploads.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[var(--ink-secondary)]">
            {NAV_LINKS.map((link) => (
              <a key={`foot-${link.href}`} href={link.href} className="hover:text-[var(--ink-primary)]">
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => onOpenStudio()}
              className="text-[var(--accent)] hover:underline"
            >
              Open Studio
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
