import {
  OFFICE_ITEMS,
  TRAIT_MAP,
  TRAITS,
  type EquippedTrait,
  type OfficeItemDef,
  type PersonalityFamily,
  type TriggerEventType,
} from "../data/traits";
import {
  buildDailySchedule,
  dailyQuota,
  pickForecast,
  venueForDay,
  type DailyForecast,
  type LunchChoice,
  type LunchEvent,
  type MilestoneDef,
  type ScheduledRitual,
  type StageId,
  type VenueDef,
} from "../data/venues";
import { findPath, type Point } from "./pathfinding";
import { resolveTriggerChain, type ChainStep } from "./triggerEngine";

export type GamePhase =
  | "morning"
  | "auto_morning"
  | "lunch"
  | "auto_afternoon"
  | "eod"
  | "fired"
  | "victory";

export type RelTier = "Ally" | "Neutral" | "Suspicious" | "Vendetta";

export interface SpeechBubble {
  text: string;
  ttl: number;
  maxTtl: number;
  tone: "ambient" | "chain" | "boss" | "interrupt";
}

export interface ActorState {
  id: string;
  name: string;
  role: string;
  family: PersonalityFamily;
  isPlayer?: boolean;
  isBoss?: boolean;
  isHr?: boolean;
  x: number;
  y: number;
  path: Point[];
  facing: number;
  walkCycle: number;
  shirtColor: string;
  hairColor: string;
  skinColor: string;
  accentColor: string;
  rel: number;
  carryingLaptop: boolean;
  speech?: SpeechBubble;
  voteBadge?: "KEEP" | "FIRE";
}

export interface FloatingPopup {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  ttl: number;
  maxTtl: number;
  big?: boolean;
}

export interface ChainBanner {
  text: string;
  chainCount: number;
  ttl: number;
  maxTtl: number;
}

export interface ShiftLogEntry {
  id: number;
  time: string;
  tag: string;
  text: string;
  tone: "ritual" | "chain" | "lunch" | "boss" | "warn" | "interrupt";
}

export interface DaySummary {
  day: number;
  quotaMet: boolean;
  output: number;
  quota: number;
  basePay: number;
  overachieverBonus: number;
  milestoneBonus: number;
  maxChain: number;
  writeUpAdded: boolean;
  ritualsSurvived: { banner: string; triggerBadge: string; chainCount: number; outputGained: number }[];
  lunchPayoffSummary?: string;
  milestoneHeadline?: string;
  promotedToCorporate?: boolean;
}

export interface AudioSignal {
  kind: "hit" | "super" | "resist" | "alarm" | "win" | "fired" | "tap" | "interrupt" | "chain";
  chainCount?: number;
}

export interface GameState {
  version: 4;
  phase: GamePhase;
  day: number;
  stage: StageId;
  runSeed: number;
  clockMin: number;
  speed: 1 | 2 | 4;
  paused: boolean;
  muted: boolean;

  cash: number;
  heat: number;
  writeUps: number;
  dayOutput: number;
  dayQuota: number;
  dayMaxChain: number;
  maxChainEver: number;
  totalCashEarned: number;
  worstSin: string;
  firedReason?: string;

  equipped: EquippedTrait[];
  shopTraits: string[];
  rerollCost: number;
  itemsBoughtToday: string[];
  hasDoctorsNote: boolean;

  interruptsLeft: number;
  pinArmed: boolean;

  forecast: DailyForecast;
  schedule: ScheduledRitual[];
  prevDayRitualIds: string[];
  activeRitualIdx: number;
  ritualStage: "idle" | "gathering" | "firing" | "done";
  gatherElapsed: number;
  pendingChainSteps: { step: ChainStep; delay: number }[];
  activeBanner: string;
  activeSubtitle: string;

  currentLunch?: LunchEvent;
  chosenLunchPayoffSummary?: string;
  pendingMilestoneOutcome?: { won: boolean; headline: string; rewardCash: number };

  actors: Record<string, ActorState>;
  popups: FloatingPopup[];
  chainBanner?: ChainBanner;
  highlightActorIds: string[];
  highlightTtl: number;
  shiftLog: ShiftLogEntry[];
  nextId: number;

  dayRitualRecords: { banner: string; triggerBadge: string; chainCount: number; outputGained: number }[];
  lastSummary?: DaySummary;
  audioQueue: AudioSignal[];
}

const SAVE_KEY = "culture_fit_v4";

export function relTier(rel: number): RelTier {
  if (rel >= 35) return "Ally";
  if (rel <= -35) return "Vendetta";
  if (rel <= -10) return "Suspicious";
  return "Neutral";
}

