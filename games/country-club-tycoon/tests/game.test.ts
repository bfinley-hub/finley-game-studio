import { describe, it, expect } from "vitest";
import { regions, events } from "../src/data/regions";
import { holeMath, scorecard } from "../src/engine/holeMath";
import {
  acquire,
  build,
  canHost,
  day,
  demand,
  edit,
  finances,
  fresh,
  guestDemand,
  host,
  load,
  objective,
  pace,
  queue,
  resolve,
  staff,
  stars,
  thought,
  tick,
  type Game,
} from "../src/engine/game";
function run(g: Game, n: number) {
  for (let i = 0; i < n; i++) tick(g);
}
function setup() {
  const g = fresh();
  g.cash = 1000000;
  return { g, c: g.clubs[0] };
}
describe("scorecard", () => {
  it("covers both nines after expansion with 36 par per side", () => {
    const { g, c } = setup();
    build(g, c, 6);
    expect(scorecard).toHaveLength(c.holes.length);
    for (const start of [0, 9]) {
      const nine = scorecard.slice(start, start + 9);
      expect(nine.reduce((sum, [par]) => sum + par, 0)).toBe(36);
      expect(nine.every(([, yards]) => yards > 0)).toBe(true);
    }
  });
});
describe("shot value", () => {
  it("rewards a balanced layout over both extremes", () => {
    const easy = holeMath([0, 0, 0, 1, 0]),
      fair = holeMath([1, 1, 1, 1, 1]),
      hard = holeMath([2, 2, 2, 0, 2]);
    expect(fair.difficulty).toBeGreaterThan(easy.difficulty);
    expect(hard.beauty).toBeGreaterThan(fair.beauty);
    expect(hard.paceMinutes).toBeGreaterThan(fair.paceMinutes);
    expect(fair.shotValue).toBeGreaterThan(
      Math.max(easy.shotValue, hard.shotValue),
    );
  });
  it("paving saves time without changing difficulty", () => {
    const walk = holeMath([1, 1, 1, 0, 1]),
      ride = holeMath([1, 1, 1, 1, 1]);
    expect(ride.difficulty).toBe(walk.difficulty);
    expect(ride.paceMinutes).toBe(walk.paceMinutes - 2);
  });
  it("bounds scores for every possible combination", () => {
    for (let i = 0; i < 162; i++) {
      const m = holeMath([
        i % 3,
        Math.floor(i / 3) % 3,
        Math.floor(i / 9) % 3,
        Math.floor(i / 27) % 2,
        Math.floor(i / 54),
      ]);
      for (const stat of Object.values(m)) {
        expect(stat).toBeGreaterThanOrEqual(0);
        expect(stat).toBeLessThanOrEqual(100);
      }
    }
  });
});
describe("course traffic", () => {
  it("groups advance through a hole, move on and leave after nine", () => {
    const { g, c } = setup(),
      p = c.groups[0];
    p.h = 7;
    p.p = 0;
    c.groups = [p];
    tick(g);
    expect(p.p).toBeCloseTo(1 / pace(c, 7));
    run(g, pace(c, 7) - 1);
    expect(p.h).toBe(8);
    expect(p.p).toBe(0);
    run(g, pace(c, 8));
    expect(c.groups).not.toContain(p);
  });
  it("waits behind the leader, posts the hole and releases in order", () => {
    const { g, c } = setup();
    const line = c.groups.filter((p) => p.h === 3);
    tick(g);
    expect(queue(c, 3)).toEqual({ status: 2, count: 2, wait: 11 });
    expect(line[1].p).toBe(0);
    expect(thought(c, line[1])).toContain("Hole 4");
    run(g, 14);
    expect(line[1].p).toBeGreaterThan(0);
    expect(line[2].p).toBe(0);
  });
  it("tight starts raise revenue and create longer queues than 12-minute starts", () => {
    const a = fresh(),
      b = fresh(),
      x = a.clubs[0],
      y = b.clubs[0];
    x.interval = 7;
    y.interval = 12;
    expect(finances(x).profit).toBeGreaterThan(finances(y).profit);
    run(a, 240);
    run(b, 240);
    expect(x.groups.filter((p) => p.wait).length).toBeGreaterThan(
      y.groups.filter((p) => p.wait).length,
    );
    expect(x.mood).toBeLessThan(y.mood);
  });
  it("marshals reduce waiting and starters only accelerate hole one", () => {
    const { g, c } = setup(),
      before = pace(c, 0),
      other = pace(c, 1);
    staff(c, 2, 1);
    expect(pace(c, 0)).toBeLessThan(before);
    expect(pace(c, 1)).toBe(other);
    const slow = structuredClone(g);
    staff(c, 0, 3);
    const waitThroughput = (game: Game) => {
      let minutes = 0;
      for (let i = 0; i < 30; i++) {
        tick(game);
        minutes += queue(game.clubs[0], 3).count;
      }
      return minutes;
    };
    expect(waitThroughput(g)).toBeLessThan(waitThroughput(slow));
  });
});
describe("operations", () => {
  it("overpricing drives away members and guests", () => {
    const { c } = setup(),
      members = demand(c),
      rounds = guestDemand(c);
    c.dues = 420;
    c.fee = 180;
    expect(demand(c)).toBeLessThan(members);
    expect(guestDemand(c)).toBeLessThan(rounds);
    expect(thought(c, c.groups[0])).toContain("$420");
  });
  it("groundskeepers restore turf and cart drivers increase sales and mood", () => {
    const { g, c } = setup(),
      sales = finances(c).sales;
    c.turf = 65;
    expect(thought(c, c.groups[0])).toContain("groundskeeper");
    const control = structuredClone(g);
    staff(c, 1, 1);
    staff(c, 3, 1);
    expect(finances(c).sales).toBeGreaterThan(sales);
    expect(finances(c).payroll).toBe(295);
    run(g, 120);
    run(control, 120);
    expect(c.turf).toBeGreaterThan(65);
    expect(c.mood).toBeGreaterThan(control.clubs[0].mood);
  });
  it("pros boost demand and range revenue", () => {
    const { g, c } = setup();
    build(g, c, 0);
    const before = demand(c),
      sales = finances(c).sales;
    staff(c, 4, 1);
    expect(demand(c)).toBeGreaterThan(before);
    expect(finances(c).sales).toBeGreaterThan(sales);
  });
  it("keeps upgrades atomic and renders a playable back nine in state", () => {
    const g = fresh(),
      c = g.clubs[0];
    expect(build(g, c, 6)).toBe(false);
    g.cash = 24000;
    expect(build(g, c, 6)).toBe(true);
    expect(c.holes).toHaveLength(18);
    expect(g.cash).toBe(0);
    g.cash = 30000;
    expect(build(g, c, 6)).toBe(false);
    expect(g.cash).toBe(30000);
    run(g, 240);
    expect(c.groups.some((p) => p.h > 8)).toBe(true);
  });
  it("enables eligible events only while the calendar is open", () => {
    const { g, c } = setup();
    expect(canHost(c, 0)).toBe(false);
    build(g, c, 7);
    expect(canHost(c, 0)).toBe(true);
    expect(canHost(c, 3)).toBe(false);
    host(g, c, 0);
    expect(events.some((_, i) => canHost(c, i))).toBe(false);
    run(g, day);
    expect(canHost(c, 0)).toBe(true);
  });
  it("requires grandstands, prevents double booking and pays a prize once", () => {
    const { g, c } = setup();
    expect(host(g, c, 0)).toBe(false);
    build(g, c, 7);
    expect(host(g, c, 3)).toBe(false);
    expect(host(g, c, 0)).toBe(true);
    expect(host(g, c, 1)).toBe(false);
    const before = g.cash;
    run(g, day + 1);
    expect(c.hosted[0]).toBe(true);
    expect(g.cash - before - c.income).toBeCloseTo(events[0][2]);
  });
  it("can earn five stars and host a Major", () => {
    const { g, c } = setup();
    c.rep = 100;
    for (let i = 0; i < 8; i++) build(g, c, i);
    expect(stars(c)).toBe(5);
    expect(host(g, c, 3)).toBe(true);
  });
});
describe("members", () => {
  it("reacts to changed holes and amenities", () => {
    const { g, c } = setup();
    edit(g, c, 0, 1, 2);
    expect(c.feed[0].msg).toContain("Island Carry");
    expect(thought(c, { ...c.groups[0], h: 0 })).toContain("island");
    build(g, c, 2);
    expect(c.feed[0].msg).toContain("Full Swing");
  });
  it("tracks objectives and grants the reward exactly once", () => {
    const { c } = setup(),
      r = c.requests[0],
      before = c.rep;
    expect(objective(c, r).progress).toBe(0);
    staff(c, 3, 1);
    expect(objective(c, r).progress).toBe(1);
    expect(resolve(c, 1)).toHaveLength(1);
    expect(c.rep).toBe(before + 5);
    expect(resolve(c, 2)).toHaveLength(0);
    resolve(c, 120);
    expect(c.requests).toHaveLength(2);
  });
  it("missed deadlines reduce satisfaction", () => {
    const { c } = setup(),
      before = c.mood;
    resolve(c, 3 * day);
    expect(c.mood).toBe(before - 20);
  });
});
describe("district and persistence", () => {
  it("charges once, keeps background traffic moving and credits each club", () => {
    const g = fresh();
    expect(acquire(g, 1)).toBe(false);
    expect(g.active).toBe(0);
    g.cash = 1000000;
    for (const id of [1, 2, 3, 0, 3]) expect(acquire(g, id)).toBe(true);
    expect(g.cash).toBe(1000000 - regions.reduce((n, r) => n + r.price, 0));
    expect(g.clubs).toHaveLength(4);
    const before = g.cash;
    run(g, 120);
    for (const c of g.clubs) {
      expect(c.income).toBeGreaterThan(0);
      expect(c.serial).toBeGreaterThan(c.holes.length + 2);
    }
    expect(g.cash - before).toBeCloseTo(
      g.clubs.reduce((n, c) => n + c.income, 0),
    );
  });
  it("round-trips and continues deterministically", () => {
    const { g } = setup();
    acquire(g, 2);
    run(g, 188);
    const copy = load(JSON.stringify(g));
    run(g, 125);
    run(copy, 125);
    expect(copy).toEqual(g);
  });
  it("rejects broken versions, invalid holes and invalid group references", () => {
    const g = fresh();
    expect(() => load("{}")).toThrow();
    expect(() => load(JSON.stringify({ ...g, version: 1 }))).toThrow();
    g.clubs[0].groups[0].h = 100;
    expect(() => load(JSON.stringify(g))).toThrow();
    g.clubs[0].groups[0].h = 0;
    g.clubs[0].holes[1][3] = 2;
    expect(() => load(JSON.stringify(g))).toThrow();
  });
});
