import { useEffect, useState } from 'react';
import { useStudioStore } from '../../store/useStudioStore.ts';
import type { ToolId } from '../../types/studio.ts';
import { CloseIcon, MenuIcon, MoonIcon, SunIcon } from '../ui/Icons.tsx';
import { GuideSection } from './GuideSection.tsx';
import { HeroPreviewCanvas } from './HeroPreviewCanvas.tsx';

const LAYOUT_SPECS = [
  { name: 'Carousel Drum', detail: 'Cylindrical ring facing outward, built for fast showcase reels.' },
  { name: 'Orbit Wave', detail: 'Inclined ellipse with sinusoidal vertical wave and gentle banking.' },
  { name: 'Gallery Wall', detail: 'Curved exhibition track sliding across the frame with depth parallax.' },
  { name: 'Deck Stack', detail: 'Overlapping card stack where the front slide swings to the back.' },
  { name: 'Sphere Cluster', detail: 'Fibonacci sphere distribution suited to larger image sets.' },
  { name: 'Helix Ribbon', detail: 'Dual-strand vertical wave twisting smoothly around a cylinder.' },
  { name: 'Cascade Fall', detail: 'Diagonal waterfall sweep with smooth depth stagger.' },
  { name: 'Tilted Arc', detail: 'Wide curved amphitheater arc panning across the viewer.' },
  { name: 'Accordion Fold', detail: 'Rhythmic folded screen wall breathing open and closed.' },
];

const FRAME_SPECS = [
  { name: 'Flat Print', detail: 'Minimal rounded board for clean editorial graphics.' },
  { name: 'Glass Slab', detail: 'Translucent acrylic block with metallic inner edge trim.' },
  { name: 'Browser', detail: 'Desktop window chassis with header bar for web UI screenshots.' },
  { name: 'Phone', detail: 'Flat-faced metallic smartphone chassis sized for mobile screens.' },
  { name: 'Tablet', detail: 'Landscape aluminum tablet chassis with slim symmetric bezels.' },
  { name: 'Polaroid', detail: 'Matte paper print with classic thicker bottom chin.' },
  { name: 'Vinyl Sleeve', detail: 'Square album jacket with grooved vinyl record peeking out.' },
  { name: 'Framed Poster', detail: 'Museum gallery molding with recessed archival matting border.' },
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

  return (
    <div id="top" className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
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
        {/* Hero: Asymmetric editorial intro + live interactive 3D preview */}
        <section className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-24 lg:px-8 lg:pt-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <h1 className="text-[clamp(2.1rem,4.5vw,3.4rem)] font-semibold leading-[1.08] tracking-tight text-[var(--ink-primary)]">
                Turn static screenshots into 3D showcase videos.
              </h1>
              <p className="mt-5 max-w-md text-base leading-relaxed text-[var(--ink-secondary)]">
                Arrange designs on physical 3D frames, choreograph camera sweeps and studio
                lighting, and export frame-accurate MP4 clips or interactive portfolio embeds right
                in your browser.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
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

              <p className="mt-5 text-xs text-[var(--ink-secondary)]">
                Runs locally in your browser. No account or server upload required.
              </p>
            </div>

            <div className="lg:col-span-7">
              <HeroPreviewCanvas theme={theme} />
            </div>
          </div>
        </section>

        {/* Capabilities: Varied asymmetric editorial rows */}
        <section
          id="capabilities"
          className="scroll-mt-20 border-t border-[var(--border-subtle)] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl">
              <h2 className="text-[clamp(1.6rem,3vw,2.25rem)] font-semibold tracking-tight text-[var(--ink-primary)]">
                Built for presenting real design work
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
                Every control in Vitrine drives a mathematical layout, physical 3D casing, or
                client-side video encoder.
              </p>
            </div>

            <div className="mt-12 space-y-16">
              {/* Row 1 */}
              <div className="grid gap-6 border-t border-[var(--border-subtle)] pt-8 lg:grid-cols-12 lg:gap-10">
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
                      key={item.name}
                      className="flex flex-col gap-1 py-3 first:pt-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                    >
                      <dt className="shrink-0 text-sm font-medium text-[var(--ink-primary)]">
                        {item.name}
                      </dt>
                      <dd className="text-sm text-[var(--ink-secondary)] sm:text-right">
                        {item.detail}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Row 2 (flipped rhythm) */}
              <div className="grid gap-6 border-t border-[var(--border-subtle)] pt-8 lg:grid-cols-12 lg:gap-10">
                <dl className="order-2 divide-y divide-[var(--border-subtle)] lg:order-1 lg:col-span-7">
                  {FRAME_SPECS.map((item) => (
                    <div
                      key={item.name}
                      className="flex flex-col gap-1 py-3 first:pt-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                    >
                      <dt className="shrink-0 text-sm font-medium text-[var(--ink-primary)]">
                        {item.name}
                      </dt>
                      <dd className="text-sm text-[var(--ink-secondary)] sm:text-right">
                        {item.detail}
                      </dd>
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

              {/* Row 3: horizontal 3-column spec strip without box borders */}
              <div className="grid gap-8 border-t border-[var(--border-subtle)] pt-8 md:grid-cols-3">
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
                    Camera sweeps &amp; studio rigs
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Capture Start and End camera keyframes directly from the viewport with 4 easing
                    curves, paired with 4 procedural lighting setups that load instantaneously
                    without external HDRI files.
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

        {/* Full 7-step interactive usage guide */}
        <GuideSection onOpenStudio={onOpenStudio} />

        {/* Shortcuts & honest Q&A */}
        <section
          id="shortcuts"
          className="scroll-mt-20 border-t border-[var(--border-subtle)] py-16 sm:py-24"
        >
          <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-5">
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

            <div className="lg:col-span-7">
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
        <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-14 sm:py-16">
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
