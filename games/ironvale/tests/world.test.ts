import { describe, it, expect } from "vitest";
import {
  area,
  distance,
  hearth,
  map,
  open,
  pos,
  route,
  spawn,
} from "../src/data/worldMap";
import { applyIntent, createWorld, stepWorld } from "../src/sim/world";
import { serializeSave, deserializeSave } from "../src/sim/save";
import { stats } from "../src/sim/progress";
describe("world topology", () => {
  it("connects every spawn and gathering site to the plaza", () => {
    const w = createWorld();
    expect(map.length).toBe(96);
    expect(map.every((r) => r.length === 96)).toBe(true);
    const points = [spawn, hearth, ...w.npcs, ...w.nodes, ...w.enemies];
    expect(new Set(points.map(area))).toEqual(new Set([0, 1, 2, 3]));
    for (const a of points) {
      expect(open(a.x, a.y)).toBe(true);
      const path = route(spawn, a);
      expect(distance(path.at(-1)!, a)).toBe(0);
      expect(path.every((p) => open(p.x, p.y))).toBe(true);
    }
  });
  it("links north, east and south by roads and bridges", () => {
    const seen = new Set<number>(),
      queue = [49 * 96 + 22];
    for (const k of queue) {
      if (seen.has(k)) continue;
      seen.add(k);
      for (const n of [k - 1, k + 1, k - 96, k + 96])
        if (
          ["plaza", "road", "bridge"].includes(
            map[Math.floor(n / 96)]?.[n % 96],
          )
        )
          queue.push(n);
    }
    for (const [x, y] of [
      [62, 18],
      [82, 48],
      [53, 76],
    ])
      expect(seen.has(y * 96 + x)).toBe(true);
  });
  it.each(["water", "wall", "house", "tree"])("blocks motion into %s", (t) => {
    const w = createWorld();
    for (let y = 1; y < 95; y++)
      for (let x = 2; x < 95; x++)
        if (map[y][x] === t && open(x * 32 - 1, y * 32 + 16)) {
          Object.assign(w.player, pos(x - 1, y));
          applyIntent(w, { type: "move", x: 1, y: 0 });
          stepWorld(w, 0.6);
          expect(w.player.x).toBeLessThan(x * 32);
          return;
        }
    throw Error("missing obstacle");
  });
  it("walks to a clicked NPC and opens dialogue, heals near the fire and announces zones", () => {
    const w = createWorld(),
      p = w.player;
    p.hp = 20;
    applyIntent(w, { type: "interact", id: "mira" });
    expect(stepWorld(w, 2)).toContainEqual({ type: "panel", value: "mira" });
    expect(p.hp).toBeGreaterThan(35);
    applyIntent(w, { type: "moveTo", ...pos(22, 32) });
    expect(stepWorld(w, 6)).toContainEqual({
      type: "banner",
      value: "Whispering Woods",
    });
    expect(area(p)).toBe(1);
  });
});
describe("persistence", () => {
  it("round trips all classes including active movement, loot and equipment", () => {
    for (const hero of ["Warrior", "Mage", "Ranger"] as const) {
      const w = createWorld(hero, "Pip");
      w.player.gear.weapon = "sword";
      w.player.bag = {};
      w.loot.push({ ...spawn, id: "abc", gold: 10, item: "ring" });
      applyIntent(w, { type: "moveTo", ...pos(56, 18) });
      stepWorld(w, 0.25);
      const copy = deserializeSave(serializeSave(w));
      expect(copy).toEqual(w);
      stepWorld(copy!, 1);
      stepWorld(w, 1);
      expect(copy).toEqual(w);
    }
  });
  it("rejects malformed saves without throwing", () => {
    for (const s of ["{", "{}", "null", '{"version":1,"state":{}}'])
      expect(deserializeSave(s)).toBeNull();
    const w = createWorld();
    for (const change of [
      { hero: "thief" },
      { level: -1 },
      { x: 0 },
      { bag: { unknown: 9 } },
      { gear: { armor: "sword" } },
      { cooldowns: [] },
      { hp: null },
    ]) {
      expect(
        deserializeSave(
          JSON.stringify({
            version: 1,
            state: { ...w, player: { ...w.player, ...change } },
          }),
        ),
      ).toBeNull();
    }
  });
  it("keeps gear and progress on respawn", () => {
    const w = createWorld(),
      p = w.player;
    Object.assign(p, pos(82, 48), {
      hp: 1,
      xp: 55,
      accepted: true,
      credit: 2,
      gear: { armor: "plate" },
    });
    expect(stepWorld(w, 0.2)).toContainEqual({ type: "panel", value: "death" });
    expect(p.hp).toBe(0);
    applyIntent(w, { type: "respawn" });
    expect(p).toMatchObject({
      ...spawn,
      hp: stats(p).hp,
      xp: 55,
      accepted: true,
      credit: 2,
      gear: { armor: "plate" },
    });
  });
});
