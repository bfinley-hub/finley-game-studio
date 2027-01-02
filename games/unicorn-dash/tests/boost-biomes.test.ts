import { levels } from "../src/engine/race";
import { describe, it, expect } from "vitest";
import { start, tick, STEP, nextWish, score } from "../src/engine/simulation";
import { dash, jump } from "../src/engine/physics";
import {
  boosts,
  jumpPace,
  safeMultiplier,
  terrainScale,
  musicTempo,
  formatMultiplier,
} from "../src/engine/boost";
import { adaptWorld, createWorld, extend } from "../src/engine/generator";
import { biomeAt } from "../src/engine/biomes";
import { modes, type Mode } from "../src/data/config";
import type { Run } from "../src/engine/types";

function runway(mode: Mode, x = 0) {
  const r = start(mode);
  r.x = x;
  r.world.islands = [{ x: x - 100, y: 0, width: 1000000, upper: false }];
  r.world.items = [];
  r.world.end = x + 1000000;
  tick(r);
  return r;
}
function collect(r: Run, kind: "star" | "fairy" = "star") {
  if (kind === "star") r.dash = 0.1;
  r.world.items.push({ kind, x: r.x + 10, y: r.y - 40 });
  tick(r);
}
function advance(r: Run, seconds: number) {
  for (let i = 0; i < Math.round(seconds / STEP); i++) tick(r);
}

