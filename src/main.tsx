import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { EmbedPlayer } from './components/EmbedPlayer.tsx';
import { decodeShareState, extractShareHashFromUrl } from './engine/shareCodec.ts';
import { useStudioStore } from './store/useStudioStore.ts';
import type { SlideItem } from './types/studio.ts';
import './styles/tokens.css';
import App from './App.tsx';

const params = new URLSearchParams(window.location.search);
const isEmbedMode = params.get('embed') === '1';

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

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root element #root not found');
}

createRoot(rootEl).render(
  <StrictMode>{isEmbedMode ? <EmbedPlayer /> : <App />}</StrictMode>,
);
