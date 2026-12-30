import {
  activeSynergies,
  scaleVal,
  TRAIT_MAP,
  type EquippedTrait,
  type PersonalityFamily,
  type TriggerEventType,
} from "../data/traits";

export interface ChainStep {
  stepIndex: number;
  traitId: string;
  traitName: string;
  family: PersonalityFamily;
  level: 1 | 2 | 3;
  trigger: TriggerEventType;
  outputDelta: number;
  cashDelta: number;
  heatDelta: number;
  relDeltas: Record<string, number>;
  interruptDelta: number;
  duckToCooler: boolean;
  scapegoatId?: string;
  quip: string;
  summary: string;
}

export interface TriggerContext {
  initialEvent: TriggerEventType;
  equipped: EquippedTrait[];
  currentHeat: number;
  currentOutput: number;
  dayQuota: number;
  currentCash: number;
  coworkerRels: Record<string, number>;
  bossIds: string[];
  targetCoworkerId?: string;
}

export interface ChainResolution {
  steps: ChainStep[];
  maxChain: number;
  totalOutput: number;
  totalCash: number;
  totalHeat: number;
  totalInterrupts: number;
  relDeltas: Record<string, number>;
  activeSynergyIds: string[];
  duckToCooler: boolean;
  writtenUpCoworkerId?: string;
}

function lowestFavorCoworker(
  rels: Record<string, number>,
  bossIds: string[],
  fallback?: string,
): string | undefined {
  const candidates = Object.entries(rels).filter(([id]) => !bossIds.includes(id));
  if (candidates.length === 0) return fallback;
  candidates.sort((a, b) => a[1] - b[1]);
  return candidates[0][0];
}

function addRel(map: Record<string, number>, id: string | undefined, delta: number): void {
  if (!id || delta === 0) return;
  map[id] = (map[id] ?? 0) + delta;
}

const MAX_CHAIN_STEPS = 10;

