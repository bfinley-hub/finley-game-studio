import { it, expect } from "vitest";
import { KEY, load, save, type Save } from "../src/engine/save";
const data: Save = {
  ...load(null),
  mode: "classic",
  style: "starlight",
  bestScore: 600,
  bestWishScores: [100, 300, 200],
  totalFairiesCaught: 11,
  totalStarsSmashed: 4,
};
const memory = new Map<string, string>();
const storage = {
  getItem: (key: string) => memory.get(key) ?? null,
  setItem: (key: string, value: string) => memory.set(key, value),
};
it("round trips preferences and records with the versioned key", () => {
  memory.clear();
  expect(load(storage)).toEqual(load(null));
  save(data, storage);
  expect(memory.has("unicorn_dash_save_v2")).toBe(true);
  expect(load(storage)).toEqual(data);
});
it("ignores unavailable storage, invalid JSON and blocked writes", () => {
  const blocked = {
    getItem() {
      throw Error();
    },
    setItem() {
      throw Error();
    },
  };
  expect(load(blocked)).toEqual(load(null));
  expect(load()).toEqual(load(null));
  expect(() => save(data, blocked)).not.toThrow();
  for (const value of ["not json", "null", "[]", "42", "{}"]) {
    memory.set(KEY, value);
    expect(load(storage)).toEqual(load(null));
  }
});
it("preserves valid counters while rejecting malformed fields", () => {
  memory.set(
    KEY,
    JSON.stringify({
      ...data,
      style: "constructor",
      mode: "hard",
      bestScore: -1,
      bestWishScores: [1, 2, "3"],
      totalStarsSmashed: 1.1,
    }),
  );
  expect(load(storage)).toEqual({ ...load(null), totalFairiesCaught: 11 });
});
