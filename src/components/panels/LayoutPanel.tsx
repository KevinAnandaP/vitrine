import { DEFAULT_LAYOUT_PARAMS, useStudioStore } from '../../store/useStudioStore.ts';
import type { AmbientMotionId, LayoutPresetId } from '../../types/studio.ts';
import { SegmentedControl } from '../ui/SegmentedControl.tsx';
import { SliderControl } from '../ui/SliderControl.tsx';

const LAYOUT_OPTIONS: { id: LayoutPresetId; label: string; note: string }[] = [
  { id: 'carousel-drum', label: 'Carousel Drum', note: 'Rotating cylindrical ring' },
  { id: 'orbit-wave', label: 'Orbit Wave', note: 'Inclined orbital wave' },
  { id: 'gallery-wall', label: 'Gallery Wall', note: 'Curved exhibition track' },
  { id: 'deck-stack', label: 'Deck Stack', note: 'Layered flipping card deck' },
  { id: 'sphere-cluster', label: 'Sphere Cluster', note: 'Fibonacci globe cluster' },
  { id: 'helix-ribbon', label: 'Helix Ribbon', note: 'Twisting dual-strand cylinder' },
  { id: 'cascade-fall', label: 'Cascade Fall', note: 'Sweeping diagonal waterfall' },
  { id: 'tilted-arc', label: 'Tilted Arc', note: 'Wide panoramic amphitheater' },
  { id: 'accordion-fold', label: 'Accordion Fold', note: 'Breathing folded screen wall' },
];

const AMBIENT_OPTIONS: { value: AmbientMotionId; label: string }[] = [
  { value: 'none', label: 'Off' },
  { value: 'float', label: 'Float' },
  { value: 'breathe', label: 'Breathe' },
  { value: 'sway', label: 'Sway' },
];

export function LayoutPanel() {
  const layoutPreset = useStudioStore((s) => s.layoutPreset);
  const layoutParams = useStudioStore((s) => s.layoutParams);
  const durationSec = useStudioStore((s) => s.durationSec);
  const setLayoutPreset = useStudioStore((s) => s.setLayoutPreset);
  const updateLayoutParams = useStudioStore((s) => s.updateLayoutParams);
  const setDurationSec = useStudioStore((s) => s.setDurationSec);

  return (
    <div className="space-y-4">
      <div className="max-h-56 space-y-1 overflow-y-auto pr-1" role="radiogroup" aria-label="Layout preset">
        {LAYOUT_OPTIONS.map((opt) => {
          const active = opt.id === layoutPreset;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setLayoutPreset(opt.id)}
              className={`flex min-h-11 w-full items-center justify-between rounded-[var(--radius-control)] border px-3 py-2 text-left transition-colors ${
                active
                  ? 'border-[var(--accent)] bg-[var(--bg-surface-muted)] text-[var(--ink-primary)]'
                  : 'border-transparent text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)]'
              }`}
            >
              <div>
                <p className="text-xs font-semibold">{opt.label}</p>
                <p className="text-[11px] text-[var(--ink-secondary)]">{opt.note}</p>
              </div>
              {active && (
                <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3">
        <SegmentedControl
          label="Ambient Motion"
          value={layoutParams.ambientMotion}
          columns={4}
          options={AMBIENT_OPTIONS}
          onChange={(ambientMotion) => updateLayoutParams({ ambientMotion })}
        />

        {layoutParams.ambientMotion !== 'none' && (
          <SliderControl
            label="Motion Intensity"
            value={layoutParams.motionIntensity}
            min={0.1}
            max={1}
            step={0.05}
            defaultValue={DEFAULT_LAYOUT_PARAMS.motionIntensity}
            formatValue={(v) => `${Math.round(v * 100)}%`}
            onChange={(motionIntensity) => updateLayoutParams({ motionIntensity }, false)}
            onCommit={(motionIntensity) => updateLayoutParams({ motionIntensity }, true)}
          />
        )}

        <SliderControl
          label="Speed (cycles per loop)"
          value={layoutParams.speed}
          min={-2}
          max={3}
          step={0.25}
          defaultValue={DEFAULT_LAYOUT_PARAMS.speed}
          onChange={(speed) => updateLayoutParams({ speed }, false)}
          onCommit={(speed) => updateLayoutParams({ speed }, true)}
        />
        <SliderControl
          label="Tilt"
          value={layoutParams.tilt}
          min={-40}
          max={40}
          step={1}
          unit="°"
          defaultValue={DEFAULT_LAYOUT_PARAMS.tilt}
          onChange={(tilt) => updateLayoutParams({ tilt }, false)}
          onCommit={(tilt) => updateLayoutParams({ tilt }, true)}
        />
        <SliderControl
          label="Radius"
          value={layoutParams.radius}
          min={1.6}
          max={6}
          step={0.1}
          defaultValue={DEFAULT_LAYOUT_PARAMS.radius}
          onChange={(radius) => updateLayoutParams({ radius }, false)}
          onCommit={(radius) => updateLayoutParams({ radius }, true)}
        />
        <SliderControl
          label="Spread / Wave"
          value={layoutParams.spread}
          min={0}
          max={2}
          step={0.05}
          defaultValue={DEFAULT_LAYOUT_PARAMS.spread}
          onChange={(spread) => updateLayoutParams({ spread }, false)}
          onCommit={(spread) => updateLayoutParams({ spread }, true)}
        />
        <SliderControl
          label="Card Scale"
          value={layoutParams.cardScale}
          min={0.5}
          max={1.6}
          step={0.05}
          unit="x"
          defaultValue={DEFAULT_LAYOUT_PARAMS.cardScale}
          onChange={(cardScale) => updateLayoutParams({ cardScale }, false)}
          onCommit={(cardScale) => updateLayoutParams({ cardScale }, true)}
        />
        <SliderControl
          label="Loop Duration"
          value={durationSec}
          min={3}
          max={15}
          step={0.5}
          unit="s"
          defaultValue={6}
          onChange={setDurationSec}
        />
      </div>
    </div>
  );
}
