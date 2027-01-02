import { describe, it, expect } from "vitest";
import {
  STEP,
  start,
  tick,
  nextWish,
  total,
  score,
} from "../src/engine/simulation";
import { jump, dash } from "../src/engine/physics";
import type { Run, Pickup } from "../src/engine/types";

function advance(r: Run, seconds: number) {
  for (let n = 0; n < Math.round(seconds / STEP); n++) tick(r);
}
function flat() {
  const r = start("classic");
  r.elapsed = 3;
  r.world.islands = [{ x: -50, y: 0, width: 10000, upper: false }];
  r.world.items = [];
  r.world.end = 10000;
  return r;
}
function hit(r: Run, kind: Pickup["kind"]) {
  r.world.items.push({ kind, x: r.x + 5, y: r.y - 40 });
  tick(r);
}
describe("jump timing", () => {
  it("launches from ground, falls and lands", () => {
    const r = flat();
    jump(r);
    expect(r.vy).toBeLessThan(0);
    advance(r, 0.6);
    expect(r.vy).toBeGreaterThan(0);
    advance(r, 0.6);
    expect(r.ground).toBe(true);
    expect(r.y).toBe(0);
  });
  it("releasing early gives a lower arc", () => {
    const tap = flat(),
      held = flat();
    jump(tap);
    jump(held);
    tap.held = false;
    advance(tap, 0.45);
    advance(held, 0.45);
    expect(held.y).toBeLessThan(tap.y - 20);
  });
  it("allows one wing jump and restores it on landing", () => {
    const r = flat();
    jump(r);
    advance(r, 0.35);
    jump(r);
    expect(r.wings).toBe(true);
    advance(r, 0.15);
    const vy = r.vy;
    jump(r);
    expect(r.vy).toBe(vy);
    advance(r, 1.3);
    expect(r.wings).toBe(false);
    expect(r.ground).toBe(true);
  });
  it.each([
    [0.1, false],
    [0.2, true],
  ] as const)("coyote window after %s s", (delay, second) => {
    const r = flat();
    r.world.islands[0].width = 52;
    advance(r, 0.05 + delay);
    expect(r.ground).toBe(false);
    jump(r);
    expect(r.wings).toBe(second);
  });
  it.each([
    [30, true],
    [150, false],
  ] as const)("buffers only near landing from %s units", (height, launch) => {
    const r = flat();
    r.y = -height;
    r.ground = false;
    r.vy = 220;
    r.wings = true;
    jump(r);
    advance(r, 0.37);
    expect(r.ground).toBe(!launch);
    expect(r.wings).toBe(false);
  });
});
describe("dash and combos", () => {
  it("surges, hovers, cools down and becomes available again", () => {
    const r = flat();
    dash(r);
    advance(r, 0.2);
    expect(r.x).toBeGreaterThan(145);
    expect(r.y).toBe(0);
    advance(r, 0.15);
    dash(r);
    expect(r.dash).toBe(0);
    advance(r, 0.5);
    dash(r);
    expect(r.dash).toBeGreaterThan(0);
  });
  it("halts vertical motion and refreshes on landing", () => {
    const r = flat();
    jump(r);
    advance(r, 0.1);
    const y = r.y;
    dash(r);
    advance(r, 0.2);
    expect(r.y).toBe(y);
    expect(r.vy).toBe(0);
    advance(r, 0.4);
    expect(r.ground).toBe(true);
    expect(r.cooldown).toBe(0);
  });
  it("smashes, refreshes and stacks timed star rewards", () => {
    const r = flat();
    dash(r);
    hit(r, "star");
    expect(r.cooldown).toBe(0);
    expect(r.bonus).toBe(500);
    advance(r, 0.3);
    dash(r);
    hit(r, "star");
    expect(r.stars).toBe(2);
    expect(r.bonus).toBe(1500);
    advance(r, 6.1);
    dash(r);
    hit(r, "star");
    expect(r.bonus).toBe(2000);
  });
  it("collects each fairy once and drops an idle streak", () => {
    const r = flat();
    hit(r, "fairy");
    advance(r, 0.5);
    hit(r, "fairy");
    expect(r.bonus).toBe(300);
    expect(r.fairies).toBe(2);
    advance(r, 1.6);
    hit(r, "fairy");
    expect(r.bonus).toBe(400);
  });
});
describe("mode rules", () => {
  it("collects on contact and super bursts on dash", () => {
    const r = start("little-kid");
    hit(r, "star");
    expect(r.rescue).toBe(0);
    expect(r.vy).toBe(0);
    expect(r.dash).toBe(0);
    expect(r.speedMultiplier).toBeGreaterThan(1);
    expect(r.bonus).toBe(500);
    dash(r);
    hit(r, "star");
    expect(r.events.at(-1)?.kind).toBe("super");
    expect(r.bonus).toBe(2500);
    expect(r.stars).toBe(2);
  });
  it("returns safely from a real gap", () => {
    const r = start("little-kid");
    r.world.items = [];
    r.x = 720;
    advance(r, 0.55);
    expect(r.rescue).toBeGreaterThan(0);
    advance(r, 1.2);
    expect(r.ground).toBe(true);
    expect(r.wishes).toEqual([]);
    expect(r.speed).toBe(205);
  });
  it("keeps playing unattended across many rescue cycles", () => {
    const r = start("little-kid", 5678);
    advance(r, 180);
    expect(r.x).toBeGreaterThan(36900);
    expect(r.phase).toBe("playing");
    expect(r.events.filter((e) => e.kind === "rescue").length).toBeGreaterThan(
      20,
    );
    expect(r.world.islands.length).toBeLessThan(16);
  });
  it("spends exactly three wishes, including falls, with frozen intermissions", () => {
    const r = flat();
    hit(r, "fairy");
    hit(r, "star");
    expect(r.world.items.every((item) => item.x > r.x + 65)).toBe(true);
    expect(r.phase).toBe("between");
    expect(r.wishes).toEqual([score(r)]);
    const first = total(r);
    advance(r, 5);
    expect(total(r)).toBe(first);
    nextWish(r);
    expect(score(r)).toBe(0);
    expect(r.fairies).toBe(1);
    r.x = r.world.islands[0].x + r.world.islands[0].width + 20;
    advance(r, 1);
    expect(r.wishes).toHaveLength(2);
    expect(r.phase).toBe("between");
    nextWish(r);
    r.elapsed = 3;
    dash(r);
    hit(r, "star");
    advance(r, 0.35);
    hit(r, "star");
    expect(r.phase).toBe("summary");
    expect(r.wishes).toHaveLength(3);
    expect(r.stars).toBe(1);
    expect(total(r)).toBe(r.wishes.reduce((a, b) => a + b));
    nextWish(r);
    expect(r.phase).toBe("summary");
  });
  it("produces identical results for a fixed seed and input timing", () => {
    const run = () => {
      const r = start("little-kid", 123);
      jump(r);
      advance(r, 0.4);
      dash(r);
      advance(r, 25);
      return r;
    };
    expect(run()).toEqual(run());
  });
});
