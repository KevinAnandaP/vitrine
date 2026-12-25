import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useStudioStore } from '../../store/useStudioStore.ts';
import type { FrameStyleId, LayoutPresetId, ToolId } from '../../types/studio.ts';
import { CloseIcon, MenuIcon, MoonIcon, SunIcon } from '../ui/Icons.tsx';
import { GuideSection } from './GuideSection.tsx';
import { HeroPreviewCanvas } from './HeroPreviewCanvas.tsx';
import { CameraPathSvg } from './svg/CameraPathSvg.tsx';
import { FrameSchematic } from './svg/FrameSchematics.tsx';
import { HeroFrameMarks } from './svg/HeroFrameMarks.tsx';
import { LayoutDiagram } from './svg/LayoutDiagrams.tsx';

const LAYOUT_SPECS: { id: LayoutPresetId; name: string; detail: string }[] = [
  { id: 'carousel-drum', name: 'Carousel Drum', detail: 'Cylindrical ring facing outward, built for fast showcase reels.' },
  { id: 'orbit-wave', name: 'Orbit Wave', detail: 'Inclined ellipse with sinusoidal vertical wave and gentle banking.' },
  { id: 'gallery-wall', name: 'Gallery Wall', detail: 'Curved exhibition track sliding across the frame with depth parallax.' },
  { id: 'deck-stack', name: 'Deck Stack', detail: 'Overlapping card stack where the front slide swings to the back.' },
  { id: 'sphere-cluster', name: 'Sphere Cluster', detail: 'Fibonacci sphere distribution suited to larger image sets.' },
  { id: 'helix-ribbon', name: 'Helix Ribbon', detail: 'Dual-strand vertical wave twisting smoothly around a cylinder.' },
  { id: 'cascade-fall', name: 'Cascade Fall', detail: 'Diagonal waterfall sweep with smooth depth stagger.' },
  { id: 'tilted-arc', name: 'Tilted Arc', detail: 'Wide curved amphitheater arc panning across the viewer.' },
  { id: 'accordion-fold', name: 'Accordion Fold', detail: 'Rhythmic folded screen wall breathing open and closed.' },
];

const FRAME_SPECS: { id: FrameStyleId; name: string; detail: string }[] = [
  { id: 'flat', name: 'Flat Print', detail: 'Minimal rounded board for clean editorial graphics.' },
  { id: 'glass-slab', name: 'Glass Slab', detail: 'Translucent acrylic block with metallic inner edge trim.' },
  { id: 'browser', name: 'Browser', detail: 'Desktop window chassis with header bar for web UI screenshots.' },
  { id: 'phone', name: 'Phone', detail: 'Flat-faced metallic smartphone chassis sized for mobile screens.' },
  { id: 'tablet', name: 'Tablet', detail: 'Landscape aluminum tablet chassis with slim symmetric bezels.' },
  { id: 'polaroid', name: 'Polaroid', detail: 'Matte paper print with classic thicker bottom chin.' },
  { id: 'vinyl-sleeve', name: 'Vinyl Sleeve', detail: 'Square album jacket with grooved vinyl record peeking out.' },
  { id: 'framed-poster', name: 'Framed Poster', detail: 'Museum gallery molding with recessed archival matting border.' },
];

const SHORTCUTS = [
  { key: 'Drag', action: 'Orbit camera around the 3D stage' },
  { key: 'Scroll / Pinch', action: 'Zoom closer or farther from slides' },
  { key: 'Right-drag', action: 'Pan camera target horizontally or vertically' },
  { key: 'Space', action: 'Play or pause timeline playback' },
  { key: 'Ctrl / Cmd + Z', action: 'Undo last setting or layout change' },
  { key: 'Ctrl / Cmd + Shift + Z', action: 'Redo change' },
  { key: 'Escape', action: 'Close active inspector popover or modal dialog' },
];

const FAQ_ITEMS = [
  {
    q: 'Are my uploaded images sent to a server?',
    a: 'No. Vitrine processes images and audio inside your browser and stores your project locally in IndexedDB.',
  },
  {
    q: 'Why did my export save as WebM instead of MP4?',
    a: 'Vitrine switches to WebM when Transparent stage is enabled (to keep transparency) or when a browser does not expose WebCodecs H.264 encoding. Chrome and Edge export MP4 directly.',
  },
  {
    q: 'Why do recipients see sample slides on a Share link?',
    a: 'Local file uploads stay private in your browser and are never embedded inside the URL hash. Recipients receive your exact layout, frame style, lighting, and camera sweep settings.',
  },
  {
    q: 'How can I make 1080p export faster on a laptop?',
    a: 'Turn off Floor reflection inside Glossy Floor, drop resolution to 720p or 30 FPS, or switch from Glass Slab to Flat Print or Polaroid.',
  },
];

