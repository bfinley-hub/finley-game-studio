export type PersonalityFamily = "ghost" | "sociopath" | "narc" | "chaos";

export type TriggerEventType =
  | "RITUAL_HUDDLE"
  | "RITUAL_MEETING"
  | "RITUAL_BOSS_CHECK"
  | "RITUAL_WORK_DUMP"
  | "RITUAL_COWORKER_PRAISED"
  | "RITUAL_COWORKER_SLACKING"
  | "RITUAL_BREAKROOM"
  | "RITUAL_AUDIT"
  | "HEAT_SPIKE"
  | "COWORKER_WRITTEN_UP"
  | "LUNCH_PAYOFF"
  | "BOSS_SHOWDOWN"
  | "EOD_EVAL"
  | "CHAIN_X2";

export interface FamilyDef {
  id: PersonalityFamily;
  name: string;
  shortName: string;
  icon: string;
  color: string;
  tagline: string;
}

export const FAMILIES: Record<PersonalityFamily, FamilyDef> = {
  ghost: {
    id: "ghost",
    name: "Ghost / Slacker",
    shortName: "GHOST",
    icon: "👻",
    color: "#14b8a6",
    tagline: "Hide in the cooler, bounce tasks, get paid to vanish",
  },
  sociopath: {
    id: "sociopath",
    name: "Corporate Sociopath",
    shortName: "SOCIOPATH",
    icon: "🦈",
    color: "#ef4444",
    tagline: "Steal credit, gaslight Heat onto rivals, profit from write-ups",
  },
  narc: {
    id: "narc",
    name: "Suck-Up / Narc",
    shortName: "NARC",
    icon: "📎",
    color: "#f59e0b",
    tagline: "CC the boss, double-fire traits on audits, buy overtime saves",
  },
  chaos: {
    id: "chaos",
    name: "Office Chaos",
    shortName: "CHAOS",
    icon: "🔥",
    color: "#a855f7",
    tagline: "Spark rumors, snowball CHAIN x2+ combos, farm scapegoats",
  },
};

export interface TraitDef {
  id: string;
  name: string;
  family: PersonalityFamily;
  cost: number;
  triggers: TriggerEventType[];
  triggerLabel: string;
  effectText: string;
  quip: string;
  emits?: TriggerEventType;
}

export interface EquippedTrait {
  id: string;
  level: 1 | 2 | 3;
}

export const LEVEL_MULT: Record<1 | 2 | 3, number> = {
  1: 1,
  2: 1.45,
  3: 2.0,
};

