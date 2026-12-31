import type {
  BluffChoice,
  BluffResolution,
  DiscType,
  NpcState,
  PlayerState,
  PropKind,
} from "../types";

export interface DiscMeta {
  code: DiscType;
  name: string;
  color: string;
  softColor: string;
  coneRgb: string;
  shortRule: string;
  bluffLabel: string;
  counterTip: string;
}

export const DISC_META: Record<DiscType, DiscMeta> = {
  D: {
    code: "D",
    name: "Dominance",
    color: "#ef4444",
    softColor: "rgba(239, 68, 68, 0.22)",
    coneRgb: "239, 68, 68",
    shortRule: "Fast patrol, hates excuses. Bluff Bold or flash Exec Memo.",
    bluffLabel: "Bluff Bold",
    counterTip: "Match their energy — act like you own the place (or flash an Exec Memo).",
  },
  I: {
    code: "I",
    name: "Influence",
    color: "#f59e0b",
    softColor: "rgba(245, 158, 11, 0.22)",
    coneRgb: "245, 158, 11",
    shortRule: "Loves chatter. Lure with Gossip Decoy or Flatter them.",
    bluffLabel: "Flatter & Hype",
    counterTip: "Compliment them or drop a Gossip Decoy to pull them away.",
  },
  S: {
    code: "S",
    name: "Steadiness",
    color: "#22c55e",
    softColor: "rgba(34, 197, 94, 0.22)",
    coneRgb: "34, 197, 94",
    shortRule: "Loyal & calm. Give Coffee to make an Accomplice, or Empathize.",
    bluffLabel: "Warm Empathy",
    counterTip: "Ask about their weekend — or hand them Coffee so they vouch for you!",
  },
  C: {
    code: "C",
    name: "Conscientiousness",
    color: "#3b82f6",
    softColor: "rgba(59, 130, 246, 0.22)",
    coneRgb: "59, 130, 246",
    shortRule: "Sharpest cone. Audits paperwork — needs a Forged Form!",
    bluffLabel: "Cite Policy",
    counterTip: "Small talk fails! Flash a Forged Form, bring an S Ally, or stay unseen.",
  },
};

export const PROP_META: Record<PropKind, { label: string; short: string; icon: string }> = {
  coffee: { label: "Hot Coffee", short: "Coffee", icon: "☕" },
  forged_form: { label: "Forged Form 4B", short: "Form 4B", icon: "📄" },
  exec_memo: { label: "Exec Memo", short: "Exec Memo", icon: "📌" },
};

export const GOSSIP_LINES = [
  "\"Did you hear corporate is cutting the snack budget?!\"",
  "\"Psst—someone microwaved tilapia in the breakroom!\"",
  "\"Wait, is Rick actually selling the store?!\"",
  "\"I heard the VP forgot to mute on the all-hands!\"",
];

export const ACCOMPLICE_VOUCH_RANGE = 250;

export function findNearbyAccomplice(player: PlayerState, npcs: NpcState[], excludeId: string): NpcState | null {
  let best: NpcState | null = null;
  let bestDist = ACCOMPLICE_VOUCH_RANGE;
  for (const n of npcs) {
    if (n.def.id === excludeId || n.alertState !== "accomplice") continue;
    const d = Math.hypot(n.x - player.x, n.y - player.y);
    if (d <= bestDist) {
      bestDist = d;
      best = n;
    }
  }
  return best;
}

export function buildBluffChoices(
  npc: NpcState,
  player: PlayerState,
  npcs: NpcState[],
): BluffChoice[] {
  const choices: BluffChoice[] = [];

  // 1. Contextual Prop / Accomplice Vouch options first so they shine!
  if (npc.def.disc === "C" && player.props.forged_form > 0) {
    choices.push({
      id: "prop_forged_form",
      label: "Flash Forged Form 4B",
      tag: "PROP ✓",
      kind: "prop",
      prop: "forged_form",
    });
  }
  if (npc.def.disc === "D" && player.props.exec_memo > 0) {
    choices.push({
      id: "prop_exec_memo",
      label: "Flash Executive Memo",
      tag: "PROP ✓",
      kind: "prop",
      prop: "exec_memo",
    });
  }
  if (npc.def.disc === "S" && player.props.coffee > 0) {
    choices.push({
      id: "prop_coffee",
      label: "Hand Over Hot Coffee (Recruit Ally!)",
      tag: "ALLY ★",
      kind: "prop",
      prop: "coffee",
    });
  }

  const ally = findNearbyAccomplice(player, npcs, npc.def.id);
  if (ally && (npc.def.disc === "D" || npc.def.disc === "C" || npc.def.disc === "I")) {
    choices.push({
      id: "ally_vouch",
      label: `${ally.def.name} Vouches For You!`,
      tag: "ALLY ★",
      kind: "vouch",
      vouchNpcName: ally.def.name,
    });
  }

  // 2. Core DiSC verbal bluff options (always keep total choices crisp: 3-4 buttons)
  const verbalOptions: BluffChoice[] = [
    {
      id: "bluff_D",
      label: "\"Relax — I'm handling this from the top down.\"",
      tag: "D · BOLD",
      kind: "disc",
      disc: "D",
    },
    {
      id: "bluff_I",
      label: "\"Love your energy today! Quick vibe check?\"",
      tag: "I · FLATTER",
      kind: "disc",
      disc: "I",
    },
    {
      id: "bluff_S",
      label: "\"Sorry to interrupt — how's your week holding up?\"",
      tag: "S · EMPATHY",
      kind: "disc",
      disc: "S",
    },
    {
      id: "bluff_C",
      label: "\"Per Policy 4.2, I'm doing a routine spot-check.\"",
      tag: "C · POLICY",
      kind: "disc",
      disc: "C",
    },
  ];

  // Ensure the correct verbal DiSC is always included (for D/I/S), and keep total <= 4 buttons
  const remainingSlots = Math.max(2, 4 - choices.length);
  const prioritized = [
    ...verbalOptions.filter((v) => v.disc === npc.def.disc),
    ...verbalOptions.filter((v) => v.disc !== npc.def.disc),
  ];

  // Deterministic shuffle of the selected verbal options based on npc id length so the right answer isn't always slot 1
  const picked = prioritized.slice(0, remainingSlots);
  const seed = npc.def.name.charCodeAt(0) + Math.floor(player.x);
  picked.sort((a, b) => {
    const ka = (a.id.charCodeAt(6) * 31 + seed) % 17;
    const kb = (b.id.charCodeAt(6) * 31 + seed) % 17;
    return ka - kb;
  });

  return [...choices, ...picked];
}

