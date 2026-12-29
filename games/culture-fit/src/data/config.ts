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
    name: "Alpha Sales Bro",
    hp: 96,
    ids: ["pitch", "close"],
    passive: "Always closing · +10% power",
  },
  I: {
    name: "Overcaffeinated Charmer",
    hp: 104,
    ids: ["buzz", "talk"],
    passive: "Tip jar · +20% salary",
  },
  S: {
    name: "Quiet Quitter",
    hp: 124,
    ids: ["nod", "pace"],
    passive: "Lunch nap · +10 recovery",
  },
  C: {
    name: "Spreadsheet Gremlin",
    hp: 108,
    ids: ["cell", "pivot"],
    passive: "Backup file · 12 opening shield",
  },
};
export const perks = [
  ["Fake Calendar Block", "Start with 18 shield"],
  ["Standing Desk", "+25 max credibility"],
  ["Wrinkled Polo Upgrade", "+12% power"],
  ["Golf Buddy with the CEO", "+25% power against bosses"],
  ["Noise-Canceling Headphones", "−20% incoming power"],
  ["Expense Account", "+30% salary"],
  ["Reply-All Shield", "Start with 25 shield"],
  ["LinkedIn Top Voice", "+50% clout"],
  ["Executive Espresso", "+50% first action power"],
  ["Offsite Retreat", "+20 recovery per win"],
  ["Office Plant", "+15 max credibility"],
  ["Mentorship Program", "+10% power"],
];
export const upgrades = [
  ["Tailored Polo", "+15 max credibility", 5, 25],
  ["Signing Bonus", "+$15 starting salary", 5, 20],
  ["Extra Loadout Slot", "+1 active slot", 2, 60],
  ["Dark Triad Seminars", "Unlock four rare Shadow traits", 1, 50],
  ["Teflon Reputation", "−15% HR Heat gain", 3, 35],
  [
    "Fast-Track Referral",
    "+20% salary and clout. Start at Tier 2 if desired.",
    3,
    55,
  ],
] as const;
