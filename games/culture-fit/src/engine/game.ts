import { dilemmas, firings } from "../data/events";
import { perks, starters, upgrades, type Disc } from "../data/config";
import { catalog, traits, type Item } from "../data/traits";
import {
  actions,
  milestones,
  officeFloor,
  loadout,
  status,
  vote,
  perkText,
  type Action,
} from "../data/officeFloor";
import type { BattleEvent, Cameo } from "./battle";

export type Phase =
  | "event"
  | "intro"
  | "choose"
  | "floor"
  | "battle"
  | "shop"
  | "takeover"
  | "home";
export function fresh() {
  return {
    phase: "intro" as Phase,
    muted: false,
    speed: 1,
    rank: upgrades.map(() => 0),
    cash: 0,
    clout: 0,
    prestige: 0,
    type: "D" as Disc,
    week: 1,
    officeTier: 1,
    coworkers: officeFloor(),
    target: 0,
    action: "charm" as Action,
    undermine: 0,
    freeRolls: 0,
    momentum: false,
    wins: 0,
    hp: 0,
    max: 0,
    salary: 0,
    earned: 0,
    heat: 0,
    slots: [] as (Item | null)[],
    owned: [] as number[],
    offers: [] as string[],
    deals: [] as number[],
    rolls: 0,
    seed: 1,
    step: 0,
    message: "",
  };
}
export type Game = ReturnType<typeof fresh>;
export const capacity = (g: Game) => 4 + g.rank[2];
export const active = (g: Game) =>
  g.slots.slice(0, capacity(g)).filter((i): i is Item => !!i);
