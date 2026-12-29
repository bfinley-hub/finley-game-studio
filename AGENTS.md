# Finley Game Studio — AGENTS.md

Personal browser game studio for Ben Finley and family. Built with TypeScript, HTML5 Canvas, Vite, and Vitest.

## Repository Layout

- `games/<slug>/` — Self-contained browser games (each with its own `package.json`, `src/`, `tests/`, and static `dist/` build).
- `games/mini-links/` — Game #1: Mini Links–style browser mini-golf (36 holes across 4 themed 9-hole courses, par scoring, course records, player profiles, and leaderboard).
- `docs/studio-playbook.md` — Workflow for spinning up, verifying, and shipping new games.

## Commands (run inside `games/mini-links/`)

- Install: `npm install`
- Dev server: `npm run dev`
- Typecheck: `npm run typecheck` (`tsc --noEmit`)
- Unit tests: `npm test` (`vitest run`)
- Production build: `npm run build` (`vite build` → static output in `dist/`)

## Engineering & Gameplay Standards

- **Static-first:** Every game must build to a pure static bundle (`dist/index.html` + relative assets, `base: "./"`) that deploys cleanly to Hostinger or GitHub Pages with zero backend required.
- **Deterministic physics & pure logic:** Keep physics, scoring, course definitions, and leaderboard math in pure TypeScript modules under `src/engine/` and `src/data/` so they are unit-testable without a DOM.
- **Responsive controls:** Support both desktop mouse drag-to-aim and mobile touch drag-to-aim, plus keyboard shortcuts where helpful (e.g., `R` to reset hole, `M` to mute).
- **Audio:** Synthesize lightweight Web Audio SFX with an explicit mute toggle; never depend on external audio files or broken CDNs.
- **Persistence:** Store player profiles, scorecards, and course records in `localStorage` with versioned keys and graceful fallback if storage is unavailable.
- **No external runtime dependencies on third-party APIs or remote assets.**

## Constraints / Do-Not Rules

- Do not commit `node_modules/`, `dist/`, `.env*`, or secrets.
- Do not break existing unit tests or skip typechecking.
- Keep UI crisp, readable, and family-friendly (easy player switching for Ben, Mallory, and kids).

## Done When

1. `npm run typecheck` exits 0 with zero TypeScript errors.
2. `npm test` exits 0 with all physics, scoring, leaderboard, and course-validation tests passing.
3. `npm run build` exits 0 and produces `dist/index.html` and bundled assets.
