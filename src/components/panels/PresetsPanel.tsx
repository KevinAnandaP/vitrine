import { useState } from 'react';
import {
  SCENE_PRESET_CATEGORIES,
  SCENE_PRESETS,
  type ScenePresetCategory,
} from '../../data/presets.ts';
import { useStudioStore } from '../../store/useStudioStore.ts';

export function PresetsPanel() {
  const activePresetId = useStudioStore((s) => s.activePresetId);
  const applyScenePreset = useStudioStore((s) => s.applyScenePreset);
  const [category, setCategory] = useState<ScenePresetCategory>('All');

  const visiblePresets =
    category === 'All'
      ? SCENE_PRESETS
      : SCENE_PRESETS.filter((p) => p.category === category);

  return (
    <div className="space-y-3">
      <p className="text-xs text-[var(--ink-secondary)]">
        Apply a full layout, frame, lighting, backdrop, and camera sweep in one click. Your
        uploaded slides stay intact.
      </p>

      <div
        className="flex flex-wrap gap-1"
        role="radiogroup"
        aria-label="Filter presets by category"
      >
        {SCENE_PRESET_CATEGORIES.map((cat) => {
          const active = cat === category;
          return (
            <button
              key={cat}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setCategory(cat)}
              className={`min-h-9 rounded-[var(--radius-control)] border px-2.5 text-[11px] font-medium transition-colors sm:min-h-7 ${
                active
                  ? 'border-[var(--accent)] bg-[var(--bg-surface-muted)] text-[var(--ink-primary)]'
                  : 'border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <ul className="max-h-72 space-y-1.5 overflow-y-auto pr-1" aria-label="Complete scene presets">
        {visiblePresets.map((preset) => {
          const active = activePresetId === preset.id;
          const swatchBg =
            preset.stage.bgMode === 'gradient'
              ? `linear-gradient(180deg, ${preset.stage.backgroundColor}, ${preset.stage.backgroundColorEnd})`
              : preset.stage.backgroundColor;

          return (
            <li key={preset.id}>
              <button
                type="button"
                onClick={() => applyScenePreset(preset)}
                className={`flex min-h-12 w-full items-center gap-3 rounded-[var(--radius-control)] border p-2 text-left transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--bg-surface-muted)]'
                    : 'border-[var(--border-subtle)] hover:bg-[var(--bg-surface-muted)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-control)]"
                  style={{ background: swatchBg }}
                >
                  <span
                    className="h-5 w-4 rounded-[2px] border border-white/40"
                    style={{ backgroundColor: preset.stage.frameTint }}
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                      {preset.name}
                    </span>
                    <span className="font-mono-num shrink-0 text-[10px] text-[var(--ink-secondary)]">
                      {preset.stage.aspectRatio}
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-[var(--ink-secondary)]">
                    {preset.summary}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
