import { modes, type Mode } from "../data/config";
import type { Run } from "./types";

export const boosts: Record<Mode, { step: number; max: number; cap: number }> =
  {
    "little-kid": { step: 0.2, max: 5, cap: modes["little-kid"].speed * 5 },
    classic: { step: 0.25, max: 6, cap: modes.classic.speed * 6 },
  };

export function safeMultiplier(mode: Mode, value: number) {
  if (!Number.isFinite(value)) return 1;
  return Math.max(1, Math.min(boosts[mode].max, value));
}

export function runningSpeed(r: Run) {
  return modes[r.mode].speed * safeMultiplier(r.mode, r.speedMultiplier);
}

/** Vertical motion speeds up while preserving the height of every jump. */
export function jumpPace(mode: Mode, multiplier: number) {
  const m = safeMultiplier(mode, multiplier);
  return Math.pow(m, mode === "little-kid" ? 0.28 : 0.34);
}

/** Matches island lengths and gaps to the horizontal length of a jump. */
export function terrainScale(mode: Mode, multiplier: number) {
  const m = safeMultiplier(mode, multiplier);
  return m / jumpPace(mode, m);
}

export function smashBoost(r: Run) {
  const b = boosts[r.mode];
  const before = jumpPace(r.mode, r.speedMultiplier);
  r.speedMultiplier = Math.min(
    b.max,
    Math.round(
      (safeMultiplier(r.mode, r.speedMultiplier) +
        (r.race?.level.boost ?? b.step)) *
        100,
    ) / 100,
  );
  const ratio = jumpPace(r.mode, r.speedMultiplier) / before;
  r.vy *= ratio;
  r.hold /= ratio;
  r.speed = runningSpeed(r);
}

export function boostIntensity(r: Run) {
  if (r.phase !== "playing") return 0;
  const m = safeMultiplier(r.mode, r.speedMultiplier);
  return Math.min(1, Math.max(0, (m - 1) / 3));
}

/** Extra travel points on top of distance points, which already grow with speed. */
export function bonusScoreRate(r: Run) {
  const m = safeMultiplier(r.mode, r.speedMultiplier);
  return (modes[r.mode].speed / 8) * m * (m - 1) * 0.25;
}

export function formatMultiplier(m: number) {
  return (Math.round(m * 100) / 100).toFixed(2).replace(/0$/, "") + "x";
}

export function musicTempo(multiplier: number) {
  const m = Number.isFinite(multiplier) ? Math.max(1, multiplier) : 1;
  return 1 + 0.45 * Math.min(1, (m - 1) / 4);
}

export function dashVelocity(multiplier: number) {
  return 470 * (1 + 0.18 * (multiplier - 1));
}
type Pace = Pick<Run, "mode" | "speedMultiplier">;
export function dashDuration(r: Pace) {
  return 0.265 + 0.045 * (safeMultiplier(r.mode, r.speedMultiplier) - 1);
}

export function dashCooldown(r: Pace) {
  const m = safeMultiplier(r.mode, r.speedMultiplier);
  return Math.max(0.3, 0.78 / Math.sqrt(m));
}
