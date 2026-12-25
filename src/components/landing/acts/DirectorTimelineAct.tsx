import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CAMERA_TEMPLATES } from '../../../data/presets.ts';
import type { ToolId } from '../../../types/studio.ts';

interface DirectorTimelineActProps {
  onOpenStudio: (tool?: ToolId) => void;
}

interface CameraTrackGeometry {
  id: string;
  label: string;
  pathD: string;
  sample: (t: number) => { x: number; y: number };
}

const STAGE_CX = 460;
const STAGE_CY = 136;

// Mathematical trajectory curves matching each of Vitrine's 6 real Camera Move Templates
const CAMERA_TRACKS: CameraTrackGeometry[] = [
  {
    id: 'hero-push-in',
    label: 'Hero Push-In',
    pathD: 'M 150 218 Q 290 198 372 152',
    sample: (t) => {
      const mt = 1 - t;
      return {
        x: mt * mt * 150 + 2 * mt * t * 290 + t * t * 372,
        y: mt * mt * 218 + 2 * mt * t * 198 + t * t * 152,
      };
    },
  },
  {
    id: 'turntable-orbit',
    label: 'Turntable Orbit',
    pathD: 'M 190 136 A 270 86 0 1 1 730 136 A 270 86 0 1 1 190 136',
    sample: (t) => {
      const angle = Math.PI - t * Math.PI * 2;
      return {
        x: STAGE_CX + Math.cos(angle) * 270,
        y: STAGE_CY + Math.sin(angle) * 86,
      };
    },
  },
  {
    id: 'crane-reveal',
    label: 'Crane Reveal',
    pathD: 'M 170 226 C 245 215, 310 42, 680 62',
    sample: (t) => {
      const mt = 1 - t;
      return {
        x: mt * mt * mt * 170 + 3 * mt * mt * t * 245 + 3 * mt * t * t * 310 + t * t * t * 680,
        y: mt * mt * mt * 226 + 3 * mt * mt * t * 215 + 3 * mt * t * t * 42 + t * t * t * 62,
      };
    },
  },
  {
    id: 'diagonal-flyby',
    label: 'Diagonal Flyby',
    pathD: 'M 135 210 Q 460 32 785 210',
    sample: (t) => {
      const mt = 1 - t;
      return {
        x: mt * mt * 135 + 2 * mt * t * 460 + t * t * 785,
        y: mt * mt * 210 + 2 * mt * t * 32 + t * t * 210,
      };
    },
  },
  {
    id: 'pendulum-drift',
    label: 'Pendulum Drift',
    pathD: 'M 210 202 Q 460 242 710 202',
    sample: (t) => {
      const u = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
      const mt = 1 - u;
      return {
        x: mt * mt * 210 + 2 * mt * u * 460 + u * u * 710,
        y: mt * mt * 202 + 2 * mt * u * 242 + u * u * 202,
      };
    },
  },
  {
    id: 'overhead-tilt-down',
    label: 'Overhead Tilt-Down',
    pathD: 'M 460 34 C 570 36, 675 94, 660 208',
    sample: (t) => {
      const mt = 1 - t;
      return {
        x: mt * mt * mt * 460 + 3 * mt * mt * t * 570 + 3 * mt * t * t * 675 + t * t * t * 660,
        y: mt * mt * mt * 34 + 3 * mt * mt * t * 36 + 3 * mt * t * t * 94 + t * t * t * 208,
      };
    },
  },
];

const LIGHTING_RIGS = [
  { id: 'gallery-soft', name: 'Gallery Soft', coneAngle: -28 },
  { id: 'golden-hour', name: 'Golden Hour', coneAngle: 12 },
  { id: 'dark-chrome', name: 'Dark Chrome', coneAngle: 46 },
];

// Deterministic 40-bar musical audio envelope for the waveform SVG
const WAVEFORM_BARS = Array.from({ length: 40 }, (_, i) => {
  const norm = i / 39;
  const beat = Math.abs(Math.sin(i * 0.78)) * 0.65 + Math.abs(Math.cos(i * 1.45)) * 0.35;
  const envelope = Math.sin(norm * Math.PI) * 0.4 + 0.6;
  return Math.max(0.18, Math.min(1, beat * envelope));
});

