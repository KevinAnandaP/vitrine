import { useMemo, useState, type FormEvent } from 'react';
import { CAMERA_TEMPLATES, SCENE_PRESETS } from '../../../data/presets.ts';
import { useStudioStore } from '../../../store/useStudioStore.ts';
import type { FrameStyleId, LayoutPresetId, ToolId } from '../../../types/studio.ts';

interface CommandConsoleProps {
  onOpenStudio: (tool?: ToolId) => void;
}

type FilterKey = 'ALL' | 'PRESET' | 'LAYOUT' | 'FRAME' | 'CAMERA' | 'WORKFLOW';

interface ConsoleEntry {
  id: string;
  category: Exclude<FilterKey, 'ALL'>;
  code: string;
  title: string;
  meta: string;
  actionLabel: string;
  execute: (onOpenStudio: (tool?: ToolId) => void) => void;
}

const FILTER_KEYS: FilterKey[] = ['ALL', 'PRESET', 'LAYOUT', 'FRAME', 'CAMERA', 'WORKFLOW'];

const LAYOUT_ITEMS: { id: LayoutPresetId; label: string; spec: string }[] = [
  { id: 'carousel-drum', label: 'Carousel Drum', spec: 'Cylindrical ring facing outward' },
  { id: 'orbit-wave', label: 'Orbit Wave', spec: 'Inclined ellipse with sinusoidal wave' },
  { id: 'gallery-wall', label: 'Gallery Wall', spec: 'Curved track with depth parallax' },
  { id: 'deck-stack', label: 'Deck Stack', spec: 'Overlapping swinging card deck' },
  { id: 'sphere-cluster', label: 'Sphere Cluster', spec: 'Fibonacci sphere distribution' },
  { id: 'helix-ribbon', label: 'Helix Ribbon', spec: 'Dual-strand vertical helix' },
  { id: 'cascade-fall', label: 'Cascade Fall', spec: 'Diagonal waterfall stagger' },
  { id: 'tilted-arc', label: 'Tilted Arc', spec: 'Wide amphitheater pan arc' },
  { id: 'accordion-fold', label: 'Accordion Fold', spec: 'Hinged folding screen wall' },
];

const FRAME_ITEMS: { id: FrameStyleId; label: string; spec: string }[] = [
  { id: 'flat', label: 'Flat Print', spec: 'Flush rounded minimal artboard' },
  { id: 'glass-slab', label: 'Glass Slab', spec: 'Translucent acrylic + metallic inner edge' },
  { id: 'browser', label: 'Browser', spec: 'Desktop window shell for web UI' },
  { id: 'phone', label: 'Phone', spec: 'Flat-faced alloy smartphone casing' },
  { id: 'tablet', label: 'Tablet', spec: 'Landscape aluminum slate frame' },
  { id: 'polaroid', label: 'Polaroid', spec: 'Instant film card with bottom chin' },
  { id: 'vinyl-sleeve', label: 'Vinyl Sleeve', spec: 'Square jacket + peeking LP disc' },
  { id: 'framed-poster', label: 'Framed Poster', spec: 'Museum molding + archival mat' },
];

const WORKFLOW_ITEMS: { code: string; title: string; spec: string; tool?: ToolId }[] = [
  {
    code: 'WF-01',
    title: 'Upload & reorder slides',
    spec: 'Drop up to 20 PNG/JPG/WebP/AVIF files into Slides. Saved locally in IndexedDB with zero server upload.',
    tool: 'slides',
  },
  {
    code: 'WF-02',
    title: 'Pick formation & aspect ratio',
    spec: 'Set whole-number Speed (1.0 or 2.0) for continuous loops and match 16:9, 9:16, 1:1, or 4:5 crop guides.',
    tool: 'layout',
  },
  {
    code: 'WF-03',
    title: 'Rig lighting & audio envelope',
    spec: 'Select one of 6 rigs, switch solid or gradient backdrop, and route MP3/WAV amplitude to motion.',
    tool: 'light',
  },
  {
    code: 'WF-04',
    title: 'Export MP4 / WebM or embed',
    spec: 'Render 720p/1080p at 30/60 FPS locally via WebCodecs, or copy a responsive iframe embed snippet.',
  },
];

