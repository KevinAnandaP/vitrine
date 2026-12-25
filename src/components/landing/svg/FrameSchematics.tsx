import type { FrameStyleId } from '../../../types/studio.ts';

interface FrameSchematicProps {
  frame: FrameStyleId;
  className?: string;
}

/** Orthographic blueprint SVG schematics for each physical 3D frame casing. */
export function FrameSchematic({ frame, className = 'h-9 w-12 shrink-0' }: FrameSchematicProps) {
  const common = {
    viewBox: '0 0 64 44',
    fill: 'none',
    'aria-hidden': true as const,
    className,
  };

  switch (frame) {
    case 'flat':
      return (
        <svg {...common}>
          <rect x="19" y="6" width="26" height="32" rx="2" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.4" />
          <line x1="23" y1="30" x2="41" y2="30" stroke="var(--accent)" strokeWidth="1.4" />
          <line x1="49" y1="6" x2="49" y2="38" stroke="var(--border-control)" strokeWidth="1" />
        </svg>
      );
    case 'glass-slab':
      return (
        <svg {...common}>
          <rect x="16" y="5" width="28" height="34" rx="3" fill="var(--bg-surface)" stroke="var(--ink-secondary)" strokeWidth="1.2" />
          <rect x="20" y="9" width="20" height="26" rx="1" stroke="var(--accent)" strokeWidth="1.4" />
          <path d="M44 8 L48 11 L48 39 L44 36" stroke="var(--ink-primary)" strokeWidth="1.2" />
          <path d="M18 39 L48 39" stroke="var(--ink-primary)" strokeWidth="1.2" />
        </svg>
      );
    case 'browser':
      return (
        <svg {...common}>
          <rect x="8" y="8" width="48" height="28" rx="2.5" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.4" />
          <line x1="8" y1="15" x2="56" y2="15" stroke="var(--border-control)" strokeWidth="1.2" />
          <circle cx="12.5" cy="11.5" r="1.2" fill="var(--accent)" />
          <circle cx="16.5" cy="11.5" r="1.2" fill="var(--border-control)" />
          <circle cx="20.5" cy="11.5" r="1.2" fill="var(--border-control)" />
          <rect x="24" y="10.2" width="22" height="2.6" rx="1" fill="var(--bg-surface-muted)" stroke="var(--border-control)" strokeWidth="0.8" />
        </svg>
      );
    case 'phone':
      return (
        <svg {...common}>
          <rect x="21" y="4" width="22" height="36" rx="4.5" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.5" />
          <rect x="23.5" y="6.5" width="17" height="31" rx="2.6" stroke="var(--border-control)" strokeWidth="1" />
          <rect x="28.5" y="8.5" width="7" height="1.8" rx="0.9" fill="var(--accent)" />
          <line x1="44.5" y1="13" x2="44.5" y2="19" stroke="var(--ink-primary)" strokeWidth="1.4" />
        </svg>
      );
    case 'tablet':
      return (
        <svg {...common}>
          <rect x="9" y="8" width="46" height="28" rx="3.5" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.5" />
          <rect x="12.5" y="11" width="39" height="22" rx="1.8" stroke="var(--border-control)" strokeWidth="1" />
          <circle cx="32" cy="9.6" r="0.9" fill="var(--accent)" />
        </svg>
      );
    case 'polaroid':
      return (
        <svg {...common}>
          <rect x="18" y="4" width="28" height="36" rx="1.5" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.4" />
          <rect x="21.5" y="7.5" width="21" height="22" stroke="var(--accent)" strokeWidth="1.3" />
          <line x1="22" y1="34.5" x2="35" y2="34.5" stroke="var(--border-control)" strokeWidth="1.2" />
        </svg>
      );
    case 'vinyl-sleeve':
      return (
        <svg {...common}>
          <circle cx="40" cy="22" r="14" fill="var(--ink-primary)" />
          <circle cx="40" cy="22" r="10.5" stroke="var(--bg-surface)" strokeOpacity="0.25" strokeWidth="0.9" />
          <circle cx="40" cy="22" r="4.5" fill="var(--accent)" />
          <circle cx="40" cy="22" r="1.2" fill="var(--bg-surface)" />
          <rect x="11" y="7" width="30" height="30" rx="1.2" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.5" />
          <line x1="16" y1="30" x2="30" y2="30" stroke="var(--border-control)" strokeWidth="1.2" />
        </svg>
      );
    case 'framed-poster':
      return (
        <svg {...common}>
          <rect x="17" y="4" width="30" height="36" rx="1" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="2.2" />
          <rect x="21" y="8" width="22" height="28" stroke="var(--border-control)" strokeWidth="1" />
          <rect x="24" y="11" width="16" height="22" stroke="var(--accent)" strokeWidth="1.3" />
        </svg>
      );
  }
}
