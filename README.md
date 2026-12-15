# FitFocus Dashboard

A personal health and fitness analytics web app built with Vite, React, and TypeScript in a warm **Neo-Nature** visual theme.

## Features
- **10 Health & Fitness Calculators** across Body Composition, Metabolism, Heart, and Sleep & Lifestyle
- **Interactive Dashboard** with category-colored metric cards, range bars, Daily Energy breakdown chart, Health Summary, and Actionable Tips
- **Responsive, mobile-first layout** with keyboard accessibility and Calm mode support

## Architecture & Key Decisions

### Shared Physics & Blob Modules
All organic SVG blob artwork shares a single `requestAnimationFrame` ticker and spring/spline physics engine:
- [neo-nature-physics.js](src/components/landing/neo-nature-physics.js): Core `Spring`, `Morph` (Catmull-Rom closed spline), `Pull`, `makeGrain`, `subscribeFrame` (single shared loop that pauses on hidden tabs), and `isCalmMode` / `setCalmMode` / `subscribeCalmMode`.
- [neo-nature-background.js](src/components/landing/neo-nature-background.js): Homepage hero background artwork.
- [neo-nature-corner-blobs.js](src/components/landing/neo-nature-corner-blobs.js): Homepage middle-section corner blobs.
- [calculators-header-blobs.js](src/components/calculators/calculators-header-blobs.js): Calculators directory header cluster.
- [interactive-header-blobs.js](src/components/calculators/interactive-header-blobs.js): Shared interactive header-blob mounter used by [DashboardHeaderBlobs.tsx](src/components/dashboard/DashboardHeaderBlobs.tsx) and [CalculatorHeaderBlobs.tsx](src/components/calculators/CalculatorHeaderBlobs.tsx).

### Adding a New Calculator
1. Add the pure calculation function and unit tests in `src/utils/calculators/` (and export it from `src/utils/calculators/index.ts`).
2. Register its metadata (`id`, `slug`, `categoryId`, `relatedIds`, `hint`) in `src/data/calculators.ts`.
3. Create the page component under `src/pages/calculators/` using `CalculatorLayout`, `NeoNatureResultPrimitives`, and `CALCULATOR_CATEGORY_THEMES`.
4. Add the route in `src/App.tsx` and route metadata in `src/components/layout/RouteMeta.tsx`.

### Calm Mode Setting
- The footer includes a **Calm mode** toggle persisted in `localStorage` under `fitfocus-calm-mode`.
- Enabling Calm mode (or matching `prefers-reduced-motion: reduce`) freezes all decorative blob animations, disables pointer drag/press springs, and suppresses decorative CSS transitions via `html[data-calm-mode="true"]`.

### In-Memory Storage (Privacy-First)
- [storage.ts](src/utils/storage.ts) stores calculated metrics and temporary profile values **in memory only** during the active page session.
- Navigating between calculators, Dashboard, and Home via client-side links preserves results; refreshing, opening a new tab, or closing the browser clears them.
- **No health data is saved** to `localStorage` or `sessionStorage` (only UI preferences like `fitfocus-calm-mode` and theme are persisted).

## Getting Started & Tests
1. Install dependencies: `npm install`
2. Start dev server: `npm run dev`
3. Run formula unit tests: `npm test`
4. Typecheck & build: `npx tsc --noEmit` and `npm run build`

## Known Limits
- **In-session persistence only:** Refreshing the browser clears calculated results and pre-filled inputs.
- **Heart Rate zones:** Training zones are calculated as percentages of Maximum Heart Rate (Tanaka formula), not Karvonen Heart Rate Reserve.
- **Offline font fallback:** Serif headings (`Playfair Display`) and sans body (`Inter` / `Plus Jakarta Sans`) load from Google Fonts with `font-display: swap` and fall back to `Georgia` / system sans when offline.