export function resolveBluffChoice(
  npcDisc: DiscType,
  choice: BluffChoice,
): BluffResolution {
  // Accomplice Vouch always succeeds!
  if (choice.kind === "vouch") {
    return {
      success: true,
      exposedDelta: -5,
      npcReply: `"Oh, ${choice.vouchNpcName ?? "they"} signed off on you? Fine, carry on."`,
      summary: "Accomplice Vouch! -5% Exposed · 5.5s grace",
    };
  }

  // Prop counters
  if (choice.kind === "prop") {
    if (choice.prop === "forged_form" && npcDisc === "C") {
      return {
        success: true,
        exposedDelta: -10,
        npcReply: "\"Form 4B... initialed in blue ink?! Impressive. Proceed.\"",
        summary: "Audit Passed! -10% Exposed · 6s grace",
      };
    }
    if (choice.prop === "exec_memo" && npcDisc === "D") {
      return {
        success: true,
        exposedDelta: -10,
        npcReply: "\"Signed by upstairs? Say less. Don't waste my time.\"",
        summary: "Executive Override! -10% Exposed · 6s grace",
      };
    }
    if (choice.prop === "coffee" && npcDisc === "S") {
      return {
        success: true,
        exposedDelta: -10,
        npcReply: "\"You brought me fresh coffee?! I've got your back all shift!\"",
        summary: "Recruited Accomplice ★ · -10% Exposed",
        recruitedAccomplice: true,
      };
    }
  }

  // Verbal DiSC matrix
  const chosen = choice.disc;
  if (npcDisc === "D") {
    if (chosen === "D") {
      return {
        success: true,
        exposedDelta: -5,
        npcReply: "\"Ha! Finally someone with a spine around here. Carry on.\"",
        summary: "Bold Bluff worked on [D]! -5% Exposed",
      };
    }
    return {
      success: false,
      exposedDelta: 35,
      npcReply:
        chosen === "S"
          ? "\"Don't apologize, get moving! You look shady as hell.\""
          : "\"Cut the corporate fluff! I'm watching you.\"",
      summary: "Wrong read on [D]! +35% Exposed",
    };
  }

  if (npcDisc === "I") {
    if (chosen === "I") {
      return {
        success: true,
        exposedDelta: -5,
        npcReply: "\"OMG thank you!! Wait—have you seen my new podcast mic?!\"",
        summary: "Flattery worked on [I]! -5% Exposed",
      };
    }
    return {
      success: false,
      exposedDelta: 35,
      npcReply:
        chosen === "C"
          ? "\"Ugh, policy talk? You're killing the vibe. Suspicious!\""
          : "\"Whoa, chill out! Why are you acting so weird?\"",
      summary: "Wrong read on [I]! +35% Exposed",
    };
  }

  if (npcDisc === "S") {
    if (chosen === "S") {
      return {
        success: true,
        exposedDelta: -5,
        npcReply: "\"Aw, thanks for asking! Honestly I'm just glad it's almost Friday.\"",
        summary: "Empathy worked on [S]! -5% Exposed",
      };
    }
    return {
      success: false,
      exposedDelta: 35,
      npcReply:
        chosen === "D"
          ? "\"Whoa, no need to bark at me... I'm noting this down.\""
          : "\"Wait, that doesn't sound right. Are you supposed to be here?\"",
      summary: "Wrong read on [S]! +35% Exposed",
    };
  }

  // C — Conscientiousness: verbal bluffs ALWAYS fail! Must sneak, hide, vouch, or flash Forged Form!
  if (chosen === "C") {
    return {
      success: false,
      exposedDelta: 30,
      npcReply: "\"Policy 4.2 was repealed in 2024. Where is your Form 4B?!\"",
      summary: "[C] demands a Forged Form! +30% Exposed",
    };
  }
  return {
    success: false,
    exposedDelta: 35,
    npcReply: "\"Charm doesn't pass an audit. Show me Form 4B next time!\"",
    summary: "Verbal bluffs fail on [C]! +35% Exposed",
  };
}
