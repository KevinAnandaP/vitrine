import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { EmbedPlayer } from './components/EmbedPlayer.tsx';
import { LandingPage } from './components/landing/LandingPage.tsx';
import { extractShareHashFromUrl } from './engine/shareCodec.ts';
import { textureCache } from './scene/TextureManager.ts';
import { useStudioStore } from './store/useStudioStore.ts';
import type { ToolId } from './types/studio.ts';

const App = lazy(() => import('./App.tsx'));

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

type RouteMode = 'landing' | 'studio' | 'embed';

function detectInitialRoute(): RouteMode {
  const params = new URLSearchParams(window.location.search);
  if (params.get('embed') === '1') return 'embed';
  if (params.get('studio') === '1') return 'studio';
  if (extractShareHashFromUrl(window.location.hash)) return 'studio';
  return 'landing';
}

export function RootRouter() {
  const [route, setRoute] = useState<RouteMode>(() => detectInitialRoute());

  useEffect(() => {
    const handlePop = () => {
      const next = detectInitialRoute();
      if (next !== route) {
        textureCache.disposeAll();
      }
      setRoute(next);
      const toolParam = new URLSearchParams(window.location.search).get('tool') as ToolId | null;
      if (next === 'studio' && toolParam && VALID_TOOLS.has(toolParam)) {
        useStudioStore.setState({ activeTool: toolParam });
      }
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, [route]);

  const handleOpenStudio = useCallback((tool?: ToolId) => {
    const url = new URL(window.location.href);
    url.searchParams.delete('embed');
    url.searchParams.set('studio', '1');
    if (!extractShareHashFromUrl(url.hash)) {
      url.hash = '';
    }
    if (tool && VALID_TOOLS.has(tool)) {
      url.searchParams.set('tool', tool);
      useStudioStore.setState({ activeTool: tool });
    } else {
      url.searchParams.delete('tool');
    }
    window.history.pushState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'auto' });
    // Clear cached WebGL textures from the previous canvas context before mounting Studio.
    textureCache.disposeAll();
    setRoute('studio');
  }, []);

  const handleGoHome = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('studio');
    url.searchParams.delete('tool');
    url.searchParams.delete('embed');
    url.hash = '';
    window.history.pushState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'auto' });
    textureCache.disposeAll();
    setRoute('landing');
  }, []);

  if (route === 'embed') {
    return <EmbedPlayer />;
  }

  if (route === 'studio') {
    return (
      <Suspense
        fallback={
          <div className="flex h-dvh w-full items-center justify-center bg-[var(--bg-canvas)] text-sm text-[var(--ink-secondary)]">
            Loading studio...
          </div>
        }
      >
        <App onGoHome={handleGoHome} />
      </Suspense>
    );
  }

  return <LandingPage onOpenStudio={handleOpenStudio} />;
}
