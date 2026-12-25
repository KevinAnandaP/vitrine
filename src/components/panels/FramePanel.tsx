import { DEFAULT_STAGE, useStudioStore } from '../../store/useStudioStore.ts';
import type { AspectRatioId, FrameStyleId } from '../../types/studio.ts';
import { SegmentedControl } from '../ui/SegmentedControl.tsx';
import { SliderControl } from '../ui/SliderControl.tsx';

const FRAME_STYLES: { value: FrameStyleId; label: string }[] = [
  { value: 'flat', label: 'Flat Print' },
  { value: 'glass-slab', label: 'Glass Slab' },
  { value: 'browser', label: 'Browser' },
  { value: 'phone', label: 'Phone' },
  { value: 'tablet', label: 'Tablet' },
  { value: 'polaroid', label: 'Polaroid' },
  { value: 'vinyl-sleeve', label: 'Vinyl Sleeve' },
  { value: 'framed-poster', label: 'Framed Poster' },
];

const FRAME_TINTS = [
  { label: 'Obsidian', value: '#2C2A27' },
  { label: 'Brushed silver', value: '#9A9B9F' },
  { label: 'Warm stone', value: '#D8D3C8' },
  { label: 'Matte cream', value: '#F4F1E8' },
  { label: 'Walnut', value: '#5C3D2E' },
];

const ASPECT_OPTIONS: { value: AspectRatioId; label: string }[] = [
  { value: '16:9', label: '16:9' },
  { value: '1:1', label: '1:1' },
  { value: '9:16', label: '9:16' },
  { value: '4:5', label: '4:5' },
];

export function FramePanel() {
  const stage = useStudioStore((s) => s.stage);
  const updateStage = useStudioStore((s) => s.updateStage);

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <p className="text-xs font-medium text-[var(--ink-primary)]">3D Frame Style</p>
        <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="3D frame style">
          {FRAME_STYLES.map((opt) => {
            const active = stage.frameStyle === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => updateStage({ frameStyle: opt.value })}
                className={`min-h-11 rounded-[var(--radius-control)] border px-3 py-2 text-left text-xs font-medium transition-colors sm:min-h-9 ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--bg-surface-muted)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
        <div className="flex items-center justify-between">
          <label htmlFor="frame-tint-color" className="text-xs font-medium text-[var(--ink-primary)]">
            Frame Finish
          </label>
          <span className="font-mono-num text-[11px] uppercase text-[var(--ink-secondary)]">
            {stage.frameTint}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {FRAME_TINTS.map((swatch) => {
            const selected = stage.frameTint.toUpperCase() === swatch.value.toUpperCase();
            return (
              <button
                key={swatch.value}
                type="button"
                aria-label={`Set frame finish to ${swatch.label}`}
                title={swatch.label}
                onClick={() => updateStage({ frameTint: swatch.value })}
                className={`h-8 w-8 rounded-[var(--radius-sm)] border ${
                  selected ? 'border-2 border-[var(--accent)]' : 'border-[var(--border-control)]'
                }`}
                style={{ backgroundColor: swatch.value }}
              />
            );
          })}
          <input
            id="frame-tint-color"
            type="color"
            value={stage.frameTint}
            onChange={(e) => updateStage({ frameTint: e.target.value })}
            aria-label="Custom frame finish color"
            className="h-8 w-10 rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-transparent p-0.5"
          />
        </div>
      </div>

      <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3">
        <SegmentedControl
          label="Image Fit"
          value={stage.frameFit}
          columns={2}
          options={[
            { value: 'cover', label: 'Cover' },
            { value: 'contain', label: 'Contain' },
          ]}
          onChange={(frameFit) => updateStage({ frameFit })}
        />

        <SliderControl
          label="Corner Radius"
          value={stage.frameRadius}
          min={0.01}
          max={0.18}
          step={0.01}
          defaultValue={DEFAULT_STAGE.frameRadius}
          onChange={(frameRadius) => updateStage({ frameRadius }, false)}
          onCommit={(frameRadius) => updateStage({ frameRadius }, true)}
        />

        <SegmentedControl
          label="Export Aspect Ratio"
          value={stage.aspectRatio}
          columns={4}
          options={ASPECT_OPTIONS}
          onChange={(aspectRatio) => updateStage({ aspectRatio })}
        />
      </div>
    </div>
  );
}