export function formatClock(minutes: number): string {
  const m = Math.floor(minutes);
  const h24 = Math.floor(m / 60) % 24;
  const mins = m % 60;
  const ampm = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mins.toString().padStart(2, "0")} ${ampm}`;
}

export function currentVenue(state: GameState): VenueDef {
  return venueForDay(state.day);
}

export function milestoneForDay(state: GameState): MilestoneDef | undefined {
  return currentVenue(state).milestones.find((m) => m.day === state.day);
}

function buildActorsForVenue(venue: VenueDef, prevRels?: Record<string, number>): Record<string, ActorState> {
  const actors: Record<string, ActorState> = {
    player: {
      id: "player",
      name: "You",
      role: venue.id === "liquor_store" ? "Part-Time Clerk" : "Associate",
      family: "ghost",
      isPlayer: true,
      x: venue.playerStart.x,
      y: venue.playerStart.y,
      path: [],
      facing: 1,
      walkCycle: 0,
      shirtColor: "#2563eb",
      hairColor: "#1e293b",
      skinColor: "#ffdbac",
      accentColor: "#facc15",
      rel: 0,
      carryingLaptop: false,
    },
  };

  for (const c of venue.coworkers) {
    actors[c.id] = {
      id: c.id,
      name: c.name,
      role: c.role,
      family: c.family,
      isBoss: c.isBoss,
      isHr: c.isHr,
      x: c.homePos.x,
      y: c.homePos.y,
      path: [],
      facing: 1,
      walkCycle: 0,
      shirtColor: c.shirtColor,
      hairColor: c.hairColor,
      skinColor: c.skinColor,
      accentColor: c.accentColor,
      rel: prevRels?.[c.id] ?? c.startRel,
      carryingLaptop: false,
    };
  }
  return actors;
}

export function rollShop(equipped: EquippedTrait[], seed: number): string[] {
  // Always offer 3 distinct traits; gently bias 1 slot toward an upgradeable owned trait (< Lv 3)
  const upgradeable = equipped.filter((e) => e.level < 3).map((e) => e.id);
  const allIds = TRAITS.map((t) => t.id);
  const picks: string[] = [];

  const hash = (i: number): number => {
    let x = ((seed + i * 2654435761) ^ 0x9e3779b9) >>> 0;
    x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
    return x >>> 0;
  };

  if (upgradeable.length > 0 && hash(1) % 100 < 60) {
    picks.push(upgradeable[hash(2) % upgradeable.length]);
  }

  let attempts = 0;
  while (picks.length < 3 && attempts < 40) {
    const candidate = allIds[hash(10 + attempts) % allIds.length];
    if (!picks.includes(candidate)) {
      const owned = equipped.find((e) => e.id === candidate);
      if (!owned || owned.level < 3) {
        picks.push(candidate);
      }
    }
    attempts++;
  }
  return picks;
}

function addLog(
  state: GameState,
  tag: string,
  text: string,
  tone: ShiftLogEntry["tone"],
): void {
  state.shiftLog.push({
    id: state.nextId++,
    time: formatClock(state.clockMin),
    tag,
    text,
    tone,
  });
  if (state.shiftLog.length > 35) {
    state.shiftLog.splice(0, state.shiftLog.length - 35);
  }
}

function spawnPopup(
  state: GameState,
  x: number,
  y: number,
  text: string,
  color: string,
  big = false,
): void {
  // Stagger vertical offset so nearby popups never overlap
  const nearbyCount = state.popups.filter(
    (p) => Math.abs(p.x - x) < 75 && Math.abs(p.y - y) < 42,
  ).length;
  state.popups.push({
    id: state.nextId++,
    x,
    y: y - nearbyCount * 22,
    text,
    color,
    ttl: big ? 2.1 : 1.55,
    maxTtl: big ? 2.1 : 1.55,
    big,
  });
}

function setSpeech(
  state: GameState,
  actorId: string,
  text: string,
  tone: SpeechBubble["tone"] = "ambient",
  duration = 3.2,
): void {
  const actor = state.actors[actorId];
  if (!actor) return;
  // Cap active bubbles to at most 2 simultaneously so the canvas stays super crisp
  const active = Object.values(state.actors)
    .filter((a) => a.speech && a.id !== actorId)
    .sort((a, b) => (a.speech?.ttl ?? 0) - (b.speech?.ttl ?? 0));
  while (active.length >= 2) {
    const oldest = active.shift();
    if (oldest) oldest.speech = undefined;
  }
  actor.speech = { text, ttl: duration, maxTtl: duration, tone };
}

function pathActorToRoom(
  state: GameState,
  actorId: string,
  roomId: string,
  slotIndex: number,
): void {
  const venue = currentVenue(state);
  const actor = state.actors[actorId];
  const room = venue.rooms.find((r) => r.id === roomId);
  if (!actor || !room) return;
  const anchor = room.anchors[slotIndex % room.anchors.length];
  actor.path = findPath(venue, actor.x, actor.y, anchor.x, anchor.y);
}

export function createNewGame(runSeed = Math.floor(Math.random() * 9999) + 1): GameState {
  const day = 1;
  const venue = venueForDay(day);
  const forecast = pickForecast(venue, day, runSeed);
  const schedule = buildDailySchedule(venue, day, forecast, [], runSeed);
  const equipped: EquippedTrait[] = [{ id: "beer_cooler_hideout", level: 1 }];

  const state: GameState = {
    version: 4,
    phase: "morning",
    day,
    stage: venue.id,
    runSeed,
    clockMin: 540,
    speed: 1,
    paused: false,
    muted: false,

    cash: 75,
    heat: 10,
    writeUps: 0,
    dayOutput: 0,
    dayQuota: dailyQuota(day),
    dayMaxChain: 0,
    maxChainEver: 0,
    totalCashEarned: 75,
    worstSin: "Hiding in the walk-in beer cooler",

    equipped,
    shopTraits: rollShop(equipped, runSeed + day * 31),
    rerollCost: 15,
    itemsBoughtToday: [],
    hasDoctorsNote: false,

    interruptsLeft: 2,
    pinArmed: false,

    forecast,
    schedule,
    prevDayRitualIds: [],
    activeRitualIdx: -1,
    ritualStage: "idle",
    gatherElapsed: 0,
    pendingChainSteps: [],
    activeBanner: "MORNING BRIEFING",
    activeSubtitle: forecast.headline,

    actors: buildActorsForVenue(venue),
    popups: [],
    highlightActorIds: [],
    highlightTtl: 0,
    shiftLog: [],
    nextId: 1,
    dayRitualRecords: [],
    audioQueue: [],
  };

  addLog(state, "FORECAST", forecast.headline, "ritual");
  return state;
}

export function buyTrait(state: GameState, traitId: string): boolean {
  if (state.phase !== "morning") return false;
  const def = TRAIT_MAP[traitId];
  if (!def || state.cash < def.cost) return false;
  if (!state.shopTraits.includes(traitId)) return false;

  const existing = state.equipped.find((e) => e.id === traitId);
  if (existing) {
    if (existing.level >= 3) return false;
    existing.level = (existing.level + 1) as 2 | 3;
  } else {
    if (state.equipped.length >= 4) return false;
    state.equipped.push({ id: traitId, level: 1 });
  }

  state.cash -= def.cost;
  state.shopTraits = state.shopTraits.filter((id) => id !== traitId);
  // Sync player badge family to leftmost trait
  const firstDef = TRAIT_MAP[state.equipped[0]?.id];
  if (firstDef && state.actors.player) {
    state.actors.player.family = firstDef.family;
  }
  state.audioQueue.push({ kind: "super" });
  addLog(
    state,
    existing ? "UPGRADE" : "EQUIP",
    existing
      ? `Upgraded ${def.name} to Lv ${existing.level}!`
      : `Equipped ${def.name} (${def.triggerLabel})`,
    "chain",
  );
  return true;
}

export function sellTrait(state: GameState, traitId: string): boolean {
  if (state.phase !== "morning") return false;
  const idx = state.equipped.findIndex((e) => e.id === traitId);
  if (idx === -1) return false;
  const eq = state.equipped[idx];
  const def = TRAIT_MAP[eq.id];
  const refund = def ? Math.round(def.cost * 0.5 * eq.level) : 25;
  state.equipped.splice(idx, 1);
  state.cash += refund;
  const firstDef = TRAIT_MAP[state.equipped[0]?.id];
  if (firstDef && state.actors.player) {
    state.actors.player.family = firstDef.family;
  }
  state.audioQueue.push({ kind: "tap" });
  addLog(state, "SELL", `Sold ${def?.name ?? traitId} for +$${refund}`, "ritual");
  return true;
}

export function rerollShop(state: GameState): boolean {
  if (state.phase !== "morning" || state.cash < state.rerollCost) return false;
  state.cash -= state.rerollCost;
  state.runSeed += 17;
  state.shopTraits = rollShop(state.equipped, state.runSeed + state.day * 53);
  state.audioQueue.push({ kind: "tap" });
  return true;
}

export function buyOfficeItem(state: GameState, itemId: OfficeItemDef["id"]): boolean {
  if (state.phase !== "morning") return false;
  if (state.itemsBoughtToday.includes(itemId)) return false;
  const item = OFFICE_ITEMS.find((i) => i.id === itemId);
  if (!item || state.cash < item.cost) return false;

  state.cash -= item.cost;
  state.itemsBoughtToday.push(itemId);

  if (itemId === "donut_box") {
    state.heat = Math.max(0, state.heat - 25);
    for (const a of Object.values(state.actors)) {
      if (!a.isPlayer) a.rel = Math.min(100, a.rel + 8);
    }
    addLog(state, "ITEM", "Donut Box Bribe: -25 Heat & +8 mood floor-wide!", "interrupt");
  } else if (itemId === "glitter_spreadsheet") {
    state.dayOutput += 30;
    addLog(state, "ITEM", "Glitter Spreadsheet: +30 Output banked before 9 AM!", "interrupt");
  } else if (itemId === "fake_doctors_note") {
    state.hasDoctorsNote = true;
    addLog(state, "ITEM", "Fake Doctor's Note armed for next Boss Check / Audit!", "interrupt");
  }
  state.audioQueue.push({ kind: "super" });
  return true;
}

export function startMorningShift(state: GameState): void {
  if (state.phase !== "morning") return;
  state.phase = "auto_morning";
  state.clockMin = 540;
  state.activeRitualIdx = -1;
  state.ritualStage = "idle";
  state.paused = false;
  state.audioQueue.push({ kind: "tap" });
  addLog(state, "SHIFT", `Day ${state.day} clocked in · Quota: ${state.dayQuota} Out`, "ritual");
  beginNextRitualIfDue(state);
}

export function chooseLunchOption(state: GameState, choiceId: string): boolean {
  if (state.phase !== "lunch" || !state.currentLunch) return false;
  const choice: LunchChoice | undefined = state.currentLunch.choices.find(
    (c) => c.id === choiceId,
  );
  if (!choice) return false;

  state.cash = Math.max(0, state.cash + choice.cashDelta);
  if (choice.cashDelta > 0) state.totalCashEarned += choice.cashDelta;
  state.dayOutput = Math.max(0, state.dayOutput + choice.outputDelta);
  state.heat = Math.max(0, Math.min(100, state.heat + choice.heatDelta));
  for (const [id, delta] of Object.entries(choice.relChanges)) {
    if (state.actors[id]) {
      state.actors[id].rel = Math.max(-100, Math.min(100, state.actors[id].rel + delta));
    }
  }

  // Schedule the REAL afternoon payoff into Afternoon Slot 4 (2:05 PM)
  const p = choice.payoff;
  state.chosenLunchPayoffSummary = p.summary;
  const payoffRitual: ScheduledRitual = {
    id: `lunch_payoff_${choice.id}`,
    banner: p.banner,
    subtitle: p.subtitle,
    trigger: p.trigger,
    triggerBadge: "LUNCH PAYOFF",
    gatherRoom: p.roomId,
    participants: p.participants,
    ambientLines: p.lines,
    baseOutput: p.outputDelta,
    baseHeat: p.heatDelta,
    startMin: 845,
    endMin: 920,
    isLunchPayoff: true,
    payoffCashDelta: p.cashDelta,
    payoffRelChanges: p.relChanges,
  };
  if (state.schedule.length >= 5) {
    state.schedule[4] = payoffRitual;
  } else {
    state.schedule.push(payoffRitual);
  }

  // On Milestone Days, replace Afternoon Slot 5 (3:20 PM) with the Live On-Floor Boss Showdown!
  const milestone = milestoneForDay(state);
  if (milestone) {
    const venue = currentVenue(state);
    const allIds = venue.coworkers.map((c) => c.id);
    const bossId = resolveMilestoneBossId(state, milestone);
    const showdownRitual: ScheduledRitual = {
      id: `boss_showdown_d${state.day}`,
      banner: `SHOWDOWN: ${milestone.title.toUpperCase()}`,
      subtitle: milestone.description,
      trigger: "BOSS_SHOWDOWN",
      triggerBadge: "BOSS SHOWDOWN",
      gatherRoom: milestone.roomId,
      participants: allIds,
      ambientLines: [{ speakerId: bossId, text: milestone.openingLine }],
      baseOutput: 15,
      baseHeat: 10,
      startMin: 920,
      endMin: 1015,
      isBossShowdown: true,
    };
    if (state.schedule.length >= 6) {
      state.schedule[5] = showdownRitual;
    } else {
      state.schedule.push(showdownRitual);
    }
  }

  state.currentLunch = undefined;
  state.phase = "auto_afternoon";
  state.clockMin = 780; // 1:00 PM
  state.ritualStage = "idle";
  state.audioQueue.push({ kind: "super" });
  addLog(state, "LUNCH", `Picked "${choice.label}" — Payoff scheduled for 2:05 PM!`, "lunch");
  checkHeatWriteUp(state);
  if (state.phase === "auto_afternoon") {
    beginNextRitualIfDue(state);
  }
  return true;
}

function resolveMilestoneBossId(state: GameState, milestone: MilestoneDef): string {
  if (milestone.bossId !== "dynamic_vendetta") return milestone.bossId;
  const nonBoss = Object.values(state.actors).filter((a) => !a.isPlayer && !a.isBoss);
  nonBoss.sort((a, b) => a.rel - b.rel);
  return nonBoss[0]?.id ?? "trevor";
}

// Live Shift Interrupt #1: Hide / Duck Out
export function triggerHideInterrupt(state: GameState): boolean {
  if (
    (state.phase !== "auto_morning" && state.phase !== "auto_afternoon") ||
    state.interruptsLeft <= 0
  ) {
    return false;
  }
  state.interruptsLeft -= 1;
  const venue = currentVenue(state);
  pathActorToRoom(state, "player", venue.hideRoomId, 0);
  state.heat = Math.max(0, state.heat - 12);
  setSpeech(state, "player", "Brb, 'checking inventory' in the cooler!", "interrupt", 2.8);
  spawnPopup(state, state.actors.player.x, state.actors.player.y - 36, "DUCKED OUT! -12 HEAT", "#38bdf8", true);
  state.audioQueue.push({ kind: "interrupt" });
  addLog(state, "INTERRUPT", "Hide / Duck Out: -12 Heat & triggered Breakroom traits!", "interrupt");

  // Bonus RITUAL_BREAKROOM trigger chain!
  runChainOnFloor(state, "RITUAL_BREAKROOM", undefined);
  return true;
}

// Live Shift Interrupt #2: Pin It On Someone
export function triggerPinInterrupt(state: GameState): boolean {
  if (
    (state.phase !== "auto_morning" && state.phase !== "auto_afternoon") ||
    state.interruptsLeft <= 0
  ) {
    return false;
  }
  state.interruptsLeft -= 1;
  const nonBoss = Object.values(state.actors).filter((a) => !a.isPlayer && !a.isBoss);
  nonBoss.sort((a, b) => a.rel - b.rel);
  const victim = nonBoss[0];
  state.heat = Math.max(0, state.heat - 14);
  if (victim) {
    victim.rel = Math.max(-100, victim.rel - 14);
    setSpeech(state, "player", `Pretty sure ${victim.name} broke that, boss!`, "interrupt", 2.8);
    setSpeech(state, victim.id, "WAIT WHAT?! I wasn't even over there!", "boss", 2.8);
    spawnPopup(state, victim.x, victim.y - 36, "WRITTEN UP!", "#ef4444", true);
    state.worstSin = `Throwing ${victim.name} directly under the bus`;
  }
  state.audioQueue.push({ kind: "interrupt" });
  addLog(
    state,
    "INTERRUPT",
    `Pin It On ${victim?.name ?? "Rival"}: -14 Heat & triggered Coworker Written Up!`,
    "interrupt",
  );

  // Immediately fire COWORKER_WRITTEN_UP chain!
  runChainOnFloor(state, "COWORKER_WRITTEN_UP", victim?.id);
  return true;
}

function checkHeatWriteUp(state: GameState): void {
  if (state.heat < 100) return;
  state.writeUps += 1;
  state.heat = 55;
  state.audioQueue.push({ kind: "alarm" });
  const venue = currentVenue(state);
  addLog(
    state,
    "WRITE-UP",
    `${venue.heatLabel} hit 100%! Received Write-Up ${state.writeUps}/2!`,
    "warn",
  );
  if (state.actors.player) {
    spawnPopup(state, state.actors.player.x, state.actors.player.y - 44, `WRITE-UP ${state.writeUps}/2!`, "#ef4444", true);
  }
  if (state.writeUps >= 2) {
    state.phase = "fired";
    state.firedReason = `Maxed out ${venue.heatLabel} (2/2 Write-Ups) — escorted to the parking lot with a cardboard box.`;
    state.audioQueue.push({ kind: "fired" });
    addLog(state, "FIRED", state.firedReason, "warn");
  }
}

function runChainOnFloor(
  state: GameState,
  trigger: TriggerEventType,
  targetCoworkerId: string | undefined,
): number {
  const venue = currentVenue(state);
  const bossIds = venue.coworkers.filter((c) => c.isBoss || c.isHr).map((c) => c.id);
  const rels: Record<string, number> = {};
  for (const a of Object.values(state.actors)) {
    if (!a.isPlayer) rels[a.id] = a.rel;
  }

  const res = resolveTriggerChain({
    initialEvent: trigger,
    equipped: state.equipped,
    currentHeat: state.heat,
    currentOutput: state.dayOutput,
    dayQuota: state.dayQuota,
    currentCash: state.cash,
    coworkerRels: rels,
    bossIds,
    targetCoworkerId,
  });

  // Queue staggered chain steps for juicy visual/audio playback (0.45s apart)
  res.steps.forEach((step, idx) => {
    state.pendingChainSteps.push({
      step,
      delay: idx * 0.45,
    });
  });

  if (res.maxChain > state.dayMaxChain) state.dayMaxChain = res.maxChain;
  if (res.maxChain > state.maxChainEver) state.maxChainEver = res.maxChain;
  return res.totalOutput;
}

function applyChainStepVisuals(state: GameState, step: ChainStep): void {
  state.dayOutput = Math.max(0, state.dayOutput + step.outputDelta);
  state.cash = Math.max(0, state.cash + step.cashDelta);
  if (step.cashDelta > 0) state.totalCashEarned += step.cashDelta;
  state.heat = Math.max(0, Math.min(100, state.heat + step.heatDelta));
  state.interruptsLeft += step.interruptDelta;

  for (const [id, d] of Object.entries(step.relDeltas)) {
    if (state.actors[id]) {
      state.actors[id].rel = Math.max(-100, Math.min(100, state.actors[id].rel + d));
    }
  }

  if (step.duckToCooler) {
    pathActorToRoom(state, "player", currentVenue(state).hideRoomId, 0);
  }

  const p = state.actors.player;
  if (p) {
    const parts: string[] = [];
    if (step.outputDelta) parts.push(`+${step.outputDelta} OUT`);
    if (step.cashDelta > 0) parts.push(`+$${step.cashDelta}`);
    if (step.cashDelta < 0) parts.push(`-$${Math.abs(step.cashDelta)}`);
    if (step.heatDelta < 0) parts.push(`${step.heatDelta} HEAT`);
    if (step.heatDelta > 0) parts.push(`+${step.heatDelta} HEAT`);
    if (step.interruptDelta > 0) parts.push(`+1 INT`);

    spawnPopup(
      state,
      p.x,
      p.y - 34,
      `${step.traitName}: ${parts.join(" · ")}`,
      step.stepIndex >= 2 ? "#facc15" : "#4ade80",
      step.stepIndex >= 2,
    );
    setSpeech(state, "player", step.quip, "chain", 2.6);
  }

  if (step.scapegoatId && state.actors[step.scapegoatId]) {
    const victim = state.actors[step.scapegoatId];
    spawnPopup(state, victim.x, victim.y - 32, "SCAPEGOATED!", "#f87171", true);
    state.worstSin = `Gaslighting ${victim.name} into taking your Write-Up`;
  }

  state.chainBanner = {
    text: step.stepIndex >= 2 ? `⚡ CHAIN x${step.stepIndex} · ${step.traitName.toUpperCase()}!` : `✦ ${step.traitName.toUpperCase()}`,
    chainCount: step.stepIndex,
    ttl: 1.9,
    maxTtl: 1.9,
  };

  state.audioQueue.push({ kind: "chain", chainCount: step.stepIndex });
  addLog(
    state,
    step.stepIndex >= 2 ? `CHAIN x${step.stepIndex}` : "TRAIT",
    `${step.traitName} (Lv${step.level}) — ${step.summary}`,
    "chain",
  );
  checkHeatWriteUp(state);
}

function beginNextRitualIfDue(state: GameState): void {
  const isMorning = state.phase === "auto_morning";
  const rangeStart = isMorning ? 0 : 3;
  const rangeEnd = isMorning ? 3 : state.schedule.length;

  const nextIdx = state.schedule.findIndex(
    (r, idx) => idx >= rangeStart && idx < rangeEnd && idx > state.activeRitualIdx && state.clockMin >= r.startMin,
  );
  if (nextIdx === -1) return;

  const ritual = state.schedule[nextIdx];
  state.activeRitualIdx = nextIdx;
  state.ritualStage = "gathering";
  state.gatherElapsed = 0;
  state.activeBanner = ritual.banner;
  state.activeSubtitle = ritual.subtitle;

  const venue = currentVenue(state);
  // Clear old Tribal Council vote badges
  for (const a of Object.values(state.actors)) {
    a.voteBadge = undefined;
    a.carryingLaptop = Boolean(ritual.carryLaptop);
  }

  // Physically gather Player + all participating coworkers into ritual.gatherRoom!
  pathActorToRoom(state, "player", ritual.gatherRoom, 0);
  ritual.participants.forEach((cid, idx) => {
    pathActorToRoom(state, cid, ritual.gatherRoom, idx + 1);
  });

  // Non-participants return to their home rooms so rooms look naturally populated
  for (const c of venue.coworkers) {
    if (!ritual.participants.includes(c.id)) {
      pathActorToRoom(state, c.id, c.homeRoom, 0);
    }
  }

  addLog(
    state,
    ritual.triggerBadge,
    `${ritual.banner} (${ritual.gatherRoom.replace("_", " ")})`,
    ritual.isBossShowdown ? "boss" : ritual.isLunchPayoff ? "lunch" : "ritual",
  );
}

function fireCurrentRitual(state: GameState): void {
  const ritual = state.schedule[state.activeRitualIdx];
  if (!ritual) return;
  state.ritualStage = "done";

  // Highlight everyone gathered in this ritual
  state.highlightActorIds = ["player", ...ritual.participants];
  state.highlightTtl = 2.4;

  // Ambient lines (up to 2 non-overlapping bubbles)
  ritual.ambientLines.slice(0, 2).forEach((line) => {
    setSpeech(state, line.speakerId, line.text, ritual.isBossShowdown ? "boss" : "ambient", 3.4);
  });

  // Base ritual stakes (Doctor's Note dodges Boss Check / Audit Heat!)
  let heatHit = ritual.baseHeat;
  let outGain = ritual.baseOutput;
  if (
    state.hasDoctorsNote &&
    (ritual.trigger === "RITUAL_BOSS_CHECK" || ritual.trigger === "RITUAL_AUDIT")
  ) {
    state.hasDoctorsNote = false;
    heatHit = Math.min(0, heatHit - 15);
    outGain += 10;
    addLog(state, "ITEM", "Fake Doctor's Note auto-dodged the Heat hit (+10 Out)!", "interrupt");
  }

  state.dayOutput = Math.max(0, state.dayOutput + outGain);
  state.heat = Math.max(0, Math.min(100, state.heat + heatHit));

  if (ritual.payoffCashDelta) {
    state.cash = Math.max(0, state.cash + ritual.payoffCashDelta);
    if (ritual.payoffCashDelta > 0) state.totalCashEarned += ritual.payoffCashDelta;
  }
  if (ritual.payoffRelChanges) {
    for (const [id, d] of Object.entries(ritual.payoffRelChanges)) {
      if (state.actors[id]) {
        state.actors[id].rel = Math.max(-100, Math.min(100, state.actors[id].rel + d));
      }
    }
  }

  // Live On-Floor Boss Showdown mechanics (including Day 10 Tribal Council KEEP/FIRE votes!)
  const milestone = ritual.isBossShowdown ? milestoneForDay(state) : undefined;
  if (milestone && milestone.isTribalCouncil) {
    let keeps = 0;
    let fires = 0;
    for (const a of Object.values(state.actors)) {
      if (a.isPlayer) continue;
      const keep = a.rel >= 0;
      a.voteBadge = keep ? "KEEP" : "FIRE";
      if (keep) keeps++;
      else fires++;
    }
    const bonus = keeps >= fires ? 35 : -15;
    state.dayOutput = Math.max(0, state.dayOutput + bonus);
    addLog(
      state,
      "TRIBAL",
      `HR Tribal Council Vote: ${keeps} KEEP vs ${fires} FIRE (${bonus >= 0 ? "+" : ""}${bonus} Out)!`,
      "boss",
    );
  }

  const p = state.actors.player;
  if (p) {
    spawnPopup(
      state,
      p.x,
      p.y - 26,
      `+${outGain} OUT${heatHit > 0 ? ` · +${heatHit} HEAT` : heatHit < 0 ? ` · ${heatHit} HEAT` : ""}`,
      heatHit >= 14 ? "#fbbf24" : "#93c5fd",
    );
  }

  // Fire the Trigger-Chain Engine!
  const beforeSteps = state.pendingChainSteps.length;
  const targetId = ritual.participants[0];
  const chainOut = runChainOnFloor(state, ritual.trigger, targetId);
  const chainCount = state.pendingChainSteps.length - beforeSteps;

  // Record this ritual for the complete EOD report
  state.dayRitualRecords.push({
    banner: ritual.banner,
    triggerBadge: ritual.triggerBadge,
    chainCount,
    outputGained: outGain + chainOut,
  });

  // Resolve Milestone outcome banner on floor
  if (milestone) {
    const projectedOut = state.dayOutput + chainOut;
    const won = projectedOut >= milestone.bonusOutputTarget * 0.85 && state.heat < 95;
    state.pendingMilestoneOutcome = {
      won,
      headline: won ? milestone.winHeadline : milestone.loseHeadline,
      rewardCash: won ? milestone.rewardCash : 0,
    };
    if (won) {
      state.cash += milestone.rewardCash;
      state.totalCashEarned += milestone.rewardCash;
      state.audioQueue.push({ kind: "win" });
      if (p) spawnPopup(state, p.x, p.y - 54, `SHOWDOWN WON! +$${milestone.rewardCash}`, "#4ade80", true);
      addLog(state, "SHOWDOWN", milestone.winHeadline, "boss");
    } else {
      state.audioQueue.push({ kind: "alarm" });
      if (p) spawnPopup(state, p.x, p.y - 54, "SHOWDOWN LOST!", "#ef4444", true);
      addLog(state, "SHOWDOWN", milestone.loseHeadline, "warn");
    }
  }

  checkHeatWriteUp(state);
}

function finishDayEod(state: GameState): void {
  // Flush any remaining pending chain steps immediately so EOD totals are exact
  while (state.pendingChainSteps.length > 0) {
    const next = state.pendingChainSteps.shift()!;
    applyChainStepVisuals(state, next.step);
    if (isFired(state)) return;
  }

  // Trigger EOD_EVAL (e.g., Unpaid Overtime emergency boost!)
  runChainOnFloor(state, "EOD_EVAL", undefined);
  while (state.pendingChainSteps.length > 0) {
    const next = state.pendingChainSteps.shift()!;
    applyChainStepVisuals(state, next.step);
    if (isFired(state)) return;
  }

  const quotaMet = state.dayOutput >= state.dayQuota;
  let basePay = 0;
  let overachieverBonus = 0;
  let writeUpAdded = false;

  if (quotaMet) {
    basePay = state.stage === "liquor_store" ? 55 : 75;
    overachieverBonus = Math.min(45, Math.floor((state.dayOutput - state.dayQuota) / 4));
    state.cash += basePay + overachieverBonus;
    state.totalCashEarned += basePay + overachieverBonus;
    state.audioQueue.push({ kind: "win" });
  } else {
    state.writeUps += 1;
    writeUpAdded = true;
    state.audioQueue.push({ kind: "alarm" });
    addLog(
      state,
      "MISSED QUOTA",
      `Missed Daily Quota (${state.dayOutput}/${state.dayQuota}) — Write-Up ${state.writeUps}/2!`,
      "warn",
    );
  }

  const milestoneBonus = state.pendingMilestoneOutcome?.rewardCash ?? 0;
  const promotedToCorporate = state.day === 3 && state.writeUps < 2;

  state.lastSummary = {
    day: state.day,
    quotaMet,
    output: state.dayOutput,
    quota: state.dayQuota,
    basePay,
    overachieverBonus,
    milestoneBonus,
    maxChain: state.dayMaxChain,
    writeUpAdded,
    ritualsSurvived: [...state.dayRitualRecords],
    lunchPayoffSummary: state.chosenLunchPayoffSummary,
    milestoneHeadline: state.pendingMilestoneOutcome?.headline,
    promotedToCorporate,
  };

  if (state.writeUps >= 2) {
    state.phase = "fired";
    state.firedReason = `Missed Day ${state.day} Quota (${state.dayOutput}/${state.dayQuota}) for Write-Up 2/2. Your badge stopped working at 5:01 PM.`;
    state.audioQueue.push({ kind: "fired" });
    return;
  }

  if (state.day >= 12 && quotaMet) {
    state.phase = "victory";
    state.audioQueue.push({ kind: "win" });
    return;
  }

  state.phase = "eod";
}

export function advanceToNextDay(state: GameState): void {
  if (state.phase !== "eod") return;
  const prevIds = state.schedule.map((r) => r.id);
  const prevRels: Record<string, number> = {};
  for (const a of Object.values(state.actors)) {
    if (!a.isPlayer) prevRels[a.id] = a.rel;
  }

  state.day += 1;
  const nextVenue = venueForDay(state.day);
  const switchedStage = nextVenue.id !== state.stage;
  state.stage = nextVenue.id;

  // Cool Heat slightly overnight (-15), reset daily counters
  state.heat = Math.max(5, switchedStage ? 10 : state.heat - 15);
  state.dayOutput = 0;
  state.dayQuota = dailyQuota(state.day);
  state.dayMaxChain = 0;
  state.interruptsLeft = 2;
  state.pinArmed = false;
  state.itemsBoughtToday = [];
  state.hasDoctorsNote = false;
  state.dayRitualRecords = [];
  state.chosenLunchPayoffSummary = undefined;
  state.pendingMilestoneOutcome = undefined;

  state.prevDayRitualIds = prevIds;
  state.forecast = pickForecast(nextVenue, state.day, state.runSeed);
  state.schedule = buildDailySchedule(
    nextVenue,
    state.day,
    state.forecast,
    prevIds,
    state.runSeed,
  );
  state.activeRitualIdx = -1;
  state.ritualStage = "idle";
  state.clockMin = 540;
  state.activeBanner = "MORNING BRIEFING";
  state.activeSubtitle = state.forecast.headline;

  if (switchedStage) {
    state.actors = buildActorsForVenue(nextVenue);
    // Sync player badge color
    const firstDef = TRAIT_MAP[state.equipped[0]?.id];
    if (firstDef && state.actors.player) {
      state.actors.player.family = firstDef.family;
    }
    // Reset Write-Ups on promotion to Corporate Office (fresh HR file!)
    state.writeUps = 0;
    addLog(state, "PROMOTED", "Welcome to Apex Synergy Corp! Fresh HR file (0/2 Write-Ups).", "boss");
  } else {
    state.actors = buildActorsForVenue(nextVenue, prevRels);
    const firstDef = TRAIT_MAP[state.equipped[0]?.id];
    if (firstDef && state.actors.player) {
      state.actors.player.family = firstDef.family;
    }
  }

  state.shopTraits = rollShop(state.equipped, state.runSeed + state.day * 71);
  state.phase = "morning";
  addLog(state, "FORECAST", `Day ${state.day}: ${state.forecast.headline}`, "ritual");
}

function isFired(state: GameState): boolean {
  return state.phase === "fired";
}

// Per-frame simulation tick (dt in real seconds)
export function stepSimulation(state: GameState, dt: number): void {
  if (state.paused) return;
  if (state.phase !== "auto_morning" && state.phase !== "auto_afternoon") return;

  const simDt = Math.min(0.1, dt) * state.speed;

  // 1. Move all actors along their pathfinding waypoints
  const walkSpeed = 185; // px/sec
  for (const a of Object.values(state.actors)) {
    if (a.path.length > 0) {
      const target = a.path[0];
      const dx = target.x - a.x;
      const dy = target.y - a.y;
      const dist = Math.hypot(dx, dy);
      const step = walkSpeed * simDt;
      if (Math.abs(dx) > 1) a.facing = dx > 0 ? 1 : -1;
      a.walkCycle += simDt * 12;
      if (dist <= step) {
        a.x = target.x;
        a.y = target.y;
        a.path.shift();
      } else {
        a.x += (dx / dist) * step;
        a.y += (dy / dist) * step;
      }
    }

    if (a.speech) {
      a.speech.ttl -= dt;
      if (a.speech.ttl <= 0) a.speech = undefined;
    }
  }

  // 2. Decay floating popups, chain banner, and highlight rings
  for (let i = state.popups.length - 1; i >= 0; i--) {
    const p = state.popups[i];
    p.y -= 24 * dt;
    p.ttl -= dt;
    if (p.ttl <= 0) state.popups.splice(i, 1);
  }
  if (state.chainBanner) {
    state.chainBanner.ttl -= dt;
    if (state.chainBanner.ttl <= 0) state.chainBanner = undefined;
  }
  if (state.highlightTtl > 0) {
    state.highlightTtl -= dt;
    if (state.highlightTtl <= 0) state.highlightActorIds = [];
  }

  // 3. Process staggered pending ChainSteps
  if (state.pendingChainSteps.length > 0) {
    for (const item of state.pendingChainSteps) {
      item.delay -= simDt;
    }
    while (state.pendingChainSteps.length > 0 && state.pendingChainSteps[0].delay <= 0) {
      const ready = state.pendingChainSteps.shift()!;
      applyChainStepVisuals(state, ready.step);
      if (isFired(state)) return;
    }
  }

  // 4. Staged Ritual Gathering → Firing
  if (state.ritualStage === "gathering") {
    state.gatherElapsed += simDt;
    const ritual = state.schedule[state.activeRitualIdx];
    const playerArrived = state.actors.player.path.length === 0;
    const participantsArrived = ritual
      ? ritual.participants.every((id) => (state.actors[id]?.path.length ?? 0) === 0)
      : true;

    if ((playerArrived && participantsArrived) || state.gatherElapsed >= 2.2) {
      fireCurrentRitual(state);
      if (isFired(state)) return;
    }
  }

  // 5. Advance Workday Clock (~11 game minutes per real second at 1x -> ~16s morning, ~21s afternoon)
  const minsPerSec = 11;
  state.clockMin += minsPerSec * simDt;

  beginNextRitualIfDue(state);

  // 6. Phase Transitions: 12:00 PM Lunch Break & 5:00 PM EOD Report
  if (state.phase === "auto_morning" && state.clockMin >= 720) {
    state.clockMin = 720;
    // Flush any pending chain steps before opening Lunch
    while (state.pendingChainSteps.length > 0) {
      const ready = state.pendingChainSteps.shift()!;
      applyChainStepVisuals(state, ready.step);
      if (isFired(state)) return;
    }
    const venue = currentVenue(state);
    state.currentLunch = venue.lunchEvents[(state.day - venue.startDay + state.runSeed) % venue.lunchEvents.length];
    state.phase = "lunch";
    state.audioQueue.push({ kind: "tap" });
  } else if (state.phase === "auto_afternoon" && state.clockMin >= 1020) {
    state.clockMin = 1020;
    finishDayEod(state);
  }
}

export function saveState(state: GameState): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function loadState(): GameState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GameState>;
      if (parsed && parsed.version === 4 && parsed.actors && parsed.schedule && parsed.forecast) {
        return {
          ...(parsed as GameState),
          audioQueue: [],
          pendingChainSteps: parsed.pendingChainSteps ?? [],
        };
      }
    }
  } catch {
    // fallback cleanly to a fresh v4 game
  }
  return createNewGame();
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore
  }
}
