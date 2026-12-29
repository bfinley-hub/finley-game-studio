# Finley Game Studio

Ben Finley's personal browser game studio — a clean monorepo for building, testing, and shipping polished arcade web games with Codex CLI.

**Live Arcade Hub:** https://bfinley-hub.github.io/finley-game-studio/

## Games

### 1. Mini Links (`games/mini-links/`)
**Play:** https://bfinley-hub.github.io/finley-game-studio/mini-links/

A tactile browser mini-golf game inspired by [Mini Links](https://minilinks.games/):
- **4 themed 9-hole courses (36 handcrafted holes):** *Meadow Classic*, *Timber Trail*, *Lakeside Loop*, and *Windmill Alley*
- **Physics & hazards:** Slingshot drag-to-aim with power meter and aim guide, wall/bumper reflections, slopes/ramps, sand traps, water hazards, moving windmill blades & sliding gates, boost pads, and realistic cup capture / lip-out physics
- **Family-ready scoring & leaderboard:** Local player switcher (Ben, Mallory, kids, or custom players), hole-by-hole scorecards, course records, and a Player Leaderboard
- **Web Audio SFX & responsive UI:** Synthesized sound effects with mute toggle, desktop mouse + mobile touch controls

### 2. Culture Fit (`games/culture-fit/`)
**Play:** https://bfinley-hub.github.io/finley-game-studio/culture-fit/

A DiSC-assessment corporate auto-battler roguelike with incremental prestige:
- **Opening hook:** Mom kicks you out of the basement with a wrinkled polo and a free online DiSC quiz — pick 1 of 4 starter archetypes (*Alpha Sales Bro [D]*, *Overcaffeinated Charmer [I]*, *Quiet Quitter [S]*, *Spreadsheet Gremlin [C]*)
- **DiSC elemental wheel:** **D > S > I > C > D** (1.5x Super Effective / 0.7x Resisted) with an always-visible HUD matchup wheel
- **28 evolving Personality Traits (16 Normal + 12 Shadow):** Merge duplicates up to Lv. 3; weaponize high-risk Shadow Traits (*Credit Thief*, *Gaslight*, *Weaponized Incompetence*, *Passive-Aggressive Reply-All*, and more) while managing **HR Heat (0–100%)** and surviving ambush **HR PIP Investigations**
- **5-tier corporate ladder + Endless Prestige:** Climb 15 encounters from *Pub-Mart* ($12/hr) through Call Center, Middle Management, and Executive/VP to the *Wall Street CEO*, then exit with a Golden Parachute or push Endless Prestige
- **Personality Shop & Mom's Basement meta-progression:** Buy/reroll/merge traits, equip 12 passive Corporate Perks, cool down HR Heat, and bank Severance $ & LinkedIn Clout for permanent Resume upgrades

### 3. Ironvale (`games/ironvale/`)
**Play:** https://bfinley-hub.github.io/finley-game-studio/ironvale/

A classic medieval fantasy 2D top-down open-world MMO single-player demo with an authoritative-server-ready simulation boundary (`src/sim/`):
- **4 seamless connected zones (96×96 tilemap):** *Ironvale Village* (safe hub, campfire healing/respawn, NPCs, wandering adventurers, anvil/forge), *Whispering Woods* (Lv. 1–3 Timber Wolves & Forest Bandits), *Redrock Quarry* (Lv. 3–5 Kobold Miners, Stone Golems, Copper & Iron Ore Veins), and *Ashen Keep* (Lv. 5–7 Skeletal Guards & elite boss *Warden Malakor* with telegraphed AoE slam rings)
- **3 classic MMO classes (12 abilities):** *Warrior* (Heroic Strike, Shield Bash stun, Whirlwind AoE, Battle Shout), *Ranger* (Quick Shot, Frost Arrow slow, Volley AoE, Evasive Roll), and *Mage* (Fireball, Frost Nova root, Arcane Bolt, Mana Shield / Blink)
- **Quests, Mining & Blacksmithing:** 5 progressive quests with classic overhead `!` / `?` markers, harvestable ore veins with cast bars and respawn timers, forgeable weapons/shields/armor/rings, merchant vendor, loot rarities, and `localStorage` auto-save
- **MMO-ready architecture:** Pure DOM-free world simulation in `games/ironvale/src/sim/` driven by `PlayerIntent` commands (see `games/ironvale/ARCHITECTURE.md`)

### 4. Rainbow Unicorn Dash (`games/unicorn-dash/`)
**Play:** https://bfinley-hub.github.io/finley-game-studio/unicorn-dash/

A joyful, kid-friendly Robot Unicorn Attack–inspired endless side-scrolling runner built for desktop, iPad, and phone:
- **Two modes:** *Little Kid Mode* (default — gentle speed, wide cloud-meadow islands, and bouncy **Rainbow Cloud Rescue** with zero game over) and *Classic 3-Wish Mode* (escalating speed, 3 Wishes per run, combo streaks, and saved Wish 1/2/3 totals & Best Score)
- **3 unicorn styles:** *Robot Silver*, *Cotton Candy*, and *Starlight* — illustrated animated unicorns with fluttering double-jump wings, flowing manes, and lush rainbow ribbon trails
- **Two-button / two-zone controls:** Jump / Double-Jump (with hold-to-float, coyote time, and jump buffering) and Rainbow Dash to smash through **Giant Crystal Stars** and catch **Fluttering Fairies** under a starry twilight sky with **leaping sparkling dolphins**
- **Original Web Audio synth-pop & SFX:** Synthesized 80s dreamy synth-pop soundtrack and magical sound effects with a one-tap mute toggle (`M`) and zero external CDN assets

## Arcade Hub (`hub/`)

`hub/index.html` is the static root landing page deployed to GitHub Pages with launch cards for all studio games.

## Quick Start

```bash
# Run Mini Links
cd games/mini-links && npm install && npm run dev

# Run Culture Fit
cd games/culture-fit && npm install && npm run dev

# Run Ironvale
cd games/ironvale && npm install && npm run dev

# Run Rainbow Unicorn Dash
cd games/unicorn-dash && npm install && npm run dev
```

## Verify & Build

```bash
# In any games/<slug>/ directory:
npm run typecheck
npm test
npm run build
```

## Adding a New Game

See [`docs/studio-playbook.md`](docs/studio-playbook.md) for the studio workflow and Codex prompt checklist.