describe.each(["little-kid", "classic"] as const)(
  "%s global speed multiplier",
  (mode) => {
    const b = boosts[mode];

    it("starts at 1.0x and permanently increases with every Crystal Star until the cap", () => {
      const r = start(mode);
      expect(r.speedMultiplier).toBe(1);
      const run = runway(mode);
      const control = runway(mode);
      const before = run.speed;
      collect(run);
      collect(control, "fairy");
      expect(run.stars).toBe(1);
      expect(run.speedMultiplier).toBeCloseTo(1 + b.step);
      expect(run.speed).toBeGreaterThan(before);
      expect(control.speedMultiplier).toBe(1);
      run.dash = control.dash = 0;
      const x = run.x,
        cx = control.x;
      tick(run);
      tick(control);
      expect(run.x - x).toBeGreaterThan(control.x - cx);

      const steps = Math.round((b.max - 1) / b.step);
      for (let i = 2; i <= steps; i++) {
        const previous = run.speedMultiplier;
        collect(run);
        expect(run.speedMultiplier).toBeGreaterThan(previous);
        expect(run.speedMultiplier).toBeCloseTo(1 + i * b.step);
      }
      expect(run.speedMultiplier).toBe(b.max);
      for (let i = 0; i < 20; i++) {
        collect(run);
        expect(run.speedMultiplier).toBe(b.max);
        expect(run.speed).toBe(b.cap);
      }
    });

    it("does not decay over time", () => {
      const r = runway(mode);
      collect(r);
      collect(r);
      const multiplier = r.speedMultiplier;
      advance(r, 10);
      expect(r.speedMultiplier).toBe(multiplier);
      expect(r.speed).toBeCloseTo(modes[mode].speed * multiplier);
    });

    it("only collects undashed stars in Little Kid", () => {
      const r = runway(mode);
      r.world.items.push({ kind: "star", x: r.x + 5, y: -40 });
      tick(r);
      expect(r.stars).toBe(mode === "classic" ? 0 : 1);
      expect(r.speedMultiplier).toBe(mode === "classic" ? 1 : 1 + b.step);
    });

    it("scales running speed and score gain and keeps extreme values bounded", () => {
      let previousDistance = 0,
        previousScore = 0;
      for (const m of [1, 2, 3, 4, b.max]) {
        const r = runway(mode);
        r.speedMultiplier = m;
        r.world.multiplier = m;
        const x = r.x,
          initial = score(r);
        advance(r, 1);
        const distance = r.x - x,
          gained = score(r) - initial;
        expect(distance).toBeCloseTo(modes[mode].speed * m, 5);
        expect(distance).toBeGreaterThan(previousDistance);
        expect(gained).toBeGreaterThan(previousScore);
        expect(gained).toBeGreaterThanOrEqual(Math.floor(distance / 8) - 1);
        previousDistance = distance;
        previousScore = gained;
      }
      expect(safeMultiplier(mode, 1000)).toBe(b.max);
      expect(safeMultiplier(mode, -4)).toBe(1);
      expect(safeMultiplier(mode, NaN)).toBe(1);
    });

    it.each([...new Set([1, 2, 3, 4, b.max])])(
      "clears generated gaps with normal jumps at %sx",
      (m) => {
        for (let seed = 1; seed <= 3; seed++) {
          const w = createWorld(seed);
          extend(w, mode, 16000, m);
          const lower = w.islands.filter((p) => !p.upper);
          for (let i = 1; i < lower.length; i++) {
            const a = lower[i - 1],
              next = lower[i];
            const scale = terrainScale(mode, m);
            const gap = next.x - a.x - a.width;
            expect(gap / scale).toBeGreaterThanOrEqual(modes[mode].gap - 1e-6);
            expect(gap / scale).toBeLessThan(modes[mode].gap + 32 + 1e-6);
            expect(next.width / scale).toBeGreaterThanOrEqual(
              modes[mode].width - 1e-6,
            );
            for (const held of [false, true]) {
              const r = start(mode, seed);
              r.world = {
                ...w,
                islands: [{ ...a }, { ...next }],
                items: [],
                end: 1000000,
              };
              r.x = a.x + a.width;
              r.y = a.y;
              r.speedMultiplier = m;
              jump(r);
              r.held = held;
              for (let j = 0; j < 1.5 / STEP && r.phase === "playing"; j++) {
                tick(r);
                if (j > 1 && r.ground) break;
              }
              expect(r.phase).toBe("playing");
              expect(r.ground).toBe(true);
              expect(r.shield).toBe(0);
            }
          }
        }
      },
    );

    it("plays through a generated course while smashing stars up to maximum speed", () => {
      for (let seed = 1; seed <= 4; seed++) {
        const r = start(mode, seed);
        const { rescues, jumps } = followLowerPath(r, 55);
        expect(r.phase).toBe("playing");
        expect(rescues).toBe(0);
        expect(jumps).toBeGreaterThan(3);
        expect(r.speedMultiplier).toBe(b.max);
        expect(biomeAt(r.elapsed).name).toBe("Candy Galaxy");
      }
    });

    it("adapts already generated course sections when the multiplier rises", () => {
      const r = start(mode);
      const before = r.world.islands
        .filter((p) => !p.upper)
        .map((p) => ({ ...p }));
      r.x = 300;
      adaptWorld(r.world, mode, r.x, 4);
      const after = r.world.islands.filter((p) => !p.upper);
      expect(after[1].width).toBeCloseTo(
        before[1].width * terrainScale(mode, 4),
      );
      expect(after[0].x).toBe(before[0].x);
      expect(after[0].x + after[0].width).toBeGreaterThan(
        before[0].x + before[0].width,
      );
      expect(r.x).toBe(300);
    });

    it("refreshes dashing after a smash and allows chained dashes at high speed", () => {
      const r = runway(mode);
      r.speedMultiplier = 4;
      r.world.multiplier = 4;
      dash(r);
      const duration = r.dash;
      expect(duration).toBeGreaterThan(0.265);
      r.world.items.push({ kind: "star", x: r.x + 75, y: -100 });
      tick(r);
      expect(r.stars).toBe(1);
      expect(r.cooldown).toBe(0);
      dash(r);
      expect(r.dash).toBeGreaterThanOrEqual(0.265);
      tick(r);
      r.world.items.push({ kind: "star", x: r.x + 10, y: -40 });
      tick(r);
      expect(r.stars).toBe(2);
    });
  },
);

it("preserves the little kid multiplier during rescues and resets it for new runs and wishes", () => {
  const kid = runway("little-kid");
  collect(kid);
  collect(kid);
  const m = kid.speedMultiplier;
  kid.world.islands = [{ x: 50000, y: 0, width: 100, upper: false }];
  advance(kid, 1);
  expect(kid.events.some((e) => e.kind === "rescue")).toBe(true);
  expect(kid.phase).toBe("playing");
  expect(kid.speedMultiplier).toBe(m);

  const classic = runway("classic");
  collect(classic);
  classic.y = 131;
  classic.ground = false;
  classic.world.islands = [{ x: 50000, y: 0, width: 100, upper: false }];
  tick(classic);
  expect(classic.phase).toBe("between");
  nextWish(classic);
  expect(classic.speedMultiplier).toBe(1);
  expect(classic.travelBonus).toBe(0);
  expect(classic.speed).toBe(285);
  expect(start("little-kid").speedMultiplier).toBe(1);
});

