import { describe, expect, it } from "vitest";
import { getCounterType, getTypeEffectiveness } from "../src/data/disc.ts";
import { F500_RIVALS, MOVES, SPECIES } from "../src/data/roster.ts";
import {
  attemptRecruit,
  awardXpAndLevelUp,
  buyItem,
  calculateDamage,
  calculateRecruitChance,
  canChallengeEliteFour,
  createInitialSave,
  createUnit,
  foundCompany,
  getNextF500Rival,
  recordEliteFourVictory,
  recordF500Victory,
  recordGymVictory,
} from "../src/engine/battle.ts";

describe("DiSC 4-way Type Effectiveness Chart", () => {
  it("applies 2x Super Effective around D > S > C > I > D", () => {
    expect(getTypeEffectiveness("D", "S")).toBe(2);
    expect(getTypeEffectiveness("S", "C")).toBe(2);
    expect(getTypeEffectiveness("C", "I")).toBe(2);
    expect(getTypeEffectiveness("I", "D")).toBe(2);
  });

  it("applies 0.5x Not Very Effective in reverse", () => {
    expect(getTypeEffectiveness("S", "D")).toBe(0.5);
    expect(getTypeEffectiveness("C", "S")).toBe(0.5);
    expect(getTypeEffectiveness("I", "C")).toBe(0.5);
    expect(getTypeEffectiveness("D", "I")).toBe(0.5);
  });

  it("applies 1x for same and diagonal matchups", () => {
    expect(getTypeEffectiveness("D", "D")).toBe(1);
    expect(getTypeEffectiveness("D", "C")).toBe(1);
    expect(getTypeEffectiveness("I", "S")).toBe(1);
    expect(getCounterType("D")).toBe("I");
  });
});

describe("Battle Damage, Recruitment & 6-Slot Party", () => {
  it("deals significantly more damage on Super Effective hits than Weak hits", () => {
    const dUnit = createUnit("stubborn_intern", 10);
    const sTarget = createUnit("yes_man", 10);
    const iTarget = createUnit("schmoozer", 10);
    const rng = () => 0.5; // deterministic, no crit, no miss

    const superRes = calculateDamage(dUnit, sTarget, MOVES.interrupt, 0, 0, rng);
    const weakRes = calculateDamage(dUnit, iTarget, MOVES.interrupt, 0, 0, rng);
    expect(superRes.effectiveness).toBe(2);
    expect(weakRes.effectiveness).toBe(0.5);
    expect(superRes.damage).toBeGreaterThan(weakRes.damage * 2.5);
  });

  it("increases Offer Letter recruit probability when target HP is low and with Headhunter Letter", () => {
    const wild = createUnit("eager_bagger", 6);
    const fullOffer = calculateRecruitChance(wild, "offer_letter");
    wild.hp = 2;
    const lowOffer = calculateRecruitChance(wild, "offer_letter");
    const lowHeadhunter = calculateRecruitChance(wild, "headhunter");

    expect(lowOffer).toBeGreaterThan(fullOffer);
    expect(lowHeadhunter).toBeGreaterThanOrEqual(lowOffer);
  });

  it("recruits up to 6 employees in active party and overflows to HR bench", () => {
    const save = createInitialSave("stubborn_intern");
    save.bag.offer_letter = 10;

    for (let i = 0; i < 5; i++) {
      const target = createUnit("eager_bagger", 5);
      const res = attemptRecruit(save, target, "offer_letter", () => 0.01);
      expect(res.success).toBe(true);
      expect(res.destination).toBe("party");
    }
    expect(save.party.length).toBe(6);

    const seventh = createUnit("deli_gossip", 6);
    const overflow = attemptRecruit(save, seventh, "offer_letter", () => 0.01);
    expect(overflow.success).toBe(true);
    expect(overflow.destination).toBe("bench");
    expect(save.bench.length).toBe(1);
  });

  it("purchases items from Office Mart and deducts salary cash", () => {
    const save = createInitialSave("schmoozer");
    const beforeCash = save.cash;
    expect(buyItem(save, "offer_letter", 2)).toBe(true);
    expect(save.cash).toBe(beforeCash - 120);
    expect(save.bag.offer_letter).toBe(7);
  });
});

describe("XP, Leveling & Evolution", () => {
  it("levels up starter and triggers Evolution at Lv 10", () => {
    const starter = createUnit("stubborn_intern", 9);
    const res = awardXpAndLevelUp(starter, 800);
    expect(res.leveledUp).toBe(true);
    expect(starter.level).toBeGreaterThanOrEqual(10);
    expect(res.evolvedFrom).toBe("Stubborn Intern");
    expect(res.evolvedTo).toBe("Micromanager");
    expect(SPECIES[starter.speciesId].name).toBe("Micromanager");
  });
});

describe("Act 1 → Evil Mega-Corp Twist → Act 2 Fortune 500 Progression", () => {
  it("unlocks Elite Four after 4 Job Badges, awards Business Intelligence, founds Company, and climbs F500 #500 -> #1", () => {
    const save = createInitialSave("yes_man");
    expect(canChallengeEliteFour(save)).toBe(false);

    recordGymVictory(save, "rick");
    recordGymVictory(save, "freshmart");
    recordGymVictory(save, "boiler");
    expect(canChallengeEliteFour(save)).toBe(false);
    recordGymVictory(save, "apex");
    expect(canChallengeEliteFour(save)).toBe(true);

    // Beat Elite Four & CEO Sterling -> Business Intelligence Key Item
    recordEliteFourVictory(save);
    expect(save.eliteFourCleared).toBe(true);
    expect(save.hasBusinessIntelligence).toBe(true);
    expect(save.keyItems).toContain("business_intelligence");

    // Found Company
    foundCompany(save, "Finley Ventures");
    expect(save.companyName).toBe("Finley Ventures");
    expect(save.f500Rank).toBe(500);

    // Climb all Fortune 500 tiers to #1
    for (const rival of F500_RIVALS) {
      expect(getNextF500Rival(save)?.rank).toBe(rival.rank);
      recordF500Victory(save, rival.rank);
    }
    expect(save.f500Rank).toBe(1);
    expect(getNextF500Rival(save)).toBeNull();
  });
});
