import type { Mode } from "../data/config";
import { modes } from "../data/config";
import type { Run } from "./types";

export const boosts: Record<
  Mode,
  {
    initial: number;
    extra: number;
    max: number;
    ramp: number;
    maxRamp: number;
    duration: number;
    fade: number;
    cap: number;
  }
> = {
  "little-kid": {
    initial: 50,
    extra: 15,
    max: 80,
    ramp: 0,
    maxRamp: 0,
    duration: 2.6,
    fade: 1,
    cap: 285,
  },
  classic: {
    initial: 95,
    extra: 35,
    max: 180,
    ramp: 10,
    maxRamp: 60,
    duration: 3.2,
    fade: 1,
    cap: 640,
  },
};

export function boostAmount(r: Run) {
  if (r.boostTime <= 0) return 0;
  const f = Math.min(1, r.boostTime / boosts[r.mode].fade);
  return r.surge * f * f * (3 - 2 * f);
}

export function runningSpeed(r: Run) {
  const cfg = modes[r.mode];
  const base = Math.min(cfg.max, cfg.speed + r.x * 0.009) + r.starRamp;
  return Math.min(boosts[r.mode].cap, base + boostAmount(r));
}

export function smashBoost(r: Run) {
  const b = boosts[r.mode];
  r.starRamp = Math.min(b.maxRamp, r.starRamp + b.ramp);
  const current = boostAmount(r);
  r.surge =
    r.boostTime > 0
      ? Math.min(b.max, Math.max(b.initial, current + b.extra))
      : b.initial;
  r.boostTime = b.duration;
  r.speed = runningSpeed(r);
}

export function boostIntensity(r: Run) {
  if (r.phase !== "playing" || r.boostTime <= 0) return 0;
  const b = boosts[r.mode];
  return Math.min(
    1,
    (boostAmount(r) / b.initial) * (r.mode === "little-kid" ? 0.72 : 1),
  );
}
