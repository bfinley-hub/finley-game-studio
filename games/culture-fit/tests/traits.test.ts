import { describe, expect, it } from "vitest";
import { activeSynergies, TRAITS } from "../src/data/traits";
import { resolveTriggerChain } from "../src/engine/triggerEngine";

describe("Trigger-Chain Personality Engine", () => {
  it("defines 16 trigger-chain traits across 4 families", () => {
    expect(TRAITS.length).toBe(16);
    const fams = new Set(TRAITS.map((t) => t.family));
    expect(fams.size).toBe(4);
  });

  it("chains Credit Thief -> Gaslighter -> Fake Empathy -> Toxic Positivity into CHAIN x4", () => {
    const res = resolveTriggerChain({
      initialEvent: "RITUAL_COWORKER_PRAISED",
      equipped: [
        { id: "credit_thief", level: 1 },
        { id: "gaslighter", level: 1 },
        { id: "fake_empathy", level: 1 },
        { id: "toxic_positivity", level: 1 },
      ],
      currentHeat: 20,
      currentOutput: 0,
      dayQuota: 120,
      currentCash: 60,
      coworkerRels: { darnell: 20, tammy: -10, vinnie: 5 },
      bossIds: ["rick"],
      targetCoworkerId: "tammy",
    });

    expect(res.maxChain).toBe(4);
    expect(res.steps.map((s) => s.traitId)).toEqual([
      "credit_thief",
      "gaslighter",
      "fake_empathy",
      "toxic_positivity",
    ]);
    expect(res.writtenUpCoworkerId).toBe("tammy");
    expect(res.totalOutput).toBeGreaterThan(100);
    expect(res.totalCash).toBeGreaterThanOrEqual(45);
    expect(res.activeSynergyIds).toContain("corporate_sociopath");
  });

  it("re-triggers leftmost trait when Reply-All Warrior fires on AUDIT", () => {
    const res = resolveTriggerChain({
      initialEvent: "RITUAL_AUDIT",
      equipped: [
        { id: "bus_thrower", level: 1 },
        { id: "reply_all_warrior", level: 1 },
      ],
      currentHeat: 35,
      currentOutput: 0,
      dayQuota: 150,
      currentCash: 50,
      coworkerRels: { darnell: 10, tammy: -15 },
      bossIds: ["rick"],
    });

    const names = res.steps.map((s) => s.traitName);
    expect(names).toContain("Reply-All Warrior");
    expect(names).toContain("Bus Thrower (2x)");
    expect(res.totalOutput).toBeGreaterThanOrEqual(100);
  });

  it("fires Unpaid Overtime on EOD_EVAL only when short of Quota and cash >= $25", () => {
    const shortRes = resolveTriggerChain({
      initialEvent: "EOD_EVAL",
      equipped: [{ id: "unpaid_overtime", level: 2 }],
      currentHeat: 20,
      currentOutput: 80,
      dayQuota: 120,
      currentCash: 40,
      coworkerRels: {},
      bossIds: [],
    });
    expect(shortRes.maxChain).toBe(1);
    expect(shortRes.totalOutput).toBeGreaterThanOrEqual(50);
    expect(shortRes.totalCash).toBe(-25);

    const metRes = resolveTriggerChain({
      initialEvent: "EOD_EVAL",
      equipped: [{ id: "unpaid_overtime", level: 2 }],
      currentHeat: 20,
      currentOutput: 130,
      dayQuota: 120,
      currentCash: 40,
      coworkerRels: {},
      bossIds: [],
    });
    expect(metRes.maxChain).toBe(0);
  });

  it("scales trait output cleanly from Lv 1 -> Lv 2 -> Lv 3 and activates synergies", () => {
    const lv1 = resolveTriggerChain({
      initialEvent: "RITUAL_BREAKROOM",
      equipped: [{ id: "paid_to_poop", level: 1 }],
      currentHeat: 10,
      currentOutput: 0,
      dayQuota: 90,
      currentCash: 50,
      coworkerRels: {},
      bossIds: [],
    });
    const lv3 = resolveTriggerChain({
      initialEvent: "RITUAL_BREAKROOM",
      equipped: [{ id: "paid_to_poop", level: 3 }],
      currentHeat: 10,
      currentOutput: 0,
      dayQuota: 90,
      currentCash: 50,
      coworkerRels: {},
      bossIds: [],
    });
    expect(lv3.totalOutput).toBe(lv1.totalOutput * 2);
    expect(lv3.totalCash).toBe(lv1.totalCash * 2);

    const syns = activeSynergies([
      { id: "beer_cooler_hideout", level: 1 },
      { id: "paid_to_poop", level: 1 },
      { id: "credit_thief", level: 1 },
      { id: "toxic_positivity", level: 1 },
    ]);
    const synIds = syns.map((s) => s.id);
    expect(synIds).toContain("unfireable_slacker");
    expect(synIds).toContain("toxic_positivity_syn");
  });
});
