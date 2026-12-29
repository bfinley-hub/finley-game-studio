import { SAVE_KEY } from "../src/data/config";
import { dilemmas } from "../src/data/events";
import { describe, it, expect } from "vitest";
import { types, upgrades, type Disc } from "../src/data/config";
import { catalog, traits } from "../src/data/traits";
import { officeFloor, status, type Action } from "../src/data/officeFloor";
import { matchup, simulateBattle, type Fighter } from "../src/engine/battle";
import {
  council,
  climb,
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
  // Take the clout option and open the shop for economy tests.
  if (choose)
    resolveEvent(
      g,
      officeEvent(g).choices.findIndex((c) => c[3] === "earned"),
    );
  if (choose && String(g.phase) === "floor") g.phase = "shop";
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
  it("has seven distinct stations and scales valid moves", () => {
    const team = officeFloor();
    expect(team.map((c) => c.spriteIndex)).toEqual([0, 3, 1, 2, 7, 5, 11]);
    expect(new Set(team.map((c) => c.type))).toEqual(new Set(types));
    expect(team.every((c) => status(c.relationship) === "neutral")).toBe(true);
    for (const c of officeFloor(12, 3))
      for (const t of c.items) {
        expect(traits[t.id]).toBeDefined();
        expect(t.level).toBe(3);
      }
    expect([-100, -60, -59, -20, -19, 39, 40, 100].map(status)).toEqual([
      "vendetta",
      "vendetta",
      "suspicious",
      "suspicious",
      "neutral",
      "neutral",
      "ally",
      "ally",
    ]);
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
  it("caps heat and allows PR spin before the council", () => {
    const g = run();
    g.heat = 99;
    g.slots[0] = item("micro", 3);
    expect(meeting(g).hrHeatDelta).toBe(1);
    expect(g.heat).toBe(100);
    g.phase = "shop";
    shop(g, "spin");
    expect(g.heat).toBe(70);
  });
  it("resists heat and loses to HR", () => {
    const g = run();
    g.slots[0] = item("take");
    g.rank[4] = 3;
    expect(simulateBattle(fight(g))[0].heat).toBe(12);
    g.hp = 1;
    g.heat = 100;
    g.week = 9;
    meeting(g);
    expect(g.phase).toBe("home");
    expect(g.message).toContain("Brenda");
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
    expect(g).toMatchObject({ officeTier: 2, hp: 171, salary: 75 });
    g.phase = "battle";
    g.step = 1;
    expect(restore(JSON.stringify(g))).toEqual(g);
    expect(restore("oops")).toEqual(fresh());
  });
  it("takes the office with legal shop purchases and can climb", () => {
    const g = run();
    for (let week = 1; week <= 12; week++) {
      expect(g.week).toBe(week);
      expect(meeting(g).winner, "week " + week).toBe("player");
      if (week === 12) break;
      g.phase = "shop";
      if (active(g).some((t) => t.level < 3)) shop(g, "buy");
      for (let j = 0; j < g.slots.length; j++) merge(g, j);
      shop(g, "coffee");
      shop(g, "perk");
      shop(g, "perk", 1);
      g.phase = "floor";
    }
    expect(g.phase).toBe("takeover");
    expect(g.cash).toBeGreaterThan(500);
    expect(g.clout).toBeGreaterThan(250);
    const copy = restore(JSON.stringify(g));
    climb(copy);
    expect(copy).toMatchObject({
      week: 1,
      officeTier: 2,
      prestige: 1,
      cash: g.cash,
      clout: g.clout,
      phase: "floor",
    });
    copy.week = 12;
    expect(fight(copy).enemy.name).toBe("Wall Street CEO");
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
  it("leaves milestone weeks clear", () => {
    for (let week = 1; week < 12; week++) {
      const g = run();
      g.week = week;
      g.hp = g.max = 2000;
      meeting(g, false);
      expect(g.phase).toBe(week % 3 === 1 ? "event" : "floor");
    }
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
        expect(copy.phase).toBe("floor");
        expect(copy[key]).toBe(g[key] + value);
        expect(copy.message).toContain(outcome);
        expect(copy.offers).toEqual(g.offers);
        expect(restore(JSON.stringify(copy))).toEqual(copy);
      }
    }
  });
});

describe("office politics", () => {
  it.each([
    ["charm", true, 45, 0, 44, 5, 0],
    ["charm", false, -15, 0, 0, 0, 20],
    ["backstab", true, -65, 20, 97, 11, 0],
    ["backstab", false, -35, 15, 0, 0, 35],
    ["undermine", true, -20, 10, 57, 7, 0],
    ["undermine", false, -25, 10, 0, 0, 25],
  ] as const)(
    "%s win=%s",
    (action: Action, win, delta, heat, salary, earned, cost) => {
      const g = run();
      g.action = action;
      g.phase = "battle";
      finish(g, {
        ...simulateBattle(fight(g)).at(-1)!,
        winner: win ? "player" : "enemy",
        playerHP: win ? 30 : 0,
      });
      expect(g.coworkers[0].relationship).toBe(5 + delta);
      expect(g).toMatchObject({
        week: 2,
        heat,
        salary,
        earned,
        undermine: Number(win && action === "undermine"),
        momentum: win && action === "backstab",
      });
      expect(g.hp).toBe(win ? 69 + (action === "charm" ? 10 : 0) : 96 - cost);
      if (g.momentum) {
        expect(reroll(g)).toBe(0);
        expect(fight(g).player.power).toBeCloseTo(1.25);
        g.phase = "shop";
        shop(g, "roll");
        expect(reroll(g)).toBe(8);
      }
    },
  );
  it("confronts the worst rival or triggers jealousy", () => {
    const g = run();
    g.week = 3;
    g.coworkers[4].relationship = -77;
    const input = fight(g);
    expect(input.enemy.name).toBe("Priya");
    expect(simulateBattle(input)[1].attackerQuip).toBe(
      g.coworkers[4].grudgeQuip,
    );
    g.coworkers.forEach((c) => (c.relationship = 0));
    expect(fight(g).enemy.quip).toContain("well-liked");
    expect(input.enemy.power).toBeGreaterThan(fight(g).enemy.power);
  });
  it("scales Dale with allies, shade and capped receipts and replays cameos", () => {
    const g = run();
    g.week = 6;
    const base = fight(g);
    g.coworkers[0].relationship = 40;
    g.coworkers[1].relationship = -60;
    g.undermine = 5;
    const input = fight(g);
    expect(input.enemy.name).toBe("Dale");
    expect(input.enemy.power).toBeCloseTo(base.enemy.power * 1.15 * 0.68);
    expect(input.player.shield).toBe(16);
    expect(input.player.power).toBeGreaterThan(base.player.power);
    const events = simulateBattle(input);
    expect(events.slice(0, 3).map((e) => e.cameo?.kind)).toEqual([
      "undermine",
      "ally",
      "vendetta",
    ]);
    expect(simulateBattle(input)).toEqual(events);
  });
  it("counts all ballots, buffs supporters and penalizes heat", () => {
    const g = run();
    g.week = 9;
    const base = fight(g);
    g.coworkers.forEach(
      (c, i) => (c.relationship = [40, -60, -20, 21, 0, 1, -19][i]),
    );
    expect(council(g)).toMatchObject({ keep: 2, fire: 2, abstain: 3 });
    const input = fight(g);
    expect(input.enemy).toMatchObject({
      art: 15,
      name: "HR Inquisitor Brenda",
    });
    expect(input.player.shield).toBe(22);
    expect(input.enemy.power).toBeCloseTo(base.enemy.power * 1.23);
    g.heat = 100;
    expect(fight(g).enemy.power).toBeGreaterThan(input.enemy.power);
  });
  it.each([3, 6, 9, 12])(
    "fires on milestone %i even with credibility",
    (week) => {
      const g = run();
      g.week = week;
      g.phase = "battle";
      if (week === 12) expect(fight(g).enemy.name).toBe("VP Vance");
      const loss = {
        ...simulateBattle(fight(g)).at(-1)!,
        winner: "enemy" as const,
      };
      finish(g, loss);
      const cash = g.cash;
      finish(g, loss);
      expect(g).toMatchObject({ phase: "home", cash, hp: 0, prestige: 0 });
      expect(cash).toBeGreaterThan(0);
    },
  );
  it("migrates an unfinished linear battle with permanent progress", () => {
    const keep = {
      cash: 250,
      clout: 30,
      prestige: 2,
      speed: 4,
      muted: true,
      rank: [1, 2, 1, 1, 2, 0],
    };
    const g = restore(
      JSON.stringify({ ...keep, index: 11, phase: "battle", step: 5 }),
    );
    expect(g).toMatchObject({ ...keep, phase: "home", week: 1, step: 0 });
    expect(g.coworkers).toHaveLength(7);
  });
});

it("caps relationships and retains at most four receipts through reload and a boss", () => {
  const g = run();
  g.coworkers[0].relationship = 95;
  meeting(g);
  expect(g.coworkers[0].relationship).toBe(100);
  g.coworkers[0].relationship = -95;
  g.undermine = 4;
  g.action = "undermine";
  meeting(g);
  expect(g.coworkers[0].relationship).toBe(-100);
  const saved = restore(JSON.stringify(g));
  expect(saved.undermine).toBe(4);
  expect(fight(saved).cameos[0].text).toContain("32%");
  saved.hp = saved.max = 500;
  meeting(saved);
  expect(saved.week).toBe(4);
  expect(saved.undermine).toBe(4);
});
it("awards floor control on the fifth ally and resets politics after takeover", () => {
  const g = run();
  g.week = 12;
  g.coworkers.slice(0, 4).forEach((c) => (c.relationship = 40));
  const before = fight(g);
  g.coworkers[4].relationship = 40;
  expect(fight(g).player.shield - before.player.shield).toBe(24);
  expect(fight(g).cameos.at(-1)?.name).toBe("Floor control");
  g.hp = g.max = 2000;
  g.undermine = 4;
  meeting(g);
  expect(g.phase).toBe("takeover");
  climb(g);
  expect(g.coworkers).toEqual(officeFloor(1, 2));
  expect(g.undermine).toBe(0);
});
