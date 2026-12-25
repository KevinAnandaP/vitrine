import type { LayoutPresetId } from '../../../types/studio.ts';

interface LayoutDiagramProps {
  preset: LayoutPresetId;
  className?: string;
}

/** Crisp architectural wireframe SVG illustrating each parametric 3D layout's motion path. */
export function LayoutDiagram({ preset, className = 'h-9 w-12 shrink-0' }: LayoutDiagramProps) {
  const common = {
    viewBox: '0 0 64 44',
    fill: 'none',
    'aria-hidden': true as const,
    className,
  };

  switch (preset) {
    case 'carousel-drum':
      return (
        <svg {...common}>
          <ellipse cx="32" cy="24" rx="22" ry="9" stroke="var(--border-control)" strokeWidth="1.2" strokeDasharray="3 2.5" />
          <rect x="11" y="13" width="9" height="14" rx="1" fill="var(--bg-surface)" stroke="var(--ink-secondary)" strokeWidth="1.3" />
          <rect x="44" y="13" width="9" height="14" rx="1" fill="var(--bg-surface)" stroke="var(--ink-secondary)" strokeWidth="1.3" />
          <rect x="26" y="17" width="12" height="18" rx="1.2" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="1.6" />
        </svg>
      );
    case 'orbit-wave':
      return (
        <svg {...common}>
          <path d="M6 26 C18 8, 46 38, 58 18" stroke="var(--border-control)" strokeWidth="1.2" strokeDasharray="3 2.5" />
          <rect x="9" y="16" width="8" height="11" rx="1" transform="rotate(-12 13 21)" fill="var(--bg-surface)" stroke="var(--ink-secondary)" strokeWidth="1.3" />
          <rect x="27" y="13" width="10" height="14" rx="1.2" transform="rotate(8 32 20)" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="1.6" />
          <rect x="47" y="15" width="8" height="11" rx="1" transform="rotate(-10 51 20)" fill="var(--bg-surface)" stroke="var(--ink-secondary)" strokeWidth="1.3" />
        </svg>
      );
    case 'gallery-wall':
      return (
        <svg {...common}>
          <path d="M6 34 Q32 28 58 34" stroke="var(--border-control)" strokeWidth="1.2" />
          <rect x="8" y="13" width="11" height="16" rx="1" fill="var(--bg-surface)" stroke="var(--ink-secondary)" strokeWidth="1.2" />
          <rect x="25" y="9" width="14" height="20" rx="1.2" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="1.6" />
          <rect x="45" y="13" width="11" height="16" rx="1" fill="var(--bg-surface)" stroke="var(--ink-secondary)" strokeWidth="1.2" />
        </svg>
      );
    case 'deck-stack':
      return (
        <svg {...common}>
          <rect x="18" y="10" width="18" height="24" rx="1.2" transform="rotate(-8 27 22)" fill="var(--bg-surface)" stroke="var(--border-control)" strokeWidth="1.2" />
          <rect x="22" y="10" width="18" height="24" rx="1.2" fill="var(--bg-surface)" stroke="var(--ink-secondary)" strokeWidth="1.3" />
          <rect x="28" y="9" width="18" height="24" rx="1.2" transform="rotate(9 37 21)" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="1.6" />
          <path d="M46 11 C54 10, 56 21, 51 28" stroke="var(--accent)" strokeWidth="1.2" strokeDasharray="2 2" />
        </svg>
      );
    case 'sphere-cluster':
      return (
        <svg {...common}>
          <circle cx="32" cy="22" r="16" stroke="var(--border-control)" strokeWidth="1.2" strokeDasharray="2.5 2.5" />
          <ellipse cx="32" cy="22" rx="16" ry="6" stroke="var(--border-control)" strokeWidth="1" />
          <rect x="28" y="16" width="8" height="10" rx="1" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="1.5" />
          <rect x="15" y="14" width="6" height="8" rx="0.8" fill="var(--bg-surface)" stroke="var(--ink-secondary)" strokeWidth="1.2" />
          <rect x="43" y="21" width="6" height="8" rx="0.8" fill="var(--bg-surface)" stroke="var(--ink-secondary)" strokeWidth="1.2" />
        </svg>
      );
    case 'helix-ribbon':
      return (
        <svg {...common}>
          <path d="M12 8 C28 18, 36 26, 52 36" stroke="var(--border-control)" strokeWidth="1.2" strokeDasharray="2.5 2" />
          <path d="M52 8 C36 18, 28 26, 12 36" stroke="var(--border-control)" strokeWidth="1.2" strokeDasharray="2.5 2" />
          <rect x="16" y="10" width="8" height="11" rx="1" fill="var(--bg-surface)" stroke="var(--ink-secondary)" strokeWidth="1.2" />
          <rect x="40" y="10" width="8" height="11" rx="1" fill="var(--bg-surface)" stroke="var(--ink-secondary)" strokeWidth="1.2" />
          <rect x="27" y="17" width="10" height="13" rx="1.2" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="1.6" />
        </svg>
      );
    case 'cascade-fall':
      return (
        <svg {...common}>
          <path d="M10 10 L54 34" stroke="var(--border-control)" strokeWidth="1.2" strokeDasharray="3 2.5" />
          <rect x="9" y="7" width="10" height="13" rx="1" transform="rotate(-10 14 13)" fill="var(--bg-surface)" stroke="var(--ink-secondary)" strokeWidth="1.2" />
          <rect x="27" y="15" width="11" height="15" rx="1.2" transform="rotate(4 32 22)" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="1.6" />
          <rect x="45" y="23" width="10" height="13" rx="1" transform="rotate(-8 50 29)" fill="var(--bg-surface)" stroke="var(--ink-secondary)" strokeWidth="1.2" />
        </svg>
      );
    case 'tilted-arc':
      return (
        <svg {...common}>
          <path d="M6 30 Q32 6 58 26" stroke="var(--border-control)" strokeWidth="1.2" strokeDasharray="3 2.5" />
          <rect x="9" y="19" width="9" height="13" rx="1" transform="rotate(-16 13 25)" fill="var(--bg-surface)" stroke="var(--ink-secondary)" strokeWidth="1.2" />
          <rect x="27" y="10" width="11" height="16" rx="1.2" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="1.6" />
          <rect x="46" y="17" width="9" height="13" rx="1" transform="rotate(14 50 23)" fill="var(--bg-surface)" stroke="var(--ink-secondary)" strokeWidth="1.2" />
        </svg>
      );
    case 'accordion-fold':
      return (
        <svg {...common}>
          <path d="M10 12 L21 9 L32 13 L43 9 L54 12 L54 34 L43 31 L32 35 L21 31 L10 34 Z" fill="var(--bg-surface)" stroke="var(--border-control)" strokeWidth="1.2" />
          <path d="M21 9 L21 31 M32 13 L32 35 M43 9 L43 31" stroke="var(--ink-secondary)" strokeWidth="1.2" />
          <path d="M21 9 L32 13 L32 35 L21 31 Z" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="1.5" />
        </svg>
      );
  }
}