export function CommandConsole({ onOpenStudio }: CommandConsoleProps) {
  const [filter, setFilter] = useState<FilterKey>('ALL');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>('preset-mobile-app-launch');

  const entries = useMemo<ConsoleEntry[]>(() => {
    const presets: ConsoleEntry[] = SCENE_PRESETS.map((p, idx) => ({
      id: `preset-${p.id}`,
      category: 'PRESET',
      code: `PR-0${idx + 1}`,
      title: p.name,
      meta: `${p.category.toUpperCase()} / ${p.summary}`,
      actionLabel: 'APPLY PRESET',
      execute: (open) => {
        useStudioStore.getState().applyScenePreset(p);
        open('presets');
      },
    }));

    const layouts: ConsoleEntry[] = LAYOUT_ITEMS.map((l, idx) => ({
      id: `layout-${l.id}`,
      category: 'LAYOUT',
      code: `LY-0${idx + 1}`,
      title: l.label,
      meta: l.spec,
      actionLabel: 'LOAD LAYOUT',
      execute: (open) => {
        useStudioStore.getState().setLayoutPreset(l.id);
        open('layout');
      },
    }));

    const frames: ConsoleEntry[] = FRAME_ITEMS.map((f, idx) => ({
      id: `frame-${f.id}`,
      category: 'FRAME',
      code: `FR-0${idx + 1}`,
      title: f.label,
      meta: f.spec,
      actionLabel: 'LOAD FRAME',
      execute: (open) => {
        useStudioStore.getState().updateStage({ frameStyle: f.id });
        open('frame');
      },
    }));

    const cameras: ConsoleEntry[] = CAMERA_TEMPLATES.map((c, idx) => ({
      id: `cam-${c.id}`,
      category: 'CAMERA',
      code: `CM-0${idx + 1}`,
      title: c.label,
      meta: c.note,
      actionLabel: 'LOAD CAMERA',
      execute: (open) => {
        useStudioStore.getState().updateCamera({
          start: c.start ? { ...c.start } : null,
          end: c.end ? { ...c.end } : null,
          easing: c.easing,
          animatePath: c.animatePath,
          autoOrbit: c.autoOrbit,
          fov: c.fov,
        });
        open('camera');
      },
    }));

    const workflows: ConsoleEntry[] = WORKFLOW_ITEMS.map((w) => ({
      id: `wf-${w.code}`,
      category: 'WORKFLOW',
      code: w.code,
      title: w.title,
      meta: w.spec,
      actionLabel: w.tool ? `OPEN ${w.tool.toUpperCase()}` : 'OPEN STUDIO',
      execute: (open) => open(w.tool),
    }));

    return [...presets, ...layouts, ...frames, ...cameras, ...workflows];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filter !== 'ALL' && entry.category !== filter) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.meta.toLowerCase().includes(q) ||
        entry.code.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q)
      );
    });
  }, [entries, filter, query]);

  const activeEntry = filtered.find((e) => e.id === selectedId) ?? filtered[0] ?? null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (activeEntry) {
      activeEntry.execute(onOpenStudio);
    }
  };

  return (
    <section
      id="console"
      aria-label="Interactive workstation command console"
      className="scroll-mt-14 border-t border-[var(--br-line)] bg-[var(--br-bg)]"
    >
      {/* Bar header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--br-line)] bg-[var(--br-surface)] px-4 py-3 sm:px-8">
        <span className="brutalist-mono text-[11px] uppercase text-[var(--br-ink)]">
          03 // COMMAND CONSOLE &amp; FEATURE FILTER
        </span>
        <span className="brutalist-mono text-[11px] text-[var(--br-ink-muted)]">
          {filtered.length} / {entries.length} MODULES MATCHED
        </span>
      </div>

      {/* Real command input bar */}
      <form
        onSubmit={handleSubmit}
        className="grid border-b border-[var(--br-line)] lg:grid-cols-12"
      >
        <div className="flex items-center border-b border-[var(--br-line)] bg-[var(--br-bg)] px-4 lg:col-span-8 lg:border-r lg:border-b-0 sm:px-8">
          <span aria-hidden="true" className="brutalist-mono mr-3 text-sm font-bold text-[var(--br-accent)]">
            &gt;
          </span>
          <label htmlFor="vitrine-cmd-input" className="sr-only">
            Filter presets, layouts, frames, camera templates, or workflow steps
          </label>
          <input
            id="vitrine-cmd-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="filter: phone, helix, dark, crane, mp4..."
            className="brutalist-mono h-14 w-full bg-transparent text-sm text-[var(--br-ink)] placeholder:text-[var(--br-ink-muted)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="brutalist-mono ml-2 min-h-9 border border-[var(--br-line-strong)] px-2.5 text-[11px] text-[var(--br-ink)] hover:bg-[var(--br-ink)] hover:text-[var(--br-bg)]"
            >
              CLEAR
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 bg-[var(--br-surface)] px-4 py-3 lg:col-span-4 sm:px-6">
          <span className="brutalist-mono truncate text-[11px] text-[var(--br-ink-muted)]">
            {activeEntry ? `READY: ${activeEntry.code}` : 'NO MATCH'}
          </span>
          <button
            type="submit"
            disabled={!activeEntry}
            className="brutalist-btn-primary brutalist-mono min-h-11 shrink-0 px-5 text-xs uppercase disabled:opacity-40"
          >
            EXECUTE
          </button>
        </div>
      </form>

      {/* Filter rail */}
      <div
        role="tablist"
        aria-label="Filter studio modules by category"
        className="flex flex-wrap border-b border-[var(--br-line)] bg-[var(--br-surface)]"
      >
        {FILTER_KEYS.map((key) => {
          const active = filter === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(key)}
              className={`brutalist-mono min-h-11 border-r border-[var(--br-line)] px-4 text-xs font-semibold transition-colors sm:px-5 ${
                active
                  ? 'bg-[var(--br-accent)] text-[var(--br-accent-ink)]'
                  : 'bg-transparent text-[var(--br-ink-muted)] hover:bg-[var(--br-surface-alt)] hover:text-[var(--br-ink)]'
              }`}
            >
              {key}
            </button>
          );
        })}
      </div>

      {/* Results matrix + live inspector */}
      <div className="grid lg:grid-cols-12">
        <div className="max-h-[460px] overflow-y-auto border-b border-[var(--br-line)] lg:col-span-8 lg:border-r lg:border-b-0">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-start gap-3 px-4 py-12 sm:px-8">
              <p className="brutalist-mono text-sm text-[var(--br-ink)]">
                NO MODULES MATCH &quot;{query}&quot;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setFilter('ALL');
                }}
                className="brutalist-btn-ghost brutalist-mono min-h-11 px-4 text-xs uppercase"
              >
                RESET FILTERS
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--br-line)]">
              {filtered.map((entry) => {
                const isSelected = activeEntry?.id === entry.id;
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(entry.id)}
                      onDoubleClick={() => entry.execute(onOpenStudio)}
                      className={`grid w-full grid-cols-12 items-center gap-2 px-4 py-3.5 text-left transition-colors sm:px-8 ${
                        isSelected
                          ? 'bg-[var(--br-surface-alt)] text-[var(--br-ink)]'
                          : 'bg-transparent text-[var(--br-ink)] hover:bg-[var(--br-surface)]'
                      }`}
                    >
                      <span className="brutalist-mono col-span-3 text-[11px] font-semibold text-[var(--br-accent)] sm:col-span-2">
                        {entry.code}
                      </span>
                      <span className="col-span-9 text-sm font-semibold sm:col-span-4">
                        {entry.title}
                      </span>
                      <span className="col-span-12 truncate text-xs text-[var(--br-ink-muted)] sm:col-span-4">
                        {entry.meta}
                      </span>
                      <span className="brutalist-mono col-span-12 hidden text-right text-[10px] text-[var(--br-ink-muted)] sm:col-span-2 sm:block">
                        [{entry.category}]
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Selected module readout & instant Studio launch */}
        <aside className="flex flex-col justify-between bg-[var(--br-surface)] px-4 py-6 sm:px-8 lg:col-span-4">
          {activeEntry ? (
            <>
              <div>
                <div className="flex items-center justify-between border-b border-[var(--br-line)] pb-3">
                  <span className="brutalist-mono text-xs font-bold text-[var(--br-accent)]">
                    {activeEntry.code}
                  </span>
                  <span className="brutalist-mono text-[11px] text-[var(--br-ink-muted)]">
                    {activeEntry.category}
                  </span>
                </div>
                <h3 className="mt-5 text-2xl font-bold leading-tight tracking-tight text-[var(--br-ink)]">
                  {activeEntry.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--br-ink-muted)]">
                  {activeEntry.meta}
                </p>
                <p className="brutalist-mono mt-5 border-t border-[var(--br-line)] pt-4 text-[11px] leading-relaxed text-[var(--br-ink-muted)]">
                  Clicking execute opens Vitrine Studio directly with this module configured. Uploaded
                  images remain local inside browser IndexedDB.
                </p>
              </div>

              <button
                type="button"
                onClick={() => activeEntry.execute(onOpenStudio)}
                className="brutalist-btn-primary brutalist-mono mt-8 min-h-12 w-full px-5 text-xs uppercase"
              >
                {activeEntry.actionLabel}
              </button>
            </>
          ) : (
            <p className="brutalist-mono text-xs text-[var(--br-ink-muted)]">
              SELECT A MODULE OR CLEAR FILTER TO INSPECT.
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}
