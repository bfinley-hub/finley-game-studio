import { expect, it } from "vitest";
import { levels, progress, awards } from "../src/engine/race";
import {
  start,
  tick,
  pause,
  STEP,
  magnet,
  nextWish,
} from "../src/engine/simulation";
import { dash, jump } from "../src/engine/physics";
import { biomeAt } from "../src/engine/biomes";
import {
  record,
  load,
  save,
  openLevel,
  unlocked,
  accessories,
  KEY,
} from "../src/engine/save";

for (const level of levels) {
  it(
    "runs " +
      level.name +
      " to the flag in the target time with both other unicorns",
    () => {
      const r = start("little-kid", 12, level, "cotton-candy"),
        race = r.race!;
      expect(race.rivals.map((o) => o.id)).toEqual([
        "robot-silver",
        "starlight",
      ]);
      expect(progress(race)).toEqual([0, 0, 0]);
      for (let i = 0; i < 61 / STEP && r.phase === "playing"; i++) {
        if (i % 180 === 0) dash(r);
        tick(r);
        if (i === 600)
          for (const f of progress(race)) {
            expect(f).toBeGreaterThan(0);
            expect(Math.abs(f - progress(race)[0])).toBeLessThan(0.02);
          }
      }
      expect(r.phase).toBe("finished");
      expect(race.result?.place).toBe(1);
      expect(progress(race)[0]).toBe(1);
      expect(biomeAt(r.elapsed, race).name).toBe(level.name);
      expect(r.elapsed).toBeGreaterThan([30, 40, 45, 50][level.id - 1]);
      expect(r.elapsed).toBeLessThanOrEqual([40, 50, 55, 60][level.id - 1]);
      expect(r.events.filter((e) => e.kind === "finish")).toHaveLength(1);
      const frozen = structuredClone(r);
      tick(r);
      dash(r);
      jump(r);
      expect(r).toEqual(frozen);
    },
  );
  it(
    "protects Classic's opening runway in " +
      level.name +
      " even with repeated dashes",
    () => {
      const r = start("classic", 9, level);
      for (let i = 0; i < 360; i++) {
        dash(r);
        tick(r);
      }
      expect(r.phase).toBe("playing");
      expect(r.ground).toBe(true);
      expect(
        r.world.items
          .filter((i) => i.kind === "star")
          .every((i) => i.x > r.x + 56),
      ).toBe(true);
      expect(r.stars).toBe(0);
      r.dashBuffer = r.dash = 0;
      for (let i = 0; i < 600 && r.phase === "playing"; i++) tick(r);
      expect(r.phase).toBe("between");
      expect(r.stars).toBe(0);
      nextWish(r);
      expect(r.race?.level).toEqual(level);
      expect(r.elapsed).toBe(0);
    },
  );
}
it("awards collection and placement stars and finishes before checking collisions", () => {
  expect(awards(3, 0, 0).stars).toBe(1);
  expect(awards(2, 7, 1).stars).toBe(2);
  expect(awards(1, 13, 4).stars).toBe(3);
  for (const place of [1, 2, 3]) {
    const r = start("classic", 13, levels[0]),
      race = r.race!;
    r.elapsed = 37;
    race.distance = race.finish - 0.1;
    race.rivals.slice(0, place - 1).forEach((o) => (o.distance = race.finish));
    r.world.items = [{ kind: "star", x: 2, y: -40 }];
    tick(r);
    expect(r.phase).toBe("finished");
    expect(r.wishes).toHaveLength(0);
    expect(race.result?.place).toBe(place);
  }
});
it("pauses all motion, timers, controls and rivals until resumed", () => {
  const r = start("classic", 8, levels[2]);
  jump(r);
  tick(r);
  pause(r);
  const snapshot = structuredClone(r);
  for (let i = 0; i < 500; i++) {
    tick(r);
    jump(r);
    dash(r);
  }
  expect(r).toEqual(snapshot);
  pause(r);
  tick(r);
  expect(r.x).toBeGreaterThan(snapshot.x);
});
it("cycles through four skies with smooth blends and exactly one celebration each", () => {
  const r = start("little-kid");
  expect(r.race).toBeUndefined();
  const times: number[] = [];
  for (let i = 0; i < 73 / STEP; i++) {
    tick(r);
    if (r.events.some((e) => e.kind === "biome"))
      times.push(Math.round(r.elapsed));
    r.events.length = 0;
  }
  expect(times).toEqual([18, 36, 54, 72]);
  expect(times.map((t) => biomeAt(t).index)).toEqual([1, 2, 3, 0]);
  expect(biomeAt(72).weights).toEqual([0.5, 0, 0, 0.5]);
});
it("pulls only nearby fairies, more strongly for little kids", () => {
  const fairy = { kind: "fairy" as const, x: 80, y: -60 };
  const kid = { ...fairy },
    classic = { ...fairy },
    far = { ...fairy, x: 500 },
    star = { ...fairy, kind: "star" as const };
  for (const item of [kid, far, star]) magnet(start("little-kid"), item);
  magnet(start("classic"), classic);
  expect(kid.x).toBeLessThan(classic.x);
  expect(classic.x).toBeLessThan(80);
  expect(kid.y).toBeGreaterThan(-60);
  expect(star.x).toBe(80);
  expect(far.x).toBe(500);
});
it("migrates v1, gates Classic races separately and keeps independent best results", () => {
  const memory = new Map([
    [
      "unicorn_dash_save_v1",
      JSON.stringify({
        style: "starlight",
        totalFairiesCaught: 10,
        bestScore: 456,
      }),
    ],
  ]);
  const db = {
    getItem: (k: string) => memory.get(k) ?? null,
    setItem: (k: string, v: string) => memory.set(k, v),
  };
  const s = load(db);
  expect(s.style).toBe("starlight");
  expect(s.bestScore).toBe(456);
  expect(unlocked(s, "party")).toBe(true);
  s.accessory = "party";
  for (const { id } of levels) expect(openLevel(s, id)).toBe(true);
  record(s, s.mode, 1, { place: 1, stars: 3 });
  s.mode = "classic";
  expect(openLevel(s, 0)).toBe(true);
  for (const { id } of levels) {
    expect(openLevel(s, id)).toBe(true);
    expect(openLevel(s, id + 1)).toBe(false);
    record(s, s.mode, id, { place: 3, stars: 2 });
  }
  record(s, s.mode, 1, { place: 2, stars: 1 });
  save(s, db);
  expect(memory.has(KEY)).toBe(true);
  expect(load(db)).toEqual(s);
  expect(load(db).records.classic[1]).toEqual({ place: 2, stars: 2 });
});
it("unlocks each accessory at its threshold and rejects locked or invalid saves", () => {
  const s = load(null);
  for (const a of accessories.slice(1)) {
    s.totalFairiesCaught = a.cost - 1;
    expect(unlocked(s, a.id)).toBe(false);
    s.totalFairiesCaught++;
    expect(unlocked(s, a.id)).toBe(true);
  }
  const invalid = load({
    getItem: () =>
      JSON.stringify({
        accessory: "space",
        records: { classic: { 1: { stars: 5, place: 2 } } },
      }),
    setItem() {},
  });
  expect(invalid.accessory).toBe("none");
  expect(invalid.records.classic).toEqual({});
});

it("merges pickups into one timed combo and restarts it after a break", () => {
  const r = start("little-kid");
  r.world.items = [
    { kind: "star", x: 0, y: -40 },
    { kind: "fairy", x: 0, y: -40 },
  ];
  tick(r);
  expect(r.combo).toMatchObject({ chain: 2, points: 600 });
  for (let i = 0; i < 2 / STEP; i++) tick(r);
  r.world.items.push({ kind: "fairy", x: r.x, y: r.y - 40 });
  tick(r);
  expect(r.combo).toMatchObject({ chain: 1, points: 100 });
});
