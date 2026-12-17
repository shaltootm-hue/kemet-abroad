# AGENTS.md — Kemet Abroad

## Project Overview
**Kemet Abroad** is an interactive 3D globe web application mapping iconic ancient Egyptian artifacts currently held outside Egypt and tracing each one back to its original discovery site in Egypt.

- **V1 Scope:** 12 curated artifacts in `src/data/artifacts.json`, interactive 3D globe with clickable museum pins, animated journey arcs back to Egypt, floating search bar, Previous/Next guided tour bar, and a floating Story Card (Essentials + expandable Deep Dive drawer).
- **Out of Scope for V1:** Authentication, databases, backend APIs, or complex multi-facet filters.

## Tech Stack
- **Core:** React 18, TypeScript, Vite, Tailwind CSS
- **3D Globe:** `react-globe.gl`, `world-atlas`, `topojson-client`
- **Testing:** Vitest, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`

## Design System: Modern + Classic Editorial Atlas
Follow this aesthetic strictly across all UI components—avoid generic dark-mode neon, heavy drop shadows, or cluttered layouts.

- **Colors:**
  - Canvas / Background: `#F7F5F0` (Warm Alabaster)
  - Landmasses / Surfaces: `#E5E0D5` (Muted Stone)
  - Borders / Gridlines: `#C8C2B4` (Crisp 1px Hairline)
  - Primary Text: `#1C1917` (Deep Ink)
  - Secondary Text: `#57534E` (Muted Ink)
  - Primary Accent (Pins / Arcs): `#B85D3B` (Terracotta)
  - Active / Highlight Accent: `#C59B27` (Muted Gold)
- **Typography:**
  - Headings & Artifact Titles: `Newsreader` (serif)
  - UI Controls, Metadata & Body: `Inter` (sans-serif)
- **Layout:** Full-viewport globe (`h-screen w-screen overflow-hidden relative`) at `z-0`, with clean floating editorial panels (`z-10` / `z-20`) that never obscure the center of the globe on desktop and adapt cleanly on mobile.

## Architecture Rules
- Keep all artifact data in `src/data/artifacts.json` matching `src/types/artifact.ts` so expanding the collection requires zero code changes.
- Keep geographic math (`src/utils/geo.ts`) and search logic (`src/utils/search.ts`) as pure, easily testable functions.
- **No orphaned code:** Every step must end with new utilities, hooks, or components wired into `src/App.tsx`.

## Strict TDD Workflow
1. **Tests First:** Write failing unit/component tests before implementing features.
2. **WebGL Mocking:** Always mock `react-globe.gl` in Vitest (`jsdom`) tests to verify props (`pointsData`, `arcsData`, `ringsData`) and click callbacks without requiring a WebGL context.
3. **Verify Before Finishing:** Run `npm test` and `npx tsc --noEmit` (or `npm run build`) at the end of every step. Do not move on if any test or type check fails.

## Git Commit Habits
- Initialize Git on Step 1.
- Create one clean, atomic commit at the end of each completed step *only after* all tests pass.
- Use conventional commit messages (e.g., `chore: scaffold vite app and editorial theme`, `feat: add guided tour bar and selection hook`).