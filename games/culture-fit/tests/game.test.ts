import { SAVE_KEY } from "../src/data/config";
import { dilemmas } from "../src/data/events";
import { describe, it, expect } from "vitest";
import { types, upgrades, type Disc } from "../src/data/config";
import { catalog, traits } from "../src/data/traits";
import { ladder, opponent } from "../src/data/ladder";
import { matchup, simulateBattle, type Fighter } from "../src/engine/battle";
import {
  officeEvent,
  resolveEvent,
  active,
  bank,
  capacity,
  finish,
  fight,
  fresh,
  merge,
  restore,
  reroll,
  shop,
  start,
  swap,
  twin,
  upgrade,
  type Game,
} from "../src/engine/game";

function run(type: Disc = "D") {
  const g = fresh();
  start(g, type, 123);
  return g;
}
function meeting(g: Game, choose = true) {
  g.phase = "battle";
  const last = simulateBattle(fight(g)).at(-1)!;
  finish(g, last);
  // Economy tests take the clout option so the original salary assertions still apply.
  if (choose)
    resolveEvent(
      g,
      officeEvent(g).choices.findIndex((c) => c[3] === "earned"),
    );
  return last;
}
const item = (id: string, level = 1) => ({ id, level });
function fighter(ids: string, type: Disc = "D", hp = 100): Fighter {
  return { type, hp, max: 100, items: ids.split(" ").map((id) => item(id)) };
}
function sim(ids: string, enemy = "nod", type: Disc = "S", hp = 100) {
  return simulateBattle({
    player: fighter(ids, "D", hp),
    enemy: fighter(enemy, type),
    heat: 0,
  });
}
describe("DiSC", () => {
  const matrix = [
    [1, 1, 1.5, 0.7],
    [1, 1, 0.7, 1.5],
    [0.7, 1.5, 1, 1],
    [1.5, 0.7, 1, 1],
  ];
  types.forEach((a, i) =>
    types.forEach((b, j) =>
      it(a + " vs " + b, () => expect(matchup(a, b)).toBe(matrix[i][j])),
    ),
  );
  it("catalog has four normal and three shadow per type, each with three evolutions", () => {
    expect(new Set(catalog.map((t) => t.id)).size).toBe(28);
    for (const type of types) {
      const list = catalog.filter((t) => t.discType === type);
      expect(list).toHaveLength(7);
      expect(list.filter((t) => t.isShadow)).toHaveLength(3);
      for (const t of list) {
        const [a, b, c] = t.tiers;
        expect(a.power < b.power && b.power < c.power).toBe(true);
        expect(new Set(t.tiers.map((t) => t.name)).size).toBe(3);
        expect(t.hrHeat > 0).toBe(t.isShadow);
      }
    }
  });
  it("ladder and PIP have valid moves and increasing stats", () => {
    expect(ladder).toHaveLength(15);
    expect(ladder.map((o) => o.type).join("")).toBe("SIDCDSCCDICDDIC");
    expect(ladder.filter((o) => o.boss)).toHaveLength(5);
    for (const [i, o] of ladder.entries()) {
      expect(o.hp).toBeGreaterThan(ladder[i - 1]?.hp ?? 0);
      expect(o.power).toBeGreaterThan(ladder[i - 1]?.power ?? 0);
      for (const x of [...o.items, ...opponent(i, true).items])
        expect(traits[x.id]).toBeDefined();
      expect(opponent(i, true).hp).toBeGreaterThan(o.hp);
    }
    expect(opponent(16).hp).toBeGreaterThan(opponent(15).hp);
  });
});
describe("meetings", () => {
  it.each(types)("replays without mutation and wins opening as %s", (type) => {
    const input = fight(run(type)),
      snapshot = JSON.stringify(input),
      events = simulateBattle(input);
    expect(simulateBattle(input)).toEqual(events);
    expect(JSON.stringify(input)).toBe(snapshot);
    expect(events.at(-1)).toMatchObject({ winner: "player", enemyHP: 0 });
  });
  it("amplifies only next slot and respects order", () => {
    const events = sim("buzz talk talk");
    expect(events[2].damage).toBeGreaterThan(sim("talk buzz")[0].damage);
    expect(events[4].damage).toBe(sim("talk")[0].damage);
  });
  it("blocks with shields, caps healing and drains only actual damage", () => {
    expect(sim("wall pitch")[1]).toMatchObject({ damage: 0, playerShield: 9 });
    expect(sim("rest pitch", "nod", "S", 95)[0].heal).toBe(5);
    const hit = sim("steal", "nod", "S", 50)[0];
    expect(hit.heal).toBe(hit.damage);
    expect(sim("pitch steal", "paper", "C", 50)[2].heal).toBe(0);
  });
  it("flips resistance and neutral, preserves advantage", () => {
    expect(
      ["C", "I", "S"].map(
        (type) => sim("veto", "nod", type as Disc)[0].multiplier,
      ),
    ).toEqual([1.35, 1.35, 1.5]);
  });
  it("resolves stalemates and firing", () => {
    expect(sim("wall", "wall").at(-1)).toMatchObject({
      winner: "enemy",
      turn: 80,
    });
    const g = run();
    g.hp = 1;
    meeting(g);
    expect(g.phase).toBe("home");
    expect(g.cash).toBeGreaterThan(0);
    expect(g.clout).toBeGreaterThan(0);
  });
  it("caps heat, forces PIP before next encounter, clears it with bonus pay", () => {
    const g = run();
    g.heat = 99;
    g.slots[0] = item("micro", 3);
    expect(meeting(g).hrHeatDelta).toBe(1);
    expect(g.heat).toBe(100);
    shop(g, "spin");
    expect(g.heat).toBe(100);
    expect(fight(g).enemy).toMatchObject({ pip: true });
    const salary = g.salary,
      earned = g.earned;
    meeting(g);
    expect(g.heat).toBe(0);
    expect(g.index).toBe(1);
    expect(g.salary).toBeGreaterThan(2 * salary);
    expect(g.earned).toBeGreaterThan(2 * earned);
  });
  it("resists heat and loses a PIP", () => {
    const g = run();
    g.slots[0] = item("take");
    g.rank[4] = 3;
    expect(simulateBattle(fight(g))[0].heat).toBe(12);
    g.hp = 1;
    g.heat = 100;
    meeting(g);
    expect(g.phase).toBe("home");
    expect(g.message).toContain("Compliance");
  });
});
describe("economy and careers", () => {
  it("combines bench and equipped copies twice and stops at level three", () => {
    const g = run();
    for (const i of [4, 5, 6]) g.slots[i] = item("pitch");
    merge(g, 4);
    merge(g, 5);
    merge(g, 0);
    expect(g.slots[0]).toEqual(item("pitch", 3));
    expect(twin(g, 0)).toBe(-1);
    swap(g, 0, 6);
    expect(active(g)).toEqual([item("close")]);
  });
  it("charges once, refunds half, rerolls at increasing prices and gates shadows", () => {
    const g = run();
    meeting(g);
    g.salary = 9999;
    const id = g.offers[0],
      cost = traits[id].cost;
    shop(g, "buy");
    shop(g, "buy");
    expect(g.salary).toBe(9999 - cost);
    shop(g, "sell", 2);
    expect(g.salary).toBe(9999 - cost / 2);
    for (let i = 0; i < 30; i++) {
      const before = reroll(g),
        cash = g.salary;
      shop(g, "roll");
      expect(g.salary).toBe(cash - before);
      expect(reroll(g)).toBeGreaterThan(before);
      expect(g.offers).toHaveLength(4);
      expect(g.deals).toHaveLength(2);
      expect(g.offers.some((id) => traits[id].unlockable)).toBe(false);
    }
  });
  it("honors funds, services and relics", () => {
    const g = run();
    meeting(g);
    g.heat = 40;
    g.hp = 1;
    g.salary = 0;
    shop(g, "coffee");
    expect(g.hp).toBe(1);
    g.salary = 113;
    g.deals = [1, 5];
    shop(g, "perk");
    shop(g, "perk", 1);
    shop(g, "coffee");
    shop(g, "spin");
    expect(g.hp).toBe(g.max);
    expect(g.max).toBe(130);
    expect(g.heat).toBe(10);
    expect(g.salary).toBe(0);
    meeting(g);
    expect(g.salary).toBe(66);
  });
  it("caps upgrades, persists active run with upgrades and restores default on corruption", () => {
    const g = run();
    bank(g);
    g.cash = g.clout = 5000;
    upgrades.forEach((u, i) => {
      for (let n = 0; n < 7; n++) upgrade(g, i);
      expect(g.rank[i]).toBe(u[2]);
    });
    start(g, "D", 12, true);
    expect(capacity(g)).toBe(6);
    expect(g).toMatchObject({ index: 3, hp: 171, salary: 75 });
    g.phase = "battle";
    g.step = 1;
    expect(restore(JSON.stringify(g))).toEqual(g);
    expect(restore("oops")).toEqual(fresh());
  });
  it("plays the whole ladder with legal purchases, then pays prestige or enters endless", () => {
    const g = run();
    for (let i = 0; i < 15; i++) {
      expect(meeting(g).winner, "round " + i).toBe("player");
      if (i === 14) break;
      if (active(g).some((t) => t.level < 3)) shop(g, "buy");
      for (let j = 0; j < g.slots.length; j++) merge(g, j);
      shop(g, "coffee");
      shop(g, "perk");
      shop(g, "perk", 1);
    }
    expect(g.phase).toBe("ceo");
    const other = restore(JSON.stringify(g));
    bank(g, true);
    expect(g.cash).toBeGreaterThan(500);
    expect(g.clout).toBeGreaterThan(250);
    expect(g.prestige).toBe(1);
    other.phase = "shop";
    shop(other, "coffee");
    meeting(other);
    expect(other.index).toBe(16);
  });
});

