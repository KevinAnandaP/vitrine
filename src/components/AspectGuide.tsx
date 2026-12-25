import { useStudioStore } from '../store/useStudioStore.ts';
import { ASPECT_RATIO_VALUES } from '../types/studio.ts';

/** Non-interactive framing guide showing the selected export crop region. */
export function AspectGuide() {
  const aspectRatio = useStudioStore((s) => s.stage.aspectRatio);
  const ratio = ASPECT_RATIO_VALUES[aspectRatio];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center p-12 pb-32 sm:p-16 sm:pb-28"
    >
      <div
        className="relative max-h-full max-w-full rounded-[4px] border border-[var(--border-control)]/45"
        style={{
          aspectRatio: String(ratio),
          height: ratio < 1 ? '100%' : 'auto',
          width: ratio >= 1 ? 'min(100%, 72vw)' : 'auto',
        }}
      >
        <span className="font-mono-num absolute top-2 left-2 rounded-[var(--radius-sm)] bg-[var(--bg-surface)]/80 px-1.5 py-0.5 text-[10px] text-[var(--ink-secondary)]">
          {aspectRatio}
        </span>
      </div>
    </div>
  );
}
