import { useEffect, useMemo, useRef, useState } from 'react';
import { encodeShareState } from '../engine/shareCodec.ts';
import { useStudioStore } from '../store/useStudioStore.ts';
import { ModalDialog } from './ui/ModalDialog.tsx';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildBaseUrl(embed: boolean): string {
  const url = new URL(window.location.href);
  url.hash = '';
  url.searchParams.delete('studio');
  url.searchParams.delete('tool');
  if (embed) {
    url.searchParams.set('embed', '1');
  } else {
    url.searchParams.delete('embed');
  }
  return url.toString();
}

export function ShareModal() {
  const open = useStudioStore((s) => s.shareModalOpen);
  const setOpen = useStudioStore((s) => s.setShareModalOpen);
  const projectTitle = useStudioStore((s) => s.projectTitle);
  const layoutPreset = useStudioStore((s) => s.layoutPreset);
  const layoutParams = useStudioStore((s) => s.layoutParams);
  const stage = useStudioStore((s) => s.stage);
  const camera = useStudioStore((s) => s.camera);
  const durationSec = useStudioStore((s) => s.durationSec);
  const overlay = useStudioStore((s) => s.overlay);
  const slides = useStudioStore((s) => s.slides);

  const [copiedKey, setCopiedKey] = useState<'link' | 'iframe' | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const hasLocalUploads = slides.some((s) => !s.isSample && !s.remoteUrl);

  const encoded = useMemo(() => {
    if (!open) return '';
    return encodeShareState({
      v: 1,
      title: projectTitle,
      layoutPreset,
      layoutParams,
      stage,
      camera,
      durationSec,
      overlayText: {
        title: overlay.titleText,
        subtitle: overlay.subtitleText,
        position: overlay.textPosition,
      },
      slideUrls: slides
        .map((s) => s.remoteUrl)
        .filter((u): u is string => typeof u === 'string'),
    });
  }, [open, projectTitle, layoutPreset, layoutParams, stage, camera, durationSec, overlay, slides]);

  const shareUrl = open ? `${buildBaseUrl(false)}#v=${encoded}` : '';
  const embedUrl = open ? `${buildBaseUrl(true)}#v=${encoded}` : '';
  const safeTitle = escapeHtmlAttr(projectTitle.trim() || 'Vitrine 3D Showcase');
  const safeEmbedUrl = escapeHtmlAttr(embedUrl);
  const iframeSnippet = `<iframe src="${safeEmbedUrl}" title="${safeTitle}" width="800" height="450" style="border:0;width:100%;aspect-ratio:16/9;" allow="fullscreen" loading="lazy"></iframe>`;

  const handleCopy = async (text: string, key: 'link' | 'iframe') => {
    setCopyError(null);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setCopyError('Clipboard permission denied. Select the field text and copy manually.');
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={() => setOpen(false)}
      title="Share & Interactive Embed"
      description="Send a live draggable 3D scene link or paste an iframe into your portfolio."
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4">
        {hasLocalUploads && (
          <p className="rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-surface-muted)] px-3 py-2 text-xs text-[var(--ink-primary)]">
            Local image uploads stay private in your browser and are not embedded in the link.
            Recipients see your exact layout, frame style, lighting, and camera settings with sample slides.
          </p>
        )}

        <div className="space-y-1.5">
          <label htmlFor="share-link-input" className="text-xs font-medium text-[var(--ink-primary)]">
            Direct Link
          </label>
          <div className="flex gap-2">
            <input
              id="share-link-input"
              type="text"
              readOnly
              value={shareUrl}
              className="font-mono-num min-h-10 min-w-0 flex-1 rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-surface-muted)] px-2.5 text-[11px] text-[var(--ink-primary)] sm:min-h-9"
            />
            <button
              type="button"
              onClick={() => void handleCopy(shareUrl, 'link')}
              className="min-h-10 shrink-0 rounded-[var(--radius-control)] bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] sm:min-h-9"
            >
              {copiedKey === 'link' ? 'Copied' : 'Copy link'}
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="embed-code-input" className="text-xs font-medium text-[var(--ink-primary)]">
            Portfolio Embed Code
          </label>
          <textarea
            id="embed-code-input"
            readOnly
            rows={3}
            value={iframeSnippet}
            className="font-mono-num w-full resize-none rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-surface-muted)] p-2.5 text-[11px] text-[var(--ink-primary)]"
          />
          <div className="flex items-center justify-between gap-2">
            <a
              href={embedUrl}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-medium text-[var(--ink-primary)] underline decoration-[var(--border-control)] underline-offset-2 hover:text-[var(--accent)]"
            >
              Open embed preview
            </a>
            <button
              type="button"
              onClick={() => void handleCopy(iframeSnippet, 'iframe')}
              className="min-h-10 rounded-[var(--radius-control)] border border-[var(--border-control)] px-3 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)] sm:min-h-9"
            >
              {copiedKey === 'iframe' ? 'Copied' : 'Copy iframe'}
            </button>
          </div>
        </div>

        {copyError && (
          <p role="alert" className="text-xs text-[var(--danger)]">
            {copyError}
          </p>
        )}
      </div>
    </ModalDialog>
  );
}
