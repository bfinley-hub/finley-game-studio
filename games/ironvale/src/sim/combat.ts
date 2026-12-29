import { classes } from "../data/classes";
import { area, distance, type Point } from "../data/worldMap";
import {
  credit,
  effect,
  gain,
  log,
  popup,
  sound,
  stats,
  walk,
} from "./progress";
import type { WorldState, EnemyState, SimEvent } from "./types";
export function heal(w: WorldState, n: number) {
  const p = w.player,
    amount = Math.min(stats(p).hp - p.hp, Math.round(n));
  p.hp += amount;
  popup(w, p, "+" + Math.ceil(amount), "#84ff9c");
}
function hit(w: WorldState, e: EnemyState, amount: number, out: SimEvent[]) {
  if (!e.hp) return;
  const p = w.player,
    crit = ++w.sequence % 6 === 0,
    dmg = Math.round(amount * (crit ? 1.7 : 1));
  e.hp = Math.max(0, e.hp - dmg);
  e.flash = 0.13;
  e.aggro = !!e.level;
  popup(w, e, String(dmg) + (crit ? "!" : ""), crit ? "#ffb328" : "#fff3cf");
  if (!e.level) e.hp = e.maxHp;
  if (e.hp) return;
  e.respawn = e.level === 7 ? 60 : 22;
  e.aggro = false;
  if (e.level === 7) w.zones = [];
  if (p.target === e.id) {
    p.auto = false;
    p.target = "";
  }
  credit(p, e.name);
  out.push(log("Defeated " + e.name));
  gain(w, e.level * 12 + 12, out);
  w.loot.push({
    x: e.x,
    y: e.y,
    id: "drop" + w.sequence,
    gold: e.level * 3,
    item:
      e.level === 7
        ? "crown"
        : e.level >= 5
          ? "ring"
          : e.level >= 3
            ? "shield"
            : w.sequence % 3
              ? "potion"
              : "coat",
  });
}
export function inRange(w: WorldState, e: EnemyState) {
  const p = w.player;
  return distance(e, p) <= classes[p.hero].range && (!e.level || area(p) !== 0);
}
export function attack(w: WorldState, slot: number, out: SimEvent[]) {
  const p = w.player,
    c = classes[p.hero],
    a = c.skills[slot],
    auto = slot === -1;
  if (!auto && (!a || p.cooldowns[slot] > 0)) return;
  if (a && p.resource < a.cost) {
    out.push(log("Need more " + c.resource));
    return;
  }
  const warrior = p.hero === "Warrior",
    mage = p.hero === "Mage",
    nova = mage && slot === 1,
    spin = warrior && slot === 2;
  const near = w.enemies
    .filter((e) => e.hp && inRange(w, e))
    .sort((a, b) => distance(a, p) - distance(b, p));
  const target = near.find((e) => e.id === p.target) ?? near[0];
  if (slot !== 3 && !nova && !spin && !target) {
    if (!auto) out.push(log("No enemy in range"));
    return;
  }
  if (a) {
    p.resource -= a.cost;
    p.cooldowns[slot] = a.cd;
  } else p.attackTimer = 1.1;
  p.mining = "";
  p.cast = 0;
  if (slot === 3) {
    if (warrior) {
      p.armor = 6;
      heal(w, stats(p).hp * 0.35);
    } else {
      p.path = [];
      p.pending = "";
      const dest = {
        x: p.x + Math.cos(p.face) * 145,
        y: p.y + Math.sin(p.face) * 145,
      };
      for (let i = 0; i < 18; i++) walk(p, dest, 8);
      if (mage) {
        p.shield = 4;
        p.absorb = 50;
      } else p.speed = 2;
    }
    out.push(effect(p, "buff"), sound("loot"));
    return;
  }
  p.combat = 4;
  if (target) {
    p.target = target.id;
    p.face = Math.atan2(target.y - p.y, target.x - p.x);
  }
  const power = stats(p).attack;
  if (warrior || nova) {
    const radius = spin || nova ? 112 : c.range;
    for (const e of w.enemies) {
      if (!e.hp || distance(e, p) > radius || (e.level && area(p) === 0))
        continue;
      if (
        !spin &&
        !nova &&
        e !== target &&
        (slot !== 0 ||
          Math.cos(Math.atan2(e.y - p.y, e.x - p.x) - p.face) < 0.2)
      )
        continue;
      if (nova) e.root = 2.5;
      else if (slot === 1) e.stun = 2;
      hit(w, e, power * (auto ? 1 : slot === 0 ? 2.2 : spin ? 1.8 : 1.25), out);
    }
    out.push(
      effect(p, nova ? "ice" : spin ? "spin" : "swing", p.face),
      sound(nova ? "ice" : "clang"),
    );
  } else {
    const volley = !mage && slot === 2,
      kind = mage
        ? slot === 0
          ? "fire"
          : "bolt"
        : slot === 1
          ? "ice"
          : "arrow";
    const fire = (e: EnemyState, factor: number, offset = 0) =>
      w.projectiles.push({
        x: p.x + offset,
        y: p.y - offset,
        target: e.id,
        kind,
        speed: kind === "fire" ? 300 : 510,
        damage: power * factor,
      });
    if (volley) {
      for (const e of w.enemies)
        if (e.hp && distance(target, e) < 100 && (!e.level || area(p) !== 0))
          for (const offset of [-16, 0, 16]) fire(e, 0.62, offset);
    } else
      fire(target, auto ? 1 : kind === "fire" ? 2.65 : slot === 0 ? 1.6 : 1.25);
    out.push(sound(kind));
  }
}
function hurt(w: WorldState, raw: number, out: SimEvent[]) {
  const p = w.player;
  if (!p.hp || area(p) === 0) return;
  let dmg = Math.max(2, raw - stats(p).defense);
  if (p.shield > 0) {
    const block = Math.min(dmg, p.absorb);
    dmg -= block;
    p.absorb -= block;
  }
  p.hp = Math.max(0, p.hp - dmg);
  p.flash = 0.16;
  p.combat = 4;
  popup(w, p, "−" + dmg, "#ff8271");
  out.push(effect(p, "hurt"), sound("hurt"));
  if (!p.hp) {
    p.auto = false;
    p.mining = "";
    p.path = [];
    p.pending = "";
    p.move = { x: 0, y: 0 };
    out.push({ type: "panel", value: "death" });
  }
}
function reset(e: EnemyState) {
  Object.assign(e, e.home, {
    hp: e.maxHp,
    aggro: false,
    slam: 2,
    root: 0,
    slow: 0,
    stun: 0,
    attackTimer: 0,
    walking: false,
  });
}
export function combat(w: WorldState, dt: number, out: SimEvent[]) {
  const p = w.player;
  if (p.auto && p.hp && p.attackTimer <= 0) attack(w, -1, out);
  w.projectiles = w.projectiles.filter((b) => {
    const e = w.enemies.find((e) => e.id === b.target);
    if (!e?.hp) return false;
    const d = distance(b, e);
    if (d <= dt * b.speed) {
      if (b.kind === "ice") e.slow = 3;
      hit(w, e, b.damage, out);
      return false;
    }
    b.x += ((e.x - b.x) * dt * b.speed) / d;
    b.y += ((e.y - b.y) * dt * b.speed) / d;
    return true;
  });
  w.zones = w.zones.filter((z) => {
    z.time -= dt;
    if (z.time > 1e-8) return true;
    if (distance(z, p) < z.radius) hurt(w, 135, out);
    out.push(effect(z, "slam"), sound("slam"));
    return false;
  });
  for (const e of w.enemies) {
    e.flash = Math.max(0, e.flash - dt);
    e.walking = false;
    if (!e.hp) {
      e.respawn -= dt;
      if (e.respawn <= 1e-8) reset(e);
      continue;
    }
    if (!e.level) continue;
    const boss = e.level === 7,
      d = distance(p, e);
    if (
      !p.hp ||
      area(p) === 0 ||
      distance(p, e.home) > 420 ||
      distance(e, e.home) > 365
    ) {
      if (e.aggro) {
        reset(e);
        if (boss) w.zones = [];
      }
      continue;
    }
    if (d < (boss ? 210 : 112)) e.aggro = true;
    if (!e.aggro) continue;
    for (const k of ["root", "slow", "stun", "attackTimer", "slam"] as const)
      e[k] = Math.max(0, e[k] - dt);
    if (e.stun > 0) continue;
    if (boss && e.slam <= 0) {
      w.zones.push({ x: p.x, y: p.y, radius: 105, time: 1.5 });
      e.slam = 6;
      continue;
    }
    if (boss && w.zones.length) continue;
    if (d > 40) {
      if (!e.root) walk(e, p, dt * (e.slow ? 35 : 78 + e.level * 5));
    } else if (e.attackTimer <= 0) {
      e.face = Math.atan2(p.y - e.y, p.x - e.x);
      hurt(w, 6 + e.level * 6, out);
      e.attackTimer = 1.55;
      out.push(effect(e, "swing", e.face));
    }
  }
}
export function nearest<T extends Point>(p: Point, list: T[], range: number) {
  return list
    .filter((a) => distance(p, a) <= range)
    .sort((a, b) => distance(p, a) - distance(p, b))[0];
}
