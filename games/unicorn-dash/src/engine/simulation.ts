import { modes, type UnicornStyleId, type Mode } from "../data/config";
import { RUNWAY_SECONDS, adaptWorld, createWorld, extend } from "./generator";
import { dash, move } from "./physics";
import {
  smashBoost,
  runningSpeed,
  jumpPace,
  bonusScoreRate,
  safeMultiplier,
} from "./boost";
import { advanceRace, createRace, type Level } from "./race";
import { biomeAt } from "./biomes";
import type { Run, Pickup } from "./types";
export function start(
  mode: Mode,
  seed = 42,
  level?: Level,
  player: UnicornStyleId = "robot-silver",
): Run {
  const multiplier = level?.start ?? 1;
  const world = createWorld(seed, mode, multiplier);
  extend(world, mode, 0);
  return {
    mode,
    elapsed: 0,
    race: level ? createRace(level, player) : undefined,
    world,
    phase: "playing",
    wishes: [],
    events: [],
    x: 0,
    y: 0,
    speed: modes[mode].speed * multiplier,
    speedMultiplier: multiplier,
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
    combo: { points: 0, chain: 0, until: 0, superUntil: 0 },
    starCombo: 0,
    fairyCombo: 0,
    starTime: 0,
    fairyTime: 0,
  };
}
export const score = (r: Run) => Math.floor(r.x / 8 + r.travelBonus) + r.bonus;
export const total = (r: Run) =>
  r.wishes.reduce((a, b) => a + b, 0) +
  (r.phase === "summary" || r.phase === "between" ? 0 : score(r));
export function nextWish(r: Run) {
  if (r.phase === "between")
    Object.assign(
      r,
      start(r.mode, r.world.seed, r.race?.level, r.race?.player),
      {
        wishes: r.wishes,
        stars: r.stars,
        fairies: r.fairies,
      },
    );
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
export function pause(r: Run) {
  if (r.phase === "playing") r.phase = "paused";
  else if (r.phase === "paused") r.phase = "playing";
}
export function magnet(r: Run, item: Pickup) {
  if (item.kind !== "fairy") return;
  const dx = r.x - item.x,
    dy = r.y - 40 - item.y;
  const radius = r.mode === "little-kid" ? 155 : 98;
  const pull =
    Math.max(0, 1 - Math.hypot(dx, dy) / radius) *
    STEP *
    12 *
    r.speedMultiplier;
  item.x += dx * pull;
  item.y += dy * pull;
}
export function tick(r: Run) {
  if (r.phase !== "playing") return;
  extend(r.world, r.mode, r.x, r.speedMultiplier);
  if (r.dashBuffer > 0 && r.cooldown <= 0 && (r.dash <= 0 || r.dashChain))
    dash(r);
  const previousX = r.x;
  const previousY = r.y;
  move(r, STEP);
  r.travelBonus += bonusScoreRate(r) * STEP;
  const before = biomeAt(r.elapsed, r.race).index;
  r.elapsed += STEP;
  if (before !== biomeAt(r.elapsed, r.race).index)
    r.events.push({ kind: "biome", x: r.x + 120, y: -130 });
  if (r.race) {
    advanceRace(r, r.race, STEP);
    if (r.race.result) return;
  }
  const items = r.world.items;
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i];
    magnet(r, item);
    const m = safeMultiplier(r.mode, r.speedMultiplier);
    const generous = item.kind === "star" && r.dash > 0;
    const rx =
      item.kind === "star"
        ? 56 +
          (generous
            ? 12 * (m - 1) + (r.mode === "little-kid" && m > 1 ? 12 : 0)
            : 0)
        : 43;
    const ry =
      item.kind === "star"
        ? 65 +
          (generous
            ? 7 * (m - 1) + (r.mode === "little-kid" && m > 1 ? 10 : 0)
            : 0)
        : 53;
    if (item.x < r.x - Math.max(65, rx)) {
      items.splice(i, 1);
      continue;
    }
    // Sweep across this tick's travel so fast runs cannot skip pickups.
    const nearX = Math.max(previousX, Math.min(r.x, item.x));
    const fraction =
      r.x > previousX ? (nearX - previousX) / (r.x - previousX) : 1;
    const nearY = previousY + (r.y - previousY) * fraction;
    if (Math.abs(item.x - nearX) > rx || Math.abs(item.y - nearY + 40) > ry)
      continue;
    const { x, y, kind } = item;
    items.splice(i, 1);
    if (kind === "star" && !r.dash && r.mode === "classic") {
      if (r.elapsed >= RUNWAY_SECONDS) {
        collision(r);
        return;
      }
      continue;
    }
    let points: number;
    const burst = kind === "star" && r.mode === "little-kid" && r.dash > 0;
    if (kind === "star") {
      r.stars++;
      smashBoost(r);
      adaptWorld(r.world, r.mode, r.x, r.speedMultiplier);
      extend(r.world, r.mode, r.x, r.speedMultiplier);
      if (r.dash) {
        r.cooldown = 0;
        r.dashChain = true;
        if (r.speedMultiplier > 1)
          r.dash = Math.max(r.dash, 0.16 + 0.025 * (r.speedMultiplier - 1));
      }
      r.starCombo = r.starTime ? r.starCombo + 1 : 1;
      r.starTime = 6;
      points = (burst ? 1000 : 500) * r.starCombo;
    } else {
      r.fairies++;
      r.fairyCombo = r.fairyTime ? r.fairyCombo + 1 : 1;
      r.fairyTime = 1.45;
      points = 100 * r.fairyCombo;
    }
    r.bonus += points;
    const combo = r.combo;
    if (combo.until < r.elapsed) {
      combo.chain = 0;
      combo.points = 0;
    }
    combo.points += points;
    combo.chain++;
    combo.until = r.elapsed + 1.45;
    if (burst) combo.superUntil = r.elapsed + 0.8;
    r.events.push({ kind: burst ? "super" : kind, x, y, points });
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
    r[key] = Math.max(
      0,
      r[key] - STEP * (key === "hold" || key === "rescue" ? k : 1),
    );
  if (r.dash <= 0) r.dashChain = false;
}
