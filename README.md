# MSE Wall Stability — Winter Pass Diorama

Interactive 3D geotechnical cutaway illustrating conceptual Mechanically Stabilized Earth (MSE) retaining wall external stability, simplified Rankine active earth pressure, geogrid reinforcement length (`L/H`), hydrostatic water buildup when drainage is blocked, and concrete facing panel bulging/tilt.

> **Disclaimer:** Conceptual educational visualization only. Not intended for retaining wall design, construction approval, or PE sign-off. Always follow project plans, geotechnical reports, and a licensed Professional Engineer (PE).

## Features

- **Snowy Winter Pass Biome:** Crisp icy daylight, snow-capped evergreens, lower snow apron, upper winter pass highway with guardrail and moving box truck (attached contact shadow), weepholes, and gentle snowfall.
- **Simplified Rankine External Stability Physics:** Real-time calculation of active soil thrust, uniform surcharge thrust, hydrostatic water pressure (when drainage is blocked), sliding factor of safety (`FS_slide`), overturning factor of safety (`FS_OT`), and conceptual panel bulge.
- **Interactive Cutaway Diagnostics:** 61° Rankine active slip wedge plane, geogrid reinforcement straps (color-coded against the slip wedge reach), 3D lateral force bars, hydrostatic blue water table volume, and stacked precast facing panels that bulge and tilt individually.
- **Free-Orbit Camera Views:** One-shot smooth transitions between **Overview**, **Cutaway**, and **Facing** views that yield immediately when dragging/zooming.
- **US Customary / SI Metric Units:** Live toggle (`ft/psf/k/ft/in` ↔ `m/kPa/kN/m/mm`).
- **Performance & Mobile-First UX:** Cached shadow map (`shadowMap.autoUpdate = false`), capped Retina DPR (`1.5`), zero live-HUD backdrop blurs, loading screen, click-to-minimize FPS pill, single-row mobile telemetry bar, and compact bottom-sheet drawer.
- **Showcase Video Export:** Built-in `MediaRecorder` compositor (`R` shortcut or discreet footer `Rec` trigger) supporting **1:1** / **16:9** at **1080p / 2K / 4K**.

## Local Development

```bash
npm install
npm run dev
```

Build for static deployment (`base: './'`):

```bash
npm run build
npm run preview
```

## Tech Stack

- Vanilla JavaScript (ES Modules)
- [Three.js](https://threejs.org/) (`WebGLRenderer`, `OrthographicCamera`, `OrbitControls`, `PCFSoftShadowMap`, `ACESFilmicToneMapping`)
- [Vite](https://vite.dev/) (`base: './'`)
