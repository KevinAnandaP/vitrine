import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useStudioStore } from '../../store/useStudioStore.ts';
import { LandingPage } from './LandingPage.tsx';

vi.mock('./brutalist/WireframeMatrixCanvas.tsx', () => ({
  WireframeMatrixCanvas: () => <div data-testid="wireframe-matrix">Mocked Matrix</div>,
}));

describe('LandingPage (brutalist workstation)', () => {
  beforeEach(() => {
    useStudioStore.setState({ theme: 'dark', layoutPreset: 'carousel-drum' });
  });

  it('renders wireframe hero, horizontal spec panels, and command console', () => {
    render(<LandingPage onOpenStudio={vi.fn()} />);
    expect(screen.getByRole('heading', { name: /stage\s*motion\s*export/i })).toBeInTheDocument();
    expect(screen.getByTestId('wireframe-matrix')).toBeInTheDocument();
    expect(screen.getByText(/02 \/\/ horizontal spec matrix/i)).toBeInTheDocument();
    expect(screen.getByText(/03 \/\/ command console/i)).toBeInTheDocument();
  });

  it('filters modules live in CommandConsole and launches Studio with selected preset or layout', () => {
    const onOpenStudio = vi.fn();
    render(<LandingPage onOpenStudio={onOpenStudio} />);

    // Filter to LAYOUT and search "helix"
    fireEvent.click(screen.getByRole('tab', { name: /^layout$/i }));
    const input = screen.getByRole('textbox', { name: /filter presets, layouts/i });
    fireEvent.change(input, { target: { value: 'helix' } });

    expect(screen.getByRole('button', { name: /helix ribbon/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^execute$/i }));

    expect(useStudioStore.getState().layoutPreset).toBe('helix-ribbon');
    expect(onOpenStudio).toHaveBeenCalledWith('layout');
  });

  it('switches to empty state and resets cleanly on unmatched filter query', () => {
    render(<LandingPage onOpenStudio={vi.fn()} />);
    const input = screen.getByRole('textbox', { name: /filter presets, layouts/i });
    fireEvent.change(input, { target: { value: 'zzzz-no-match' } });

    expect(screen.getByText(/no modules match/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /reset filters/i }));
    expect(input).toHaveValue('');
  });

  it('toggles brutalist dark/light theme and closes mobile menu on Escape', () => {
    render(<LandingPage onOpenStudio={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: /switch to light mode/i }));
    expect(document.documentElement.dataset.theme).toBe('light');

    fireEvent.click(screen.getByRole('button', { name: /open navigation menu/i }));
    expect(screen.getByRole('navigation', { name: /mobile navigation/i })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('navigation', { name: /mobile navigation/i })).not.toBeInTheDocument();
  });
});
