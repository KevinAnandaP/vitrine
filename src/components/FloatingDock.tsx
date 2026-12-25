import { useEffect, useState, type ReactNode } from 'react';
import { playbackClock, setClockTime, subscribeClock } from '../engine/clock.ts';
import { useStudioStore } from '../store/useStudioStore.ts';
import type { ToolId } from '../types/studio.ts';
import {
  AudioIcon,
  CameraIcon,
  FrameIcon,
  LayoutIcon,
  LightIcon,
  OverlayIcon,
  PauseIcon,
  PlayIcon,
  PresetsIcon,
  SlidesIcon,
} from './ui/Icons.tsx';

export interface DockToolDef {
  id: ToolId;
  label: string;
  icon: ReactNode;
}

const DEFAULT_TOOLS: DockToolDef[] = [
  { id: 'presets', label: 'Presets', icon: <PresetsIcon /> },
  { id: 'slides', label: 'Slides', icon: <SlidesIcon /> },
  { id: 'layout', label: 'Layout', icon: <LayoutIcon /> },
  { id: 'frame', label: 'Frame', icon: <FrameIcon /> },
  { id: 'light', label: 'Light', icon: <LightIcon /> },
  { id: 'camera', label: 'Camera', icon: <CameraIcon /> },
  { id: 'audio', label: 'Audio', icon: <AudioIcon /> },
  { id: 'overlay', label: 'Text', icon: <OverlayIcon /> },
];

function formatTimecode(sec: number): string {
  const clamped = Math.max(0, sec);
  const s = Math.floor(clamped);
  const cs = Math.floor((clamped - s) * 100);
  return `${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}s`;
}

interface FloatingDockProps {
  tools?: DockToolDef[];
}

export function FloatingDock({ tools = DEFAULT_TOOLS }: FloatingDockProps) {
  const activeTool = useStudioStore((s) => s.activeTool);
  const setActiveTool = useStudioStore((s) => s.setActiveTool);
  const isPlaying = useStudioStore((s) => s.isPlaying);
  const togglePlaying = useStudioStore((s) => s.togglePlaying);
  const durationSec = useStudioStore((s) => s.durationSec);

  const [timeSec, setTimeSec] = useState(playbackClock.timeSec);

  useEffect(() => {
    return subscribeClock((t) => setTimeSec(t));
  }, []);

  return (
    <nav
      aria-label="Studio controls"
      className="fixed inset-x-0 bottom-0 z-30 flex justify-center px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-4 sm:pb-4"
    >
      <div className="vitrine-dock-glass flex w-full max-w-4xl flex-col gap-2 rounded-[var(--radius-panel)] border border-[var(--border-subtle)] px-2.5 py-2 shadow-[var(--shadow-float)] sm:w-auto sm:flex-row sm:items-center sm:gap-3 sm:px-3">
        {/* Playback row */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
            title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
            onClick={togglePlaying}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)] sm:h-9 sm:w-9"
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>

          <div className="flex min-w-0 flex-1 items-center gap-2 sm:w-36">
            <label htmlFor="timeline-scrubber" className="sr-only">
              Timeline position
            </label>
            <input
              id="timeline-scrubber"
              type="range"
              min={0}
              max={durationSec}
              step={0.02}
              value={Math.min(durationSec, timeSec)}
              onChange={(e) => setClockTime(parseFloat(e.target.value))}
              className="h-6 w-full min-w-16 accent-[var(--accent)]"
            />
            <span className="font-mono-num w-11 shrink-0 text-right text-[11px] text-[var(--ink-secondary)]">
              {formatTimecode(timeSec)}
            </span>
          </div>
        </div>

        <span className="hidden h-6 w-px bg-[var(--border-subtle)] sm:inline-block" aria-hidden="true" />

        {/* Tool buttons */}
        <div
          className="grid grid-cols-8 gap-0.5 sm:flex sm:items-center sm:justify-start sm:gap-1"
          role="tablist"
          aria-label="Inspector tools"
        >
          {tools.map((tool) => {
            const active = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                role="tab"
                data-tour={tool.id}
                aria-selected={active}
                aria-controls={`panel-${tool.id}`}
                onClick={() => setActiveTool(tool.id)}
                className={`relative flex min-h-11 min-w-0 flex-col items-center justify-center gap-0.5 rounded-[var(--radius-control)] px-0.5 py-1 text-[9px] font-medium transition-colors sm:min-h-9 sm:min-w-11 sm:shrink-0 sm:flex-row sm:gap-1.5 sm:px-2.5 sm:text-xs ${
                  active
                    ? 'bg-[var(--bg-surface-muted)] text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {tool.icon}
                <span>{tool.label}</span>
                {active && (
                  <span
                    className="absolute inset-x-2 bottom-0 h-0.5 bg-[var(--accent)]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
