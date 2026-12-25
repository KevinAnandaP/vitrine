import { isDarkHexColor } from '../engine/overlayCompositor.ts';
import { useStudioStore } from '../store/useStudioStore.ts';
import { ASPECT_RATIO_VALUES, type OverlayPosition } from '../types/studio.ts';

function positionClasses(pos: OverlayPosition): string {
  switch (pos) {
    case 'top-left':
      return 'top-3 left-3 text-left items-start';
    case 'top-right':
      return 'top-3 right-3 text-right items-end';
    case 'bottom-left':
      return 'bottom-3 left-3 text-left items-start';
    case 'bottom-right':
      return 'bottom-3 right-3 text-right items-end';
  }
}

/** Non-interactive framing guide showing the selected export crop region and live overlays. */
export function AspectGuide() {
  const aspectRatio = useStudioStore((s) => s.stage.aspectRatio);
  const backgroundColor = useStudioStore((s) => s.stage.backgroundColor);
  const transparentBg = useStudioStore((s) => s.stage.transparentBg);
  const theme = useStudioStore((s) => s.theme);
  const overlay = useStudioStore((s) => s.overlay);
  const ratio = ASPECT_RATIO_VALUES[aspectRatio];

  const hasText = overlay.titleText.trim().length > 0 || overlay.subtitleText.trim().length > 0;
  const darkSurface = transparentBg ? theme === 'dark' : isDarkHexColor(backgroundColor);
  const titleColor = darkSurface ? '#F2F0EA' : '#171614';
  const subtitleColor = darkSurface ? 'rgba(242, 240, 234, 0.8)' : 'rgba(23, 22, 20, 0.76)';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center px-6 pt-20 pb-36 sm:p-16 sm:pb-28"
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

        {overlay.logoSrc && (
          <div className={`absolute flex flex-col ${positionClasses(overlay.logoPosition)}`}>
            <img
              src={overlay.logoSrc}
              alt=""
              width={48}
              height={48}
              style={{ opacity: overlay.logoOpacity }}
              className="max-h-12 max-w-20 object-contain"
            />
          </div>
        )}

        {hasText && (
          <div className={`absolute flex max-w-[70%] flex-col ${positionClasses(overlay.textPosition)}`}>
            {overlay.titleText.trim() && (
              <p
                className="text-sm font-semibold leading-tight sm:text-base"
                style={{ color: titleColor }}
              >
                {overlay.titleText.trim()}
              </p>
            )}
            {overlay.subtitleText.trim() && (
              <p className="text-xs" style={{ color: subtitleColor }}>
                {overlay.subtitleText.trim()}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
