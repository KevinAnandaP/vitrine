import { useCallback, useEffect, useState } from 'react';
import { markTourCompleted } from '../store/tourStorage.ts';
import { useStudioStore } from '../store/useStudioStore.ts';
import type { ToolId } from '../types/studio.ts';

interface TourStep {
  title: string;
  body: string;
  selector: string | null;
  openTool?: ToolId;
}

const TOUR_STEPS: TourStep[] = [
  {
    title: 'Welcome to Vitrine Studio',
    body: 'Drag anywhere on the canvas to orbit around your 3D cards, scroll or pinch to zoom, and press Space to play or pause.',
    selector: null,
  },
  {
    title: 'Start with a full preset',
    body: 'Open Presets to apply a complete curated combination of layout, frame, lighting, backdrop, and camera sweep in one click.',
    selector: '[data-tour="presets"]',
  },
  {
    title: 'Upload your slides',
    body: 'Open Slides to drop PNG, JPG, WebP, or AVIF images, reorder them, or reset back to the 6 sample cards.',
    selector: '[data-tour="slides"]',
  },
  {
    title: 'Pick a motion layout',
    body: 'Choose from 9 parametric 3D formations (Carousel Drum, Helix Ribbon, Cascade Fall, and more) plus ambient float, breathe, or sway.',
    selector: '[data-tour="layout"]',
  },
  {
    title: 'Style your 3D frames',
    body: 'Switch between 8 physical frames including Phone, Tablet, Browser, Vinyl Sleeve, Glass Slab, and Framed Poster, plus custom frame color tint.',
    selector: '[data-tour="frame"]',
  },
  {
    title: 'Shape lighting and backdrop',
    body: 'Try 6 studio lighting rigs (including Golden Hour and Blueprint Studio), switch between solid or gradient backdrops, or turn on transparency.',
    selector: '[data-tour="light"]',
  },
  {
    title: 'Choreograph camera motion',
    body: 'Pick one of 6 Camera Move Templates (Hero Push-In, Crane Reveal, Diagonal Flyby, and more), enable Auto-Orbit, or capture manual Start and End keyframes.',
    selector: '[data-tour="camera"]',
  },
  {
    title: 'Export video',
    body: 'Click Export to render a frame-accurate 720p or 1080p MP4 (or WebM) right inside your browser with zero server uploads.',
    selector: '[data-tour="export"]',
  },
  {
    title: 'Share an interactive embed',
    body: 'Click Share to copy a live draggable link or an iframe snippet for your portfolio site. You can replay this tour anytime from the top bar.',
    selector: '[data-tour="share"]',
  },
];

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface StudioTourProps {
  open: boolean;
  onClose: () => void;
}

export function StudioTour({ open, onClose }: StudioTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const setActiveTool = useStudioStore((s) => s.setActiveTool);

  const step = TOUR_STEPS[stepIndex] ?? TOUR_STEPS[0]!;

  const finish = useCallback(() => {
    markTourCompleted();
    setStepIndex(0);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    setStepIndex(0);
    setActiveTool(null);
  }, [open, setActiveTool]);

  useEffect(() => {
    if (!open) return;
    const measure = () => {
      if (!step.selector) {
        setTargetRect(null);
        return;
      }
      const el = document.querySelector<HTMLElement>(step.selector);
      if (!el) {
        setTargetRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) {
        setTargetRect(null);
        return;
      }
      const pad = 6;
      setTargetRect({
        top: Math.max(4, r.top - pad),
        left: Math.max(4, r.left - pad),
        width: r.width + pad * 2,
        height: r.height + pad * 2,
      });
    };

    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [open, step.selector]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        finish();
      } else if (e.key === 'ArrowRight') {
        if (stepIndex < TOUR_STEPS.length - 1) setStepIndex((i) => i + 1);
        else finish();
      } else if (e.key === 'ArrowLeft' && stepIndex > 0) {
        setStepIndex((i) => i - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, stepIndex, finish]);

  if (!open) return null;

  const isLast = stepIndex === TOUR_STEPS.length - 1;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;

  // Position tooltip neatly above bottom-dock highlights or below top-bar highlights without clipping.
  const cardStyle: React.CSSProperties = (() => {
    if (!targetRect) {
      return {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
      };
    }
    const cardW = Math.min(320, vw - 24);
    const centerLeft = Math.max(
      12,
      Math.min(vw - cardW - 12, targetRect.left + targetRect.width / 2 - cardW / 2),
    );
    const placeAbove = targetRect.top > vh * 0.52;
    if (placeAbove) {
      return {
        left: `${centerLeft}px`,
        bottom: `${Math.max(12, vh - targetRect.top + 14)}px`,
        width: `${cardW}px`,
      };
    }
    return {
      left: `${centerLeft}px`,
      top: `${Math.min(vh - 220, targetRect.top + targetRect.height + 14)}px`,
      width: `${cardW}px`,
    };
  })();

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label={`Studio tour step ${stepIndex + 1} of ${TOUR_STEPS.length}: ${step.title}`}
    >
      {/* Dim backdrop with cutout spotlight when a target element is highlighted */}
      {targetRect ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-[var(--radius-control)] border-2 border-[var(--accent)] transition-all duration-200"
          style={{
            top: `${targetRect.top}px`,
            left: `${targetRect.left}px`,
            width: `${targetRect.width}px`,
            height: `${targetRect.height}px`,
            boxShadow: '0 0 0 9999px rgba(10, 10, 9, 0.58)',
          }}
        />
      ) : (
        <div aria-hidden="true" className="fixed inset-0 bg-black/55" />
      )}

      {/* Click-blocker overlay so clicks outside coach card don't accidentally hit controls */}
      <div className="fixed inset-0" onClick={(e) => e.stopPropagation()} aria-hidden="true" />

      <div
        className="fixed z-10 w-[min(320px,calc(100vw-24px))] rounded-[var(--radius-panel)] border border-[var(--border-control)] bg-[var(--bg-surface)] p-4 text-[var(--ink-primary)] shadow-[var(--shadow-float)]"
        style={cardStyle}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono-num text-[11px] font-medium text-[var(--accent)]">
            Step {stepIndex + 1} / {TOUR_STEPS.length}
          </span>
          <button
            type="button"
            onClick={finish}
            className="text-xs text-[var(--ink-secondary)] underline decoration-[var(--border-control)] underline-offset-2 hover:text-[var(--ink-primary)]"
          >
            Skip tour
          </button>
        </div>

        <h2 className="mt-2 text-sm font-semibold tracking-tight text-[var(--ink-primary)]">
          {step.title}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">{step.body}</p>

        {/* Progress dots */}
        <div className="mt-3 flex items-center gap-1" aria-hidden="true">
          {TOUR_STEPS.map((_, idx) => (
            <span
              key={idx}
              className={`h-1 flex-1 rounded-full ${
                idx <= stepIndex ? 'bg-[var(--accent)]' : 'bg-[var(--bg-surface-muted)]'
              }`}
            />
          ))}
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={stepIndex === 0}
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            className="min-h-10 rounded-[var(--radius-control)] border border-[var(--border-control)] px-3 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)] disabled:opacity-35 sm:min-h-8"
          >
            Back
          </button>
          <button
            type="button"
            onClick={() => {
              if (isLast) finish();
              else setStepIndex((i) => i + 1);
            }}
            className="min-h-10 rounded-[var(--radius-control)] bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] sm:min-h-8"
          >
            {isLast ? 'Start creating' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}
