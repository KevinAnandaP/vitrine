import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ToolId } from '../../../types/studio.ts';

interface InteractiveGuideActProps {
  onOpenStudio: (tool?: ToolId) => void;
}

interface GuideStep {
  number: string;
  id: string;
  dockIndex: number; // maps to 8-tab dock (0..7) or -1 for top-bar Export/Share
  shortLabel: string;
  title: string;
  summary: string;
  actions: string[];
  tip: string;
  ctaLabel: string;
  tool?: ToolId;
}

const DOCK_TABS = ['Presets', 'Slides', 'Layout', 'Frame', 'Light', 'Camera', 'Audio', 'Text'];

const GUIDE_STEPS: GuideStep[] = [
  {
    number: '01',
    id: 'step-slides',
    dockIndex: 1,
    shortLabel: 'Slides',
    title: 'Upload and order your slides',
    summary: 'Replace the 6 procedural sample cards with your own screenshots, designs, or photos.',
    actions: [
      'Click Slides in the bottom dock (or pick a full Scene Preset in Presets first).',
      'Drop PNG, JPG, WebP, or AVIF files (up to 20 slides, 20 MB each), or click Upload images.',
      'Reorder slides by dragging rows or clicking Up and Down. Your first upload replaces samples automatically.',
    ],
    tip: 'Images stay in your browser IndexedDB with zero server upload, so refreshing keeps your project.',
    ctaLabel: 'Open Slides in Studio',
    tool: 'slides',
  },
  {
    number: '02',
    id: 'step-layout',
    dockIndex: 2,
    shortLabel: 'Layout',
    title: 'Pick a parametric motion pattern',
    summary: 'Choose how your slides travel through 3D space across one continuous loop duration.',
    actions: [
      'Open Layout and pick from 9 formations including Carousel Drum, Helix Ribbon, Cascade Fall, or Accordion Fold.',
      'Layer Ambient Motion (Float, Breathe, or Sway) and dial Intensity, Speed, Tilt, Radius, and Card Scale.',
      'Click Reset beside any slider readout to return that setting to its default value.',
    ],
    tip: 'Keep Speed on a whole number (1.0, 2.0, or -1.0) so the last frame connects back to frame zero.',
    ctaLabel: 'Open Layout in Studio',
    tool: 'layout',
  },
  {
    number: '03',
    id: 'step-frame',
    dockIndex: 3,
    shortLabel: 'Frame',
    title: 'Select a physical 3D frame and aspect crop',
    summary: 'Wrap every slide in a physical casing and match the crop ratio to where you will post.',
    actions: [
      'Open Frame and choose from 8 casings: Flat Print, Glass Slab, Browser, Phone, Tablet, Polaroid, Vinyl Sleeve, or Framed Poster.',
      'Customize Frame Finish with swatches or any hex color, and toggle Cover or Contain fit.',
      'Set Export Aspect Ratio: 16:9 for web, 1:1 for feeds, 9:16 for Reels, or 4:5 for portrait posts.',
    ],
    tip: 'The thin guide rectangle on the stage marks the exact crop region recorded into your exported video.',
    ctaLabel: 'Open Frame in Studio',
    tool: 'frame',
  },
  {
    number: '04',
    id: 'step-light',
    dockIndex: 4,
    shortLabel: 'Light',
    title: 'Set studio lighting and backdrop',
    summary: 'Match reflections, rim highlights, and backdrop gradients to your artwork.',
    actions: [
      'Open Light and pick Gallery Soft, Warm Studio, Dark Chrome, Glossy Floor, Golden Hour, or Blueprint Studio.',
      'Switch Backdrop Style between Solid and Gradient with custom top and bottom stops.',
      'Enable Transparent stage if you need an alpha-channel WebM clip for video compositing.',
    ],
    tip: 'On laptops with modest GPUs, turn off Floor reflection inside Glossy Floor before rendering 1080p 60 FPS.',
    ctaLabel: 'Open Light in Studio',
    tool: 'light',
  },
  {
    number: '05',
    id: 'step-camera',
    dockIndex: 5,
    shortLabel: 'Camera',
    title: 'Choreograph a camera sweep or turntable',
    summary: 'Apply one of 6 camera move templates or capture custom viewport angles.',
    actions: [
      'Open Camera and click any of the 6 Move Templates (Hero Push-In, Crane Reveal, Diagonal Flyby, and more).',
      'Or orbit manually on the stage, click Set Start from View, orbit again, and click Set End from View.',
      'Choose Smooth, Snappy, or Linear easing, or toggle 360 degree Auto-Orbit Turntable.',
    ],
    tip: 'Press Space to preview your camera curve in sync with the slide loop before exporting.',
    ctaLabel: 'Open Camera in Studio',
    tool: 'camera',
  },
  {
    number: '06',
    id: 'step-audio',
    dockIndex: 6,
    shortLabel: 'Audio / Text',
    title: 'Sync audio reactivity and add title overlays',
    summary: 'Drive motion from a soundtrack amplitude envelope and stamp crisp corner titles or logos.',
    actions: [
      'Open Audio, drop an MP3 or WAV track, and route its envelope to Scale, Tilt, Float, or Speed.',
      'Open Text, enter a Headline and Subtitle, pick a corner, and optionally upload a PNG/SVG logo.',
      'Text contrast adapts automatically against light or dark backdrops.',
    ],
    tip: 'Keep audio reactivity between 40% and 65% for rhythmic bounce that never clips neighboring frames.',
    ctaLabel: 'Open Audio in Studio',
    tool: 'audio',
  },
  {
    number: '07',
    id: 'step-export',
    dockIndex: -1,
    shortLabel: 'Export / Share',
    title: 'Export frame-accurate video or embed live',
    summary: 'Render deterministic 60 FPS MP4 clips locally or generate an interactive portfolio embed.',
    actions: [
      'Click Export in the top bar, pick 720p or 1080p and 30 or 60 FPS, then click Render video.',
      'Or click Share to copy a settings link or responsive iframe code for your portfolio site.',
      'Need a quick walkthrough inside the studio? Click Tour in the top bar any time.',
    ],
    tip: 'Keep the tab open while frames encode; Cancel export stops cleanly without losing your scene.',
    ctaLabel: 'Open Studio to Export',
  },
];