it("restocks stacking perks even after collecting every relic", () => {
  const g = run();
  g.owned = Array.from({ length: 12 }, (_, i) => i);
  meeting(g);
  expect(g.deals.sort((a, b) => a - b)).toEqual([1, 10]);
  const max = g.max;
  shop(g, "perk");
  expect(g.max).toBe(max + 25);
});
it("preserves deterministic shop draws after a reload and unlocks seminar traits", () => {
  const g = run();
  g.salary = 5000;
  g.rank[3] = 1;
  meeting(g);
  const copy = restore(JSON.stringify(g));
  let found = false;
  for (let i = 0; i < 20; i++) {
    shop(g, "roll");
    shop(copy, "roll");
    expect(copy.offers).toEqual(g.offers);
    found ||= g.offers.some((id) => traits[id].unlockable);
  }
  expect(found).toBe(true);
});
it("prevents overspending on upgrades and applies fast-track reward multipliers", () => {
  const g = run();
  bank(g);
  upgrade(g, 5);
  expect(g.rank[5]).toBe(0);
  g.cash = g.clout = 100;
  upgrade(g, 5);
  expect([g.cash, g.clout]).toEqual([45, 89]);
  start(g, "D", 123);
  meeting(g, false);
  expect([g.salary, g.earned]).toEqual([53, 6]);
});

