import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App.tsx';
import { useStudioStore } from './store/useStudioStore.ts';

vi.mock('./scene/VitrineCanvas.tsx', () => ({
  VitrineCanvas: () => <div data-testid="vitrine-canvas">Mocked 3D Stage</div>,
}));

describe('App studio shell', () => {
  beforeEach(() => {
    useStudioStore.setState({
      activeTool: null,
      theme: 'light',
      layoutPreset: 'carousel-drum',
      past: [],
      future: [],
    });
  });

  it('renders Vitrine header, canvas, and floating dock', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /vitrine/i })).toBeInTheDocument();
    expect(screen.getByTestId('vitrine-canvas')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /slides/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /layout/i })).toBeInTheDocument();
  });

  it('opens and closes tool panel and switches layout with undo', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('tab', { name: /layout/i }));
    expect(screen.getByRole('tabpanel', { name: /layout/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('radio', { name: /orbit wave/i }));
    expect(useStudioStore.getState().layoutPreset).toBe('orbit-wave');

    fireEvent.click(screen.getByRole('button', { name: /undo/i }));
    expect(useStudioStore.getState().layoutPreset).toBe('carousel-drum');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument();
  });

  it('toggles theme between light and dark', () => {
    render(<App />);
    const toggle = screen.getByRole('button', { name: /switch to dark mode/i });
    fireEvent.click(toggle);
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(screen.getByRole('button', { name: /switch to light mode/i })).toBeInTheDocument();
  });

  it('closes modal on Escape without dismissing open popover behind it', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('tab', { name: /layout/i }));
    expect(screen.getByRole('tabpanel', { name: /layout/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /share/i }));
    expect(await screen.findByRole('dialog', { name: /share/i })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('tabpanel', { name: /layout/i })).toBeInTheDocument();
  });
});
