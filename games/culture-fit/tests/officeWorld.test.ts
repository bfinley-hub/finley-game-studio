import { describe, expect, it } from "vitest";
import {
  createOfficeWorld,
  hitTest,
  nearby,
  setWalkTarget,
  stepOffice,
  walkable,
  milestoneTarget,
  doors,
  type OfficeWorld,
  type Station,
} from "../src/engine/officeWorld";
import { fresh, start, fight } from "../src/engine/game";

function arrive(w: OfficeWorld, s: Station) {
  setWalkTarget(w, s.x, s.y, s);
  for (let i = 0; i < 600; i++) {
    const result = stepOffice(w, 1 / 60);
    if (!walkable(w.player)) throw new Error("Collision on route to " + s.id);
    if (result) return result;
  }
  throw new Error("Could not reach " + s.id);
}
describe("Office floor", () => {
  it("places each coworker, HR and the shop in open space", () => {
    const w = createOfficeWorld();
    expect([w.width, w.height, w.rooms.length]).toEqual([1200, 760, 6]);
    expect(w.stations.map((s) => s.id).sort()).toEqual(
      [...fresh().coworkers.map((c) => c.id), "brenda", "desk"].sort(),
    );
    for (const s of [...w.stations, w.player]) expect(walkable(s)).toBe(true);
    for (const b of [...w.rooms, ...w.solids]) {
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.y).toBeGreaterThanOrEqual(0);
      expect(b.x + b.w).toBeLessThanOrEqual(w.width);
      expect(b.y + b.h).toBeLessThanOrEqual(w.height);
    }
  });
  it("normalizes diagonal input and cancels click travel", () => {
    const w = createOfficeWorld();
    const { x, y } = w.player;
    setWalkTarget(w, 837, 179, w.stations[6]);
    stepOffice(w, 0.1, -1, 1);
    expect(w.path).toHaveLength(0);
    expect(w.target).toBeUndefined();
    expect(w.player.x).toBeLessThan(x);
    expect(w.player.y).toBeGreaterThan(y);
    expect(Math.hypot(w.player.x - x, w.player.y - y)).toBeCloseTo(27.5);
  });
  it("slides along walls and stops at furniture even across large time steps", () => {
    const w = createOfficeWorld();
    w.player = { x: 552, y: 235 };
    stepOffice(w, 0.2, -1, 1);
    expect(w.player.x).toBeGreaterThanOrEqual(549);
    expect(w.player.y).toBeGreaterThan(270);
    w.player = { x: 900, y: 140 };
    stepOffice(w, 2, 1, 0);
    expect(w.player.x).toBeLessThanOrEqual(923);
    expect(w.player.x).toBeGreaterThan(918);
    w.player = { x: 620, y: 380 };
    stepOffice(w, 5, 0, -1);
    expect(w.player.y).toBeGreaterThanOrEqual(42);
  });
  it("routes from inside a cubicle through both doorways to exact floor coordinates", () => {
    const w = createOfficeWorld();
    w.player = { x: 110, y: 220 };
    setWalkTarget(w, 853, 162);
    const crossed = new Set<number>();
    for (let i = 0; i < 360; i++) {
      stepOffice(w, 1 / 60);
      for (const [x, y] of doors)
        if (
          Math.abs(w.player.x - x) < 3 &&
          w.player.y > y &&
          w.player.y < y + 102
        )
          crossed.add(x);
    }
    expect([...crossed]).toEqual([530, 710]);
    expect(w.player).toEqual({ x: 853, y: 162 });
  });
  it("connects every pair of stations, including moving people, with one arrival event", () => {
    for (const a of createOfficeWorld().stations)
      for (const b of createOfficeWorld().stations) {
        const w = createOfficeWorld();
        w.player = { x: a.x, y: a.y };
        expect(arrive(w, b).id).toBe(b.id);
        expect(stepOffice(w, 0.01)).toBeUndefined();
      }
  });
  it("hits portraits, signs and the shop desktop, and requires unobstructed proximity", () => {
    const w = createOfficeWorld();
    for (const s of w.stations)
      for (const dy of [0, -40, -80]) expect(hitTest(w, s.x, s.y + dy)).toBe(s);
    expect(hitTest(w, 321, 300)?.id).toBe("desk");
    expect(hitTest(w, 620, 380)).toBeUndefined();
    expect(nearby(w)).toBeUndefined();
    w.player = { x: 220, y: 210 };
    expect(nearby(w)?.id).toBe("benny");
    w.player = { x: 550, y: 250 };
    w.stations[0].x = 505;
    w.stations[0].y = 250;
    expect(nearby(w)).toBeUndefined();
  });
  it("keeps both breakroom loops clear for a full period", () => {
    const w = createOfficeWorld();
    for (let i = 0; i < 650; i++) {
      stepOffice(w, 1 / 60);
      for (const s of w.stations.filter((s) => s.room === "Breakroom"))
        expect(walkable(s)).toBe(true);
    }
  });
  it.each([
    [3, "marcus"],
    [6, "dale"],
    [9, "brenda"],
    [12, "vance"],
  ] as const)("guides week %i to %s", (week, id) => {
    const g = fresh();
    start(g, "D", 27);
    g.week = week;
    g.coworkers.find((s) => s.id === "marcus")!.relationship = -75;
    const w = createOfficeWorld(week),
      s = w.stations.find((s) => s.id === id)!;
    if (week === 9) expect(s.room).toBe("Boardroom");
    else
      expect(fight(g).enemy.name).toBe(
        g.coworkers.find((c) => c.id === id)?.name,
      );
    const target = milestoneTarget(g, w)!;
    expect(target).toMatchObject({ ...s, label: expect.any(String) });
    expect(arrive(w, target)).toBe(s);
  });
  it("has no normal week beacon and breaks rival ties in roster order", () => {
    const g = fresh(),
      w = createOfficeWorld();
    expect(milestoneTarget(g, w)).toBeUndefined();
    g.week = 3;
    g.coworkers.forEach((c) => (c.relationship = 0));
    expect(milestoneTarget(g, w)?.id).toBe("benny");
  });
});
