# Vitrine Design System (DESIGN.md)

Design Read: Reading this as a browser-based creative studio tool for designers and developers, in a tactile gallery-instrument visual language, dial **ENERGY 2 / RHYTHM 2 / MOTION 3**.

## Visual Identity Decisions (R-31)

- **Canvas-first layout:** The 3D stage fills 100% of the viewport (`100dvh`) because the user's artwork is the focal point; controls float around edges instead of trapping the canvas between two permanent sidebars.
- **Warm gallery light default + verified dark mode:** Default background `#F4F3EE` feels like a museum plinth and stands apart from dark-slate-and-neon-green editors. A working Dark Mode toggle (`#141413`) is provided for studio viewing of dark UI work and dark-chrome lighting rigs.
- **Single deliberate accent:** Vermilion (`#B63D24` light / `#E86A4A` dark) marks primary action (Export), active tool state, focus rings, and timeline playhead. Neutral stone carries all secondary chrome.
- **Glassmorphism dose cap (R-10):** `backdrop-filter: blur(12px)` is applied exclusively to the bottom floating dock. Popovers, modals, and the top bar stay crisp solid surfaces with 1px borders.
- **Elevation discipline (R-12):** Only floating overlays (dock, popover, modal) carry a subtle shadow. Inside popovers, controls sit flat separated by hairline rules and whitespace, with no nested bordered cards.
- **Border radius hierarchy (R-11):** `12px` floating panels, `8px` interactive controls/inputs, `4px` thumbnails and numeric badges. Avoid uniform pill shapes.
- **Typography (R-06):** `Instrument Sans` for architectural clarity at small UI sizes (12px to 14px); `IBM Plex Mono` with `tabular-nums` strictly for numeric readouts, timecodes, resolution labels, and FPS counters. Never use monospace for headings.
- **Brand mark (R-23):** Clean typographic `Vitrine` wordmark with no fabricated icon or mascot.
- **Starter content (R-23):** 6 procedurally generated editorial canvas cards labeled as sample slides so the 3D stage is alive immediately on first launch.
- **Icons (R-04):** Minimal custom geometric SVG icons (1.75px square-cap stroke) matching the instrument aesthetic. Every icon-only control includes an explicit `aria-label`.

## Verified Color Tokens (WCAG AA)

| Token | Light | Dark | Contrast | Role |
|---|---|---|---|---|
| `--bg-canvas` | `#F4F3EE` | `#141413` | Base | Stage and app ground |
| `--bg-surface` | `#FFFFFF` | `#1E1D1B` | Elevated | Solid popovers, modals, top bar |
| `--bg-surface-muted` | `#EAE8E1` | `#282724` | Subtle | Hover fills, segmented track |
| `--ink-primary` | `#171614` | `#F2F0EA` | 16.28:1 / 16.18:1 | Primary labels, active states |
| `--ink-secondary` | `#57544D` | `#A8A49B` | 6.80:1 / 7.42:1 | Helper text, slider units, inactive icons |
| `--border-subtle` | `#D7D4CB` | `#36342F` | Structural | Hairline dividers |
| `--border-control` | `#8A857B` | `#6E6B63` | 3.30:1 / 3.17:1 | Input borders, toggle outlines (WCAG 1.4.11) |
| `--accent` | `#B63D24` | `#E86A4A` | 5.70:1 / 5.79:1 | Export CTA, playhead, active border, focus ring |
| `--accent-hover` | `#9E331D` | `#F08265` | High | Accent hover feedback |
| `--accent-ink` | `#FFFFFF` | `#141413` | High | Text inside accent buttons |
| `--danger` | `#A61F1F` | `#F27979` | High | Error text and destructive actions |

## Motion & Accessibility

- Live 3D playback runs continuously in the stage because motion choreography is the product core (MOTION 3).
- Respect `prefers-reduced-motion: reduce`: initial playback starts paused with a clear Play button so users opt into continuous motion.
- Base CSS sets `cursor: pointer` on enabled interactive elements and `cursor: not-allowed` on disabled controls.
- High-contrast `:focus-visible` outline (`2px solid var(--accent)`, `outline-offset: 2px`) on every interactive element in both themes.
- Every data/media surface defines Empty, Loading, and Error states with descriptive next steps.

## Responsive States

- **Desktop (`>= 1024px`):** Full-bleed stage, compact top bar, floating centered bottom dock, single `320px` popover anchored above active tool.
- **Tablet (`640px` to `1023px`):** Condensed top bar, compact bottom dock, floating side-anchored drawer (`300px`).
- **Mobile (`< 640px`):** Upper stage (`min-height: 55dvh`), fixed bottom rail with safe-area padding and `44x44px` tap targets (`8px` gap), active tool opens bottom sheet (`max-height: 45dvh`).
