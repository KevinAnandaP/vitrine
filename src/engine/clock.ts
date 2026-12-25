/** Shared mutable playback clock to avoid 60fps React re-renders during WebGL frames. */
export interface PlaybackClock {
  timeSec: number;
  durationSec: number;
  isPlaying: boolean;
  isExporting: boolean;
  audioEnergy: number;
}

export const playbackClock: PlaybackClock = {
  timeSec: 0,
  durationSec: 6,
  isPlaying: true,
  isExporting: false,
  audioEnergy: 0,
};

type ClockListener = (timeSec: number) => void;
const listeners = new Set<ClockListener>();

export function subscribeClock(listener: ClockListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifyClock(): void {
  for (const listener of listeners) {
    listener(playbackClock.timeSec);
  }
}

export function setClockTime(timeSec: number): void {
  const duration = Math.max(0.1, playbackClock.durationSec);
  const wrapped = ((timeSec % duration) + duration) % duration;
  playbackClock.timeSec = wrapped;
  notifyClock();
}

export function getNormalizedProgress(timeSec: number, durationSec: number): number {
  const safeDuration = Math.max(0.1, durationSec);
  return (((timeSec / safeDuration) % 1) + 1) % 1;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
