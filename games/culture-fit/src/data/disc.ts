import type { DiscType } from "../types.ts";

export interface DiscMeta {
  type: DiscType;
  name: string;
  short: string;
  color: string;
  bg: string;
  beats: DiscType;
  weakTo: DiscType;
  motto: string;
}

export const DISC_META: Record<DiscType, DiscMeta> = {
  D: {
    type: "D",
    name: "Dominance",
    short: "Bulldozer",
    color: "#ef4444",
    bg: "#7f1d1d",
    beats: "S",
    weakTo: "I",
    motto: "Steamrolls conflict-avoiders",
  },
  S: {
    type: "S",
    name: "Steadiness",
    short: "Anchor",
    color: "#22c55e",
    bg: "#14532d",
    beats: "C",
    weakTo: "D",
    motto: "Patiently outlasts nitpickers",
  },
  C: {
    type: "C",
    name: "Conscientiousness",
    short: "Auditor",
    color: "#3b82f6",
    bg: "#1e3a8a",
    beats: "I",
    weakTo: "S",
    motto: "Fact-checks smooth-talkers",
  },
  I: {
    type: "I",
    name: "Influence",
    short: "Schmoozer",
    color: "#f59e0b",
    bg: "#78350f",
    beats: "D",
    weakTo: "C",
    motto: "Charms & manipulates bulldozers",
  },
};

export const DISC_TYPES: DiscType[] = ["D", "I", "S", "C"];

/**
 * 4-way DiSC effectiveness loop:
 * D > S (2x), S > C (2x), C > I (2x), I > D (2x)
 * Reverse matchups = 0.5x; same or diagonal = 1x.
 */
export function getTypeEffectiveness(moveType: DiscType, defenderType: DiscType): number {
  if (DISC_META[moveType].beats === defenderType) return 2;
  if (DISC_META[defenderType].beats === moveType) return 0.5;
  return 1;
}

export function getCounterType(targetType: DiscType): DiscType {
  return DISC_META[targetType].weakTo;
}
