import type { Disc } from "./config";
export const companies = [
  "Pub-Mart · Grocery Store",
  "DialTone · Call Center",
  "Metricorp · Middle Management",
  "Summit · Executive / VP",
  "Wall Street · Boardroom",
];
export const wages = [12, 22, 45, 95, 250];
const roster: [string, Disc, string][] = [
  ["Bagger Screen", "S", "nod pace"],
  ["Deli Shift Lead", "I", "talk joke"],
  ["Assistant Store Manager", "D", "pitch close nod"],
  ["Headset QA Monitor", "C", "check cell"],
  ["Team Lead Chad", "D", "close talk"],
  ["Floor Operations Manager", "S", "pace wall pitch"],
  ["Passive-Aggressive PM", "C", "reply check"],
  ["Regional KPI Auditor", "C", "cell trap"],
  ["Director of Operations", "D", "push close micro"],
  ["VP of Synergy", "I", "syn joke gas"],
  ["Chief Compliance Officer", "C", "trap reply paper"],
  ["Golf-Course Dealbreaker", "D", "micro steal close"],
  ["Hedge Fund Associate", "D", "close take"],
  ["Managing Director Shark", "I", "buzz syn drop"],
  ["Wall Street CEO", "C", "audit take trap steal"],
];
export function opponent(index: number, pip = false) {
  const pos = Math.min(index, 14),
    group = Math.floor(pos / 3),
    extra = index - pos;
  const [name, type, ids]: [string, Disc, string] = pip
    ? ["VP of People & Compliance", "C", "reply micro cell"]
    : roster[pos];
  const hp = 48 + pos * 9 + group ** 2 * 3 + extra * 32 + (pip ? 26 : 0);
  return {
    name,
    type,
    hp,
    max: hp,
    group,
    boss: pip || pos % 3 === 2,
    pip,
    portrait: pip ? 15 : pos,
    power: 0.48 + pos * 0.034 + extra * 0.09 + (pip ? 0.08 : 0),
    items: ids.split(" ").map((id) => ({ id, level: 1 })),
  };
}
export const ladder = roster.map((_, i) => opponent(i));
