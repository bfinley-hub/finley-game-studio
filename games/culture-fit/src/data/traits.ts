export type PersonalityFamily = "bulldozer" | "manipulator" | "ghost" | "tryhard";

export interface FamilyMeta {
  id: PersonalityFamily;
  name: string;
  short: string;
  color: string;
  bg: string;
  beats: PersonalityFamily;
  losesTo: PersonalityFamily;
  tagline: string;
}

export const FAMILIES: Record<PersonalityFamily, FamilyMeta> = {
  bulldozer: {
    id: "bulldozer",
    name: "Bulldozer",
    short: "BLD",
    color: "#ef4444",
    bg: "rgba(239, 68, 68, 0.18)",
    beats: "tryhard",
    losesTo: "manipulator",
    tagline: "Steamrolls Try-Hards, gets played by Manipulators",
  },
  manipulator: {
    id: "manipulator",
    name: "Manipulator",
    short: "MNP",
    color: "#a855f7",
    bg: "rgba(168, 85, 247, 0.18)",
    beats: "bulldozer",
    losesTo: "ghost",
    tagline: "Wrecks Bulldozers, gets ignored by Ghosts",
  },
  ghost: {
    id: "ghost",
    name: "Ghost",
    short: "GHO",
    color: "#14b8a6",
    bg: "rgba(20, 184, 166, 0.18)",
    beats: "manipulator",
    losesTo: "tryhard",
    tagline: "Dodges Manipulators, gets exposed by Try-Hards",
  },
  tryhard: {
    id: "tryhard",
    name: "Try-Hard",
    short: "TRY",
    color: "#f59e0b",
    bg: "rgba(245, 158, 11, 0.18)",
    beats: "ghost",
    losesTo: "bulldozer",
    tagline: "Exposes Ghosts, gets steamrolled by Bulldozers",
  },
};

export const FAMILY_ORDER: PersonalityFamily[] = [
  "bulldozer",
  "manipulator",
  "ghost",
  "tryhard",
];

export function counterMultiplier(
  attacker: PersonalityFamily,
  defender: PersonalityFamily,
): { mult: number; relation: "counter" | "blocked" | "neutral" } {
  if (FAMILIES[attacker].beats === defender) {
    return { mult: 1.45, relation: "counter" };
  }
  if (FAMILIES[attacker].losesTo === defender) {
    return { mult: 0.72, relation: "blocked" };
  }
  return { mult: 1.0, relation: "neutral" };
}

export interface TraitDef {
  id: string;
  name: string;
  family: PersonalityFamily;
  cost: number;
  power: number;
  cashBonus: number;
  allyBonus: number;
  heatDelta: number;
  undermineBonus: number;
  blurb: string;
  quip: string;
}

