import { classes } from "../data/classes";
import { items } from "../data/items";
import { open } from "../data/worldMap";
import { createWorld } from "./create";
import type { WorldState } from "./types";

export const serializeSave = (state: WorldState) =>
  JSON.stringify({ version: 1, state });
function matches(value: unknown, model: unknown): boolean {
  if (typeof model === "number") return Number.isFinite(value);
  if (Array.isArray(model))
    return (
      Array.isArray(value) &&
      value.every((v) => !model.length || matches(v, model[0]))
    );
  if (model && typeof model === "object")
    return (
      !!value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      Object.entries(model).every(([k, v]) =>
        matches((value as Record<string, unknown>)[k], v),
      )
    );
  return typeof model === typeof value;
}
export function deserializeSave(raw: string): WorldState | null {
  try {
    const { version, state: w }: { version: number; state: WorldState } =
      JSON.parse(raw);
    const model = createWorld();
    model.player.bag = {};
    if (version !== 1 || !matches(w, model)) return null;
    const p = w.player;
    if (
      !Object.hasOwn(classes, p.hero) ||
      !open(p.x, p.y) ||
      p.cooldowns.length !== 5 ||
      !Number.isInteger(p.level) ||
      p.level < 1 ||
      p.level > 10 ||
      p.hp < 0 ||
      p.gold < 0 ||
      !Number.isInteger(p.quest) ||
      p.quest < 0 ||
      p.quest > 5
    )
      return null;
    if (
      Object.entries(p.bag).some(
        ([k, n]) => !Object.hasOwn(items, k) || !Number.isInteger(n) || n < 1,
      ) ||
      Object.entries(p.gear).some(
        ([slot, id]) => typeof id !== "string" || items[id]?.slot !== slot,
      )
    )
      return null;
    for (const key of ["npcs", "nodes", "enemies"] as const)
      if (
        w[key].length !== model[key].length ||
        w[key].some((a, i) => a.id !== model[key][i].id)
      )
        return null;
    if (
      w.npcs.some(
        (a, i) =>
          a.name !== model.npcs[i].name || a.chat !== model.npcs[i].chat,
      ) ||
      w.enemies.some(
        (a, i) =>
          a.name !== model.enemies[i].name ||
          a.level !== model.enemies[i].level,
      )
    )
      return null;
    if (
      w.nodes.some((n, i) => n.item !== model.nodes[i].item) ||
      w.npcs.some(
        (n, i) =>
          n.waypoints.length !== model.npcs[i].waypoints.length ||
          n.waypoints.some((v) => !matches(v, { x: 0, y: 0 })) ||
          !Number.isInteger(n.next) ||
          n.next < 0 ||
          n.next > 1,
      )
    )
      return null;
    if (
      !matches(p.path, [{ x: 0, y: 0 }]) ||
      !matches(w.loot, [{ x: 0, y: 0, id: "", item: "", gold: 0 }]) ||
      w.loot.some((l) => !Object.hasOwn(items, l.item)) ||
      !matches(w.zones, [{ x: 0, y: 0, radius: 0, time: 0 }]) ||
      !matches(w.projectiles, [
        { x: 0, y: 0, kind: "", speed: 0, damage: 0, target: "" },
      ]) ||
      !matches(w.texts, [{ x: 0, y: 0, text: "", time: 0, color: "" }])
    )
      return null;
    return w;
  } catch {
    return null;
  }
}
