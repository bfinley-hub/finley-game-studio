import { items, shop } from "../data/items";
import { quests } from "../data/quests";
import { recipes } from "../data/recipes";
import { area, distance, hearth, route, spawn, zones } from "../data/worldMap";
import { attack, combat, heal, nearest, inRange } from "./combat";
import {
  add,
  credit,
  gain,
  log,
  popup,
  ready,
  sound,
  stats,
  walk,
} from "./progress";
import type { PlayerIntent, WorldState, SimEvent } from "./types";
export { createWorld } from "./create";
export function interactables(w: WorldState) {
  return [...w.loot, ...w.nodes.filter((n) => n.respawn <= 0), ...w.npcs];
}
export function nearby(w: WorldState, id: string) {
  return w.npcs.some((n) => n.id === id && distance(n, w.player) <= 82);
}
export function atForge(w: WorldState) {
  return nearby(w, "borin") || nearby(w, "anvil");
}
function harvest(w: WorldState, id: string, out: SimEvent[]) {
  const node = w.nodes.find((n) => n.id === id);
  if (!node || node.respawn > 0) return;
  const p = w.player,
    ore = node.item === "copper" || node.item === "iron",
    n = ore ? 2 : 1;
  node.respawn = 16;
  add(p, node.item, n);
  if (ore) credit(p, "Ore", n);
  out.push(
    log("+" + n + " " + items[node.item].name),
    sound(ore ? "mine" : "loot"),
  );
  gain(w, ore ? 12 : 4, out);
}
export function applyIntent(w: WorldState, i: PlayerIntent): SimEvent[] {
  const p = w.player,
    out: SimEvent[] = [],
    q = quests[p.quest];
  if (!p.hp) {
    if (i.type === "respawn") {
      Object.assign(p, spawn, {
        hp: stats(p).hp,
        resource: stats(p).resource,
        combat: 0,
        target: "",
      });
      w.zones = [];
      out.push(log("Returned to the hearth"));
    }
    return out;
  }
  switch (i.type) {
    case "move":
      p.move = { x: i.x, y: i.y };
      if (i.x || i.y) {
        p.path = [];
        p.pending = "";
        p.mining = "";
        p.cast = 0;
      }
      break;
    case "moveTo":
      p.target = "";
      p.path = route(p, i);
      p.pending = "";
      p.auto = false;
      p.mining = "";
      p.cast = 0;
      break;
    case "target": {
      p.target = i.id;
      p.mining = "";
      p.cast = 0;
      const e = w.enemies.find((e) => e.id === i.id && e.hp);
      p.auto = !!e;
      p.path = [];
      p.pending = "";
      if (e && !inRange(w, e)) {
        p.path = route(p, e);
        p.pending = i.id;
        p.auto = false;
      }
      break;
    }
    case "attack":
      p.pending = "";
      p.path = [];
      p.auto = !p.auto;
      if (p.auto) out.push(log("Auto-attack on"));
      else out.push(log("Auto-attack off"));
      break;
    case "castAbility":
      attack(w, i.slot, out);
      break;
    case "interact": {
      const list = interactables(w);
      const a = i.id ? list.find((n) => n.id === i.id) : nearest(p, list, 82);
      if (!a) return [log("Move closer to interact")];
      if (p.mining !== a.id) {
        p.mining = "";
        p.cast = 0;
      }
      p.walking = false;
      p.target = a.id;
      p.auto = false;
      p.path = [];
      p.pending = "";
      if (distance(a, p) > 82) {
        p.path = route(p, a);
        p.pending = a.id;
        break;
      }
      if ("gold" in a) {
        add(p, a.item);
        p.gold += a.gold;
        w.loot = w.loot.filter((l) => l !== a);
        out.push(log("Picked up " + items[a.item].name), sound("loot"));
      } else if ("item" in a) {
        if (a.item === "copper" || a.item === "iron") {
          if (!p.mining) {
            p.mining = a.id;
            p.cast = 1.8;
            out.push(sound("mine"));
          }
        } else harvest(w, a.id, out);
      } else out.push({ type: "panel", value: a.id });
      break;
    }
    case "acceptQuest":
      if (q && !p.accepted && nearby(w, q.npc)) {
        p.accepted = true;
        out.push(log("Accepted " + q.name), sound("loot"));
      }
      break;
    case "turnInQuest":
      if (q && ready(p) && nearby(w, q.npc)) {
        p.quest++;
        p.credit = 0;
        p.crafted = false;
        p.accepted = false;
        p.gold += q.gold;
        add(p, q.reward);
        gain(w, q.xp, out);
        out.push(
          log(
            q.name +
              " complete · +" +
              q.gold +
              " gold · " +
              items[q.reward].name,
          ),
          sound("quest"),
        );
      }
      break;
    case "craftRecipe": {
      if (!atForge(w)) return [log("Visit the village anvil")];
      const r = recipes[i.recipe];
      if ((p.bag.copper ?? 0) < r.copper || (p.bag.iron ?? 0) < r.iron)
        return [log("Need more ore")];
      add(p, "copper", -r.copper);
      add(p, "iron", -r.iron);
      add(p, i.recipe);
      if (p.accepted && p.quest === 1) p.crafted = true;
      out.push(sound("forge"), log("Forged " + items[i.recipe].name));
      break;
    }
    case "equipItem": {
      const slot = items[i.item].slot;
      if (slot && p.bag[i.item]) {
        const old = p.gear[slot];
        if (old) add(p, old);
        add(p, i.item, -1);
        p.gear[slot] = i.item;
        p.hp = Math.min(p.hp, stats(p).hp);
        out.push(sound("clang"), log("Equipped " + items[i.item].name));
      }
      break;
    }
    case "useItem":
      if (
        i.item === "potion" &&
        p.bag.potion &&
        !p.cooldowns[4] &&
        p.hp < stats(p).hp
      ) {
        add(p, "potion", -1);
        heal(w, stats(p).hp * 0.5);
        p.cooldowns[4] = 6;
        out.push(sound("loot"));
      } else out.push(log("Potion unavailable or health full"));
      break;
    case "buyItem":
      if (
        nearby(w, "mira") &&
        shop.includes(i.item) &&
        p.gold >= items[i.item].price
      ) {
        add(p, i.item);
        p.gold -= items[i.item].price;
        out.push(sound("loot"));
      }
      break;
    case "sellItem":
      if (nearby(w, "mira") && p.bag[i.item]) {
        add(p, i.item, -1);
        p.gold += Math.floor(items[i.item].price / 2);
        out.push(sound("loot"));
      }
      break;
  }
  return out;
}
function tick(w: WorldState, dt: number, out: SimEvent[]) {
  w.time += dt;
  for (const n of w.nodes) n.respawn = Math.max(0, n.respawn - dt);
  for (const n of w.npcs)
    if (n.waypoints.length) {
      const dest = n.waypoints[n.next];
      walk(n, dest, 34 * dt);
      if (distance(n, dest) < 1) n.next = 1 - n.next;
    }
  w.texts = w.texts.filter((t) => {
    t.y -= dt * 32;
    t.time -= dt;
    return t.time > 0;
  });
  const p = w.player,
    start = area(p);
  p.walking = false;
  if (p.hp) {
    for (const k of [
      "combat",
      "attackTimer",
      "flash",
      "armor",
      "speed",
      "shield",
    ] as const)
      p[k] = Math.max(0, p[k] - dt);
    p.cooldowns = p.cooldowns.map((t) => Math.max(0, t - dt));
    const s = stats(p);
    p.resource = Math.min(s.resource, p.resource + dt * 10);
    if (!p.combat)
      p.hp = Math.min(s.hp, p.hp + dt * (distance(p, hearth) < 130 ? 65 : 3));
    const dest =
      p.move.x || p.move.y
        ? { x: p.x + p.move.x * 100, y: p.y + p.move.y * 100 }
        : p.path[0];
    if (dest) {
      walk(p, dest, dt * (p.speed ? 270 : 164));
      if (distance(p, dest) < 1) p.path.shift();
    }
    if (p.target && !p.pending) {
      const a =
        w.enemies.find((e) => e.id === p.target) ??
        interactables(w).find((n) => n.id === p.target);
      if (!a || distance(p, a) > 450) {
        p.target = "";
        p.auto = false;
      }
    }
    if (p.pending) {
      const enemy = w.enemies.find((e) => e.id === p.pending);
      if (enemy && inRange(w, enemy)) {
        p.auto = true;
        p.pending = "";
        p.path = [];
      } else if (!enemy) {
        const a = interactables(w).find((n) => n.id === p.pending);
        if (a && distance(p, a) <= 55)
          out.push(...applyIntent(w, { type: "interact", id: p.pending }));
        else if (!p.path.length) p.pending = "";
      } else if (!p.path.length) p.pending = "";
    }
    if (area(p) !== start) out.push({ type: "banner", value: zones[area(p)] });
    if (p.mining) {
      const node = w.nodes.find((n) => n.id === p.mining);
      p.cast -= dt;
      if (!node || distance(p, node) > 82 || p.walking) {
        p.mining = "";
        p.cast = 0;
      } else if (p.cast < 1e-8) {
        harvest(w, p.mining, out);
        p.mining = "";
        p.cast = 0;
      }
    }
    for (const l of w.loot)
      if (l.gold && distance(p, l) < 60) {
        p.gold += l.gold;
        popup(w, p, "+" + l.gold + " gold", "#ffd858");
        l.gold = 0;
      }
  }
  combat(w, dt, out);
}
export function stepWorld(w: WorldState, dt: number): SimEvent[] {
  const out: SimEvent[] = [];
  if (Number.isFinite(dt))
    while (dt > 1e-9) {
      const slice = Math.min(dt, 1 / 60);
      tick(w, slice, out);
      dt -= slice;
    }
  return out;
}
