# MSE Retaining Wall & Drainage

Standalone interactive 3D cutaway diorama illustrating **FHWA GEC-11 / AASHTO LRFD Mechanically Stabilized Earth (MSE)** retaining wall stability: Rankine active slip-plane geometry (`45° + φ/2`), geogrid reinforcement length (`L/H ≥ 0.70`), select granular vs. wet clay backfill, and hydrostatic water thrust when chimney drainage is blocked.

> **Educational visualization only** — not for retaining wall design, geotechnical approval, or PE sign-off. Always defer to approved project plans, specifications, and a licensed Geotechnical/Structural PE.

## Features

- **FHWA GEC-11 Geotechnical Model:** Adjust **Backfill Soil (`φ = 36° / 30° / 22°`)**, **Wall Height (`12–30 ft`)**, **Geogrid `L/H` Ratio (`0.40–0.90`)**, **Snowmelt Saturation (`0–90%`)**, **Traffic Surcharge (`0–450 psf`)**, and toggle **Chimney Drain** to evaluate external sliding (`FS_slide ≥ 1.50`), overturning (`FS_ot ≥ 2.00`), total lateral thrust, and facing bulge.
- **Snowy Mountain Pass 3D Cutaway:** Staggered precast concrete MSE facing panels on a concrete leveling pad, Jersey barrier coping, 6 compacted lift strata, 6 tiers of color-coded horizontal geogrid straps (green anchored vs. red short), glowing Rankine slip plane, crushed-stone chimney drain + perforated PVC underdrain + animated weephole trickles, confined hydrostatic groundwater prism, upper 2-lane snowy highway with crest tension cracking, lower frontage road & toe ditch, 24 snow-capped alpine pines, and drifting snow flurries.
- **Dual Unit System:** Live **US Customary / SI Metric** toggle (`ft`/`m`, `in`/`mm`, `psf`/`kPa`, `kip/ft`/`kN/m`).
- **Discreet Video Export:** Press `R` (or click the small footer `Rec` trigger) to run a 16-second automated orbit export in `1:1` or `16:9` at `1080p`, `2K`, or `4K`.

## Local Development

```bash
npm install
npm run dev
```

Build for static hosting (`base: './'`):

```bash
npm run build
npm run preview
```