const SHORTCUTS = [
  { key: 'Drag', action: 'Orbit camera around the 3D stage' },
  { key: 'Scroll / Pinch', action: 'Zoom closer or farther from slides' },
  { key: 'Right-drag', action: 'Pan camera target horizontally or vertically' },
  { key: 'Space', action: 'Play or pause timeline playback' },
  { key: 'Ctrl / Cmd + Z', action: 'Undo last setting, preset, or layout change' },
  { key: 'Ctrl / Cmd + Shift + Z', action: 'Redo change' },
  { key: 'Escape', action: 'Close active inspector popover or modal dialog' },
];

const FAQ_ITEMS = [
  {
    q: 'Are my uploaded images sent to a server?',
    a: 'No. Vitrine processes images and audio strictly inside your browser and saves your project locally in IndexedDB.',
  },
  {
    q: 'Why did my export save as WebM instead of MP4?',
    a: 'Vitrine uses WebM when Transparent stage is enabled (preserving alpha transparency) or when a browser does not expose WebCodecs H.264. Chrome and Edge export MP4 directly.',
  },
  {
    q: 'Why do recipients see sample slides on a Share link?',
    a: 'Local file uploads remain private in your browser and are never embedded in the URL hash. Recipients receive your exact layout, frame style, lighting, and camera settings.',
  },
  {
    q: 'How can I make 1080p export faster on a laptop?',
    a: 'Disable Floor reflection inside Glossy Floor, drop resolution to 720p or 30 FPS, or switch from Glass Slab to Flat Print or Polaroid.',
  },
];

