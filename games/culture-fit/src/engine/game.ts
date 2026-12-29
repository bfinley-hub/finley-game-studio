import { dilemmas, firings } from "../data/events";
import { perks, starters, upgrades, type Disc } from "../data/config";
import { catalog, traits, type Item } from "../data/traits";
import { opponent } from "../data/ladder";
import type { BattleEvent, Input } from "./battle";

export type Phase =
  "event" | "intro" | "choose" | "scout" | "battle" | "shop" | "ceo" | "home";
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
    index: 0,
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
export function start(g: Game, type: Disc, seed: number, fast = false) {
  const s = starters[type],
    hp = s.hp + 15 * g.rank[0];
  const slots: (Item | null)[] = Array(capacity(g) + 6).fill(null);
  s.ids.forEach((id, i) => (slots[i] = { id, level: 1 }));
  Object.assign(g, {
    type,
    seed,
    slots,
    phase: "scout",
    max: hp,
    hp,
    index: fast && g.rank[5] ? 3 : 0,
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
}
export function fight(g: Game): Input {
  const enemy = opponent(g.index, g.heat === 100);
  const has = (i: number) => g.owned.includes(i);
  if (has(4)) enemy.power *= 0.8;
  return {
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
        (g.type === "D" ? 0.1 : 0) +
        (has(2) ? 0.12 : 0) +
        (has(3) && enemy.boss ? 0.25 : 0) +
        (has(11) ? 0.1 : 0),
      shield: (g.type === "C" ? 12 : 0) + (has(0) ? 18 : 0) + (has(6) ? 25 : 0),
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
export const reroll = (g: Game) => 8 + g.rolls * 5;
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
        g.rolls++;
        stock(g);
      }
      break;
    case "spin":
      if (g.heat > 0 && g.heat < 100 && pay(15))
        g.heat = Math.max(0, g.heat - 30);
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
  if (g.phase === "home") return;
  const cash = 15 + g.wins * 10 + Math.floor(g.salary / 4) + (golden ? 500 : 0);
  const clout = g.earned + 3 + (golden ? 250 : 0);
  g.cash += cash;
  g.clout += clout;
  if (golden) g.prestige++;
  g.message =
    (golden
      ? "Golden Parachute"
      : "Fired by " +
        opponent(g.index, g.heat === 100).name +
        (g.heat === 100 ? " (Compliance)" : "") +
        ". " +
        firings[g.seed % firings.length]) +
    " · " +
    g.wins +
    " wins · +$" +
    cash +
    " Severance · +" +
    clout +
    " LinkedIn Clout";
  g.phase = "home";
}
export function finish(g: Game, last: BattleEvent) {
  if (g.phase !== "battle" || !last.winner) return;
  g.step = 0;
  if (last.winner === "enemy") {
    bank(g);
    return;
  }
  const pip = g.heat === 100,
    has = (i: number) => g.owned.includes(i),
    bonus = 1 + 0.2 * g.rank[5];
  const salary = Math.round(
    (44 + g.index * 7 + (pip ? 45 : 0)) *
      (bonus + (has(5) ? 0.3 : 0) + (g.type === "I" ? 0.2 : 0)),
  );
  const clout = Math.round(
    (5 + g.index + (pip ? 20 : 0)) * (bonus + (has(7) ? 0.5 : 0)),
  );
  g.salary += salary;
  g.earned += clout;
  g.heat = pip ? 0 : last.heat;
  g.wins++;
  g.message =
    (pip
      ? "Brenda shredded the evidence · Heat cleared"
      : "You survived the meeting") +
    " · +$" +
    salary +
    " Salary · +" +
    clout +
    " Clout";
  if (!pip) g.index++;
  const growth = pip ? 0 : 9;
  g.max += growth;
  g.hp = Math.min(
    g.max,
    last.playerHP +
      growth +
      Math.ceil(g.max * 0.28) +
      (g.type === "S" ? 10 : 0) +
      (has(9) ? 20 : 0),
  );
  g.rolls = 0;
  stock(g);
  g.phase =
    !pip && g.index === 15
      ? "ceo"
      : !pip && [1, 4, 7, 10, 13].includes(g.wins)
        ? "event"
        : "shop";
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
  g.phase = "shop";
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
        "scout",
        "ceo",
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
      g.offers.every((id) => id === "" || Object.hasOwn(traits, id)) &&
      g.owned.every((i) => !!perks[i]) &&
      g.deals.every((i) => i === -1 || !!perks[i]) &&
      Object.hasOwn(starters, g.type) &&
      g.rank.length === 6 &&
      g.rank.every(
        (r, i) => Number.isInteger(r) && r >= 0 && r <= upgrades[i][2],
      ) &&
      g.slots.every(
        (i) =>
          !i || (Object.hasOwn(traits, i.id) && [1, 2, 3].includes(i.level)),
      ) &&
      (g.phase !== "battle" || active(g).length)
    )
      return g;
  } catch {
    /* Invalid or interrupted write */
  }
  return fresh();
}
