import { useStudioStore } from '../../store/useStudioStore.ts';
import type { LightingPresetId } from '../../types/studio.ts';
import { SegmentedControl } from '../ui/SegmentedControl.tsx';

const LIGHTING_OPTIONS: { id: LightingPresetId; label: string; note: string; autoBg?: string }[] = [
  { id: 'gallery-soft', label: 'Gallery Soft', note: 'Diffused skylight and subtle shadow' },
  { id: 'warm-studio', label: 'Warm Studio', note: 'Warm key light with cool rim fill' },
  { id: 'dark-chrome', label: 'Dark Chrome', note: 'High-contrast specular light strips', autoBg: '#141413' },
  { id: 'glossy-floor', label: 'Glossy Floor', note: 'Studio light with reflective floor plane' },
  { id: 'golden-hour', label: 'Golden Hour', note: 'Low amber sun with cool violet fill', autoBg: '#262124' },
  { id: 'blueprint-studio', label: 'Blueprint Studio', note: 'Cool technical daylight rim strips', autoBg: '#EBF2F8' },
];

const BG_SWATCHES = [
  { label: 'Warm stone', value: '#F4F3EE' },
  { label: 'Gallery white', value: '#FFFFFF' },
  { label: 'Soft linen', value: '#E4DFD5' },
  { label: 'Charcoal', value: '#141413' },
  { label: 'Slate ink', value: '#1D2024' },
  { label: 'Deep olive', value: '#1C221E' },
];

export function LightingPanel() {
  const stage = useStudioStore((s) => s.stage);
  const theme = useStudioStore((s) => s.theme);
  const updateStage = useStudioStore((s) => s.updateStage);

  return (
    <div className="space-y-4">
      <div className="max-h-52 space-y-1 overflow-y-auto pr-1" role="radiogroup" aria-label="Lighting preset">
        {LIGHTING_OPTIONS.map((opt) => {
          const active = stage.lighting === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                const autoLightReset =
                  !opt.autoBg &&
                  (stage.lighting === 'dark-chrome' || stage.lighting === 'golden-hour') &&
                  theme === 'light'
                    ? '#F4F3EE'
                    : undefined;
                updateStage({
                  lighting: opt.id,
                  ...(!stage.transparentBg && opt.autoBg ? { backgroundColor: opt.autoBg } : {}),
                  ...(!stage.transparentBg && autoLightReset
                    ? { backgroundColor: autoLightReset }
                    : {}),
                });
              }}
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
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="transparent-bg-toggle" className="text-xs font-medium text-[var(--ink-primary)]">
            Transparent stage (WebM / preview)
          </label>
          <input
            id="transparent-bg-toggle"
            type="checkbox"
            checked={stage.transparentBg}
            onChange={(e) => updateStage({ transparentBg: e.target.checked })}
            className="h-4 w-4 accent-[var(--accent)]"
          />
        </div>

        {!stage.transparentBg && (
          <>
            <SegmentedControl
              label="Backdrop Style"
              value={stage.bgMode}
              columns={2}
              options={[
                { value: 'solid', label: 'Solid' },
                { value: 'gradient', label: 'Gradient' },
              ]}
              onChange={(bgMode) => updateStage({ bgMode })}
            />

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="stage-bg-color" className="text-xs font-medium text-[var(--ink-primary)]">
                  {stage.bgMode === 'gradient' ? 'Top Color' : 'Backdrop Color'}
                </label>
                <span className="font-mono-num text-[11px] uppercase text-[var(--ink-secondary)]">
                  {stage.backgroundColor}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {BG_SWATCHES.map((swatch) => {
                  const selected =
                    stage.backgroundColor.toUpperCase() === swatch.value.toUpperCase();
                  return (
                    <button
                      key={swatch.value}
                      type="button"
                      aria-label={`Set backdrop to ${swatch.label}`}
                      title={swatch.label}
                      onClick={() => updateStage({ backgroundColor: swatch.value })}
                      className={`h-8 w-8 rounded-[var(--radius-sm)] border ${
                        selected ? 'border-2 border-[var(--accent)]' : 'border-[var(--border-control)]'
                      }`}
                      style={{ backgroundColor: swatch.value }}
                    />
                  );
                })}
                <input
                  id="stage-bg-color"
                  type="color"
                  value={stage.backgroundColor}
                  onChange={(e) => updateStage({ backgroundColor: e.target.value })}
                  aria-label="Custom backdrop color"
                  className="h-8 w-10 rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-transparent p-0.5"
                />
              </div>
            </div>

            {stage.bgMode === 'gradient' && (
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="stage-bg-end" className="text-xs font-medium text-[var(--ink-primary)]">
                  Bottom Color
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono-num text-[11px] uppercase text-[var(--ink-secondary)]">
                    {stage.backgroundColorEnd}
                  </span>
                  <input
                    id="stage-bg-end"
                    type="color"
                    value={stage.backgroundColorEnd}
                    onChange={(e) => updateStage({ backgroundColorEnd: e.target.value })}
                    aria-label="Gradient bottom color"
                    className="h-8 w-10 rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-transparent p-0.5"
                  />
                </div>
              </div>
            )}
          </>
        )}

        {stage.lighting === 'glossy-floor' && !stage.transparentBg && (
          <div className="flex items-center justify-between gap-2 pt-1">
            <label htmlFor="reflection-toggle" className="text-xs font-medium text-[var(--ink-primary)]">
              Floor reflection (slower on weak GPUs)
            </label>
            <input
              id="reflection-toggle"
              type="checkbox"
              checked={stage.enableFloorReflection}
              onChange={(e) => updateStage({ enableFloorReflection: e.target.checked })}
              className="h-4 w-4 accent-[var(--accent)]"
            />
          </div>
        )}
      </div>
    </div>
  );
}