export function DirectorTimelineAct({ onOpenStudio }: DirectorTimelineActProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const manualOverrideRef = useRef(false);
  const sweepTweenRef = useRef<gsap.core.Tween | null>(null);

  const [trackId, setTrackId] = useState<string>(CAMERA_TRACKS[3]!.id);
  const [progress, setProgress] = useState(0.24);
  const [manualMode, setManualMode] = useState(false);

  const handleSelectTrack = useCallback((id: string) => {
    manualOverrideRef.current = true;
    setManualMode(true);
    setTrackId(id);

    sweepTweenRef.current?.kill();
    const proxy = { t: 0 };
    sweepTweenRef.current = gsap.to(proxy, {
      t: 1,
      duration: 1.35,
      ease: 'power2.inOut',
      onUpdate: () => setProgress(proxy.t),
    });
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
          end: isDesktop ? '+=200%' : 'bottom 35%',
          scrub: 0.45,
          pin: isDesktop,
          anticipatePin: isDesktop ? 1 : 0,
          onUpdate: (self) => {
            if (manualOverrideRef.current) return;
            setProgress(self.progress);
          },
        },
      });
    });

    return () => {
      sweepTweenRef.current?.kill();
      mm.revert();
    };
  }, []);

  const activeTrack = CAMERA_TRACKS.find((c) => c.id === trackId) ?? CAMERA_TRACKS[0]!;
  const activeTemplateMeta = CAMERA_TEMPLATES.find((t) => t.id === trackId);
  const camPos = activeTrack.sample(progress);
  const aimAngleDeg = (Math.atan2(STAGE_CY - camPos.y, STAGE_CX - camPos.x) * 180) / Math.PI;

  const activeBarIdx = Math.min(WAVEFORM_BARS.length - 1, Math.floor(progress * WAVEFORM_BARS.length));
  const audioAmp = WAVEFORM_BARS[activeBarIdx] ?? 0.5;
  const stagePulseScale = 0.96 + audioAmp * 0.14;

  const rigIdx = Math.min(LIGHTING_RIGS.length - 1, Math.floor(progress * LIGHTING_RIGS.length));
  const activeRig = LIGHTING_RIGS[rigIdx] ?? LIGHTING_RIGS[0]!;

  const frameNum = Math.min(480, Math.max(1, Math.round(progress * 479) + 1));
  const timeSec = (progress * 8).toFixed(2);
  const playheadX = 60 + progress * 800;

  return (
    <section
      id="director"
      ref={sectionRef}
      aria-label="Scroll-driven camera rig, audio envelope, and MP4 export timeline"
      className="scroll-mt-16 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
    >
      <div className="mx-auto flex min-h-dvh max-w-7xl flex-col justify-center px-4 pt-20 pb-6 sm:px-6 lg:px-8">
        {/* Top editorial bar */}
        <div className="mb-6 grid items-end gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-2 flex items-center gap-3">
              <span className="font-mono-num text-xs font-medium text-[var(--accent)]">
                ACT 04 / 05
              </span>
              {manualMode && (
                <button
                  type="button"
                  onClick={() => {
                    manualOverrideRef.current = false;
                    setManualMode(false);
                  }}
                  className="rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)]"
                >
                  Resume scroll sync
                </button>
              )}
            </div>
            <h2 className="text-[clamp(1.75rem,3.3vw,2.6rem)] font-semibold leading-[1.08] tracking-tight text-[var(--ink-primary)]">
              Direct camera sweeps, lighting, audio sync, and 60 FPS MP4 export.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:col-span-5 lg:justify-end">
            <button
              type="button"
              onClick={() => onOpenStudio('camera')}
              className="inline-flex min-h-11 items-center rounded-[var(--radius-control)] bg-[var(--ink-primary)] px-4 text-xs font-semibold text-[var(--bg-canvas)] hover:opacity-90"
            >
              Open Camera in Studio
            </button>
            <button
              type="button"
              onClick={() => onOpenStudio('audio')}
              className="inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)]"
            >
              Open Audio in Studio
            </button>
          </div>
        </div>

        {/* Main Director's Rig + Audio & Filmstrip Interactive SVG */}
        <div className="overflow-hidden rounded-[var(--radius-panel)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-3 font-mono-num text-[var(--ink-secondary)]">
              <span className="text-[var(--ink-primary)]">{activeTrack.label.toUpperCase()}</span>
              <span>RIG: {activeRig.name.toUpperCase()}</span>
              <span className="text-[var(--accent)]">
                AUDIO PULSE +{(audioAmp * 14).toFixed(0)}%
              </span>
            </div>
            <div className="font-mono-num text-[var(--ink-primary)]">
              FRAME {String(frameNum).padStart(3, '0')} / 480 &nbsp;|&nbsp; {timeSec}s / 8.00s &nbsp;|&nbsp; 1080P 60FPS MP4
            </div>
          </div>

          <svg
            viewBox="0 0 920 390"
            role="img"
            aria-label={`Interactive SVG camera rig showing ${activeTrack.label} path, synchronized audio waveform, and MP4 export filmstrip`}
            className="h-auto w-full select-none"
          >
            <defs>
              <linearGradient id="frustum-grad" x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.32" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.02" />
              </linearGradient>
              <linearGradient id="light-cone-grad" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="var(--ink-primary)" stopOpacity="0.14" />
                <stop offset="100%" stopColor="var(--ink-primary)" stopOpacity="0" />
              </linearGradient>
              <clipPath id="filmstrip-clip">
                <rect x="60" y="342" width="800" height="44" rx="4" />
              </clipPath>
            </defs>

            {/* UPPER STAGE: Overhead Camera Crane & Studio Lighting Rig */}
            <g>
              {/* Concentric stage rings */}
              <ellipse
                cx={STAGE_CX}
                cy={STAGE_CY}
                rx="270"
                ry="86"
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth="1"
                strokeDasharray="4 6"
              />
              <ellipse
                cx={STAGE_CX}
                cy={STAGE_CY}
                rx="132"
                ry="44"
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth="1"
              />

              {/* Sweeping Studio Light Cone */}
              <g
                transform={`translate(${STAGE_CX} ${STAGE_CY}) rotate(${(activeRig.coneAngle + (progress - 0.5) * 34).toFixed(1)})`}
              >
                <polygon points="0,-118 -72,40 72,40" fill="url(#light-cone-grad)" />
                <rect x="-14" y="-124" width="28" height="8" rx="2" fill="var(--ink-secondary)" />
              </g>

              {/* Active Camera Guide Track (full dashed + active vermilion progress overlay) */}
              <path
                d={activeTrack.pathD}
                fill="none"
                stroke="var(--border-control)"
                strokeWidth="1.6"
                strokeDasharray="6 6"
              />
              <path
                d={activeTrack.pathD}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.4"
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray="100"
                strokeDashoffset={(100 * (1 - progress)).toFixed(1)}
              />

              {/* Center 3D Stage Cluster reacting to live audio amplitude */}
              <g
                transform={`translate(${STAGE_CX} ${STAGE_CY}) scale(${stagePulseScale.toFixed(3)})`}
              >
                <rect
                  x="-38"
                  y="-46"
                  width="76"
                  height="92"
                  rx="8"
                  fill="var(--bg-canvas)"
                  stroke="var(--ink-primary)"
                  strokeWidth="1.8"
                />
                <rect
                  x="-26"
                  y="-34"
                  width="52"
                  height="50"
                  rx="4"
                  fill="var(--bg-surface-muted)"
                  stroke="var(--border-subtle)"
                  strokeWidth="1"
                />
                <circle cx="0" cy="-9" r={10 + audioAmp * 5} fill="var(--accent)" opacity="0.88" />
                <text
                  x="0"
                  y="34"
                  textAnchor="middle"
                  fill="var(--ink-secondary)"
                  fontSize="9"
                  fontFamily="var(--font-mono)"
                >
                  3D STAGE
                </text>
              </g>

              {/* Articulated Camera Body + Rotating Viewing Frustum Cone locked to center stage */}
              <g
                transform={`translate(${camPos.x.toFixed(1)} ${camPos.y.toFixed(1)}) rotate(${aimAngleDeg.toFixed(1)})`}
              >
                {/* Frustum cone pointing toward center stage */}
                <polygon points="10,0 132,-44 132,44" fill="url(#frustum-grad)" />
                <line x1="10" y1="0" x2="132" y2="-44" stroke="var(--accent)" strokeWidth="1" opacity="0.5" />
                <line x1="10" y1="0" x2="132" y2="44" stroke="var(--accent)" strokeWidth="1" opacity="0.5" />

                {/* Camera body + matte box */}
                <rect
                  x="-15"
                  y="-10"
                  width="24"
                  height="20"
                  rx="4"
                  fill="var(--bg-surface)"
                  stroke="var(--ink-primary)"
                  strokeWidth="2"
                />
                <polygon
                  points="9,-6 17,-10 17,10 9,6"
                  fill="var(--accent)"
                />
                <circle cx="-3" cy="0" r="3" fill="var(--accent)" />
              </g>
            </g>

            {/* Divider between stage & timeline */}
            <line x1="30" y1="256" x2="890" y2="256" stroke="var(--border-subtle)" strokeWidth="1" />

            {/* LOWER STAGE: 40-Bar Audio Waveform + Scrubbed Playhead + Export Filmstrip */}
            <g>
              <text x="60" y="276" fill="var(--ink-secondary)" fontSize="10" fontFamily="var(--font-mono)">
                AUDIO ENVELOPE SYNC
              </text>
              <text x="860" y="276" textAnchor="end" fill="var(--ink-secondary)" fontSize="10" fontFamily="var(--font-mono)">
                WEBCODECS FRAME STEP
              </text>

              {/* 40 reactive waveform bars */}
              {WAVEFORM_BARS.map((bar, idx) => {
                const bx = 62 + idx * 20;
                const dist = Math.abs(idx - activeBarIdx);
                const boost = dist < 3 ? 1 + (3 - dist) * 0.14 : 1;
                const h = Math.min(48, bar * 40 * boost);
                const passed = idx <= activeBarIdx;
                return (
                  <rect
                    key={`wave-${idx}`}
                    x={bx}
                    y={(310 - h / 2).toFixed(1)}
                    width="11"
                    height={h.toFixed(1)}
                    rx="2"
                    fill={passed ? 'var(--accent)' : 'var(--border-control)'}
                    opacity={passed ? 0.92 : 0.42}
                  />
                );
              })}

              {/* Horizontal MP4 Filmstrip sliding with scroll */}
              <g clipPath="url(#filmstrip-clip)">
                <g transform={`translate(${(-progress * 120).toFixed(1)} 0)`}>
                  {Array.from({ length: 14 }, (_, f) => {
                    const fx = 60 + f * 72;
                    return (
                      <g key={`film-${f}`}>
                        <rect
                          x={fx}
                          y="346"
                          width="62"
                          height="34"
                          rx="3"
                          fill="var(--bg-canvas)"
                          stroke="var(--border-subtle)"
                          strokeWidth="1.2"
                        />
                        <rect x={fx + 6} y="352" width="16" height="10" rx="1.5" fill="var(--bg-surface-muted)" />
                        <circle cx={fx + 42} cy="363" r="6" fill="var(--accent)" opacity="0.45" />
                        <text
                          x={fx + 6}
                          y="374"
                          fill="var(--ink-secondary)"
                          fontSize="8"
                          fontFamily="var(--font-mono)"
                        >
                          F{String(f * 36 + 1).padStart(3, '0')}
                        </text>
                      </g>
                    );
                  })}
                </g>
              </g>

              {/* Scrubbed Vermilion Playhead Line spanning waveform + filmstrip */}
              <line
                x1={playheadX.toFixed(1)}
                y1="282"
                x2={playheadX.toFixed(1)}
                y2="384"
                stroke="var(--accent)"
                strokeWidth="2"
              />
              <polygon
                points={`${(playheadX - 6).toFixed(1)},282 ${(playheadX + 6).toFixed(1)},282 ${playheadX.toFixed(1)},291`}
                fill="var(--accent)"
              />
            </g>
          </svg>

          {/* Interactive Camera Template Buttons + Manual Playhead Scrubber */}
          <div className="mt-4 grid gap-4 border-t border-[var(--border-subtle)] pt-4 lg:grid-cols-12 lg:items-center">
            <div
              className="flex flex-wrap gap-1.5 lg:col-span-8"
              role="radiogroup"
              aria-label="Camera move templates"
            >
              {CAMERA_TRACKS.map((track) => {
                const active = track.id === trackId;
                return (
                  <button
                    key={track.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleSelectTrack(track.id)}
                    className={`min-h-10 rounded-[var(--radius-control)] border px-3 text-xs font-medium transition-colors sm:min-h-9 ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:border-[var(--border-control)] hover:bg-[var(--bg-surface-muted)]'
                    }`}
                  >
                    {track.label}
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-4">
              <div className="mb-1 flex items-center justify-between text-xs">
                <label htmlFor="director-scrub-slider" className="font-medium text-[var(--ink-primary)]">
                  Scrub Camera &amp; Audio
                </label>
                <span className="font-mono-num text-[11px] text-[var(--ink-secondary)]">
                  {timeSec}s
                </span>
              </div>
              <input
                id="director-scrub-slider"
                type="range"
                min={0}
                max={100}
                value={Math.round(progress * 100)}
                onChange={(e) => {
                  manualOverrideRef.current = true;
                  setManualMode(true);
                  setProgress(Number(e.target.value) / 100);
                }}
                className="vitrine-range w-full"
              />
              {activeTemplateMeta && (
                <p className="mt-1 text-[11px] text-[var(--ink-secondary)]">
                  {activeTemplateMeta.note}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
