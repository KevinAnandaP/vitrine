import '@testing-library/jest-dom/vitest';

// Avoid jsdom "Not implemented: HTMLCanvasElement.prototype.getContext" stderr noise.
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  configurable: true,
  value: () => null,
});
