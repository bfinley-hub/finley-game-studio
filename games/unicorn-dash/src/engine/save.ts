import { styles, type Mode, type UnicornStyleId } from "../data/config";
export const KEY = "unicorn_dash_save_v1";
export interface Save {
  style: UnicornStyleId;
  mode: Mode;
  bestScore: number;
  bestWishScores: number[];
  totalStarsSmashed: number;
  totalFairiesCaught: number;
}
type Store = Pick<Storage, "getItem" | "setItem">;
const valid = (n: number) => Number.isSafeInteger(n) && n >= 0;
export function load(store?: Store | null): Save {
  const s: Save = {
    style: "robot-silver",
    mode: "little-kid",
    bestScore: 0,
    bestWishScores: [0, 0, 0],
    totalStarsSmashed: 0,
    totalFairiesCaught: 0,
  };
  try {
    const data = JSON.parse(
      (store === undefined ? localStorage : store)?.getItem(KEY) ?? "{}",
    );
    if (typeof data.style === "string" && Object.hasOwn(styles, data.style))
      s.style = data.style;
    if (data.mode === "classic") s.mode = data.mode;
    for (const k of [
      "bestScore",
      "totalStarsSmashed",
      "totalFairiesCaught",
    ] as const)
      if (valid(data[k])) s[k] = data[k];
    if (
      Array.isArray(data.bestWishScores) &&
      data.bestWishScores.length === 3 &&
      data.bestWishScores.every(valid)
    )
      s.bestWishScores = data.bestWishScores;
  } catch {
    /* storage blocked or invalid */
  }
  return s;
}
export function save(s: Save, store?: Store | null) {
  try {
    (store === undefined ? localStorage : store)?.setItem(
      KEY,
      JSON.stringify(s),
    );
  } catch {
    /* keep session in memory */
  }
}
