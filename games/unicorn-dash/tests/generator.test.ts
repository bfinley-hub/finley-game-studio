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
          // Aim for the first 80 units of meadow with a short tap.
          const lead = Math.max(
            0,
            0.85 * (offset ? modes[mode].max : modes[mode].speed) - gap - 80,
          );
          r.x = offset;
          r.y = prev.y;
          const x = offset + lead + gap;
          r.world.islands = [
            { ...prev, x: offset + lead - prev.width },
            { ...next, x },
          ];
          r.world.items = [
            { kind: "star", x: x + next.width * 0.56, y: next.y - 38 },
          ];
          r.world.end = offset + 3000;
          jump(r);
          r.held = false;
          for (let j = 0; j < 1 / STEP && !r.ground; j++) tick(r);
          expect(r.ground).toBe(true);
          expect(r.x).toBeGreaterThan(x);
          expect(r.x).toBeLessThan(x + 180);
          expect(r.shield).toBe(0);
          expect(r.phase).toBe("playing");
        }
      }
    },
  );
}
it("classic speed rises to a cap", () => {
  const r = start("classic");
  const initial = r.speed;
  r.x = 5000;
  tick(r);
  expect(r.speed).toBeGreaterThan(initial);
  r.x = 50000;
  tick(r);
  expect(r.speed).toBe(modes.classic.max);
});