export function InteractiveGuideAct({ onOpenStudio }: InteractiveGuideActProps) {
  const guideWrapRef = useRef<HTMLDivElement | null>(null);
  const curtainRef = useRef<HTMLElement | null>(null);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [curtainProgress, setCurtainProgress] = useState(0.5);

  useEffect(() => {
    const wrap = guideWrapRef.current;
    if (!wrap || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(wrap);

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const stepEls = gsap.utils.toArray<HTMLElement>('[data-guide-step]');
      stepEls.forEach((el, idx) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 58%',
          end: 'bottom 42%',
          onEnter: () => setActiveStepIdx(idx),
          onEnterBack: () => setActiveStepIdx(idx),
        });
      });

      if (curtainRef.current) {
        const proxy = { v: 0 };
        gsap.to(proxy, {
          v: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: curtainRef.current,
            start: 'top 90%',
            end: 'bottom 88%',
            scrub: 0.4,
            onUpdate: (self) => setCurtainProgress(self.progress),
          },
        });
      }
    });

    return () => {
      mm.revert();
    };
  }, []);

  const currentStep = GUIDE_STEPS[activeStepIdx] ?? GUIDE_STEPS[0]!;
  const activeTabCenterX =
    currentStep.dockIndex >= 0 ? 74 + currentStep.dockIndex * 58 : 492;
  const activeTabY = currentStep.dockIndex >= 0 ? 336 : 36;
  const targetPointX = currentStep.dockIndex >= 0 ? 444 : 492;
  const targetPointY = currentStep.dockIndex >= 0 ? 228 : 66;

  const jumpToStep = (idx: number) => {
    setActiveStepIdx(idx);
    const step = GUIDE_STEPS[idx];
    if (!step) return;
    const target = document.getElementById(step.id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const bladeOffset = (1 - curtainProgress) * 32;

  return (
    <div ref={guideWrapRef}>
      {/* ACT 05: Split Sticky Interactive Studio Blueprint Guide */}
      <section
        id="guide"
        aria-label="Interactive 7-step Vitrine Studio guide"
        className="scroll-mt-16 border-t border-[var(--border-subtle)] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="font-mono-num text-xs font-medium text-[var(--accent)]">
              ACT 05 / 05
            </span>
            <h2 className="mt-2 text-[clamp(1.75rem,3.3vw,2.6rem)] font-semibold leading-[1.08] tracking-tight text-[var(--ink-primary)]">
              How to build your first showcase
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              Follow the 7 studio stages below. As you scroll, the live Studio Blueprint highlights
              the exact dock tab, popover, and stage view you will operate.
            </p>
          </div>

          <div className="mt-10 grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Sticky Interactive SVG Studio Blueprint */}
            <div className="lg:sticky lg:top-24 lg:col-span-6">
              <div className="overflow-hidden rounded-[var(--radius-panel)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:p-4">
                <div className="mb-2 flex items-center justify-between text-[11px]">
                  <span className="font-mono-num text-[var(--ink-secondary)]">
                    LIVE STUDIO MAP
                  </span>
                  <span className="font-mono-num font-medium text-[var(--accent)]">
                    STEP {currentStep.number} / 07 ({currentStep.shortLabel.toUpperCase()})
                  </span>
                </div>

                <svg
                  viewBox="0 0 560 370"
                  role="img"
                  aria-label={`Vitrine Studio UI blueprint highlighting Step ${currentStep.number}: ${currentStep.shortLabel}`}
                  className="h-auto w-full select-none"
                >
                  {/* Studio outer viewport frame */}
                  <rect
                    x="8"
                    y="8"
                    width="544"
                    height="354"
                    rx="12"
                    fill="var(--bg-canvas)"
                    stroke="var(--border-control)"
                    strokeWidth="1.4"
                  />

                  {/* Top Bar pill */}
                  <rect
                    x="22"
                    y="20"
                    width="516"
                    height="34"
                    rx="8"
                    fill="var(--bg-surface)"
                    stroke="var(--border-subtle)"
                    strokeWidth="1.2"
                  />
                  <text
                    x="36"
                    y="41"
                    fill="var(--ink-primary)"
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="var(--font-sans)"
                  >
                    Vitrine
                  </text>
                  <rect x="92" y="29" width="76" height="16" rx="4" fill="var(--bg-surface-muted)" />

                  {/* Share & Export buttons on Top Bar */}
                  <rect
                    x="418"
                    y="26"
                    width="48"
                    height="22"
                    rx="5"
                    fill={currentStep.dockIndex === -1 ? 'var(--bg-surface-muted)' : 'none'}
                    stroke={currentStep.dockIndex === -1 ? 'var(--accent)' : 'var(--border-control)'}
                    strokeWidth={currentStep.dockIndex === -1 ? 1.8 : 1}
                  />
                  <text x="442" y="40" textAnchor="middle" fill="var(--ink-primary)" fontSize="9" fontFamily="var(--font-sans)">
                    Share
                  </text>
                  <rect
                    x="472"
                    y="26"
                    width="56"
                    height="22"
                    rx="5"
                    fill="var(--accent)"
                  />
                  <text x="500" y="40" textAnchor="middle" fill="var(--accent-ink)" fontSize="9" fontWeight="600" fontFamily="var(--font-sans)">
                    Export
                  </text>

                  {/* 3D Stage area inside blueprint (changes diagram per step!) */}
                  <rect
                    x="22"
                    y="66"
                    width="342"
                    height="238"
                    rx="8"
                    fill="var(--bg-surface-muted)"
                    stroke="var(--border-subtle)"
                    strokeWidth="1"
                  />

                  {/* Step-specific dynamic SVG stage illustration */}
                  {activeStepIdx === 0 && (
                    <g>
                      <rect x="76" y="102" width="234" height="156" rx="8" fill="none" stroke="var(--accent)" strokeWidth="1.4" strokeDasharray="6 5" />
                      <rect x="106" y="130" width="52" height="72" rx="5" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.4" />
                      <rect x="167" y="122" width="52" height="72" rx="5" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="1.8" />
                      <rect x="228" y="134" width="52" height="72" rx="5" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.4" />
                      <text x="193" y="232" textAnchor="middle" fill="var(--ink-secondary)" fontSize="10" fontFamily="var(--font-mono)">
                        DROP PNG / JPG / WEBP
                      </text>
                    </g>
                  )}

                  {activeStepIdx === 1 && (
                    <g>
                      <ellipse cx="193" cy="186" rx="116" ry="42" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="5 5" />
                      {[0, 1, 2, 3, 4].map((c) => {
                        const a = (c / 5) * Math.PI * 2 - 0.5;
                        const x = 193 + Math.cos(a) * 102;
                        const y = 186 + Math.sin(a) * 34;
                        return (
                          <rect
                            key={`st2-${c}`}
                            x={x - 18}
                            y={y - 26}
                            width="36"
                            height="52"
                            rx="4"
                            fill="var(--bg-surface)"
                            stroke={c === 1 ? 'var(--accent)' : 'var(--ink-primary)'}
                            strokeWidth={c === 1 ? 2 : 1.3}
                          />
                        );
                      })}
                    </g>
                  )}

                  {activeStepIdx === 2 && (
                    <g>
                      <rect x="132" y="106" width="122" height="158" rx="14" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="2" />
                      <rect x="144" y="124" width="98" height="122" rx="6" fill="var(--bg-canvas)" stroke="var(--accent)" strokeWidth="1.6" />
                      <rect x="176" y="113" width="34" height="5" rx="2.5" fill="var(--ink-primary)" />
                      <rect x="92" y="92" width="202" height="184" rx="4" fill="none" stroke="var(--accent)" strokeWidth="1" strokeDasharray="4 4" />
                      <text x="193" y="286" textAnchor="middle" fill="var(--accent)" fontSize="9" fontFamily="var(--font-mono)">
                        16:9 / 9:16 CROP GUIDE
                      </text>
                    </g>
                  )}

                  {activeStepIdx === 3 && (
                    <g>
                      <polygon points="104,76 48,260 198,260" fill="var(--accent)" opacity="0.14" />
                      <polygon points="282,76 188,260 338,260" fill="var(--ink-primary)" opacity="0.08" />
                      <circle cx="104" cy="84" r="7" fill="var(--accent)" />
                      <circle cx="282" cy="84" r="7" fill="var(--ink-primary)" />
                      <rect x="158" y="142" width="70" height="92" rx="6" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.8" />
                      <ellipse cx="193" cy="252" rx="76" ry="12" fill="var(--ink-primary)" opacity="0.14" />
                    </g>
                  )}

                  {activeStepIdx === 4 && (
                    <g>
                      <path d="M 76 238 Q 193 96 310 218" fill="none" stroke="var(--accent)" strokeWidth="2.2" />
                      <circle cx="76" cy="238" r="5" fill="var(--ink-primary)" />
                      <circle cx="310" cy="218" r="5" fill="var(--accent)" />
                      <rect x="166" y="160" width="54" height="68" rx="6" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.6" />
                      <polygon points="236,154 198,186 218,204" fill="var(--accent)" opacity="0.24" />
                      <circle cx="236" cy="154" r="6" fill="var(--accent)" />
                    </g>
                  )}

                  {activeStepIdx === 5 && (
                    <g>
                      <rect x="52" y="92" width="118" height="22" rx="4" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="1.4" />
                      <text x="64" y="107" fill="var(--ink-primary)" fontSize="9" fontWeight="600">
                        Headline Overlay
                      </text>
                      {Array.from({ length: 16 }, (_, b) => {
                        const h = 18 + Math.abs(Math.sin(b * 0.9)) * 48;
                        return (
                          <rect
                            key={`st6-${b}`}
                            x={66 + b * 16}
                            y={226 - h / 2}
                            width="9"
                            height={h}
                            rx="2"
                            fill={b < 10 ? 'var(--accent)' : 'var(--border-control)'}
                          />
                        );
                      })}
                    </g>
                  )}

                  {activeStepIdx === 6 && (
                    <g>
                      <rect x="78" y="128" width="230" height="114" rx="10" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="1.8" />
                      <text x="98" y="158" fill="var(--ink-primary)" fontSize="11" fontWeight="600">
                        Rendering 1080p 60 FPS MP4
                      </text>
                      <rect x="98" y="176" width="190" height="10" rx="5" fill="var(--bg-surface-muted)" />
                      <rect x="98" y="176" width="148" height="10" rx="5" fill="var(--accent)" />
                      <text x="98" y="212" fill="var(--ink-secondary)" fontSize="9" fontFamily="var(--font-mono)">
                        FRAME 374 / 480 (WEBCODECS)
                      </text>
                    </g>
                  )}

                  {/* Right Inspector Popover card */}
                  <rect
                    x="376"
                    y="66"
                    width="162"
                    height="238"
                    rx="8"
                    fill="var(--bg-surface)"
                    stroke={currentStep.dockIndex >= 0 ? 'var(--accent)' : 'var(--border-subtle)'}
                    strokeWidth={currentStep.dockIndex >= 0 ? 1.8 : 1.2}
                  />
                  <text x="392" y="92" fill="var(--ink-primary)" fontSize="11" fontWeight="600">
                    {currentStep.shortLabel}
                  </text>
                  <rect x="392" y="108" width="130" height="8" rx="4" fill="var(--bg-surface-muted)" />
                  <rect x="392" y="108" width="82" height="8" rx="4" fill="var(--accent)" opacity="0.85" />
                  <rect x="392" y="132" width="130" height="24" rx="5" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
                  <rect x="392" y="166" width="130" height="24" rx="5" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
                  <rect x="392" y="200" width="130" height="24" rx="5" fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
                  <rect x="392" y="246" width="130" height="34" rx="6" fill="var(--bg-surface-muted)" />

                  {/* Vector connector beam linking active dock tab to inspector / export */}
                  <path
                    d={`M ${activeTabCenterX} ${activeTabY} L ${activeTabCenterX} 312 L ${targetPointX} ${targetPointY}`}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="1.6"
                    strokeDasharray="4 4"
                  />
                  <circle cx={targetPointX} cy={targetPointY} r="4" fill="var(--accent)" />

                  {/* Real 8-Tab Bottom Floating Dock */}
                  <rect
                    x="40"
                    y="316"
                    width="480"
                    height="36"
                    rx="9"
                    fill="var(--bg-surface)"
                    stroke="var(--border-control)"
                    strokeWidth="1.2"
                  />
                  {DOCK_TABS.map((label, i) => {
                    const tx = 48 + i * 58;
                    const highlighted = currentStep.dockIndex === i;
                    return (
                      <g key={label}>
                        <rect
                          x={tx}
                          y="322"
                          width="52"
                          height="24"
                          rx="5"
                          fill={highlighted ? 'var(--accent)' : 'transparent'}
                        />
                        <text
                          x={tx + 26}
                          y="337"
                          textAnchor="middle"
                          fill={highlighted ? 'var(--accent-ink)' : 'var(--ink-secondary)'}
                          fontSize="9"
                          fontWeight={highlighted ? '600' : '500'}
                          fontFamily="var(--font-sans)"
                        >
                          {label}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Interactive step selector strip beneath SVG */}
                <div
                  className="mt-3 flex flex-wrap gap-1.5"
                  role="tablist"
                  aria-label="Jump to studio guide step"
                >
                  {GUIDE_STEPS.map((step, idx) => {
                    const active = idx === activeStepIdx;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => jumpToStep(idx)}
                        className={`min-h-10 rounded-[var(--radius-control)] border px-2.5 text-xs font-medium transition-colors sm:min-h-8 ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:border-[var(--border-control)]'
                        }`}
                      >
                        <span className="font-mono-num mr-1 opacity-80">{step.number}</span>
                        {step.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Scrolling 7-Step Instructions */}
            <ol className="space-y-6 lg:col-span-6">
              {GUIDE_STEPS.map((step, idx) => {
                const isActive = idx === activeStepIdx;
                return (
                  <li
                    key={step.id}
                    id={step.id}
                    data-guide-step
                    className={`scroll-mt-24 rounded-[var(--radius-panel)] border p-5 transition-colors sm:p-6 ${
                      isActive
                        ? 'border-[var(--accent)] bg-[var(--bg-surface)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-num text-xs font-medium text-[var(--accent)]">
                        Step {step.number}
                      </span>
                      <span className="font-mono-num text-[11px] text-[var(--ink-secondary)]">
                        {step.shortLabel}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {step.summary}
                    </p>

                    <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[var(--ink-primary)]">
                      {step.actions.map((action) => (
                        <li key={action}>{action}</li>
                      ))}
                    </ol>

                    <p className="mt-4 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      Tip: {step.tip}
                    </p>

                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => onOpenStudio(step.tool)}
                        className="inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)]"
                      >
                        {step.ctaLabel}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {/* Keyboard & Pointer Reference */}
      <section
        id="shortcuts"
        className="scroll-mt-16 border-t border-[var(--border-subtle)] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="text-2xl font-semibold tracking-tight text-[var(--ink-primary)]">
                Stage controls &amp; shortcuts
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Direct pointer gestures and keyboard shortcuts available inside the studio.
              </p>
            </div>

            <dl className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)] lg:col-span-8">
              {SHORTCUTS.map((item) => (
                <div
                  key={item.key}
                  className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <dt>
                    <kbd className="font-mono-num inline-block rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-medium text-[var(--ink-primary)]">
                      {item.key}
                    </kbd>
                  </dt>
                  <dd className="text-sm text-[var(--ink-secondary)]">{item.action}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Interactive FAQ Accordion */}
      <section
        id="faq"
        className="scroll-mt-16 border-t border-[var(--border-subtle)] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="text-2xl font-semibold tracking-tight text-[var(--ink-primary)]">
                Common questions
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Straight answers about privacy, local encoding, and sharing links.
              </p>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)] lg:col-span-8">
              {FAQ_ITEMS.map((item, idx) => {
                const expanded = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setOpenFaq(expanded ? null : idx)}
                      className="flex min-h-14 w-full items-center justify-between gap-4 py-4 text-left text-sm font-semibold text-[var(--ink-primary)] hover:text-[var(--accent)] sm:text-base"
                    >
                      <span>{item.q}</span>
                      <span
                        aria-hidden="true"
                        className="font-mono-num shrink-0 text-base text-[var(--ink-secondary)]"
                      >
                        {expanded ? '-' : '+'}
                      </span>
                    </button>
                    {expanded && (
                      <p className="pb-4 pr-8 text-sm leading-relaxed text-[var(--ink-secondary)]">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Closing Scroll-Scrubbed Aperture Curtain */}
      <section
        ref={curtainRef}
        aria-label="Open Vitrine Studio"
        className="relative overflow-hidden border-t border-[var(--border-subtle)] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <div className="relative rounded-[var(--radius-panel)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-12 sm:px-12 sm:py-16">
            {/* Converging SVG Corner Aperture Brackets */}
            <svg
              viewBox="0 0 600 240"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <g transform={`translate(${(-bladeOffset).toFixed(1)} ${(-bladeOffset * 0.6).toFixed(1)})`}>
                <path d="M18 52 L18 18 L52 18" fill="none" stroke="var(--accent)" strokeWidth="2" />
              </g>
              <g transform={`translate(${bladeOffset.toFixed(1)} ${(-bladeOffset * 0.6).toFixed(1)})`}>
                <path d="M548 18 L582 18 L582 52" fill="none" stroke="var(--accent)" strokeWidth="2" />
              </g>
              <g transform={`translate(${(-bladeOffset).toFixed(1)} ${(bladeOffset * 0.6).toFixed(1)})`}>
                <path d="M18 188 L18 222 L52 222" fill="none" stroke="var(--accent)" strokeWidth="2" />
              </g>
              <g transform={`translate(${bladeOffset.toFixed(1)} ${(bladeOffset * 0.6).toFixed(1)})`}>
                <path d="M548 222 L582 222 L582 188" fill="none" stroke="var(--accent)" strokeWidth="2" />
              </g>
            </svg>

            <h2 className="text-[clamp(1.75rem,3.6vw,2.7rem)] font-semibold tracking-tight text-[var(--ink-primary)]">
              Ready to direct your own 3D showcase?
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              Drop screenshots straight onto the stage, test all 9 formations and 8 physical frames,
              and export 60 FPS MP4 clips with zero signup.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onOpenStudio()}
                className="inline-flex min-h-12 items-center rounded-[var(--radius-control)] bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
              >
                Open Studio
              </button>
              <a
                href="#top"
                className="inline-flex min-h-12 items-center rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-5 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)]"
              >
                Back to Top
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
