import { safeMultiplier } from "../engine/boost";
import type { Run } from "../engine/types";

export function camera(
  w: number,
  h: number,
  r: Run,
  multiplier = r.speedMultiplier,
) {
  const m = safeMultiplier(r.mode, multiplier);
  const progress = Math.min(1, (m - 1) / 4);
  const zoom = 1 - 0.24 * progress;
  const scale = Math.min(h / 670, w / 760) * zoom;
  const screenX = w * (0.24 + (w / h < 0.8 ? -0.035 : -0.075) * progress);
  const left = screenX / scale;
  const base = (h * (w < h ? 0.59 : 0.664)) / scale + Math.max(0, -r.y - 220);
  return { scale, left, base, screenX };
}
