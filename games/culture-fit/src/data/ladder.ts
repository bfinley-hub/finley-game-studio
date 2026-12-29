import type { Disc } from "./config";
export const companies = [
  "Pub-Mart · Grocery Store",
  "DialTone · Call Center",
  "Metricorp · Middle Management",
  "Summit · Executive / VP",
  "Wall Street · Boardroom",
];
export const wages = [12, 22, 45, 95, 250];
type Rival = [string, Disc, string, string, string, string];
const roster: Rival[] = [
  [
    "Benny",
    "S",
    "nod pace",
    "Bagging diplomat",
    "Paper or plastic? Sorry. That got intense.",
    "I double-bagged your feelings.",
  ],
  [
    "Marcy",
    "I",
    "talk joke",
    "Deli social chair",
    "I named a ham after you! Come meet him!",
    "Everybody say headcheese!",
  ],
  [
    "Dale",
    "D",
    "pitch close nod",
    "Assistant manager",
    "I own 47 lanyards. How many keys did they trust YOU with?",
    "I said FACE the beans!",
  ],
  [
    "Tina",
    "C",
    "check cell",
    "Headset hall monitor",
    "I heard you smile for three of the four required seconds.",
    "That sigh counts as hold time.",
  ],
  [
    "Brock",
    "D",
    "close talk",
    "Hang-up coach",
    "I closed a mortgage on a wrong number. Your turn.",
    "Sell them the dial tone!",
  ],
  [
    "Nan",
    "S",
    "pace wall pitch",
    "Escalation sponge",
    "I’ve been on mute since Easter. Please don’t make me pick which one.",
    "I’ll take the blame on line two.",
  ],
  [
    "Ed",
    "C",
    "reply check",
    "Project panic manager",
    "Your status is green. Your face is amber. Reconcile.",
    "Who moved my deadline by a pixel?",
  ],
  [
    "Len",
    "C",
    "cell trap",
    "Regional decimal inspector",
    "I weigh the toner before and after you print.",
    "That comma cost us a cent.",
  ],
  [
    "Vince",
    "D",
    "push close micro",
    "Director of interruptions",
    "I finished your sentence in the parking lot. You resign.",
    "I need yesterday by noon!",
  ],
  [
    "Kiki",
    "I",
    "syn joke gas",
    "VP of forced fun",
    "I put your divorce in Two Truths and a Lie. Act surprised!",
    "Quick hug before the subpoena?",
  ],
  [
    "Dot",
    "C",
    "trap reply paper",
    "Chief fine print officer",
    "You clicked Agree in 2011. I’ve waited a long time for this.",
    "That wink is legally binding.",
  ],
  [
    "Chip",
    "D",
    "micro steal close",
    "Chairman of the back nine",
    "I laid off my caddie on six. Carry these.",
    "Concede the putt AND the company!",
  ],
  [
    "Chad III",
    "D",
    "close take",
    "Managing director",
    "My dad invented the 2008 bailout. What does yours even do?",
    "Dad! Buy this guy!",
  ],
  [
    "Finn",
    "I",
    "buzz syn drop",
    "Investor relations shark",
    "I smell blood! Is it yours? We should get lunch!",
    "You had me at liquidate!",
  ],
  [
    "Reginald",
    "C",
    "audit take trap steal",
    "CEO by hereditary rounding",
    "My trust fund tracks every dime. You’re a rounding error with shoes.",
    "I depreciated your chair mid-sit.",
  ],
];
const inquisitor: Rival = [
  "Brenda",
  "C",
  "reply micro cell",
  "HR Inquisitor · Compliance",
  "This is a safe space. Sign this. Great, now it’s evidence.",
  "Blink once to waive your rights.",
];
export function opponent(index: number, pip = false) {
  const pos = Math.min(index, 14),
    group = Math.floor(pos / 3),
    extra = index - pos;
  const [name, type, ids, role, taunt, quip] = pip ? inquisitor : roster[pos];
  const hp = 48 + pos * 9 + group ** 2 * 3 + extra * 32 + (pip ? 26 : 0);
  return {
    name,
    role,
    taunt,
    quip,
    art: pip ? 15 : pos,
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
