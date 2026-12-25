interface IconProps {
  className?: string;
}

const baseProps = {
  viewBox: '0 0 20 20',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'square' as const,
  strokeLinejoin: 'miter' as const,
  'aria-hidden': true,
};

export function SlidesIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <rect x="3" y="4" width="10" height="12" />
      <path d="M15 6v9H7" />
    </svg>
  );
}

export function LayoutIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <rect x="2.5" y="6" width="4" height="8" />
      <rect x="8" y="3.5" width="4" height="13" />
      <rect x="13.5" y="6" width="4" height="8" />
    </svg>
  );
}

export function FrameIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <rect x="3" y="3" width="14" height="14" />
      <rect x="6" y="6" width="8" height="8" />
    </svg>
  );
}

export function LightIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <circle cx="10" cy="10" r="3.5" />
      <path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4" />
    </svg>
  );
}

export function CameraIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <rect x="2.5" y="5.5" width="11" height="9" />
      <path d="M13.5 8.5l4-2v7l-4-2" />
    </svg>
  );
}

export function AudioIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M3 10h2v4H3zM7.5 6h2v8h-2zM12 8h2v4h-2zM16.5 9.5h1.5v1h-1.5z" />
    </svg>
  );
}

export function OverlayIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M4 5h12M10 5v10M7.5 15h5" />
    </svg>
  );
}

export function PlayIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M5.5 3.8v12.4L16 10 5.5 3.8z" />
    </svg>
  );
}

export function PauseIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className={className}>
      <rect x="5" y="4" width="3.5" height="12" />
      <rect x="11.5" y="4" width="3.5" height="12" />
    </svg>
  );
}

export function UndoIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M7 5L3.5 8.5 7 12" />
      <path d="M4 8.5h8.5a4 4 0 0 1 0 8H10" />
    </svg>
  );
}

export function RedoIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M13 5l3.5 3.5L13 12" />
      <path d="M16 8.5H7.5a4 4 0 0 0 0 8H10" />
    </svg>
  );
}

export function SunIcon({ className = 'h-4 w-4' }: IconProps) {
  return <LightIcon className={className} />;
}

export function MoonIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M15.8 12.6A6.5 6.5 0 0 1 7.4 4.2a6.5 6.5 0 1 0 8.4 8.4z" />
    </svg>
  );
}

export function ShareIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M10 3.5v8.5M6.5 7L10 3.5 13.5 7" />
      <path d="M4 11.5v5h12v-5" />
    </svg>
  );
}

export function CloseIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M5 5l10 10M15 5L5 15" />
    </svg>
  );
}

export function UploadIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M10 13V4M6.5 7.5L10 4l3.5 3.5M3.5 14v2.5h13V14" />
    </svg>
  );
}

export function TrashIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M3.5 5.5h13M7.5 5.5V3.5h5v2M5.5 5.5l.8 11h7.4l.8-11" />
    </svg>
  );
}

export function ChevronUpIcon({ className = 'h-3.5 w-3.5' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M5.5 12l4.5-4.5 4.5 4.5" />
    </svg>
  );
}

export function ChevronDownIcon({ className = 'h-3.5 w-3.5' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M5.5 8l4.5 4.5L14.5 8" />
    </svg>
  );
}

export function MenuIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M3 5.5h14M3 10h14M3 14.5h14" />
    </svg>
  );
}

export function BookIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M3.5 4.5h5.5a1.5 1.5 0 0 1 1 1.4v10a1.5 1.5 0 0 0-1-1.4H3.5z" />
      <path d="M16.5 4.5H11a1.5 1.5 0 0 0-1 1.4v10a1.5 1.5 0 0 1 1-1.4h5.5z" />
    </svg>
  );
}

export function PresetsIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <rect x="3" y="3" width="6" height="6" />
      <rect x="11" y="3" width="6" height="6" />
      <rect x="3" y="11" width="6" height="6" />
      <rect x="11" y="11" width="6" height="6" />
    </svg>
  );
}
