import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from './App.tsx';

vi.mock('./scene/VitrineCanvas.tsx', () => ({
  VitrineCanvas: () => <div data-testid="vitrine-canvas">Mocked 3D Stage</div>,
}));

describe('App shell', () => {
  it('renders Vitrine heading and canvas stage', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /vitrine/i })).toBeInTheDocument();
    expect(screen.getByTestId('vitrine-canvas')).toBeInTheDocument();
  });
});
