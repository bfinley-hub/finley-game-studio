import { jumpPace, terrainScale } from "../src/engine/boost";
import { it, expect } from "vitest";
import { modes } from "../src/data/config";
import { createWorld, extend } from "../src/engine/generator";
import { start, tick, STEP } from "../src/engine/simulation";
import { jump } from "../src/engine/physics";

for (const mode of ["little-kid", "classic"] as const) {
  it(
    mode + " generates stable, wide landing zones and optional higher paths",
    () => {
      const w = createWorld(12);
      extend(w, mode, 100000);
      const base = w.islands.filter((p) => !p.upper);
      const upper = w.islands.filter((p) => p.upper);
      expect(upper.length).toBeGreaterThan(40);
      for (const p of upper) {
        expect(
          base.some(
            (b) =>
              b.x < p.x && b.x + b.width > p.x + p.width && b.y - p.y === 155,
          ),
        ).toBe(true);
      }
      for (let i = 1; i < base.length; i++) {
        const a = base[i - 1],
          b = base[i];
        const gap = b.x - a.x - a.width;
        expect(gap).toBeGreaterThanOrEqual(modes[mode].gap);
        expect(gap).toBeLessThan(modes[mode].gap + 32);
        expect(Math.abs(b.y - a.y)).toBeLessThanOrEqual(36);
        expect(b.width).toBeGreaterThanOrEqual(modes[mode].width);
        const stars = w.items.filter(
          (e) => e.kind === "star" && e.x >= b.x && e.x <= b.x + b.width,
        );
        for (const e of stars) {
          expect(e.x - b.x).toBeGreaterThan(240);
          expect(b.x + b.width - e.x).toBeGreaterThan(140);
        }
      }
    },
  );
  it(
    mode + " can clear generated gaps with a single tap at either speed limit",
    () => {
      const w = createWorld(735);
      extend(w, mode, 60000);
      const base = w.islands.filter((p) => !p.upper);
      for (const offset of [0, 30000]) {
        for (let i = 1; i < base.length; i++) {
          const prev = base[i - 1],
            next = base[i],
            gap = next.x - prev.x - prev.width;
          const r = start(mode);
          r.speedMultiplier = offset ? (mode === "classic" ? 6 : 5) : 1;
          const scale = terrainScale(mode, r.speedMultiplier);
          const testGap = gap * scale;
          const testWidth = next.width * scale;
          // Aim for the first part of the next island with a short tap.
          const lead = Math.max(
            0,
            (0.85 * modes[mode].speed * r.speedMultiplier) /
              jumpPace(mode, r.speedMultiplier) -
              testGap -
              80 * scale,
          );
          r.x = offset;
          r.y = prev.y;
          const x = offset + lead + testGap;
          r.world.islands = [
            { ...prev, x: offset + lead - prev.width * scale, width: prev.width * scale },
            { ...next, x, width: testWidth },
          ];
          r.world.items = [
            { kind: "star", x: x + testWidth * 0.56, y: next.y - 38 },
          ];
          r.world.end = offset + 3000;
          r.world.multiplier = r.speedMultiplier;
          jump(r);
          r.held = false;
          for (let j = 0; j < 1 / STEP && !r.ground; j++) tick(r);
          expect(r.ground).toBe(true);
          expect(r.x).toBeGreaterThan(x);
          expect(r.x).toBeLessThan(x + 180 * scale);
          expect(r.shield).toBe(0);
          expect(r.phase).toBe("playing");
        }
      }
    },
  );
}
it("classic speed stays at its base without stars and only rises through the multiplier", () => {
  const r = start("classic");
  r.world.islands = [{ x: -100, y: 0, width: 100000, upper: false }];
  r.world.items = [];
  r.world.end = 100000;
  r.x = 5000;
  tick(r);
  expect(r.speed).toBe(modes.classic.speed);
  r.speedMultiplier = 6;
  tick(r);
  expect(r.speed).toBe(modes.classic.speed * 6);
});
