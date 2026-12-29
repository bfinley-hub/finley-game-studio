import { modes, type Mode } from "../data/config";
import { createWorld, extend } from "./generator";
import { move } from "./physics";
import { smashBoost, runningSpeed } from "./boost";
import type { Run } from "./types";
export function start(mode: Mode, seed = 42): Run {
  const world = createWorld(seed);
  extend(world, mode, 0);
  return {
    mode,
    world,
    phase: "playing",
    wishes: [],
    events: [],
    x: 0,
    y: 0,
    speed: modes[mode].speed,
    boostTime: 0,
    surge: 0,
    starRamp: 0,
    vy: 0,
    ground: true,
    wings: false,
    held: false,
    coyote: 0,
    buffer: 0,
    hold: 0,
    dash: 0,
    cooldown: 0,
    rescue: 0,
    shield: 0,
    bonus: 0,
    stars: 0,
    fairies: 0,
    starCombo: 0,
    fairyCombo: 0,
    starTime: 0,
    fairyTime: 0,
  };
}
export const score = (r: Run) => Math.floor(r.x / 8) + r.bonus;
export const total = (r: Run) =>
  r.wishes.reduce((a, b) => a + b, 0) + (r.phase === "playing" ? score(r) : 0);
export function nextWish(r: Run) {
  if (r.phase === "between")
    Object.assign(r, start(r.mode, r.world.seed), {
      wishes: r.wishes,
      stars: r.stars,
      fairies: r.fairies,
    });
}
function collision(r: Run) {
  if (r.mode === "classic") {
    r.wishes.push(score(r));
    r.phase = r.wishes.length === 3 ? "summary" : "between";
    r.events.push({ kind: "wish", x: r.x, y: r.y - 45 });
    return;
  }
  r.events.push({ kind: "rescue", x: r.x, y: r.y });
  r.shield = 1.65;
  r.rescue = 0.9;
  r.dash = r.hold = r.cooldown = r.coyote = 0;
  r.boostTime = r.surge = 0;
  r.speed = runningSpeed(r);
  r.ground = r.wings = false;
  // Above the highest main path even when starting deep in a gap.
  r.vy = r.y > 60 ? -850 : -610;
}
export const STEP = 1 / 120;
export function tick(r: Run) {
  if (r.phase !== "playing") return;
  extend(r.world, r.mode, r.x);
  move(r, STEP);
  const items = r.world.items;
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i];
    if (item.x < r.x - 65) {
      items.splice(i, 1);
      continue;
    }
    if (
      Math.abs(item.x - r.x) > (item.kind === "star" ? 56 : 43) ||
      Math.abs(item.y - r.y + 40) > (item.kind === "star" ? 65 : 53)
    )
      continue;
    const { x, y, kind } = item;
    items.splice(i, 1);
    if (kind === "star" && !r.dash) {
      if (!r.shield) {
        collision(r);
        return;
      }
      continue;
    }
    let points: number, label: string;
    if (kind === "star") {
      r.stars++;
      smashBoost(r);
      r.cooldown = 0;
      r.starCombo = r.starTime ? r.starCombo + 1 : 1;
      r.starTime = 6;
      points = 500 * r.starCombo;
      label = "×" + r.starCombo + " STAR! +" + points;
    } else {
      r.fairies++;
      r.fairyCombo = r.fairyTime ? r.fairyCombo + 1 : 1;
      r.fairyTime = 1.45;
      points = 100 * r.fairyCombo;
      label = "+" + points + (r.fairyCombo > 1 ? " ×" + r.fairyCombo : "");
    }
    r.bonus += points;
    r.events.push({ kind, x, y, label });
  }
  if (r.y > 130) collision(r);
  for (const key of [
    "hold",
    "buffer",
    "dash",
    "cooldown",
    "shield",
    "rescue",
    "starTime",
    "fairyTime",
    "boostTime",
  ] as const)
    r[key] = Math.max(0, r[key] - STEP);
}
