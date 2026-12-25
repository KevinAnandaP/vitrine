# Vitrine

Live app: **https://vitrine-showcase.vercel.app**

Browser-based 3D showcase and motion studio with an introductory landing page, live interactive 3D hero preview, and 7-step usage guide. Drop screenshots, product mockups, or photography onto physical 3D frames, choreograph camera sweeps and studio lighting, sync motion to an audio track, and export frame-accurate 1080p 60fps MP4 videos or interactive embeds directly in your browser.

No backend, no uploads, and no GPU server required.

## What You Can Do

- **5 parametric 3D layouts:** `Carousel Drum`, `Orbit Wave`, `Gallery Wall`, `Deck Stack`, and `Sphere Cluster`. Every layout closes cleanly when speed is an integer for looping videos.
- **5 physical 3D frame styles:** `Flat Print`, `Glass Slab`, `Browser`, `Phone`, and `Polaroid`, with true `Cover` / `Contain` aspect fitting so images never distort.
- **Camera keyframe sweeps:** Orbit freely, capture Start and End camera keyframes, choose easing (`Linear`, `Ease`, `Decel`, `Smooth`), and adjust FOV.
- **4 procedural lighting rigs:** `Gallery Soft`, `Warm Studio`, `Dark Chrome`, and `Glossy Floor` (using procedural `<Environment>` + `<Lightformer>` setups with zero external HDRI downloads).
- **Deterministic video export:** Frame-by-frame client-side rendering via WebCodecs (`VideoEncoder`) + `mp4-muxer` at 720p or 1080p, 30 or 60 FPS across `16:9`, `1:1`, `9:16`, and `4:5`, with automatic WebM (`MediaRecorder`) fallback when H.264 WebCodecs is unavailable or transparent stage mode is enabled.
- **Audio-reactive motion:** Upload MP3, WAV, OGG, or M4A to extract a smoothed amplitude envelope that drives card scale, tilt, float, or speed in both live preview and exported video.
- **Interactive embeds and share links:** Generate a compact URL hash link or `<iframe>` snippet visitors can drag and orbit. Local uploads stay private in your browser (IndexedDB); share links carry scene configuration and optional HTTPS image URLs.
- **Light and Dark studio themes:** Warm gallery stone light default (`#F4F3EE` + `#B63D24`) and high-contrast dark mode (`#141413` + `#E86A4A`), WCAG AA verified.

## Keyboard Shortcuts

- `Space`: Play or pause animation
- `Ctrl/Cmd + Z`: Undo last studio change
- `Ctrl/Cmd + Shift + Z` or `Ctrl + Y`: Redo change
- `Escape`: Close active tool popover or modal dialog

## Local Development

```bash
npm install
npm run dev
```

## Verification Scripts

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

## Architecture

- **Framework:** Vite, React 19, TypeScript (strict mode)
- **3D Engine:** Three.js, `@react-three/fiber`, `@react-three/drei`
- **State & Persistence:** Zustand (with undo/redo history stack) and `idb-keyval` (IndexedDB)
- **Styling:** Tailwind CSS v4 backed by verified Light/Dark CSS custom properties (`DESIGN.md`)
- **Video Pipeline:** WebCodecs + `mp4-muxer` (lazy-loaded chunk), WebM `MediaRecorder` fallback

## License

MIT (or update to match your preferred repository license).
