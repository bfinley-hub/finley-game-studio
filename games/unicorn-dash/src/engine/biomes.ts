import type { Mode } from "../data/config";

export const biomeNames = [
  "Cupcake Land",
  "Rainbow Cloud Kingdom",
  "Outer Space",
] as const;

// Enter Rainbow Cloud Kingdom after roughly 15 seconds and Outer Space after 36.
export const biomeRoute: Record<Mode, { centers: [number, number]; half: number }> = {
  "little-kid": { centers: [3075, 7375], half: 410 },
  classic: { centers: [4800, 13500], half: 700 },
};

function smooth(v: number) {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
}

export function biomeAt(x: number, mode: Mode) {
  const { centers, half } = biomeRoute[mode];
  const a = smooth((x - centers[0] + half) / (2 * half));
  const b = smooth((x - centers[1] + half) / (2 * half));
  const weights = [1 - a, a * (1 - b), b];
  const index = x >= centers[1] ? 2 : x >= centers[0] ? 1 : 0;
  const since = index === 0 ? x : x - centers[index - 1];
  return { weights, index, name: biomeNames[index], since };
}
