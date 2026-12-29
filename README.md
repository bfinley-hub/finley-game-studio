# Finley Game Studio

Ben Finley's personal browser game studio — a clean monorepo for building, testing, and shipping polished arcade web games with Codex CLI.

## Games

### 1. Mini Links (`games/mini-links/`)
A tactile browser mini-golf game inspired by [Mini Links](https://minilinks.games/):
- **4 themed 9-hole courses (36 handcrafted holes):** *Meadow Classic*, *Timber Trail*, *Lakeside Loop*, and *Windmill Alley*
- **Physics & hazards:** Slingshot drag-to-aim with power meter and aim guide, wall/bumper reflections, slopes/ramps, sand traps, water hazards, moving windmill blades & sliding gates, boost pads, and realistic cup capture / lip-out physics
- **Family-ready scoring & leaderboard:** Local player switcher (Ben, Mallory, kids, or custom players), hole-by-hole scorecards with badges (Hole-in-One, Eagle, Birdie, Par, Bogey), course records, and a Player Leaderboard ranked by average score vs. par across best rounds
- **Web Audio SFX & responsive UI:** Synthesized sound effects with mute toggle, desktop mouse + mobile touch controls

## Quick Start

```bash
cd games/mini-links
npm install
npm run dev
```

## Verify & Build

```bash
cd games/mini-links
npm run typecheck
npm test
npm run build
```

## Adding a New Game

See [`docs/studio-playbook.md`](docs/studio-playbook.md) for the studio workflow and Codex prompt checklist.
