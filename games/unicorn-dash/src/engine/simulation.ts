import { modes, type Mode } from "../data/config";
import { adaptWorld, createWorld, extend } from "./generator";
import { dash, move } from "./physics";
import {
  smashBoost,
  runningSpeed,
  jumpPace,
  bonusScoreRate,
  safeMultiplier,
  formatMultiplier,
} from "./boost";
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
    speedMultiplier: 1,
    travelBonus: 0,
    dashBuffer: 0,
    dashChain: false,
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
export const score = (r: Run) => Math.floor(r.x / 8 + r.travelBonus) + r.bonus;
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
  r.dash = r.hold = r.cooldown = r.coyote = r.dashBuffer = 0;
  r.dashChain = false;
  // Rainbow Cloud Rescue preserves the multiplier accumulated during this run.
  r.speed = runningSpeed(r);
  r.ground = r.wings = false;
  // Above the highest main path even when starting deep in a gap.
  r.vy = (r.y > 60 ? -850 : -610) * jumpPace(r.mode, r.speedMultiplier);
}
export const STEP = 1 / 120;
export function tick(r: Run) {
  if (r.phase !== "playing") return;
  extend(r.world, r.mode, r.x, r.speedMultiplier);
  if (r.dashBuffer > 0 && r.cooldown <= 0 && (r.dash <= 0 || r.dashChain)) dash(r);
  const previousX = r.x;
  const previousY = r.y;
  move(r, STEP);
  r.travelBonus += bonusScoreRate(r) * STEP;
  const items = r.world.items;
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i];
    const m = safeMultiplier(r.mode, r.speedMultiplier);
    const generous = item.kind === "star" && r.dash > 0;
    const rx =
      item.kind === "star"
        ? 56 + (generous ? 12 * (m - 1) + (r.mode === "little-kid" && m > 1 ? 12 : 0) : 0)
        : 43;
    const ry =
      item.kind === "star"
        ? 65 + (generous ? 7 * (m - 1) + (r.mode === "little-kid" && m > 1 ? 10 : 0) : 0)
        : 53;
    if (item.x < r.x - Math.max(65, rx)) {
      items.splice(i, 1);
      continue;
    }
    // Sweep across this tick's travel so fast runs cannot skip pickups.
    const nearX = Math.max(previousX, Math.min(r.x, item.x));
    const fraction = r.x > previousX ? (nearX - previousX) / (r.x - previousX) : 1;
    const nearY = previousY + (r.y - previousY) * fraction;
    if (Math.abs(item.x - nearX) > rx || Math.abs(item.y - nearY + 40) > ry)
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
      adaptWorld(r.world, r.mode, r.x, r.speedMultiplier);
      extend(r.world, r.mode, r.x, r.speedMultiplier);
      r.cooldown = 0;
      r.dashChain = true;
      if (r.speedMultiplier > 1)
        r.dash = Math.max(r.dash, 0.16 + 0.025 * (r.speedMultiplier - 1));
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
    r.events.push(
      kind === "star"
        ? { kind, x, y, label, multiplier: r.speedMultiplier }
        : { kind, x, y, label },
    );
  }
  if (r.y > 130) collision(r);
  const k = jumpPace(r.mode, r.speedMultiplier);
  for (const key of [
    "hold",
    "buffer",
    "dash",
    "cooldown",
    "dashBuffer",
    "shield",
    "rescue",
    "starTime",
    "fairyTime",
  ] as const)
    r[key] = Math.max(0, r[key] - STEP * (key === "hold" || key === "rescue" ? k : 1));
  if (r.dash <= 0) r.dashChain = false;
}

export function multiplierCallout(m: number) {
  return formatMultiplier(m) + (m >= 3 ? " WARP!" : "!");
}
