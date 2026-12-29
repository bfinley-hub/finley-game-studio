import { describe, it, expect } from "vitest";
import { start, tick, STEP, nextWish } from "../src/engine/simulation";
import { dash, jump } from "../src/engine/physics";
import { boosts, boostAmount } from "../src/engine/boost";
import { biomeAt, biomeRoute } from "../src/engine/biomes";
import type { Mode } from "../src/data/config";
import type { Run } from "../src/engine/types";

function runway(mode: Mode, x = 0) {
  const r = start(mode);
  r.x = x;
  r.world.islands = [{ x: x - 100, y: 0, width: 100000, upper: false }];
  r.world.items = [];
  r.world.end = x + 100000;
  tick(r);
  return r;
}
function collect(r: Run, kind: "star" | "fairy" = "star") {
  if (kind === "star") {
    r.dash = 0.1;
  }
  r.world.items.push({ kind, x: r.x + 10, y: r.y - 40 });
  tick(r);
}
function advance(r: Run, seconds: number) {
  for (let i = 0; i < Math.round(seconds / STEP); i++) tick(r);
}

describe.each(["little-kid", "classic"] as const)("%s star speed boost", (mode) => {
  it("immediately increases speed and actual travel when a star is smashed", () => {
    const r = runway(mode);
    const control = runway(mode);
    const before = r.speed;
    collect(r, "star");
    collect(control, "fairy");
    expect(r.stars).toBe(1);
    expect(r.speed).toBeGreaterThan(before);
    r.dash = control.dash = 0;
    const x = r.x, cx = control.x;
    tick(r);
    tick(control);
    expect(r.x - x).toBeGreaterThan(control.x - cx);
    expect(control.boostTime).toBe(0);
  });

  it("stacks, refreshes, and stays within safe bounds", () => {
    const r = runway(mode);
    collect(r);
    const first = r.speed;
    advance(r, 0.5);
    collect(r);
    expect(r.speed).toBeGreaterThan(first);
    expect(r.boostTime).toBeCloseTo(boosts[mode].duration - STEP);
    for (let i = 0; i < 80; i++) {
      collect(r);
      expect(r.speed).toBeLessThanOrEqual(boosts[mode].cap);
      expect(r.starRamp).toBeLessThanOrEqual(boosts[mode].maxRamp);
    }
    r.x = 90000;
    collect(r);
    expect(r.speed).toBe(boosts[mode].cap);
  });

  it("fades smoothly and retains only the mode's permanent speed", () => {
    const r = runway(mode);
    collect(r);
    const initial = r.speed;
    advance(r, boosts[mode].duration - 0.4);
    expect(boostAmount(r)).toBeGreaterThan(0);
    expect(boostAmount(r)).toBeLessThan(boosts[mode].initial);
    advance(r, 0.5);
    expect(r.boostTime).toBe(0);
    expect(r.speed).toBeLessThan(initial);
    expect(r.starRamp).toBe(boosts[mode].ramp);
    if (mode === "little-kid") expect(r.speed).toBe(205);
  });

  it("does not reward a star that was not smashed", () => {
    const r = runway(mode);
    r.world.items.push({ kind: "star", x: r.x + 5, y: -40 });
    tick(r);
    expect(r.stars).toBe(0);
    expect(r.boostTime).toBe(0);
    expect(r.starRamp).toBe(0);
  });

  it("clears generated gaps at maximum boosted speed", () => {
    for (let seed = 1; seed <= 4; seed++) {
      const source = start(mode, seed);
      const lower = source.world.islands.filter(p => !p.upper);
      for (let i = 1; i < lower.length; i++) {
        const a = lower[i - 1], b = lower[i];
        for (const held of [false, true]) {
          const r = start(mode, seed);
          r.world = {
            ...source.world,
            islands: [{ ...a }, { ...b }],
            items: [],
            end: 100000,
          };
          r.x = a.x + a.width;
          r.y = a.y;
          if (mode === "classic") r.x += 30000;
          // Keep the same relative geometry even on the fastest part of a run.
          const shift = mode === "classic" ? 30000 : 0;
          r.world.islands.forEach(p => p.x += shift);
          boostsMax(r);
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
  });
});

function boostsMax(r: Run) {
  r.boostTime = boosts[r.mode].duration;
  r.surge = boosts[r.mode].max;
  r.starRamp = boosts[r.mode].maxRamp;
}

it("ends a little kid's boost during a rescue and resets boosts on a new wish", () => {
  const kid = runway("little-kid");
  kid.world.items.push({ kind: "star", x: kid.x + 5, y: -40 });
  dash(kid);
  tick(kid);
  expect(kid.boostTime).toBeGreaterThan(0);
  kid.world.islands = [{ x: 50000, y: 0, width: 100, upper: false }];
  advance(kid, 1);
  expect(kid.phase).toBe("playing");
  expect(kid.boostTime).toBe(0);

  const classic = runway("classic");
  collect(classic);
  classic.y = 131;
  classic.ground = false;
  classic.world.islands = [{ x: 50000, y: 0, width: 100, upper: false }];
  tick(classic);
  expect(classic.phase).toBe("between");
  nextWish(classic);
  expect(classic.boostTime).toBe(0);
  expect(classic.starRamp).toBe(0);
  expect(classic.speed).toBe(285);
});

describe.each(["little-kid", "classic"] as const)("%s biome progression", (mode) => {
  it("smoothly travels from Cupcake Land through Rainbow Clouds to Outer Space", () => {
    const r = runway(mode);
    expect(biomeAt(r.x, mode).name).toBe("Cupcake Land");
    const seen: string[] = [];
    let previous = biomeAt(r.x, mode).weights;
    let blended = false;
    let spaceTime = 0;
    for (let i = 0; i < 50 / STEP; i++) {
      tick(r);
      const b = biomeAt(r.x, mode);
      if (seen.at(-1) !== b.name) seen.push(b.name);
      expect(b.weights.reduce((a, n) => a + n, 0)).toBeCloseTo(1);
      b.weights.forEach((n, j) => {
        expect(n).toBeGreaterThanOrEqual(0);
        expect(Math.abs(n - previous[j])).toBeLessThan(0.02);
      });
      if (b.weights.some(n => n > 0 && n < 1)) blended = true;
      if (b.index === 2 && !spaceTime) spaceTime = i * STEP;
      previous = b.weights;
    }
    expect(seen).toEqual(["Cupcake Land", "Rainbow Cloud Kingdom", "Outer Space"]);
    expect(blended).toBe(true);
    expect(spaceTime).toBeGreaterThan(25);
    expect(spaceTime).toBeLessThan(50);
    expect(biomeAt(100000, mode).weights).toEqual([0, 0, 1]);
  });

  it("reaches the next biome sooner by smashing stars", () => {
    const boosted = runway(mode), plain = runway(mode);
    collect(boosted);
    for (let i = 0; i < 120; i++) {
      tick(boosted);
      tick(plain);
    }
    expect(boosted.x).toBeGreaterThan(plain.x);
    expect(biomeRoute[mode].centers[0] - boosted.x)
      .toBeLessThan(biomeRoute[mode].centers[0] - plain.x);
  });
});
