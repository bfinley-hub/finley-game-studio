import { describe, expect, it } from "vitest";
import {
  FAMILIES,
  TRAIT_BY_ID,
  TRAIT_CATALOG,
  counterMultiplier,
  evaluateSynergies,
  starterLoadout,
} from "../src/data/traits";

describe("Expanded Personality Traits & Synergies", () => {
  it("has 20 distinct traits across 4 personality families", () => {
    expect(TRAIT_CATALOG.length).toBe(20);
    const ids = new Set(TRAIT_CATALOG.map((t) => t.id));
    expect(ids.size).toBe(20);
    for (const fam of Object.keys(FAMILIES)) {
      const count = TRAIT_CATALOG.filter((t) => t.family === fam).length;
      expect(count).toBe(5);
    }
  });

  it("enforces the 4-way counter loop cleanly", () => {
    expect(counterMultiplier("bulldozer", "tryhard")).toEqual({ mult: 1.45, relation: "counter" });
    expect(counterMultiplier("tryhard", "ghost")).toEqual({ mult: 1.45, relation: "counter" });
    expect(counterMultiplier("ghost", "manipulator")).toEqual({ mult: 1.45, relation: "counter" });
    expect(counterMultiplier("manipulator", "bulldozer")).toEqual({ mult: 1.45, relation: "counter" });

    expect(counterMultiplier("tryhard", "bulldozer")).toEqual({ mult: 0.72, relation: "blocked" });
    expect(counterMultiplier("bulldozer", "manipulator")).toEqual({ mult: 0.72, relation: "blocked" });
    expect(counterMultiplier("bulldozer", "bulldozer")).toEqual({ mult: 1.0, relation: "neutral" });
  });

  it("activates all 5 Synergy Combos accurately", () => {
    const sociopath = evaluateSynergies(["micromanager", "gaslighter"]);
    expect(sociopath.some((s) => s.id === "corporate_sociopath")).toBe(true);

    const slacker = evaluateSynergies(["quiet_quitter", "bathroom_hider"]);
    expect(slacker.some((s) => s.id === "unfireable_slacker")).toBe(true);

    const toxicPos = evaluateSynergies(["fake_empathy", "suck_up"]);
    expect(toxicPos.some((s) => s.id === "toxic_positivity")).toBe(true);

    const mainChar = evaluateSynergies(["credit_thief", "hostile_takeover"]);
    expect(mainChar.some((s) => s.id === "main_character")).toBe(true);

    const nightmare = evaluateSynergies([
      "micromanager",
      "gaslighter",
      "quiet_quitter",
      "suck_up",
    ]);
    expect(nightmare.some((s) => s.id === "hr_nightmare")).toBe(true);
    expect(nightmare.some((s) => s.id === "corporate_sociopath")).toBe(true);
    expect(nightmare.some((s) => s.id === "toxic_positivity")).toBe(true);
  });

  it("provides valid starter traits", () => {
    const starters = starterLoadout();
    expect(starters.length).toBe(2);
    for (const id of starters) {
      expect(TRAIT_BY_ID[id]).toBeDefined();
    }
  });
});
