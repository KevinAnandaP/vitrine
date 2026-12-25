import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useStudioStore } from '../../store/useStudioStore.ts';
import { LandingPage } from './LandingPage.tsx';

vi.mock('./HeroPreviewCanvas.tsx', () => ({
  HeroPreviewCanvas: () => <div data-testid="hero-preview">Mocked Hero 3D Preview</div>,
}));

describe('LandingPage', () => {
  beforeEach(() => {
    const currentStage = useStudioStore.getState().stage;
    useStudioStore.setState({
      theme: 'light',
      layoutPreset: 'carousel-drum',
      stage: { ...currentStage, frameStyle: 'glass-slab' },
    });
  });

  it('renders hero heading, all 5 interactive acts, and live preview', () => {
    render(<LandingPage onOpenStudio={vi.fn()} />);
    expect(
      screen.getByRole('heading', { name: /turn static screenshots into 3d showcase videos/i }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('hero-preview')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /9 parametric formations driven by math/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /8 physical 3d casings built layer by layer/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /how to build your first showcase/i }),
    ).toBeInTheDocument();
  });

  it('supports interactive SVG formation, frame blueprint, and camera template controls', () => {
    const onOpenStudio = vi.fn();
    render(<LandingPage onOpenStudio={onOpenStudio} />);

    // Act 2: select Helix Ribbon formation and open in Studio
    fireEvent.click(screen.getByRole('radio', { name: /^helix ribbon$/i }));
    fireEvent.click(screen.getByRole('button', { name: /open helix ribbon in studio/i }));
    expect(useStudioStore.getState().layoutPreset).toBe('helix-ribbon');
    expect(onOpenStudio).toHaveBeenCalledWith('layout');

    // Act 3: select Vinyl Sleeve frame blueprint and open in Studio
    fireEvent.click(screen.getByRole('radio', { name: /^vinyl sleeve$/i }));
    fireEvent.click(screen.getByRole('button', { name: /open vinyl sleeve in studio/i }));
    expect(useStudioStore.getState().stage.frameStyle).toBe('vinyl-sleeve');
    expect(onOpenStudio).toHaveBeenCalledWith('frame');

    // Act 4: select Crane Reveal camera template and scrub timeline
    fireEvent.click(screen.getByRole('radio', { name: /^crane reveal$/i }));
    expect(screen.getByRole('radio', { name: /^crane reveal$/i })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });

  it('calls onOpenStudio from top CTA and guide step buttons', () => {
    const onOpenStudio = vi.fn();
    render(<LandingPage onOpenStudio={onOpenStudio} />);

    const openButtons = screen.getAllByRole('button', { name: /^open studio$/i });
    fireEvent.click(openButtons[0]!);
    expect(onOpenStudio).toHaveBeenCalledWith();

    const camButtons = screen.getAllByRole('button', { name: /open camera in studio/i });
    fireEvent.click(camButtons[0]!);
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