export const TRAIT_CATALOG: TraitDef[] = [
  // Bulldozer
  {
    id: "micromanager",
    name: "Micromanager",
    family: "bulldozer",
    cost: 45,
    power: 14,
    cashBonus: 12,
    allyBonus: -2,
    heatDelta: 3,
    undermineBonus: 2,
    blurb: "Hovers over shoulders with unsolicited 'quick tweaks'.",
    quip: "Just checking in on that thing I asked 4 mins ago.",
  },
  {
    id: "credit_thief",
    name: "Credit Thief",
    family: "bulldozer",
    cost: 60,
    power: 17,
    cashBonus: 28,
    allyBonus: -6,
    heatDelta: 6,
    undermineBonus: 1,
    blurb: "Repeats your idea louder and claims the raise.",
    quip: "Great point—I actually pitched that last quarter.",
  },
  {
    id: "loud_talker",
    name: "Loud Talker",
    family: "bulldozer",
    cost: 40,
    power: 13,
    cashBonus: 10,
    allyBonus: 0,
    heatDelta: 2,
    undermineBonus: 2,
    blurb: "Wins hallway debates strictly by decibel level.",
    quip: "LET'S TAKE THIS OFFLINE AT MAXIMUM VOLUME!",
  },
  {
    id: "alpha_interruptor",
    name: "Alpha Interruptor",
    family: "bulldozer",
    cost: 55,
    power: 16,
    cashBonus: 15,
    allyBonus: -3,
    heatDelta: 4,
    undermineBonus: 4,
    blurb: "Cuts off the boss mid-sentence to 'align stakeholders'.",
    quip: "Yeah yeah, piggybacking off my own point—",
  },
  {
    id: "hostile_takeover",
    name: "Hostile Takeover",
    family: "bulldozer",
    cost: 80,
    power: 22,
    cashBonus: 24,
    allyBonus: -4,
    heatDelta: 5,
    undermineBonus: 6,
    blurb: "Turns a 5-min standup into a palace coup.",
    quip: "I'm driving this meeting now. Sit down.",
  },

  // Manipulator
  {
    id: "gaslighter",
    name: "Gaslighter",
    family: "manipulator",
    cost: 55,
    power: 16,
    cashBonus: 16,
    allyBonus: 1,
    heatDelta: 3,
    undermineBonus: 5,
    blurb: "Convinces management the mistake was their idea.",
    quip: "You literally approved this in Slack last Tuesday.",
  },
  {
    id: "office_gossip",
    name: "Office Gossip",
    family: "manipulator",
    cost: 40,
    power: 13,
    cashBonus: 12,
    allyBonus: 6,
    heatDelta: 2,
    undermineBonus: 4,
    blurb: "Trades breakroom tea for instant alliances.",
    quip: "Don't tell anyone, but Rick's skimming the lotto.",
  },
  {
    id: "fake_empathy",
    name: "Fake Empathy",
    family: "manipulator",
    cost: 45,
    power: 14,
    cashBonus: 10,
    allyBonus: 9,
    heatDelta: -2,
    undermineBonus: 2,
    blurb: "Nods warmly while plotting their desk takeover.",
    quip: "Ugh, you work SO hard. Let me 'help' you.",
  },
  {
    id: "guilt_tripper",
    name: "Guilt Tripper",
    family: "manipulator",
    cost: 50,
    power: 15,
    cashBonus: 18,
    allyBonus: 3,
    heatDelta: 1,
    undermineBonus: 4,
    blurb: "Sighs audibly until someone else covers the shift.",
    quip: "No, it's fine, I'll just skip lunch again...",
  },
  {
    id: "passive_cc",
    name: "Passive-Aggressive CC",
    family: "manipulator",
    cost: 75,
    power: 21,
    cashBonus: 22,
    allyBonus: 2,
    heatDelta: 3,
    undermineBonus: 7,
    blurb: "CCs the VP with 'Just bubbling this up! 😊'",
    quip: "Per my last email (looping in leadership) 😊",
  },

  // Ghost
  {
    id: "quiet_quitter",
    name: "Quiet Quitter",
    family: "ghost",
    cost: 40,
    power: 13,
    cashBonus: 12,
    allyBonus: 5,
    heatDelta: -5,
    undermineBonus: 1,
    blurb: "Does the exact legal minimum with serene grace.",
    quip: "That's outside my scope. Clocking out at 5:00.",
  },
  {
    id: "weaponized_incomp",
    name: "Weaponized Incompetence",
    family: "ghost",
    cost: 50,
    power: 15,
    cashBonus: 14,
    allyBonus: 2,
    heatDelta: -4,
    undermineBonus: 3,
    blurb: "Botches the printer once; never asked again.",
    quip: "Oh no, I broke the spreadsheet again! Haha!",
  },
  {
    id: "bathroom_hider",
    name: "Bathroom Hider",
    family: "ghost",
    cost: 45,
    power: 14,
    cashBonus: 15,
    allyBonus: 1,
    heatDelta: -6,
    undermineBonus: 1,
    blurb: "Gets paid $14/hr to scroll memes in stall #2.",
    quip: "Boss makes a dollar, I make a dime...",
  },
  {
    id: "bad_wifi",
    name: '"Bad Wi-Fi"',
    family: "ghost",
    cost: 60,
    power: 17,
    cashBonus: 16,
    allyBonus: 3,
    heatDelta: -7,
    undermineBonus: 3,
    blurb: "Freezes face mid-sentence whenever assigned work.",
    quip: "You're breaking up—kzzzt—circle back Monday!",
  },
  {
    id: "calendar_blocker",
    name: "Calendar Blocker",
    family: "ghost",
    cost: 75,
    power: 20,
    cashBonus: 20,
    allyBonus: 4,
    heatDelta: -8,
    undermineBonus: 4,
    blurb: "Books 6 hours of 'Deep Focus Sync' with nobody.",
    quip: "Sorry, I'm double-booked in a Focus Block.",
  },

  // Try-Hard
  {
    id: "suck_up",
    name: "Suck-Up",
    family: "tryhard",
    cost: 40,
    power: 13,
    cashBonus: 14,
    allyBonus: 4,
    heatDelta: -4,
    undermineBonus: 1,
    blurb: "Laughs way too hard at the boss's terrible jokes.",
    quip: "HAHA! Classic Rick! Truly visionary leadership!",
  },
  {
    id: "reply_all",
    name: "Reply-All Warrior",
    family: "tryhard",
    cost: 50,
    power: 15,
    cashBonus: 16,
    allyBonus: -1,
    heatDelta: 1,
    undermineBonus: 3,
    blurb: "Replies 'Thanks!' to 200 people for visibility.",
    quip: "Replying all to say: GREAT synergy everyone!",
  },
  {
    id: "unpaid_overtime",
    name: "Unpaid Overtime",
    family: "tryhard",
    cost: 55,
    power: 17,
    cashBonus: 22,
    allyBonus: 2,
    heatDelta: -3,
    undermineBonus: 2,
    blurb: "Sends a 10:42 PM email so everyone feels guilty.",
    quip: "Just wrapping up a quick deck at 11 PM!",
  },
  {
    id: "policy_narc",
    name: "Policy Narc",
    family: "tryhard",
    cost: 60,
    power: 18,
    cashBonus: 16,
    allyBonus: -2,
    heatDelta: -2,
    undermineBonus: 5,
    blurb: "Cites Page 47 of the handbook to tank rivals.",
    quip: "Actually, section 4.2 forbids cooler snacks.",
  },
  {
    id: "color_spreadsheet",
    name: "Color-Coded Spreadsheet",
    family: "tryhard",
    cost: 75,
    power: 21,
    cashBonus: 25,
    allyBonus: 5,
    heatDelta: -4,
    undermineBonus: 5,
    blurb: "Dazzles executives with 14 conditional-format tabs.",
    quip: "Look at my pivot table! Look at the gradients!",
  },
];

