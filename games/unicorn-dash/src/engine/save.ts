import { styles, type Mode, type UnicornStyleId } from "../data/config";
import { levels, type Result } from "./race";
const legacy = "unicorn_dash_save_v1";
export const KEY = "unicorn_dash_save_v2";
export const accessories = [
  { id: "none", name: "Original", icon: "🦄", cost: 0 },
  { id: "party", name: "Party Hat", icon: "🎉", cost: 10 },
  { id: "shades", name: "Rainbow Shades", icon: "🕶️", cost: 40 },
  { id: "space", name: "Space Helmet", icon: "🚀", cost: 100 },
] as const;
export type Accessory = (typeof accessories)[number]["id"];
export function unlocked(s: Save, id: string) {
  return accessories.some((a) => a.id === id && a.cost <= s.totalFairiesCaught);
}
export function openLevel(s: Save, id: number) {
  return (
    id === 0 ||
    levels.some(
      (l) =>
        l.id === id &&
        (s.mode === "little-kid" || id === 1 || s.records.classic[id - 1]),
    )
  );
}
export function record(s: Save, mode: Mode, id: number, result: Result) {
  const old = s.records[mode][id];
  s.records[mode][id] = {
    place: Math.min(old?.place ?? 3, result.place),
    stars: Math.max(old?.stars ?? 0, result.stars),
  };
}
export interface Save {
  records: Record<Mode, Partial<Record<number, Result>>>;
  accessory: Accessory;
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
    records: { classic: {}, "little-kid": {} },
    accessory: "none",
    style: "robot-silver",
    mode: "little-kid",
    bestScore: 0,
    bestWishScores: [0, 0, 0],
    totalStarsSmashed: 0,
    totalFairiesCaught: 0,
  };
  try {
    const db = store === undefined ? localStorage : store;
    const data = JSON.parse(db?.getItem(KEY) ?? db?.getItem(legacy) ?? "{}");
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
    if (unlocked(s, data.accessory)) s.accessory = data.accessory;
    for (const mode of ["little-kid", "classic"] as const)
      for (const { id } of levels) {
        const result = data.records?.[mode]?.[id];
        if (
          result &&
          [result.place, result.stars].every((n) => [1, 2, 3].includes(n))
        )
          record(s, mode, id, result);
      }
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