export function resolveTriggerChain(ctx: TriggerContext): ChainResolution {
  const synergies = activeSynergies(ctx.equipped);
  const synIds = new Set(synergies.map((s) => s.id));

  const queue: TriggerEventType[] = [ctx.initialEvent];
  const steps: ChainStep[] = [];
  const totalRelDeltas: Record<string, number> = {};

  let totalOutput = 0;
  let totalCash = 0;
  let totalHeat = 0;
  let totalInterrupts = 0;
  let duckToCooler = false;
  let writtenUpCoworkerId: string | undefined;
  let simHeat = ctx.currentHeat;
  let simOutput = ctx.currentOutput;
  let simCash = ctx.currentCash;
  let chainX2Emitted = false;

  // Track (traitId + trigger) executions in this chain to prevent infinite loops
  // while still allowing Reply-All Warrior to explicitly re-fire the leftmost trait.
  const firedKeys = new Set<string>();

  const executeTrait = (
    eq: EquippedTrait,
    trigger: TriggerEventType,
    isReplay = false,
  ): void => {
    if (steps.length >= MAX_CHAIN_STEPS) return;
    const def = TRAIT_MAP[eq.id];
    if (!def) return;

    let out = 0;
    let cash = 0;
    let heat = 0;
    let interrupt = 0;
    let duck = false;
    let scapegoat: string | undefined;
    const rels: Record<string, number> = {};
    let emitted: TriggerEventType | undefined;
    let summary = "";

    const lv = eq.level;

    switch (def.id) {
      case "beer_cooler_hideout":
        out = scaleVal(12, lv);
        cash = scaleVal(12, lv);
        heat = -scaleVal(8, lv);
        duck = true;
        emitted = "RITUAL_BREAKROOM";
        summary = `Duck to Cooler: +${out} Out, +$${cash}, ${heat} Heat`;
        break;

      case "weaponized_incompetence": {
        out = scaleVal(22, lv);
        const target = ctx.targetCoworkerId ?? lowestFavorCoworker(ctx.coworkerRels, ctx.bossIds);
        addRel(rels, target, -12);
        emitted = "RITUAL_COWORKER_SLACKING";
        summary = `Bounced work: +${out} Out → coworker slacking`;
        break;
      }

      case "fake_calendar_block":
        out = scaleVal(18, lv);
        heat = -scaleVal(8, lv);
        summary = `Fake Calendar Block: +${out} Out, ${heat} Heat`;
        break;

      case "paid_to_poop":
        out = scaleVal(15, lv);
        cash = scaleVal(22, lv);
        summary = `Paid to Poop: +${out} Out, +$${cash}`;
        break;

      case "credit_thief":
        out = scaleVal(32, lv);
        cash = scaleVal(25, lv);
        heat = 14;
        addRel(rels, ctx.targetCoworkerId, -14);
        emitted = "HEAT_SPIKE";
        summary = `Stole credit: +${out} Out, +$${cash}, +${heat} Heat!`;
        break;

      case "gaslighter": {
        heat = -scaleVal(12, lv);
        out = scaleVal(8, lv);
        scapegoat = lowestFavorCoworker(ctx.coworkerRels, ctx.bossIds, ctx.targetCoworkerId);
        addRel(rels, scapegoat, -15);
        emitted = "COWORKER_WRITTEN_UP";
        summary = `Gaslit ${scapegoat ?? "rival"}: ${heat} Heat, THEY got written up!`;
        break;
      }

      case "fake_empathy":
        out = scaleVal(35, lv);
        heat = -scaleVal(6, lv);
        cash = scaleVal(20, lv);
        summary = `Fake Empathy: +${out} Out, +$${cash}, ${heat} Heat`;
        break;

      case "bus_thrower": {
        out = scaleVal(45, lv);
        heat = -scaleVal(15, lv);
        scapegoat = lowestFavorCoworker(ctx.coworkerRels, ctx.bossIds, ctx.targetCoworkerId);
        addRel(rels, scapegoat, -20);
        emitted = "COWORKER_WRITTEN_UP";
        summary = `Threw ${scapegoat ?? "rival"} under bus: +${out} Out, ${heat} Heat`;
        break;
      }

      case "cc_the_boss": {
        out = scaleVal(26, lv);
        cash = scaleVal(15, lv);
        const target = ctx.targetCoworkerId ?? lowestFavorCoworker(ctx.coworkerRels, ctx.bossIds);
        addRel(rels, target, -10);
        summary = `CC'd the Boss: +${out} Out, +$${cash}`;
        break;
      }

      case "reply_all_warrior":
        out = scaleVal(12, lv);
        summary = `Reply-All Warrior: +${out} Out + replays leftmost trait!`;
        break;

      case "policy_narc":
        out = scaleVal(22, lv);
        cash = scaleVal(20, lv);
        heat = 6;
        if (simHeat + heat >= 55) emitted = "HEAT_SPIKE";
        summary = `Policy Narc: +${out} Out, +$${cash}, +${heat} Heat`;
        break;

      case "unpaid_overtime": {
        if (simOutput >= ctx.dayQuota || simCash < 25) {
          return; // Only fires when actually short of Quota and player can afford $25
        }
        out = scaleVal(38, lv);
        cash = -25;
        summary = `Emergency Overtime (-$25): +${out} Out!`;
        break;
      }

      case "water_cooler_rumor": {
        out = scaleVal(20, lv);
        const target = ctx.targetCoworkerId ?? lowestFavorCoworker(ctx.coworkerRels, ctx.bossIds);
        addRel(rels, target, -8);
        emitted = "RITUAL_COWORKER_SLACKING";
        summary = `Started Rumor: +${out} Out → coworker slacking!`;
        break;
      }

      case "toxic_positivity":
        out = scaleVal(18, lv);
        heat = -scaleVal(8, lv);
        summary = `Toxic Positivity: +${out} Out, ${heat} Heat!`;
        break;

      case "passive_aggressive_smile":
        out = scaleVal(12, lv);
        cash = scaleVal(22, lv);
        summary = `Passive-Aggressive Smile: +${out} Out, +$${cash}`;
        break;

      case "scapegoat_magnet":
        cash = scaleVal(35, lv);
        interrupt = 1;
        summary = `Scapegoat Magnet: +$${cash} & +1 Interrupt!`;
        break;
    }

    // Apply Synergy bonuses directly onto the triggering step
    if (def.family === "ghost" && synIds.has("unfireable_slacker")) {
      heat -= 4;
      cash += 6;
    }
    if (
      synIds.has("corporate_sociopath") &&
      (trigger === "HEAT_SPIKE" || trigger === "COWORKER_WRITTEN_UP")
    ) {
      out += 8;
    }
    if (
      synIds.has("reply_all_menace") &&
      (trigger === "RITUAL_AUDIT" || trigger === "RITUAL_MEETING")
    ) {
      out += 10;
    }

    const stepIndex = steps.length + 1;
    steps.push({
      stepIndex,
      traitId: def.id,
      traitName: isReplay ? `${def.name} (2x)` : def.name,
      family: def.family,
      level: lv,
      trigger,
      outputDelta: out,
      cashDelta: cash,
      heatDelta: heat,
      relDeltas: rels,
      interruptDelta: interrupt,
      duckToCooler: duck,
      scapegoatId: scapegoat,
      quip: def.quip,
      summary,
    });

    totalOutput += out;
    totalCash += cash;
    totalHeat += heat;
    totalInterrupts += interrupt;
    simHeat = Math.max(0, Math.min(100, simHeat + heat));
    simOutput += out;
    simCash += cash;
    if (duck) duckToCooler = true;
    if (scapegoat) writtenUpCoworkerId = scapegoat;
    for (const [k, v] of Object.entries(rels)) {
      addRel(totalRelDeltas, k, v);
    }

    if (emitted) {
      queue.push(emitted);
    }

    // Emit CHAIN_X2 once when we cross 2 steps so Toxic Positivity & Chaos Agent fire!
    if (steps.length >= 2 && !chainX2Emitted) {
      chainX2Emitted = true;
      if (synIds.has("chaos_agent")) {
        totalOutput += 12;
        totalCash += 8;
        simOutput += 12;
        simCash += 8;
      }
      queue.push("CHAIN_X2");
    }

    // Reply-All Warrior re-triggers leftmost trait if it isn't Reply-All Warrior itself
    if (def.id === "reply_all_warrior" && !isReplay && ctx.equipped.length > 0) {
      const leftmost = ctx.equipped[0];
      if (leftmost && leftmost.id !== "reply_all_warrior") {
        executeTrait(leftmost, trigger, true);
      }
    }
  };

  while (queue.length > 0 && steps.length < MAX_CHAIN_STEPS) {
    const evt = queue.shift()!;
    for (const eq of ctx.equipped) {
      const def = TRAIT_MAP[eq.id];
      if (!def || !def.triggers.includes(evt)) continue;
      const key = `${eq.id}@${evt}`;
      if (firedKeys.has(key)) continue;
      firedKeys.add(key);
      executeTrait(eq, evt, false);
    }
  }

  // Culture Fit Unicorn (3+ distinct families) flat ritual bonus
  if (synIds.has("toxic_positivity_syn") && ctx.initialEvent !== "EOD_EVAL") {
    totalOutput += 6;
    totalHeat -= 3;
  }

  return {
    steps,
    maxChain: steps.length,
    totalOutput,
    totalCash,
    totalHeat,
    totalInterrupts,
    relDeltas: totalRelDeltas,
    activeSynergyIds: synergies.map((s) => s.id),
    duckToCooler,
    writtenUpCoworkerId,
  };
}