describe("live meeting script", () => {
  it.each([
    ["pitch", "D", "S"],
    ["nod", "S", "I"],
    ["talk", "I", "C"],
    ["cell", "C", "D"],
  ] as const)("rotates both sides of %s clashes", (id, type, target) => {
    const enemy = { ...fighter("wall", target), hp: 1000, max: 1000 };
    const hits = simulateBattle({ player: fighter(id), enemy, heat: 0 }).filter(
      (e) => e.actor === "player",
    );
    expect(hits[0]).toMatchObject({
      attackerType: type,
      defenderType: target,
      clashTag: type + " > " + target,
      isShadow: false,
      multiplier: 1.5,
    });
    for (const key of ["attackerQuip", "defenderQuip"] as const) {
      expect(new Set(hits.slice(0, 4).map((e) => e[key])).size).toBe(4);
      expect(hits[4][key]).toBe(hits[0][key]);
    }
  });
  it("maps duplicate moves to physical slots across gaps and tracks defense", () => {
    const g = run();
    g.slots[0] = null;
    g.slots[1] = item("reply");
    g.slots[3] = item("reply");
    const events = simulateBattle(fight(g));
    expect(events[0]).toMatchObject({
      slotIndex: 1,
      isShadow: true,
      attackerQuip: traits.reply.tiers[0].quip,
      hrHeatDelta: 16,
    });
    expect(events[0].defenderQuip).toBeTruthy();
    expect(events[1]).toMatchObject({ defenderType: "C", slotIndex: 0 });
    expect(events[2].slotIndex).toBe(3);
  });
  it("replays a v1 battle without event state", () => {
    expect(SAVE_KEY).toBe("culture_fit_save_v1");
    const g = run("C");
    g.phase = "battle";
    g.step = 2;
    const saved = restore(JSON.stringify(g));
    expect(saved).toEqual(g);
    expect(simulateBattle(fight(saved))[saved.step]).toEqual(
      simulateBattle(fight(g))[2],
    );
  });
});
describe("breakroom", () => {
  it("interrupts selected wins only, skipping investigations and the CEO", () => {
    for (let i = 0; i < 15; i++) {
      const g = run();
      g.wins = g.index = i;
      g.hp = g.max = 2000;
      meeting(g, false);
      expect(g.phase).toBe(i === 14 ? "ceo" : i % 3 === 0 ? "event" : "shop");
    }
    const g = run();
    g.heat = 100;
    g.hp = g.max = 500;
    meeting(g, false);
    expect(g.phase).toBe("shop");
  });
  it("persists each dilemma, pays either option once and preserves stock", () => {
    const g = run();
    meeting(g, false);
    for (const [i, event] of dilemmas.entries()) {
      g.seed = i << 16;
      for (const [j, [, , outcome, key, value]] of event.choices.entries()) {
        const copy = restore(JSON.stringify(g));
        expect(officeEvent(copy)).toBe(event);
        resolveEvent(copy, -1);
        expect(copy).toEqual(g);
        resolveEvent(copy, j);
        resolveEvent(copy, j);
        expect(copy.phase).toBe("shop");
        expect(copy[key]).toBe(g[key] + value);
        expect(copy.message).toContain(outcome);
        expect(copy.offers).toEqual(g.offers);
        expect(restore(JSON.stringify(copy))).toEqual(copy);
      }
    }
  });
});
