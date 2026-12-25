import { useEffect } from 'react';
import { VitrineCanvas } from './scene/VitrineCanvas.tsx';
import { useStudioStore } from './store/useStudioStore.ts';

export default function App() {
  const theme = useStudioStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <h1 className="sr-only">Vitrine 3D Showcase Studio</h1>
      <VitrineCanvas />
    </main>
  );
}
