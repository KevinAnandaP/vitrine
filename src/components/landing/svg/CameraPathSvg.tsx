import { forwardRef } from 'react';

interface CameraPathSvgProps {
  className?: string;
}

/**
 * Architectural diagram of Vitrine's Start -> End camera sweep path.
 * Exposes refs via data attributes so GSAP ScrollTrigger scrubs the path draw and camera marker smoothly.
 */
export const CameraPathSvg = forwardRef<SVGSVGElement, CameraPathSvgProps>(
  function CameraPathSvg({ className = 'w-full max-w-xl' }, ref) {
    return (
      <svg
        ref={ref}
        viewBox="0 0 560 176"
        fill="none"
        role="img"
        aria-label="Diagram showing a smooth curved camera sweep path from Start keyframe to End keyframe around the 3D stage."
        className={className}
      >
        {/* Horizon floor hairline */}
        <line
          x1="28"
          y1="146"
          x2="532"
          y2="146"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />

        {/* Central 3D stage plinth representation */}
        <g>
          <rect
            x="246"
            y="62"
            width="68"
            height="72"
            rx="4"
            fill="var(--bg-surface)"
            stroke="var(--ink-primary)"
            strokeWidth="1.5"
          />
          <rect
            x="258"
            y="74"
            width="44"
            height="48"
            rx="2"
            stroke="var(--border-control)"
            strokeWidth="1.1"
          />
          <circle cx="280" cy="98" r="10" stroke="var(--accent)" strokeWidth="1.4" />
          <text
            x="280"
            y="163"
            textAnchor="middle"
            fill="var(--ink-secondary)"
            fontSize="11"
            fontFamily="var(--font-mono)"
          >
            3D STAGE
          </text>
        </g>

        {/* Base dashed guide path */}
        <path
          d="M 88 118 C 145 18, 415 18, 472 96"
          stroke="var(--border-control)"
          strokeWidth="1.5"
          strokeDasharray="5 5"
        />

        {/* Scroll-scrubbed vermilion active sweep path */}
        <path
          data-camera-path-active
          d="M 88 118 C 145 18, 415 18, 472 96"
          stroke="var(--accent)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Start camera cone */}
        <g transform="translate(88 118)">
          <rect
            x="-12"
            y="-8"
            width="16"
            height="16"
            rx="2"
            fill="var(--bg-surface)"
            stroke="var(--ink-primary)"
            strokeWidth="1.5"
          />
          <path d="M 4 -4 L 14 -9 L 14 9 L 4 4 Z" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.4" />
          <text
            x="0"
            y="26"
            textAnchor="middle"
            fill="var(--ink-primary)"
            fontSize="11"
            fontFamily="var(--font-mono)"
          >
            START
          </text>
        </g>

        {/* End camera cone */}
        <g transform="translate(472 96)">
          <rect
            x="-4"
            y="-8"
            width="16"
            height="16"
            rx="2"
            fill="var(--bg-surface)"
            stroke="var(--accent)"
            strokeWidth="1.5"
          />
          <path d="M -4 -4 L -14 -9 L -14 9 L -4 4 Z" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="1.4" />
          <text
            x="0"
            y="26"
            textAnchor="middle"
            fill="var(--accent)"
            fontSize="11"
            fontFamily="var(--font-mono)"
          >
            END
          </text>
        </g>

        {/* Traveling marker dot driven by scroll progress */}
        <g data-camera-marker>
          <circle cx="88" cy="118" r="6" fill="var(--accent)" stroke="var(--bg-surface)" strokeWidth="2.2" />
        </g>
      </svg>
    );
  },
);
