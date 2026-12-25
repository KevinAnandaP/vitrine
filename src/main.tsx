import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { decodeShareState, extractShareHashFromUrl } from './engine/shareCodec.ts';
import { RootRouter } from './RootRouter.tsx';
import { useStudioStore } from './store/useStudioStore.ts';
import type { SlideItem, ToolId } from './types/studio.ts';
import './styles/tokens.css';

const VALID_TOOLS = new Set<ToolId>([
  'presets',
  'slides',
  'layout',
  'frame',
  'light',
  'camera',
  'audio',
  'overlay',
]);

// Hydrate share hash state before React renders so studio and embed views open with exact shared settings.
const hashToken = extractShareHashFromUrl(window.location.hash);
if (hashToken) {
  const payload = decodeShareState(hashToken);
  if (payload) {
    const sharedSlides: SlideItem[] | undefined = payload.slideUrls?.map((url, idx) => ({
      id: `shared-${idx}`,
      name: `Slide ${idx + 1}`,
      src: url,
      width: 800,
      height: 1000,
      remoteUrl: url,
    }));

    const store = useStudioStore.getState();
    if (payload.title) store.setProjectTitle(payload.title);
    store.applySharedSnapshot(
      {
        layoutPreset: payload.layoutPreset,
        layoutParams: payload.layoutParams,
        stage: payload.stage,
        camera: payload.camera,
        durationSec: payload.durationSec,
        overlay: payload.overlayText
          ? {
              ...store.overlay,
              titleText: payload.overlayText.title,
              subtitleText: payload.overlayText.subtitle,
              textPosition: payload.overlayText.position,
            }
          : store.overlay,
      },
      sharedSlides,
    );
  }
}

const initialToolParam = new URLSearchParams(window.location.search).get('tool') as ToolId | null;
if (initialToolParam && VALID_TOOLS.has(initialToolParam)) {
  useStudioStore.setState({ activeTool: initialToolParam });
}

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root element #root not found');
}

createRoot(rootEl).render(
  <StrictMode>
    <RootRouter />
  </StrictMode>,
);
