import { useStudioStore } from '../../store/useStudioStore.ts';
import {
  applyCameraKeyframe,
  captureCurrentCamera,
  resetCameraView,
} from '../../scene/cameraBridge.ts';
import type { EasingId } from '../../types/studio.ts';
import { SegmentedControl } from '../ui/SegmentedControl.tsx';
import { SliderControl } from '../ui/SliderControl.tsx';

const EASING_OPTIONS: { value: EasingId; label: string }[] = [
  { value: 'linear', label: 'Linear' },
  { value: 'ease-in-out', label: 'Ease' },
  { value: 'cubic-out', label: 'Decel' },
  { value: 'smooth-step', label: 'Smooth' },
];

function formatVec(v: [number, number, number]): string {
  return `${v[0].toFixed(1)}, ${v[1].toFixed(1)}, ${v[2].toFixed(1)}`;
}

export function CameraPanel() {
  const camera = useStudioStore((s) => s.camera);
  const setCameraStart = useStudioStore((s) => s.setCameraStart);
  const setCameraEnd = useStudioStore((s) => s.setCameraEnd);
  const swapCameraKeyframes = useStudioStore((s) => s.swapCameraKeyframes);
  const updateCamera = useStudioStore((s) => s.updateCamera);

  const hasPath = Boolean(camera.start && camera.end);

  const handleSetStart = () => {
    const kf = captureCurrentCamera();
    if (kf) setCameraStart(kf);
  };

  const handleSetEnd = () => {
    const kf = captureCurrentCamera();
    if (kf) setCameraEnd(kf);
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-[var(--ink-secondary)]">
        Orbit the 3D viewport to compose a shot, then capture Start and End keyframes.
      </p>

      <div className="flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3 py-2">
        <label htmlFor="auto-orbit-toggle" className="text-xs font-medium text-[var(--ink-primary)]">
          Auto-Orbit Turntable (360°)
        </label>
        <input
          id="auto-orbit-toggle"
          type="checkbox"
          checked={camera.autoOrbit}
          onChange={(e) =>
            updateCamera({
              autoOrbit: e.target.checked,
              ...(e.target.checked ? { animatePath: false } : {}),
            })
          }
          className="h-4 w-4 accent-[var(--accent)]"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <button
            type="button"
            onClick={handleSetStart}
            className="min-h-11 w-full rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)] sm:min-h-9"
          >
            Set Start
          </button>
          <p className="font-mono-num truncate text-center text-[10px] text-[var(--ink-secondary)]">
            {camera.start ? formatVec(camera.start.position) : 'Not set'}
          </p>
        </div>

        <div className="space-y-1">
          <button
            type="button"
            onClick={handleSetEnd}
            className="min-h-11 w-full rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)] sm:min-h-9"
          >
            Set End
          </button>
          <p className="font-mono-num truncate text-center text-[10px] text-[var(--ink-secondary)]">
            {camera.end ? formatVec(camera.end.position) : 'Not set'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          disabled={!hasPath}
          onClick={() => updateCamera({ animatePath: !camera.animatePath })}
          className={`min-h-10 flex-1 rounded-[var(--radius-control)] px-3 text-xs font-medium transition-colors disabled:opacity-40 sm:min-h-8 ${
            camera.animatePath
              ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
              : 'border border-[var(--border-control)] text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)]'
          }`}
        >
          {camera.animatePath ? 'Sweep Active' : 'Enable Sweep'}
        </button>
        <button
          type="button"
          disabled={!hasPath}
          onClick={swapCameraKeyframes}
          className="min-h-10 rounded-[var(--radius-control)] border border-[var(--border-control)] px-2.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)] disabled:opacity-40 sm:min-h-8"
        >
          Swap
        </button>
        <button
          type="button"
          onClick={() => {
            setCameraStart(null);
            setCameraEnd(null);
            resetCameraView();
          }}
          className="min-h-10 rounded-[var(--radius-control)] border border-[var(--border-subtle)] px-2.5 text-xs text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--ink-primary)] sm:min-h-8"
        >
          Reset
        </button>
      </div>

      {(camera.start || camera.end) && (
        <div className="flex gap-1.5">
          {camera.start && (
            <button
              type="button"
              onClick={() => {
                updateCamera({ animatePath: false }, false);
                if (camera.start) applyCameraKeyframe(camera.start);
              }}
              className="min-h-9 flex-1 rounded-[var(--radius-sm)] bg-[var(--bg-surface-muted)] text-[11px] font-medium text-[var(--ink-primary)] hover:underline"
            >
              Jump to Start
            </button>
          )}
          {camera.end && (
            <button
              type="button"
              onClick={() => {
                updateCamera({ animatePath: false }, false);
                if (camera.end) applyCameraKeyframe(camera.end);
              }}
              className="min-h-9 flex-1 rounded-[var(--radius-sm)] bg-[var(--bg-surface-muted)] text-[11px] font-medium text-[var(--ink-primary)] hover:underline"
            >
              Jump to End
            </button>
          )}
        </div>
      )}

      <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3">
        <SegmentedControl
          label="Sweep Easing"
          value={camera.easing}
          columns={4}
          options={EASING_OPTIONS}
          onChange={(easing) => updateCamera({ easing })}
        />

        <SliderControl
          label="Field of View"
          value={camera.fov}
          min={25}
          max={70}
          step={1}
          unit="°"
          defaultValue={42}
          onChange={(fov) => updateCamera({ fov }, false)}
          onCommit={(fov) => updateCamera({ fov }, true)}
        />
      </div>
    </div>
  );
}