export function start(
  g: Game,
  type: Disc,
  seed: number,
  fast = false,
  tier = fast && g.rank[5] ? 2 : 1,
) {
  const s = starters[type],
    hp = s.hp + 15 * g.rank[0];
  const slots: (Item | null)[] = Array(capacity(g) + 6).fill(null);
  s.ids.forEach((id, i) => (slots[i] = { id, level: 1 }));
  Object.assign(g, {
    type,
    seed,
    slots,
    phase: "floor",
    max: hp,
    hp,
    week: 1,
    officeTier: tier,
    coworkers: officeFloor(1, tier),
    target: 0,
    action: "charm",
    undermine: 0,
    freeRolls: 0,
    momentum: false,
    wins: 0,
    salary: 15 * g.rank[1],
    heat: 0,
    owned: [],
    offers: [],
    deals: [],
    earned: 0,
    message: "",
    step: 0,
    rolls: 0,
  });
  stock(g);
}
export function climb(g: Game) {
  if (g.phase === "takeover") start(g, g.type, g.seed, false, g.officeTier);
}
export function council(g: Game) {
  const ballots = g.coworkers.map((c) => ({
    ...c,
    vote: vote(c.relationship),
  }));
  const count = (v: ReturnType<typeof vote>) =>
    ballots.filter((c) => c.vote === v).length;
  return {
    ballots,
    keep: count("KEEP"),
    fire: count("FIRE"),
    abstain: count("UNDECIDED"),
  };
}
export function allies(g: Game) {
  return g.coworkers.filter((c) => status(c.relationship) === "ally").length;
}
export function meetingTarget(g: Game) {
  const { week, coworkers: team } = g;
  const rival = team.reduce((a, b) =>
    a.relationship <= b.relationship ? a : b,
  );
  return week === 3
    ? rival
    : week === 6
      ? team.find((c) => c.id === "dale")!
      : week === 12
        ? team.find((c) => c.id === "vance")!
        : team[g.target];
}
export function fight(g: Game) {
  const { week, officeTier: tier, coworkers: team } = g;
  const boss = !!milestones[week],
    isCouncil = week === 9;
  const target = meetingTarget(g);
  const ceo = week === 12 && tier > 1;
  const hp = Math.round(
    (36 + week * 7 + (boss ? week * 5 : 0)) * (1 + 0.12 * (tier - 1)),
  );
  const enemy = {
    boss,
    council: isCouncil,
    group: isCouncil
      ? 3
      : week === 12 || tier >= 3
        ? 4
        : tier === 2
          ? 2
          : week >= 6
            ? 1
            : 0,
    name: isCouncil
      ? "HR Inquisitor Brenda"
      : ceo
        ? "Wall Street CEO"
        : target.name,
    art: isCouncil ? 15 : ceo ? 14 : target.spriteIndex,
    type: isCouncil ? ("C" as Disc) : target.type,
    items: isCouncil
      ? loadout("audit cell reply", week, tier)
      : ceo
        ? loadout("take veto close", week, tier)
        : target.items,
    quip: isCouncil
      ? "Your vibes are under review."
      : week === 3
        ? target.relationship >= 0
          ? "Suspiciously well-liked!"
          : target.grudgeQuip
        : week === 6
          ? "You flipped my whole team!"
          : week === 12
            ? "Who approved this coup?!"
            : target.quip,
    hp,
    max: hp,
    power: (0.44 + week * 0.038 + (boss ? 0.16 : 0)) * (1 + 0.08 * (tier - 1)),
  };
  const cameos: Cameo[] = [];
  let shield = 0,
    power = g.momentum ? 0.15 : 0,
    pressure = isCouncil ? g.heat / 200 : 0;
  if (boss) {
    for (const c of team) {
      const standing = status(c.relationship);
      if (standing === "ally") {
        shield += 4 + (c.allyPerk === "shield" ? 12 : 0);
        power += 0.03 + (c.allyPerk === "power" ? 0.1 : 0);
        if (c.allyPerk === "weaken") pressure -= 0.1;
        cameos.push({
          name: c.name,
          type: c.type,
          kind: "ally",
          text:
            (c.name === enemy.name
              ? "goes easy on you! "
              : "vouches for you! ") + perkText[c.allyPerk],
        });
      } else if (
        standing === "vendetta" ||
        (isCouncil && vote(c.relationship) === "FIRE")
      ) {
        const boost = standing === "vendetta" ? 15 : 8;
        pressure += boost / 100;
        cameos.push({
          name: c.name,
          type: c.type,
          kind: "vendetta",
          text:
            (c.name === enemy.name
              ? "holds a grudge! +"
              : "files receipts! +") +
            boost +
            "% Enemy Power",
        });
      } else if (isCouncil && vote(c.relationship) === "KEEP") {
        shield += 6;
        cameos.push({
          name: c.name,
          type: c.type,
          kind: "ally",
          text: "votes KEEP! +6 Shield",
        });
      }
    }
    if (allies(g) >= 5) {
      shield += 20;
      cameos.push({
        name: "Floor control",
        type: g.type,
        kind: "ally",
        text: "Standing ovation! +20 Shield",
      });
    }
    const penalty = Math.min(4, g.undermine) * 8;
    if (penalty)
      cameos.unshift({
        name: "Undermine",
        type: g.type,
        kind: "undermine",
        text: "Leaked emails! −" + penalty + "% Boss Power",
      });
    enemy.power *= (1 + pressure) * (1 - penalty / 100);
  }
  const has = (i: number) => g.owned.includes(i);
  if (has(4)) enemy.power *= 0.8;
  return {
    cameos,
    player: {
      type: g.type,
      hp: g.hp,
      max: g.max,
      items: active(g),
      slotIndices: g.slots
        .slice(0, capacity(g))
        .flatMap((item, i) => (item ? [i] : [])),
      power:
        1 +
        power +
        (g.type === "D" ? 0.1 : 0) +
        (has(2) ? 0.12 : 0) +
        (has(3) && enemy.boss ? 0.25 : 0) +
        (has(11) ? 0.1 : 0),
      shield:
        shield +
        (g.type === "C" ? 12 : 0) +
        (has(0) ? 18 : 0) +
        (has(6) ? 25 : 0),
    },
    enemy,
    heat: g.heat,
    resistance: 0.15 * g.rank[4],
    espresso: has(8),
  };
}
export function twin(g: Game, i: number) {
  const item = g.slots[i];
  return item && item.level < 3
    ? g.slots.findIndex(
        (other, j) =>
          j !== i && other?.id === item.id && other.level === item.level,
      )
    : -1;
}
export function merge(g: Game, i: number) {
  const j = twin(g, i);
  if (j < 0) return;
  g.slots[Math.min(i, j)]!.level++;
  g.slots[Math.max(i, j)] = null;
}
export function swap(g: Game, i: number, j: number) {
  if (!(i in g.slots && j in g.slots)) return;
  [g.slots[i], g.slots[j]] = [g.slots[j], g.slots[i]];
}
export const refund = (item: Item) =>
  (traits[item.id].cost * 2 ** (item.level - 1)) / 2;
