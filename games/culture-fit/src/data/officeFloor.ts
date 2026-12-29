import type { Disc } from "./config";

export const milestones: Record<number, string> = {
  3: "Backstabbed Rival",
  6: "Undermined Boss",
  9: "HR Tribal Council",
  12: "Boardroom Coup",
};
export const officeName = (tier: number) =>
  tier === 1
    ? "Regional Branch"
    : tier === 2
      ? "Corporate HQ"
      : "Wall Street Floor";
export const actions = {
  charm: {
    name: "Charm",
    label: "Build Alliance",
    win: 45,
    loss: -15,
    heat: 0,
    lossHeat: 0,
    cost: 20,
    pay: 1,
  },
  backstab: {
    name: "Backstab",
    label: "Steal Credit",
    win: -65,
    loss: -35,
    heat: 20,
    lossHeat: 15,
    cost: 35,
    pay: 2.2,
  },
  undermine: {
    name: "Undermine",
    label: "Gossip Scheme",
    win: -20,
    loss: -25,
    heat: 10,
    lossHeat: 10,
    cost: 25,
    pay: 1.3,
  },
};
export type Action = keyof typeof actions;
export function status(r: number) {
  return r >= 40
    ? "ally"
    : r >= -19
      ? "neutral"
      : r >= -59
        ? "suspicious"
        : "vendetta";
}
export const vote = (r: number) =>
  r >= 20 ? "KEEP" : r <= -20 ? "FIRE" : "UNDECIDED";
export function loadout(ids: string, week: number, tier: number) {
  const level = week + 2 * Math.min(3, tier - 1);
  return ids
    .split(" ")
    .map((id, i) => ({
      id,
      level: 1 + Number(level >= 7 + i * 2) + Number(level >= 13 + i * 2),
    }));
}
export function officeFloor(week = 1, tier = 1) {
  function desk(
    id: string,
    name: string,
    role: string,
    type: Disc,
    spriteIndex: number,
    relationship: number,
    ids: string,
    allyPerk: "shield" | "power" | "weaken",
    quip: string,
    grudgeQuip: string,
  ) {
    return {
      id,
      name,
      role,
      type,
      spriteIndex,
      relationship,
      items: loadout(ids, week, tier),
      allyPerk,
      quip,
      grudgeQuip,
    };
  }
  return [
    desk(
      "benny",
      "Benny",
      "Over-Polite Ops Lead",
      "S",
      0,
      5,
      "nod pace",
      "shield",
      "Sorry, is this my desk?",
      "Sorry, that was MY deck!",
    ),
    desk(
      "tina",
      "Tina",
      "42-Tab Compliance Auditor",
      "C",
      3,
      -3,
      "cell check",
      "weaken",
      "Tab 43 is classified.",
      "I have your edit history!",
    ),
    desk(
      "trevor",
      "Trevor",
      "Unprepared Hype Marketer",
      "I",
      1,
      4,
      "talk joke",
      "power",
      "Is the deck due today?",
      "You stole my launch dance!",
    ),
    desk(
      "dale",
      "Dale",
      "Lanyard-Hoarding Shift Boss",
      "D",
      2,
      -5,
      "pitch close",
      "shield",
      "My badge has a badge.",
      "You went over my lanyard?!",
    ),
    desk(
      "priya",
      "Priya",
      "Sharp Data Analyst",
      "C",
      7,
      0,
      "pivot cell",
      "power",
      "The pie chart is a donut.",
      "You cropped out my name!",
    ),
    desk(
      "marcus",
      "Marcus",
      "Coffee-Machine Gossip",
      "I",
      5,
      3,
      "joke talk",
      "shield",
      "Decaf or confidential?",
      "You leaked my leak!",
    ),
    desk(
      "vance",
      "VP Vance",
      "Corner-Office Executive",
      "D",
      11,
      -4,
      "close veto",
      "weaken",
      "I own the view.",
      "My parking spot? Really?!",
    ),
  ];
}
export const perkText = {
  shield: "+12 Shield",
  power: "+10% Power",
  weaken: "−10% Enemy Power",
};
