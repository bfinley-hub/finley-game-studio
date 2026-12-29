export const GAME_TITLE = "Culture Fit";
export const SAVE_KEY = "culture_fit_save_v1";
export const types = ["D", "I", "S", "C"] as const;
export type Disc = (typeof types)[number];
export const names = {
  D: "Dominance",
  I: "Influence",
  S: "Steadiness",
  C: "Conscientiousness",
};
export const starters = {
  D: {
    name: "Human Caps Lock",
    hp: 96,
    ids: ["pitch", "close"],
    passive: "Outshout the mic · +10% power",
  },
  I: {
    name: "Unlicensed Bestie",
    hp: 104,
    ids: ["buzz", "talk"],
    passive: "Flirt with Payroll · +20% salary",
  },
  S: {
    name: "Emotional Support Coworker",
    hp: 124,
    ids: ["nod", "pace"],
    passive: "Cry on company time · +10 recovery",
  },
  C: {
    name: "Fun Fact Checker",
    hp: 108,
    ids: ["cell", "pivot"],
    passive: "Bring notarized snacks · 12 opening shield",
  },
};
export const perks = [
  ["Fake Dentist Every Tuesday", "Start with 18 shield"],
  ["Desk Tall Enough to Loom", "+25 max credibility"],
  ["Polo with Both Buttons", "+12% power"],
  ["Let the CEO Win at Golf", "+25% power against bosses"],
  ["Headphones with No Music", "−20% incoming power"],
  ["Expense Your Commute Home", "+30% salary"],
  ["BCC Your Lawyer", "Start with 25 shield"],
  ["Post a Crying Headshot", "+50% clout"],
  ["Chew the Espresso Beans", "+50% first action power"],
  ["Cancel the Trust Fall", "+20 recovery per win"],
  ["Fern That Listens", "+15 max credibility"],
  ["Correct Your Mentor", "+10% power"],
];
export const upgrades = [
  ["Mom Irons the Collar", "+15 max credibility", 5, 25],
  ["Cash in a Birthday Card", "+$15 starting salary", 5, 20],
  ["Second Personality Pocket", "+1 active slot", 2, 60],
  ["Group Therapy for Villains", "Unlock four rare Shadow traits", 1, 50],
  ["Brenda Owes Mom a Favor", "−15% HR Heat gain", 3, 35],
  [
    "Uncle on the Board",
    "+20% salary and clout. Start at Tier 2 if desired.",
    3,
    55,
  ],
] as const;
