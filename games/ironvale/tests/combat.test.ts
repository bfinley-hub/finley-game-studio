import { it, expect, describe } from "vitest";
import { classes, type Hero } from "../src/data/classes";
import { pos, distance } from "../src/data/worldMap";
import { applyIntent, createWorld, stepWorld } from "../src/sim/world";
import { stats, gain } from "../src/sim/progress";
import type { SimEvent } from "../src/sim/types";
function arena(hero: Hero = "Warrior") {
  const w = createWorld(hero),
    p = w.player,
    [, wolf, other] = w.enemies;
  Object.assign(p, pos(22, 32));
  Object.assign(other, pos(21, 33), { home: pos(21, 33) });
  const cast = (slot: number) => applyIntent(w, { type: "castAbility", slot });
  return { w, p, wolf, other, cast };
}
for (const hero of ["Warrior", "Ranger", "Mage"] as const)
  describe(hero, () => {
    it("has class base stats and restores increasing stats up to level 10", () => {
      const { p, w } = arena(hero),
        base = stats(p),
        out: SimEvent[] = [];
      expect(base).toMatchObject({
        hp: classes[hero].hp,
        attack: classes[hero].attack,
        defense: classes[hero].defense,
      });
      p.hp = p.resource = 1;
      gain(w, base.xp, out);
      const next = stats(p);
      for (const k of ["attack", "defense", "hp", "resource"] as const)
        expect(next[k]).toBeGreaterThan(base[k]);
      expect(p.hp).toBe(next.hp);
      expect(p.resource).toBe(next.resource);
      expect(out).toContainEqual({ type: "sound", value: "level" });
      gain(w, 100000, out);
      expect(p.level).toBe(10);
    });
    it.each([0, 1, 2, 3])(
      "enforces skill %i cost, cooldown and effect",
      (slot) => {
        const { p, w, wolf, other, cast } = arena(hero),
          a = classes[hero].skills[slot],
          start = { ...p };
        p.resource = 0;
        cast(slot);
        expect(p.cooldowns[slot]).toBe(0);
        p.resource = 100;
        p.hp -= 30;
        cast(slot);
        cast(slot);
        expect(p.resource).toBe(100 - a.cost);
        expect(p.cooldowns[slot]).toBe(a.cd);
        if (slot === 3) {
          if (hero === "Warrior") {
            expect(p.hp).toBe(start.hp);
            expect(p.armor).toBe(6);
            expect(stats(p).defense).toBeGreaterThan(stats(start).defense);
          } else {
            expect(distance(start, p)).toBeGreaterThan(60);
            if (hero === "Mage") {
              expect(p.shield).toBe(4);
              expect(p.absorb).toBe(50);
            } else expect(p.speed).toBe(2);
          }
        } else if (hero === "Warrior") {
          expect(wolf.hp).toBeLessThan(wolf.maxHp);
          if (slot === 1) expect(wolf.stun).toBe(2);
          else expect(other.hp).toBeLessThan(other.maxHp);
        } else if (hero === "Mage" && slot === 1) {
          expect(wolf.root).toBe(2.5);
          expect(other.root).toBe(2.5);
        } else {
          expect(w.projectiles.length).toBeGreaterThan(0);
          expect(wolf.hp).toBe(wolf.maxHp);
          stepWorld(w, 0.11);
          expect(wolf.hp).toBeLessThan(wolf.maxHp);
          if (hero === "Ranger" && slot === 1)
            expect(wolf.slow).toBeCloseTo(3, 0);
          if (hero === "Ranger" && slot === 2)
            expect(other.hp).toBeLessThan(other.maxHp);
        }
        Object.assign(p, pos(22, 49));
        stepWorld(w, a.cd + 0.1);
        expect(p.cooldowns[slot]).toBe(0);
      },
    );
  });
describe("encounters", () => {
  it("aggros, chases, attacks and resets on leash", () => {
    const { p, w, wolf } = arena();
    Object.assign(p, pos(23, 32));
    const before = distance(p, wolf);
    stepWorld(w, 0.2);
    expect(wolf.aggro).toBe(true);
    expect(distance(p, wolf)).toBeLessThan(before);
    stepWorld(w, 0.6);
    expect(p.hp).toBeLessThan(stats(p).hp);
    wolf.hp = 1;
    Object.assign(p, pos(22, 15));
    stepWorld(w, 0.1);
    expect(wolf).toMatchObject({ ...wolf.home, aggro: false, hp: wolf.maxHp });
  });
  it("auto attacks the selected enemy and respawns it after the delay", () => {
    const { p, w, wolf } = arena();
    applyIntent(w, { type: "target", id: wolf.id });
    stepWorld(w, 4);
    expect(wolf.hp).toBe(0);
    expect(wolf.respawn).toBeGreaterThan(15);
    expect(p.xp).toBeGreaterThan(0);
    Object.assign(p, pos(22, 49));
    stepWorld(w, 22);
    expect(wolf.hp).toBe(wolf.maxHp);
  });
  it.each([true, false])("telegraphs for 1.5 seconds, dodged = %s", (dodge) => {
    const w = createWorld(),
      p = w.player,
      boss = w.enemies.at(-1)!;
    Object.assign(p, pos(82, 48));
    boss.slam = 0;
    stepWorld(w, 1 / 60);
    expect(w.zones[0].time).toBe(1.5);
    if (dodge) applyIntent(w, { type: "move", x: 0, y: 1 });
    stepWorld(w, 1.49);
    expect(p.hp).toBe(stats(p).hp);
    expect(w.zones).toHaveLength(1);
    const events = stepWorld(w, 0.02);
    expect(events).toContainEqual({ type: "sound", value: "slam" });
    expect(w.zones).toHaveLength(0);
    expect(p.hp === stats(p).hp).toBe(dodge);
  });
});