export const TRAITS: TraitDef[] = [
  // GHOST / SLACKER
  {
    id: "beer_cooler_hideout",
    name: "Beer Cooler Hideout",
    family: "ghost",
    cost: 55,
    triggers: ["RITUAL_BOSS_CHECK", "RITUAL_MEETING"],
    triggerLabel: "ON BOSS CHECK / MEETING",
    effectText: "Duck to Cooler/Breakroom: -8 Heat, +12 Out, +$12 → emits Breakroom",
    quip: "Just checking the keg temp, boss!",
    emits: "RITUAL_BREAKROOM",
  },
  {
    id: "weaponized_incompetence",
    name: "Weaponized Incompetence",
    family: "ghost",
    cost: 65,
    triggers: ["RITUAL_WORK_DUMP"],
    triggerLabel: "ON WORK DUMP",
    effectText: "Bounce task to coworker: +22 Out, -12 their mood → emits Slacking",
    quip: "Ooh, you're just SO much better at Excel!",
    emits: "RITUAL_COWORKER_SLACKING",
  },
  {
    id: "fake_calendar_block",
    name: "Fake Calendar Block",
    family: "ghost",
    cost: 60,
    triggers: ["RITUAL_MEETING", "RITUAL_HUDDLE"],
    triggerLabel: "ON MEETING / HUDDLE",
    effectText: "Skip meeting penalty: +18 Out, -8 Heat",
    quip: "Sorry, booked solid with 'Deep Focus'!",
  },
  {
    id: "paid_to_poop",
    name: "Paid to Poop",
    family: "ghost",
    cost: 55,
    triggers: ["RITUAL_BREAKROOM"],
    triggerLabel: "ON BREAKROOM / COOLER",
    effectText: "+$22 Cash & +15 Out on company time",
    quip: "Boss makes a dollar, I make a dime.",
  },

  // CORPORATE SOCIOPATH
  {
    id: "credit_thief",
    name: "Credit Thief",
    family: "sociopath",
    cost: 75,
    triggers: ["RITUAL_COWORKER_PRAISED"],
    triggerLabel: "ON COWORKER PRAISED",
    effectText: "Steal spotlight: +32 Out, +$25, +14 Heat → emits HEAT SPIKE",
    quip: "Actually, I spearheaded that deck!",
    emits: "HEAT_SPIKE",
  },
  {
    id: "gaslighter",
    name: "Gaslighter",
    family: "sociopath",
    cost: 80,
    triggers: ["HEAT_SPIKE"],
    triggerLabel: "ON HEAT SPIKE",
    effectText: "Deflect -12 Heat onto lowest-favor coworker → THEY get written up!",
    quip: "Pretty sure that was their shift, not mine.",
    emits: "COWORKER_WRITTEN_UP",
  },
  {
    id: "fake_empathy",
    name: "Fake Empathy",
    family: "sociopath",
    cost: 70,
    triggers: ["COWORKER_WRITTEN_UP"],
    triggerLabel: "ON COWORKER WRITTEN UP",
    effectText: "Play the grieving angel: +35 Out, -6 Heat, +$20",
    quip: "Sending thoughts & synergy during this tough time.",
  },
  {
    id: "bus_thrower",
    name: "Bus Thrower",
    family: "sociopath",
    cost: 85,
    triggers: ["RITUAL_AUDIT", "BOSS_SHOWDOWN"],
    triggerLabel: "ON AUDIT / BOSS SHOWDOWN",
    effectText: "Sacrifice rival favor: +45 Out, -15 Heat → emits Written Up",
    quip: "I documented every mistake they made!",
    emits: "COWORKER_WRITTEN_UP",
  },

  // SUCK-UP / NARC
  {
    id: "cc_the_boss",
    name: "CC The Boss",
    family: "narc",
    cost: 65,
    triggers: ["RITUAL_COWORKER_SLACKING"],
    triggerLabel: "ON COWORKER SLACKING",
    effectText: "Snitch politely: +26 Out, +$15, -10 Ally mood",
    quip: "Looping leadership in for visibility!",
  },
  {
    id: "reply_all_warrior",
    name: "Reply-All Warrior",
    family: "narc",
    cost: 85,
    triggers: ["RITUAL_AUDIT", "RITUAL_MEETING"],
    triggerLabel: "ON AUDIT / MEETING",
    effectText: "+12 Out & RE-TRIGGER your leftmost trait a second time!",
    quip: "Replying all so everyone sees my hustle!",
  },
  {
    id: "policy_narc",
    name: "Policy Narc",
    family: "narc",
    cost: 60,
    triggers: ["RITUAL_BREAKROOM", "RITUAL_HUDDLE"],
    triggerLabel: "ON BREAKROOM / HUDDLE",
    effectText: "+22 Out, +$20, +6 Heat (emits HEAT SPIKE if Heat ≥ 55)",
    quip: "Handbook Section 4.2 forbids microwaved fish!",
  },
  {
    id: "unpaid_overtime",
    name: "Unpaid Overtime",
    family: "narc",
    cost: 70,
    triggers: ["EOD_EVAL"],
    triggerLabel: "ON EOD QUOTA CHECK",
    effectText: "If short of Quota, spend $25 for emergency +38 Out",
    quip: "I'll stay till midnight for the family!",
  },

  // OFFICE CHAOS
  {
    id: "water_cooler_rumor",
    name: "Water Cooler Rumor",
    family: "chaos",
    cost: 65,
    triggers: ["RITUAL_BREAKROOM"],
    triggerLabel: "ON BREAKROOM / COOLER",
    effectText: "Pit coworkers against each other: +20 Out → emits Slacking",
    quip: "You didn't hear it from me, but...",
    emits: "RITUAL_COWORKER_SLACKING",
  },
  {
    id: "toxic_positivity",
    name: "Toxic Positivity",
    family: "chaos",
    cost: 75,
    triggers: ["CHAIN_X2"],
    triggerLabel: "ON ANY CHAIN x2+",
    effectText: "Snowball combos: +18 Out & -8 Heat!",
    quip: "Love this chaotic energy for us!! ✨",
  },
  {
    id: "passive_aggressive_smile",
    name: "Passive-Aggressive Smile",
    family: "chaos",
    cost: 60,
    triggers: ["HEAT_SPIKE"],
    triggerLabel: "ON HEAT SPIKE",
    effectText: "Per my last email: +$22 Cash & +12 Out",
    quip: "Per my last email, hope this helps 🙂",
  },
  {
    id: "scapegoat_magnet",
    name: "Scapegoat Magnet",
    family: "chaos",
    cost: 80,
    triggers: ["COWORKER_WRITTEN_UP"],
    triggerLabel: "ON COWORKER WRITTEN UP",
    effectText: "+$35 Cash & restore +1 Shift Interrupt!",
    quip: "Better them than me! Next round's on me!",
  },
];

