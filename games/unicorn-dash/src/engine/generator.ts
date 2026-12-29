import { modes, type Mode } from "../data/config";
import type { World } from "./types";
function random(w: World) {
  w.seed = (Math.imul(w.seed, 1664525) + 1013904223) >>> 0;
  return w.seed / 4294967296;
}
export function createWorld(seed: number): World {
  return {
    seed,
    islands: [{ x: -500, y: 0, width: 1220, upper: false }],
    items: [
      { kind: "star", x: 465, y: -38 },
      ...Array.from({ length: 4 }, (_, i) => ({
        kind: "fairy" as const,
        x: 145 + i * 60,
        y: -48 - 14 * Math.sin(i),
      })),
    ],
    end: 720,
    level: 0,
    index: 0,
  };
}
export function extend(w: World, mode: Mode, player: number) {
  const cfg = modes[mode];
  while (w.end < player + 2600) {
    const gap = cfg.gap + random(w) * 32,
      x = w.end + gap,
      width = cfg.width + random(w) * 175;
    const y = Math.max(
      -36,
      Math.min(36, w.level + Math.round(random(w) * 2 - 1) * 36),
    );
    for (let j = 0; j < 5; j++)
      w.items.push({
        kind: "fairy",
        x: w.end + gap / 2 + (j - 2) * 43,
        y: Math.min(y, w.level) - 85 - 75 * Math.sin((j * Math.PI) / 4),
      });
    w.islands.push({ x, y, width, upper: false });
    if (w.index++ % 2 === 0) {
      w.islands.push({
        x: x + 75,
        y: y - 155,
        width: width - 150,
        upper: true,
      });
      for (let j = 0; j < 4; j++)
        w.items.push({ kind: "fairy", x: x + 100 + j * 45, y: y - 205 });
      if (w.index % 4 === 3)
        w.items.push({ kind: "star", x: x + width - 145, y: y - 193 });
    }
    if (mode === "classic" || w.index % 3 !== 0)
      w.items.push({ kind: "star", x: x + width * 0.56, y: y - 38 });
    w.end = x + width;
    w.level = y;
  }
  if (w.islands[0].x + w.islands[0].width < player - 600) w.islands.shift();
}