export const reroll = (g: Game) => (g.freeRolls ? 0 : 8 + g.rolls * 5);
export const perkCost = 40;
function stock(g: Game) {
  function pick<T>(pool: T[]) {
    g.seed = (Math.imul(1664525, g.seed) + 1013904223) >>> 0;
    return pool.splice(Math.floor((g.seed / 4294967296) * pool.length), 1)[0];
  }
  const pool = catalog
    .filter((t) => !t.unlockable || g.rank[3])
    .map((t) => t.id);
  const equipped = active(g).map((i) => i.id);
  g.offers = [equipped.length ? pick(equipped) : pick(pool)];
  if (pool.includes(g.offers[0])) pool.splice(pool.indexOf(g.offers[0]), 1);
  while (g.offers.length < 4) g.offers.push(pick(pool));
  const remaining = perks.map((_, i) => i).filter((i) => !g.owned.includes(i));
  // Max-HP perks stack so late shops still have two meaningful choices.
  if (remaining.length < 2)
    for (const i of [1, 10]) if (!remaining.includes(i)) remaining.push(i);
  g.deals = Array.from({ length: 2 }, () => pick(remaining));
}
export function shop(g: Game, action: string, i = 0) {
  if (g.phase !== "shop") return;
  function pay(cost: number) {
    if (g.salary < cost) return false;
    g.salary -= cost;
    return true;
  }
  const id = g.offers[i],
    slot = g.slots.indexOf(null),
    deal = g.deals[i];
  switch (action) {
    case "buy":
      if (slot >= 0 && id && pay(traits[id].cost)) {
        g.slots[slot] = { id, level: 1 };
        g.offers[i] = "";
      }
      break;
    case "perk":
      if (perks[deal] && pay(perkCost)) {
        g.owned.push(deal);
        g.deals[i] = -1;
        const extra = deal === 1 ? 25 : deal === 10 ? 15 : 0;
        g.max += extra;
        g.hp += extra;
      }
      break;
    case "roll":
      if (pay(reroll(g))) {
        if (g.freeRolls) g.freeRolls--;
        else g.rolls++;
        stock(g);
      }
      break;
    case "spin":
      if (g.heat > 0 && pay(15)) g.heat = Math.max(0, g.heat - 30);
      break;
    case "coffee":
      if (g.hp < g.max && pay(18)) g.hp = g.max;
      break;
    case "sell": {
      const item = g.slots[i];
      if (item && g.slots.filter(Boolean).length > 1) {
        g.salary += refund(item);
        g.slots[i] = null;
      }
    }
  }
}
export function bank(g: Game, golden = false) {
  if (g.phase === "home" || g.phase === "takeover") return;
  const cash =
    15 +
    10 * g.wins +
    Math.floor(g.salary / 4) +
    (golden ? 500 * g.officeTier : 0);
  const clout = g.earned + 3 + (golden ? 250 * g.officeTier : 0);
  g.cash += cash;
  g.clout += clout;
  g.message =
    (golden
      ? "Golden Parachute"
      : "Fired by " +
        fight(g).enemy.name +
        ". " +
        firings[g.seed % firings.length]) +
    " · " +
    g.wins +
    " wins · +$" +
    cash +
    " Severance · +" +
    clout +
    " LinkedIn Clout";
  if (golden) {
    g.prestige++;
    g.officeTier++;
  }
  g.phase = golden ? "takeover" : "home";
}
export function finish(g: Game, last: BattleEvent) {
  if (g.phase !== "battle" || !last.winner) return;
  g.step = 0;
  const win = last.winner === "player",
    boss = !!milestones[g.week],
    action = actions[g.action],
    target = g.coworkers[g.target];
  g.momentum = false;
  g.heat = Math.min(
    100,
    last.heat + (boss ? 0 : win ? action.heat : action.lossHeat),
  );
  if (!boss) {
    target.relationship = Math.max(
      -100,
      Math.min(100, target.relationship + (win ? action.win : action.loss)),
    );
    if (win && g.action === "backstab") {
      g.freeRolls++;
      g.momentum = true;
    }
    if (win && g.action === "undermine")
      g.undermine = Math.min(4, g.undermine + 1);
  }
  const title = boss
    ? milestones[g.week]
    : action.name + " · " + target.name + " (" + target.relationship + ")";
  if (!win) {
    g.hp = boss ? 0 : Math.max(0, g.hp - action.cost);
    if (!g.hp) return bank(g);
    g.message = title + " failed · −" + action.cost + " Credibility";
  } else {
    const has = (i: number) => g.owned.includes(i),
      bonus = 1 + 0.2 * g.rank[5],
      factor = boss ? 1.5 : action.pay;
    const salary = Math.round(
      (37 + 7 * g.week) *
        (bonus + (has(5) ? 0.3 : 0) + (g.type === "I" ? 0.2 : 0)) *
        factor,
    );
    const clout = Math.round(
      (4 + g.week) * (bonus + (has(7) ? 0.5 : 0)) * factor,
    );
    g.salary += salary;
    g.earned += clout;
    g.wins++;
    g.message =
      title +
      " won · +$" +
      salary +
      " Salary · +" +
      clout +
      " Clout" +
      (g.momentum
        ? " · Free reroll & +15% next meeting"
        : !boss && g.action === "undermine"
          ? " · Receipts ×" + g.undermine
          : "");
    g.max += 9;
    g.hp = Math.min(
      g.max,
      last.playerHP +
        9 +
        Math.ceil(g.max * 0.28) +
        (g.type === "S" ? 10 : 0) +
        (has(9) ? 20 : 0) +
        (!boss && g.action === "charm" ? 10 : 0),
    );
    if (g.week === 12) return bank(g, true);
  }
  g.week++;
  const next = officeFloor(g.week, g.officeTier);
  g.coworkers.forEach((c, i) => (c.items = next[i].items));
  g.action = "charm";
  g.rolls = 0;
  stock(g);
  g.phase = win && [2, 5, 8, 11].includes(g.week) ? "event" : "floor";
}
export function officeEvent(g: Game) {
  return dilemmas[(g.seed >>> 16) % dilemmas.length];
}
export function resolveEvent(g: Game, index: number) {
  if (g.phase !== "event" || (index !== 0 && index !== 1)) return;
  const [, , outcome, key, value] = officeEvent(g).choices[index];
  g[key] += value;
  g.message =
    outcome +
    " +" +
    (key === "salary" ? "$" + value + " salary" : value + " clout") +
    " · " +
    g.message;
  g.phase = "floor";
}
export function price(g: Game, i: number) {
  const cash = upgrades[i][3] * (1 + g.rank[i]);
  return { cash, clout: Math.floor(cash / 5) };
}
export function upgrade(g: Game, i: number) {
  const p = price(g, i);
  if (
    g.phase !== "home" ||
    g.rank[i] >= upgrades[i][2] ||
    g.cash < p.cash ||
    g.clout < p.clout
  )
    return;
  g.cash -= p.cash;
  g.clout -= p.clout;
  g.rank[i]++;
}
export function restore(raw: string | null): Game {
  try {
    const g: Game = JSON.parse(raw ?? "null");
    const validRank =
      Array.isArray(g?.rank) &&
      g.rank.length === upgrades.length &&
      g.rank.every(
        (r, i) => Number.isInteger(r) && r >= 0 && r <= upgrades[i][2],
      );
    if (g && !Object.hasOwn(g, "week") && validRank) {
      const migrated = fresh();
      for (const key of ["cash", "clout", "prestige"] as const)
        if (Number.isSafeInteger(g[key]) && g[key] >= 0) migrated[key] = g[key];
      migrated.rank = g.rank;
      migrated.muted = g.muted === true;
      if ([1, 2, 4].includes(g.speed)) migrated.speed = g.speed;
      migrated.phase = "home";
      migrated.message =
        "New org chart! Your résumé and savings survived the restructure.";
      return migrated;
    }
    if (
      g &&
      Object.keys(fresh()).every((k) => Object.hasOwn(g, k)) &&
      [
        "event",
        "intro",
        "choose",
        "home",
        "battle",
        "shop",
        "floor",
        "takeover",
      ].includes(g.phase) &&
      typeof g.message === "string" &&
      !/[<>]/.test(g.message) &&
      Object.entries(fresh()).every(
        ([k, v]) =>
          typeof v !== "number" ||
          (Number.isSafeInteger(g[k as keyof Game]) &&
            Number(g[k as keyof Game]) >= 0),
      ) &&
      [1, 2, 4].includes(g.speed) &&
      g.heat <= 100 &&
      g.hp <= g.max &&
      g.step <= 80 &&
      g.offers.every(
        (id) =>
          typeof id === "string" && (id === "" || Object.hasOwn(traits, id)),
      ) &&
      g.owned.every((i) => Number.isInteger(i) && !!perks[i]) &&
      g.deals.every((i) => i === -1 || (Number.isInteger(i) && !!perks[i])) &&
      typeof g.type === "string" &&
      Object.hasOwn(starters, g.type) &&
      validRank &&
      typeof g.muted === "boolean" &&
      typeof g.momentum === "boolean" &&
      g.week >= 1 &&
      g.week <= 12 &&
      g.officeTier >= 1 &&
      g.target < 7 &&
      g.undermine <= 4 &&
      typeof g.action === "string" &&
      Object.hasOwn(actions, g.action) &&
      Array.isArray(g.coworkers) &&
      g.coworkers.length === 7 &&
      g.coworkers.every(
        (c) =>
          Number.isInteger(c.relationship) && Math.abs(c.relationship) <= 100,
      ) &&
      (["home", "intro", "choose"].includes(g.phase) ||
        g.slots.length === capacity(g) + 6) &&
      g.slots.every(
        (i) =>
          i === null ||
          (typeof i.id === "string" &&
            Object.hasOwn(traits, i.id) &&
            [1, 2, 3].includes(i.level)),
      ) &&
      (g.phase !== "battle" || active(g).length)
    ) {
      const floor = officeFloor(
        g.week,
        g.phase === "takeover" ? g.officeTier - 1 : g.officeTier,
      );
      g.coworkers = floor.map((c, i) => ({
        ...c,
        relationship: g.coworkers[i].relationship,
      }));
      return g;
    }
  } catch {
    /* Invalid or interrupted write */
  }
  return fresh();
}
