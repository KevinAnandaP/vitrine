import type { ToolId } from '../../types/studio.ts';

interface GuideStep {
  number: string;
  anchor: string;
  title: string;
  toolLabel: string;
  toolId?: ToolId;
  summary: string;
  actions: string[];
  tip: string;
}

const GUIDE_STEPS: GuideStep[] = [
  {
    number: '01',
    anchor: 'step-slides',
    title: 'Upload and order your slides',
    toolLabel: 'Slides',
    toolId: 'slides',
    summary: 'Replace the 6 procedural sample cards with your own screenshots, designs, or photos.',
    actions: [
      'Click Slides in the bottom dock.',
      'Drop PNG, JPG, WebP, or AVIF files (up to 20 slides, 20 MB each), or click Upload images.',
      'Reorder slides by dragging rows or clicking the Up and Down buttons. Your first upload replaces the sample set automatically.',
    ],
    tip: 'Uploaded images are processed in your browser and saved locally in IndexedDB, so refreshing keeps your project intact.',
  },
  {
    number: '02',
    anchor: 'step-layout',
    title: 'Pick a motion pattern',
    toolLabel: 'Layout',
    toolId: 'layout',
    summary: 'Choose how your slides travel through 3D space across one loop duration.',
    actions: [
      'Open the Layout tab and pick any of the 9 formations, including Carousel Drum, Helix Ribbon, Cascade Fall, Tilted Arc, or Accordion Fold.',
      'Layer Ambient Motion (Float, Breathe, or Sway) and dial Motion Intensity, Speed, Tilt, Radius, Spread / Wave, Card Scale, and Loop Duration.',
      'Click Reset beside any slider readout to return that setting to its default value.',
    ],
    tip: 'Keep Speed on a whole number (1.0, 2.0, or -1.0) so the last frame connects back to frame zero with no jump.',
  },
  {
    number: '03',
    anchor: 'step-frame',
    title: 'Select a frame style and crop ratio',
    toolLabel: 'Frame',
    toolId: 'frame',
    summary: 'Wrap every slide in a physical 3D casing and match the aspect ratio to where you will post.',
    actions: [
      'Open Frame and pick from 8 frames: Flat Print, Glass Slab, Browser, Phone, Tablet, Polaroid, Vinyl Sleeve, or Framed Poster. Customize Frame Finish with preset swatches or any hex color.',
      'Switch Image Fit between Cover (full-bleed crop) and Contain (shows the entire image without cropping).',
      'Pick Export Aspect Ratio: 16:9 for web and YouTube, 1:1 for square feeds, 9:16 for Reels and Stories, or 4:5 for portrait posts.',
    ],
    tip: 'The thin guide rectangle on the stage marks the exact crop region that will appear in your exported video.',
  },
  {
    number: '04',
    anchor: 'step-light',
    title: 'Set studio lighting and backdrop',
    toolLabel: 'Light',
    toolId: 'light',
    summary: 'Match reflections and backdrop color to your artwork before setting camera angles.',
    actions: [
      'Open Light and choose Gallery Soft, Warm Studio, Dark Chrome, Glossy Floor, Golden Hour, or Blueprint Studio.',
      'Switch Backdrop Style between Solid and Gradient with custom top and bottom colors.',
      'Enable Transparent stage if you need a transparent WebM video for compositing in another editor.',
    ],
    tip: 'On laptops with weaker GPUs, turn off Floor reflection inside Glossy Floor before rendering 1080p 60 FPS video.',
  },
  {
    number: '05',
    anchor: 'step-camera',
    title: 'Choreograph a camera sweep',
    toolLabel: 'Camera',
    toolId: 'camera',
    summary: 'Record two viewpoints so the camera moves smoothly along a path during playback and export.',
    actions: [
      'Pick a one-click Camera Move Template (Hero Push-In, Turntable Orbit, Crane Reveal, Diagonal Flyby, Pendulum Drift, or Overhead Tilt).',
      'Or toggle Auto-Orbit Turntable (360°) or drag to compose manually and click Set Start and Set End.',
      'Choose Linear, Ease, Decel, or Smooth, adjust Field of View, or click Swap to reverse direction.',
    ],
    tip: 'Grabbing the viewport manually pauses the camera sweep so Orbit controls never fight your hand. Click Enable Sweep to resume it.',
  },
  {
    number: '06',
    anchor: 'step-audio-text',
    title: 'Add optional beat sync and overlays',
    toolLabel: 'Audio / Text',
    toolId: 'audio',
    summary: 'Make cards pulse to a soundtrack and stamp clean corner titles or a logo mark.',
    actions: [
      'Open Audio, upload an MP3, WAV, OGG, or M4A track (max 30 MB), pick Scale, Tilt, Float, or Speed, and dial Sensitivity.',
      'Open Text to add an optional Title Text, Subtitle, corner position (TL, TR, BL, BR), or a PNG/JPG/WebP logo (max 2 MB).',
      'Overlay text flips automatically between light and dark ink so it stays legible against your chosen backdrop color.',
    ],
    tip: 'Exported videos bake the beat-synced motion cleanly with no audio stream inside the MP4; add the music file in your video or social app if needed.',
  },
  {
    number: '07',
    anchor: 'step-export-share',
    title: 'Export video or copy an interactive embed',
    toolLabel: 'Export / Share',
    summary: 'Download a frame-accurate video or share a live draggable 3D scene with visitors.',
    actions: [
      'Click Export in the top bar, pick 720p or 1080p, 30 or 60 FPS, and MP4 (H.264) or WebM.',
      'Keep the browser tab open while frames render. Click Cancel export any time without losing your scene.',
      'Click Share to copy a Direct Link or a responsive iframe snippet visitors can orbit on your portfolio site.',
    ],
    tip: 'Chrome and Edge support hardware H.264 MP4 encoding via WebCodecs; other browsers or transparent stages fall back to WebM automatically.',
  },
];

