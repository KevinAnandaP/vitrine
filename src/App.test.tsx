import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App.tsx';

describe('App scaffold', () => {
  it('renders Vitrine heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /vitrine/i })).toBeInTheDocument();
  });
});
