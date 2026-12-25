import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useStudioStore } from '../../store/useStudioStore.ts';
import { LandingPage } from './LandingPage.tsx';

vi.mock('./HeroPreviewCanvas.tsx', () => ({
  HeroPreviewCanvas: () => <div data-testid="hero-preview">Mocked Hero 3D Preview</div>,
}));

describe('LandingPage', () => {
  beforeEach(() => {
    useStudioStore.setState({ theme: 'light' });
  });

  it('renders hero heading, guide section, and live preview', () => {
    render(<LandingPage onOpenStudio={vi.fn()} />);
    expect(
      screen.getByRole('heading', { name: /turn static screenshots into 3d showcase videos/i }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('hero-preview')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /how to build your first showcase/i }),
    ).toBeInTheDocument();
  });

  it('calls onOpenStudio when Open Studio CTA or guide step button is clicked', () => {
    const onOpenStudio = vi.fn();
    render(<LandingPage onOpenStudio={onOpenStudio} />);

    const openButtons = screen.getAllByRole('button', { name: /^open studio$/i });
    fireEvent.click(openButtons[0]!);
    expect(onOpenStudio).toHaveBeenCalledWith();

    fireEvent.click(screen.getByRole('button', { name: /open camera in studio/i }));
    expect(onOpenStudio).toHaveBeenCalledWith('camera');
  });

  it('toggles theme and opens/closes mobile navigation menu with Escape', () => {
    render(<LandingPage onOpenStudio={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: /switch to dark mode/i }));
    expect(document.documentElement.dataset.theme).toBe('dark');

    const menuToggle = screen.getByRole('button', { name: /open navigation menu/i });
    fireEvent.click(menuToggle);
    expect(screen.getByRole('navigation', { name: /mobile navigation/i })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('navigation', { name: /mobile navigation/i })).not.toBeInTheDocument();
  });
});
