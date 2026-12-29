# Finley Game Studio Playbook

How to spin up, build, verify, and publish a new game in this repo using Codex CLI.

## 1. Scaffold a New Game

Create `games/<slug>/` with:
- `package.json` (Vite + TypeScript + Vitest; scripts: `dev`, `typecheck`, `test`, `build`)
- `vite.config.ts` with `base: "./"` so the static bundle works on any subdomain or subpath
- `src/engine/` for pure game logic/physics (tested in Vitest)
- `src/data/` for levels, courses, or content (validated in Vitest)
- `src/ui/` or `src/render/` for Canvas/DOM rendering and Web Audio SFX
- `tests/` for deterministic unit tests

Install dependencies before running Codex in sandboxed mode:
```bash
cd games/<slug> && npm install
```

## 2. Build & Iterate with Codex CLI

Run Codex from the repo root (or game folder) so it automatically loads `AGENTS.md`:
```bash
codex exec --sandbox workspace-write "Goal: ... Context: ... Constraints: ... Done when: ..."
```

For a polish or review pass:
```bash
codex exec --sandbox workspace-write "Review games/<slug> for gameplay edge cases, UI polish, and test coverage, then fix any issues and re-run typecheck, test, and build."
```

## 3. Quality Gate

Before committing or deploying:
1. `npm run typecheck` passes with 0 errors
2. `npm test` passes all unit & content-validation tests
3. `npm run build` produces a working `dist/index.html`
4. Smoke-test `dist/` locally with a static HTTP server

## 4. Publish

- **GitHub:** Commit cleanly on `main` and push to `bfinley-hub/finley-game-studio`.
- **Hostinger:** Zip the contents of `games/<slug>/dist/` (with `index.html` at archive root) as `<slug>_YYYYMMDD_HHMMSS.zip` and deploy as a static site. Record the target site in `.hostinger/site.json`.