interface GuideSectionProps {
  onOpenStudio: (tool?: ToolId) => void;
}

export function GuideSection({ onOpenStudio }: GuideSectionProps) {
  return (
    <section
      id="guide"
      className="scroll-mt-20 border-t border-[var(--border-subtle)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl" data-gsap-reveal>
          <h2 className="text-[clamp(1.6rem,3vw,2.25rem)] font-semibold tracking-tight text-[var(--ink-primary)]">
            How to build your first showcase
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
            Want a fast start? Open the Presets tab inside the studio to apply a full combination of
            layout, frame, lighting, and camera movement in one click. Or follow these seven steps
            to customize every detail.
          </p>
        </div>

        <nav
          aria-label="Guide steps"
          data-gsap-reveal
          className="mt-8 flex flex-wrap gap-1.5 border-b border-[var(--border-subtle)] pb-6"
        >
          {GUIDE_STEPS.map((step) => (
            <a
              key={step.number}
              href={`#${step.anchor}`}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-control)] hover:bg-[var(--bg-surface-muted)] sm:min-h-8"
            >
              <span className="font-mono-num text-[var(--accent)]">{step.number}</span>
              <span>{step.toolLabel}</span>
            </a>
          ))}
        </nav>

        <div className="relative" data-guide-spine-wrapper>
          {/* Scroll-driven vertical progress rail */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 bottom-4 left-0 hidden w-px bg-[var(--border-subtle)] lg:block"
          >
            <div
              data-guide-spine-fill
              className="h-full w-full origin-top bg-[var(--accent)]"
            />
          </div>

          <ol className="divide-y divide-[var(--border-subtle)] lg:pl-8">
            {GUIDE_STEPS.map((step) => (
              <li
                key={step.number}
                id={step.anchor}
                data-gsap-reveal
                className="relative grid scroll-mt-24 gap-4 py-8 lg:grid-cols-12 lg:gap-8"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-10 -left-[35px] hidden h-2 w-2 rounded-full border border-[var(--accent)] bg-[var(--bg-canvas)] lg:block"
                />

                <div className="lg:col-span-4">
                  <span className="font-mono-num text-xs font-medium text-[var(--accent)]">
                    Step {step.number}
                  </span>
                  <h3 className="mt-1 text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {step.summary}
                  </p>
                  {step.toolId && (
                    <button
                      type="button"
                      onClick={() => onOpenStudio(step.toolId)}
                      className="mt-4 inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)] sm:min-h-9"
                    >
                      Open {step.toolId === 'audio' ? 'Audio' : step.toolLabel} in Studio
                    </button>
                  )}
                </div>

                <div className="space-y-3 lg:col-span-8">
                  <ul className="space-y-2 text-sm leading-relaxed text-[var(--ink-primary)]">
                    {step.actions.map((action, idx) => (
                      <li key={idx} className="flex gap-3">
                        <span
                          className="font-mono-num mt-0.5 shrink-0 text-xs text-[var(--ink-secondary)]"
                          aria-hidden="true"
                        >
                          {idx + 1}.
                        </span>
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                    Tip: {step.tip}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
