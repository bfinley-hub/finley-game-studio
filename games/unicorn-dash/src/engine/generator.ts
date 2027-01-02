import { modes, type Mode } from "../data/config";
import {
  dashCooldown,
  dashVelocity,
  dashDuration,
  terrainScale,
} from "./boost";
import type { World } from "./types";
function random(w: World) {
  w.seed = (Math.imul(w.seed, 1664525) + 1013904223) >>> 0;
  return w.seed / 4294967296;
}
export const RUNWAY_SECONDS = 3;
export function createWorld(
  seed: number,
  mode: Mode = "little-kid",
  multiplier = 1,
): World {
  // Include every available dash in the opening runway.
  const pace = { mode, speedMultiplier: multiplier };
  const dashes = Math.ceil(RUNWAY_SECONDS / dashCooldown(pace));
  const safe =
    RUNWAY_SECONDS * modes[mode].speed * multiplier +
    dashes * dashDuration(pace) * dashVelocity(multiplier);
  const end =
    mode === "classic"
      ? safe + 430
      : Math.max(720, 3.5 * modes[mode].speed * multiplier);
  return {
    seed,
    islands: [{ x: -500, y: 0, width: end + 500, upper: false }],
    items: [
      { kind: "star", x: mode === "classic" ? safe + 100 : 465, y: -38 },
      ...Array.from(
        { length: mode === "classic" ? Math.floor((safe - 150) / 90) : 4 },
        (_, i) => ({
          kind: "fairy" as const,
          x: 145 + i * (mode === "classic" ? 90 : 60),
          y: -48 - 14 * Math.sin(i),
        }),
      ),
    ],
    end,
    level: 0,
    index: 0,
    multiplier,
  };
}

/** Lengthen the course ahead without changing the player's current position. */
export function adaptWorld(
  w: World,
  mode: Mode,
  player: number,
  multiplier: number,
) {
  const previous = w.multiplier || 1;
  if (multiplier <= previous) return;
  const ratio = terrainScale(mode, multiplier) / terrainScale(mode, previous);
  // While crossing a gap, preserve that gap so the next landing stays within reach.
  const lower = w.islands.filter((p) => !p.upper);
  const current = lower.find(
    (p) => player >= p.x - 10 && player <= p.x + p.width + 10,
  );
  const next = lower.find((p) => p.x > player);
  const anchor = current ? player : next ? next.x : player;
  const map = (x: number) => (x <= anchor ? x : anchor + (x - anchor) * ratio);
  for (const p of w.islands) {
    const end = p.x + p.width;
    if (end <= anchor) continue;
    const x = map(p.x);
    p.width = map(end) - x;
    p.x = x;
  }
  for (const item of w.items) item.x = map(item.x);
  w.end = map(w.end);
  w.multiplier = multiplier;
}

export function extend(
  w: World,
  mode: Mode,
  player: number,
  multiplier = w.multiplier || 1,
) {
  const cfg = modes[mode];
  const s = terrainScale(mode, multiplier);
  w.multiplier = multiplier;
  const lookahead = Math.max(2600, 2600 * Math.min(2, 0.5 + s * 0.5));
  while (w.end < player + lookahead) {
    const gap = (cfg.gap + random(w) * 32) * s,
      x = w.end + gap,
      width = (cfg.width + random(w) * 175) * s;
    const y = Math.max(
      -36,
      Math.min(36, w.level + Math.round(random(w) * 2 - 1) * 36),
    );
    for (let j = 0; j < 5; j++)
      w.items.push({
        kind: "fairy",
        x: w.end + gap / 2 + (j - 2) * 43 * Math.sqrt(s),
        y: Math.min(y, w.level) - 85 - 75 * Math.sin((j * Math.PI) / 4),
      });
    w.islands.push({ x, y, width, upper: false });
    if (w.index++ % 2 === 0) {
      w.islands.push({
        x: x + 75 * s,
        y: y - 155,
        width: width - 150 * s,
        upper: true,
      });
      for (let j = 0; j < 4; j++)
        w.items.push({ kind: "fairy", x: x + (100 + j * 45) * s, y: y - 205 });
      if (w.index % 4 === 3)
        w.items.push({ kind: "star", x: x + width - 145 * s, y: y - 193 });
    }
    w.items.push({ kind: "star", x: x + width * 0.56, y: y - 38 });
    // A second star gives little kids more chances to build up warp speed.
    if (mode === "little-kid" && w.index % 2 === 0)
      w.items.push({ kind: "star", x: x + width * 0.32, y: y - 38 });
    w.end = x + width;
    w.level = y;
  }
  if (w.islands[0].x + w.islands[0].width < player - 600) w.islands.shift();
}