it("returns a little kid safely onto high-speed islands after falling", () => {
  const r = start("little-kid");
  adaptWorld(r.world, r.mode, 0, 5);
  r.speedMultiplier = 5;
  r.world.items = [];
  const first = r.world.islands[0];
  r.x = first.x + first.width;
  let rescued = false;
  for (let i = 0; i < 2 / STEP; i++) {
    tick(r);
    if (r.events.some((e) => e.kind === "rescue")) rescued = true;
    r.events.length = 0;
    if (rescued && r.ground) break;
  }
  expect(rescued).toBe(true);
  expect(r.ground).toBe(true);
  expect(r.speedMultiplier).toBe(5);
  expect(jumpPace(r.mode, 5)).toBeGreaterThan(1);
});

it("formats multiplier values and limits musical acceleration", () => {
  expect(formatMultiplier(1)).toBe("1.0x");
  expect(formatMultiplier(1.2)).toBe("1.2x");
  expect(formatMultiplier(2.25)).toBe("2.25x");
  expect(musicTempo(1)).toBe(1);
  expect(musicTempo(2)).toBeGreaterThan(1);
  expect(musicTempo(3)).toBeGreaterThan(musicTempo(2));
  expect(musicTempo(5)).toBeCloseTo(1.45);
  expect(musicTempo(100)).toBeCloseTo(1.45);
});

describe.each(["little-kid", "classic"] as const)(
  "%s biome progression",
  (mode) => {
    it("smoothly travels from Cupcake Land through Rainbow Clouds to Outer Space", () => {
      const r = runway(mode);
      expect(biomeAt(r.elapsed).name).toBe("Cupcake Land");
      const seen: string[] = [];
      let previous = biomeAt(r.elapsed).weights;
      let blended = false;
      let spaceTime = 0;
      for (let i = 0; i < 50 / STEP; i++) {
        tick(r);
        const b = biomeAt(r.elapsed);
        if (seen.at(-1) !== b.name) seen.push(b.name);
        expect(b.weights.reduce((a, n) => a + n, 0)).toBeCloseTo(1);
        b.weights.forEach((n, j) => {
          expect(n).toBeGreaterThanOrEqual(0);
          expect(Math.abs(n - previous[j])).toBeLessThan(0.02);
        });
        if (b.weights.some((n) => n > 0 && n < 1)) blended = true;
        if (b.index === 2 && !spaceTime) spaceTime = i * STEP;
        previous = b.weights;
      }
      expect(seen).toEqual([
        "Cupcake Land",
        "Rainbow Cloud Kingdom",
        "Outer Space",
      ]);
      expect(blended).toBe(true);
      expect(spaceTime).toBeGreaterThan(25);
      expect(spaceTime).toBeLessThan(50);
      expect(biomeAt(56).weights).toEqual([0, 0, 0, 1]);
    });

    it("travels farther without skipping a biome by smashing stars", () => {
      const boosted = runway(mode),
        plain = runway(mode);
      collect(boosted);
      tick(plain);
      for (let i = 0; i < 120; i++) {
        tick(boosted);
        tick(plain);
      }
      expect(boosted.x).toBeGreaterThan(plain.x);
      expect(biomeAt(boosted.elapsed)).toEqual(biomeAt(plain.elapsed));
    });
  },
);

function followLowerPath(r: Run, duration: number) {
  let rescues = 0;
  let jumps = 0;
  for (let i = 0; i < duration / STEP && r.phase === "playing"; i++) {
    const lower = r.world.islands.find(
      (p) => !p.upper && r.x >= p.x - 10 && r.x <= p.x + p.width,
    );
    if (lower && r.ground && !r.dash) {
      const edge = lower.x + lower.width;
      if (edge - r.x <= r.speed * 0.08) {
        jump(r);
        r.held = false;
        jumps++;
      }
    }
    const upcoming = r.world.items.find(
      (item) =>
        item.kind === "star" &&
        item.x >= r.x - 20 &&
        Math.abs(item.y - (lower?.y ?? r.y) + 38) < 2 &&
        item.x - r.x <
          Math.max(
            100,
            (r.speed + 470 * (1 + 0.18 * (r.speedMultiplier - 1))) * 0.16,
          ),
    );
    if (upcoming && r.dash <= 0) dash(r);
    // Jump or dodge: stay on the lower path after jumping.
    tick(r);
    rescues += r.events.filter((e) => e.kind === "rescue").length;
    r.events.length = 0;
  }

  return { rescues, jumps };
}
it.each(levels)(
  "can win Classic $name with well-timed dashes and jumps",
  (level) => {
    const r = start("classic", 1, level);
    followLowerPath(r, 61);
    expect(r.phase).toBe("finished");
    expect(r.race?.result?.place).toBe(1);
  },
);
