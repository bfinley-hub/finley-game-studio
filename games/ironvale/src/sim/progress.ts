import { classes } from "../data/classes";
import { items, type Item } from "../data/items";
import { quests } from "../data/quests";
import { distance, open, type Point } from "../data/worldMap";
import type { PlayerState, SimEvent, WorldState, Actor } from "./types";
export function stats(p: PlayerState) {
  const c = classes[p.hero],
    n = p.level - 1;
  let hp = c.hp + n * 22,
    attack = c.attack + n * 4,
    defense = c.defense + n + (p.armor > 0 ? 12 : 0);
  for (const id of Object.values(p.gear)) {
    const i = items[id];
    hp += i.hp;
    attack += i.attack;
    defense += i.defense;
  }
  return { hp, attack, defense, resource: 100 + n * 8, xp: 80 + n * 35 };
}
export const log = (value: string): SimEvent => ({ type: "log", value });
export const sound = (value: string): SimEvent => ({ type: "sound", value });
export const effect = (a: Point, value: string, angle = 0): SimEvent => ({
  type: "effect",
  value,
  x: a.x,
  y: a.y,
  angle,
});
export function popup(w: WorldState, a: Point, text: string, color: string) {
  let y = a.y - 64;
  for (const t of w.texts.slice().sort((a, b) => b.y - a.y)) {
    if (Math.abs(t.x - a.x) < 60 && Math.abs(t.y - y) < 17) y = t.y - 17;
  }
  w.texts.push({ x: a.x, y, text, color, time: 1 });
}
export function gain(w: WorldState, xp: number, out: SimEvent[]) {
  const p = w.player;
  popup(w, p, "+" + xp + " XP", "#aeeaff");
  p.xp += xp;
  while (p.level < 10 && p.xp >= stats(p).xp) {
    p.xp -= stats(p).xp;
    p.level++;
    p.hp = stats(p).hp;
    p.resource = stats(p).resource;
    out.push(
      sound("level"),
      effect(p, "level"),
      { type: "banner", value: "Level " + p.level },
      log("Reached level " + p.level),
    );
  }
  if (p.level === 10) p.xp = 0;
}
export function add(p: PlayerState, item: Item, n = 1) {
  p.bag[item] = (p.bag[item] ?? 0) + n;
  if (!p.bag[item]) delete p.bag[item];
}
export function credit(p: PlayerState, goal: string, n = 1) {
  const q = quests[p.quest];
  if (p.accepted && q?.goal === goal)
    p.credit = Math.min(q.count, p.credit + n);
}
export function ready(p: PlayerState) {
  return (
    p.accepted &&
    p.credit >= quests[p.quest]?.count &&
    (p.quest !== 1 || p.crafted)
  );
}
export function walk(a: Actor, dest: Point, amount: number) {
  const d = distance(a, dest);
  if (!d) return;
  a.face = Math.atan2(dest.y - a.y, dest.x - a.x);
  const x = a.x + (dest.x - a.x) * Math.min(1, amount / d),
    y = a.y + (dest.y - a.y) * Math.min(1, amount / d);
  if (open(x, a.y)) a.x = x;
  if (open(a.x, y)) a.y = y;
  a.walking = true;
}