interface LandingPageProps {
  onOpenStudio: (tool?: ToolId) => void;
}

export function LandingPage({ onOpenStudio }: LandingPageProps) {
  const theme = useStudioStore((s) => s.theme);
  const toggleTheme = useStudioStore((s) => s.toggleTheme);
  const [menuOpen, setMenuOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroPreviewRef = useRef<HTMLDivElement | null>(null);
  const scrollBarRef = useRef<HTMLDivElement | null>(null);
  const cameraSvgRef = useRef<SVGSVGElement | null>(null);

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

  // GSAP + ScrollTrigger bidirectional and scroll-scrubbed choreography (respects reduced motion).
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // 1. Mount hero entrance
      gsap.from('[data-hero-intro]', {
        y: 22,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // 2. Scroll-driven top progress hairline inside sticky header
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
              scrub: 0.25,
            },
          },
        );
      }

      // 3. Scroll-driven Hero 3D preview depth drift (reverses cleanly when scrolling back up)
      if (heroSectionRef.current && heroPreviewRef.current) {
        gsap.fromTo(
          heroPreviewRef.current,
          { y: 0, scale: 1, opacity: 1 },
          {
            y: -40,
            scale: 0.94,
            opacity: 0.62,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: {
              trigger: heroSectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.55,
            },
          },
        );
      }

      // 4. Bidirectional in-and-out reveals for editorial rows and guide steps
      const reveals = gsap.utils.toArray<HTMLElement>('[data-gsap-reveal]');
      for (const el of reveals) {
        gsap.fromTo(
          el,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              end: 'bottom 8%',
              toggleActions: 'play reverse play reverse',
            },
          },
        );
      }

      // 5. Scroll-scrubbed vertical vermilion spine inside the 7-step Guide
      const spineWrapper = root.querySelector<HTMLElement>('[data-guide-spine-wrapper]');
      const spineFill = root.querySelector<HTMLElement>('[data-guide-spine-fill]');
      if (spineWrapper && spineFill) {
        gsap.fromTo(
          spineFill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: spineWrapper,
              start: 'top 78%',
              end: 'bottom 68%',
              scrub: 0.4,
            },
          },
        );
      }

      // 6. Scroll-scrubbed CameraPathSvg curve drawing + moving marker along Bezier path
      const camSvg = cameraSvgRef.current;
      if (camSvg) {
        const activePath = camSvg.querySelector<SVGPathElement>('[data-camera-path-active]');
        const marker = camSvg.querySelector<SVGGElement>('[data-camera-marker]');
        if (activePath && typeof activePath.getTotalLength === 'function') {
          const length = activePath.getTotalLength();
          gsap.set(activePath, { strokeDasharray: length, strokeDashoffset: length });

          const state = { t: 0 };
          gsap.to(state, {
            t: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: camSvg,
              start: 'top 86%',
              end: 'bottom 34%',
              scrub: 0.5,
            },
            onUpdate: () => {
              activePath.style.strokeDashoffset = String(length * (1 - state.t));
              if (marker && typeof activePath.getPointAtLength === 'function') {
                const pt = activePath.getPointAtLength(length * state.t);
                const circle = marker.querySelector('circle');
                if (circle) {
                  circle.setAttribute('cx', String(pt.x));
                  circle.setAttribute('cy', String(pt.y));
                }
              }
            },
          });
        }
      }
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <div ref={rootRef} id="top" className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <header className="vitrine-dock-glass sticky top-0 z-40 border-b border-[var(--border-subtle)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="text-base font-semibold tracking-tight text-[var(--ink-primary)]"
          >
            Vitrine
          </a>

          <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
            <a
              href="#capabilities"
              className="text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              Capabilities
            </a>
            <a
              href="#guide"
              className="text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              Guide
            </a>
            <a
              href="#shortcuts"
              className="text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              Shortcuts
            </a>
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
              {[
                { href: '#capabilities', label: 'Capabilities' },
                { href: '#guide', label: 'Guide' },
                { href: '#shortcuts', label: 'Shortcuts' },
              ].map((link) => (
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
        {/* Hero: Asymmetric editorial intro + live interactive 3D preview framed by viewfinder SVG marks */}
        <section
          ref={heroSectionRef}
          className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-24 lg:px-8 lg:pt-20"
        >
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <h1
                data-hero-intro
                className="text-[clamp(2.1rem,4.5vw,3.4rem)] font-semibold leading-[1.08] tracking-tight text-[var(--ink-primary)]"
              >
                Turn static screenshots into 3D showcase videos.
              </h1>
              <p
                data-hero-intro
                className="mt-5 max-w-md text-base leading-relaxed text-[var(--ink-secondary)]"
              >
                Arrange designs on physical 3D frames, choreograph camera sweeps and studio
                lighting, and export frame-accurate MP4 clips or interactive portfolio embeds right
                in your browser.
              </p>

              <div data-hero-intro className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenStudio()}
                  className="inline-flex min-h-11 items-center rounded-[var(--radius-control)] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
                >
                  Open Studio
                </button>
                <a
                  href="#guide"
                  className="inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-5 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)]"
                >
                  Read the Guide
                </a>
              </div>

              <p data-hero-intro className="mt-5 text-xs text-[var(--ink-secondary)]">
                Runs locally in your browser. No account or server upload required.
              </p>
            </div>

            <div data-hero-intro className="lg:col-span-7">
              <div ref={heroPreviewRef} className="relative">
                <HeroFrameMarks />
                <HeroPreviewCanvas theme={theme} />
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities: Varied asymmetric editorial rows with custom wireframe SVGs */}
        <section
          id="capabilities"
          className="scroll-mt-20 border-t border-[var(--border-subtle)] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl" data-gsap-reveal>
              <h2 className="text-[clamp(1.6rem,3vw,2.25rem)] font-semibold tracking-tight text-[var(--ink-primary)]">
                Built for presenting real design work
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
                Every control in Vitrine drives a mathematical layout, physical 3D casing, or
                client-side video encoder.
              </p>
            </div>

            <div className="mt-12 space-y-16">
              {/* Row 1: 9 parametric motion layouts with custom path SVGs */}
              <div
                data-gsap-reveal
                className="grid gap-6 border-t border-[var(--border-subtle)] pt-8 lg:grid-cols-12 lg:gap-10"
              >
                <div className="lg:col-span-5">
                  <h3 className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
                    9 parametric motion layouts
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Switch formations at any moment and layer ambient float, breathe, or sway
                    motion. When Speed is a whole number, start and end frames match exactly for
                    looping social posts.
                  </p>
                </div>
                <dl className="divide-y divide-[var(--border-subtle)] lg:col-span-7">
                  {LAYOUT_SPECS.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3.5 py-2.5 first:pt-0"
                    >
                      <LayoutDiagram preset={item.id} />
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                        <dt className="shrink-0 text-sm font-medium text-[var(--ink-primary)]">
                          {item.name}
                        </dt>
                        <dd className="text-xs text-[var(--ink-secondary)] sm:text-right sm:text-sm">
                          {item.detail}
                        </dd>
                      </div>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Row 2: 8 physical 3D frames with blueprint SVG schematics (flipped rhythm) */}
              <div
                data-gsap-reveal
                className="grid gap-6 border-t border-[var(--border-subtle)] pt-8 lg:grid-cols-12 lg:gap-10"
              >
                <dl className="order-2 divide-y divide-[var(--border-subtle)] lg:order-1 lg:col-span-7">
                  {FRAME_SPECS.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3.5 py-2.5 first:pt-0"
                    >
                      <FrameSchematic frame={item.id} />
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                        <dt className="shrink-0 text-sm font-medium text-[var(--ink-primary)]">
                          {item.name}
                        </dt>
                        <dd className="text-xs text-[var(--ink-secondary)] sm:text-right sm:text-sm">
                          {item.detail}
                        </dd>
                      </div>
                    </div>
                  ))}
                </dl>
                <div className="order-1 lg:order-2 lg:col-span-5">
                  <h3 className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
                    8 physical 3D frames
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Present UI work inside a flat-faced phone, tablet, or browser, or stage art in
                    acrylic glass, vinyl sleeves, Polaroids, or matted museum frames with custom
                    finish colors and Cover/Contain fit.
                  </p>
                </div>
              </div>

              {/* Row 3: Scroll-scrubbed camera sweep SVG showcase */}
              <div
                data-gsap-reveal
                className="grid items-center gap-8 border-t border-[var(--border-subtle)] pt-8 lg:grid-cols-12 lg:gap-10"
              >
                <div className="lg:col-span-5">
                  <h3 className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
                    Camera move templates &amp; sweeps
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Scroll past this diagram to trace a curved sweep between Start and End
                    keyframes. Inside the studio, apply one of 6 camera move templates or capture
                    your own angles directly from the viewport.
                  </p>
                </div>
                <div className="flex justify-center lg:col-span-7">
                  <CameraPathSvg ref={cameraSvgRef} />
                </div>
              </div>

              {/* Row 4: horizontal 3-column spec strip without box borders */}
              <div
                data-gsap-reveal
                className="grid gap-8 border-t border-[var(--border-subtle)] pt-8 md:grid-cols-3"
              >
                <div>
                  <h3 className="text-base font-semibold tracking-tight text-[var(--ink-primary)]">
                    Frame-accurate MP4 &amp; WebM
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Vitrine steps time manually frame by frame through WebCodecs and mp4-muxer at
                    720p or 1080p, 30 or 60 FPS, so modest laptops export smooth clips with zero
                    dropped frames.
                  </p>
                </div>
                <div>
                  <h3 className="text-base font-semibold tracking-tight text-[var(--ink-primary)]">
                    8 complete scene presets
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Open the Presets tab inside the studio to apply curated combinations of layout,
                    frame finish, lighting rig, backdrop gradient, and camera sweep in one click.
                  </p>
                </div>
                <div>
                  <h3 className="text-base font-semibold tracking-tight text-[var(--ink-primary)]">
                    Audio sync &amp; live embeds
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Drive card scale, tilt, float, or speed from an uploaded track&apos;s amplitude
                    envelope. Share a direct scene link or drop an interactive iframe onto any
                    portfolio page.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Full 7-step interactive usage guide with scroll-scrubbed progress spine */}
        <GuideSection onOpenStudio={onOpenStudio} />

        {/* Shortcuts & honest Q&A */}
        <section
          id="shortcuts"
          className="scroll-mt-20 border-t border-[var(--border-subtle)] py-16 sm:py-24"
        >
          <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div data-gsap-reveal className="lg:col-span-5">
              <h2 className="text-[clamp(1.4rem,2.4vw,1.9rem)] font-semibold tracking-tight text-[var(--ink-primary)]">
                Controls &amp; shortcuts
              </h2>
              <dl className="mt-6 divide-y divide-[var(--border-subtle)]">
                {SHORTCUTS.map((row) => (
                  <div
                    key={row.key}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <dt className="font-mono-num shrink-0 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs text-[var(--ink-primary)]">
                      {row.key}
                    </dt>
                    <dd className="text-right text-[var(--ink-secondary)]">{row.action}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div data-gsap-reveal className="lg:col-span-7">
              <h2 className="text-[clamp(1.4rem,2.4vw,1.9rem)] font-semibold tracking-tight text-[var(--ink-primary)]">
                Common questions
              </h2>
              <dl className="mt-6 divide-y divide-[var(--border-subtle)]">
                {FAQ_ITEMS.map((item) => (
                  <div key={item.q} className="py-4 first:pt-0">
                    <dt className="text-sm font-semibold text-[var(--ink-primary)]">{item.q}</dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {item.a}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Closing band */}
        <section
          data-gsap-reveal
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-14 sm:py-16"
        >
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-2xl">
                Ready to stage your work?
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                Start with the 6 sample slides or drop in your own screenshots immediately.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenStudio()}
              className="inline-flex min-h-11 shrink-0 items-center rounded-[var(--radius-control)] bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
            >
              Open Studio
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-subtle)] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 text-xs text-[var(--ink-secondary)] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <span className="font-medium text-[var(--ink-primary)]">Vitrine</span>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#capabilities" className="hover:text-[var(--ink-primary)]">
              Capabilities
            </a>
            <a href="#guide" className="hover:text-[var(--ink-primary)]">
              Guide
            </a>
            <a href="#shortcuts" className="hover:text-[var(--ink-primary)]">
              Shortcuts
            </a>
            <a
              href="https://github.com/KevinAnandaP/vitrine"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--ink-primary)]"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