export const TRAIT_BY_ID: Record<string, TraitDef> = Object.fromEntries(
  TRAIT_CATALOG.map((t) => [t.id, t]),
);

export interface SynergyBonus {
  id: string;
  name: string;
  description: string;
  badgeColor: string;
  cashMult?: number;
  credMult?: number;
  heatDodgeChance?: number;
  allyVoteBonus?: number;
  allyCredHeal?: number;
  bossPowerMult?: number;
  wildcardCash?: number;
  wildcardPowerMult?: number;
}

export function evaluateSynergies(equippedIds: string[]): SynergyBonus[] {
  const counts: Record<PersonalityFamily, number> = {
    bulldozer: 0,
    manipulator: 0,
    ghost: 0,
    tryhard: 0,
  };
  for (const id of equippedIds) {
    const t = TRAIT_BY_ID[id];
    if (t) counts[t.family]++;
  }

  const active: SynergyBonus[] = [];

  if (counts.bulldozer >= 1 && counts.manipulator >= 1) {
    active.push({
      id: "corporate_sociopath",
      name: "Corporate Sociopath",
      description: "+35% Cash & Credibility from clashes",
      badgeColor: "#f43f5e",
      cashMult: 1.35,
      credMult: 1.35,
    });
  }
  if (counts.ghost >= 2) {
    active.push({
      id: "unfireable_slacker",
      name: "Unfireable Slacker",
      description: "40% chance to dodge HR Heat & Boss Suspicion",
      badgeColor: "#14b8a6",
      heatDodgeChance: 0.4,
    });
  }
  if (counts.manipulator >= 1 && counts.tryhard >= 1) {
    active.push({
      id: "toxic_positivity",
      name: "Toxic Positivity",
      description: "Allies give 2x vote weight & +8 Credibility",
      badgeColor: "#eab308",
      allyVoteBonus: 1,
      allyCredHeal: 8,
    });
  }
  if (counts.bulldozer >= 2) {
    active.push({
      id: "main_character",
      name: "Main Character Energy",
      description: "+30% clash power in Milestone Showdowns",
      badgeColor: "#ef4444",
      bossPowerMult: 1.3,
    });
  }
  if (
    counts.bulldozer >= 1 &&
    counts.manipulator >= 1 &&
    counts.ghost >= 1 &&
    counts.tryhard >= 1
  ) {
    active.push({
      id: "hr_nightmare",
      name: "HR's Worst Nightmare",
      description: "Chaos wildcard: +$65 & +10% clash power every shift",
      badgeColor: "#c084fc",
      wildcardCash: 65,
      wildcardPowerMult: 1.1,
    });
  }

  return active;
}

export function starterLoadout(): string[] {
  return ["office_gossip", "quiet_quitter"];
}