export const TRAIT_MAP: Record<string, TraitDef> = Object.fromEntries(
  TRAITS.map((t) => [t.id, t]),
);

export interface SynergyDef {
  id: string;
  name: string;
  icon: string;
  requirement: string;
  bonusText: string;
  check: (equipped: EquippedTrait[]) => boolean;
}

export const SYNERGIES: SynergyDef[] = [
  {
    id: "corporate_sociopath",
    name: "Corporate Sociopath",
    icon: "🦈",
    requirement: "2+ Sociopath traits",
    bonusText: "+8 Out on every Heat Spike / Written Up step",
    check: (eq) => eq.filter((t) => TRAIT_MAP[t.id]?.family === "sociopath").length >= 2,
  },
  {
    id: "unfireable_slacker",
    name: "Unfireable Slacker",
    icon: "👻",
    requirement: "2+ Ghost traits",
    bonusText: "-4 Heat & +$6 whenever a Ghost trait fires",
    check: (eq) => eq.filter((t) => TRAIT_MAP[t.id]?.family === "ghost").length >= 2,
  },
  {
    id: "reply_all_menace",
    name: "Reply-All Menace",
    icon: "📎",
    requirement: "2+ Narc traits",
    bonusText: "+10 Out on every Audit or Meeting trigger",
    check: (eq) => eq.filter((t) => TRAIT_MAP[t.id]?.family === "narc").length >= 2,
  },
  {
    id: "chaos_agent",
    name: "Chaos Agent",
    icon: "🔥",
    requirement: "2+ Chaos traits",
    bonusText: "+12 Out & +$8 whenever you hit CHAIN x2+",
    check: (eq) => eq.filter((t) => TRAIT_MAP[t.id]?.family === "chaos").length >= 2,
  },
  {
    id: "toxic_positivity_syn",
    name: "Culture Fit Unicorn",
    icon: "🦄",
    requirement: "3+ different families",
    bonusText: "+6 Out & -3 Heat on every ritual",
    check: (eq) => new Set(eq.map((t) => TRAIT_MAP[t.id]?.family).filter(Boolean)).size >= 3,
  },
];

export function activeSynergies(equipped: EquippedTrait[]): SynergyDef[] {
  return SYNERGIES.filter((s) => s.check(equipped));
}

export interface OfficeItemDef {
  id: "donut_box" | "glitter_spreadsheet" | "fake_doctors_note";
  name: string;
  icon: string;
  cost: number;
  desc: string;
}

export const OFFICE_ITEMS: OfficeItemDef[] = [
  {
    id: "donut_box",
    name: "Donut Box Bribe",
    icon: "🍩",
    cost: 45,
    desc: "Immediately -25 Heat & +8 mood with all coworkers",
  },
  {
    id: "glitter_spreadsheet",
    name: "Glitter Spreadsheet",
    icon: "📊",
    cost: 50,
    desc: "Start today with +30 Output already banked",
  },
  {
    id: "fake_doctors_note",
    name: "Fake Doctor's Note",
    icon: "🩺",
    cost: 40,
    desc: "Auto-dodge the next Boss Check or Audit Heat hit (+10 Out)",
  },
];

export function scaleVal(base: number, level: 1 | 2 | 3): number {
  return Math.round(base * LEVEL_MULT[level]);
}
