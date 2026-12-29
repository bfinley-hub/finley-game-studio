import {
  TRAIT_BY_ID,
  TRAIT_CATALOG,
  counterMultiplier,
  evaluateSynergies,
  starterLoadout,
  type PersonalityFamily,
  type SynergyBonus,
} from "../data/traits";
import {
  VENUES,
  type LunchEvent,
  type MilestoneDef,
  type RitualBeat,
  type StageId,
  type VenueDef,
} from "../data/venues";
import { findPath, type Point } from "./pathfinding";

export type Phase =
  | "title"
  | "morning_briefing"
  | "morning_auto"
  | "lunch_break"
  | "afternoon_auto"
  | "eod_report"
  | "stage_transition"
  | "victory"
  | "fired";

export type DailyAgenda = "alliances" | "steal_credit" | "undermine" | "lay_low";

export interface AgendaMeta {
  id: DailyAgenda;
  name: string;
  shortDesc: string;
  color: string;
}

export const AGENDAS: Record<DailyAgenda, AgendaMeta> = {
  alliances: {
    id: "alliances",
    name: "Build Alliances",
    shortDesc: "+50% Ally gains & softer clashes",
    color: "#22c55e",
  },
  steal_credit: {
    id: "steal_credit",
    name: "Steal Credit",
    shortDesc: "+65% Cash & Cred, adds Heat & Grudges",
    color: "#f59e0b",
  },
  undermine: {
    id: "undermine",
    name: "Undermine Boss",
    shortDesc: "Stacks Boss debuffs for Showdowns",
    color: "#a855f7",
  },
  lay_low: {
    id: "lay_low",
    name: "Lay Low",
    shortDesc: "Cools Heat/Suspicion (-16) & dodges drama",
    color: "#14b8a6",
  },
};

export type RelTier = "Ally" | "Neutral" | "Suspicious" | "Vendetta";

export function relTier(rel: number): RelTier {
  if (rel >= 35) return "Ally";
  if (rel >= -5) return "Neutral";
  if (rel >= -35) return "Suspicious";
  return "Vendetta";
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
  facing: number;
  walkCycle: number;
  path: Point[];
  roomId: string;
  shirtColor: string;
  hairColor: string;
  skinColor: string;
  accentColor: string;
  rel: number;
  basePower: number;
  speech?: { text: string; ttl: number; tone?: "normal" | "clash" | "boss" };
  voteBadge?: "KEEP" | "FIRE";
  carryingLaptop?: boolean;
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

export interface ClashHighlight {
  x: number;
  y: number;
  otherId: string;
  ttl: number;
  relation: "counter" | "blocked" | "neutral";
  traitName: string;
}

export interface TickerItem {
  timeLabel: string;
  text: string;
  tone: "normal" | "good" | "bad" | "ritual" | "boss";
}

export interface ShowdownResult {
  title: string;
  bossName: string;
  won: boolean;
  headline: string;
  rewardCash: number;
  playerScore: number;
  bossScore: number;
  votes?: { coworkerId: string; name: string; vote: "KEEP" | "FIRE"; weight: number }[];
}

export interface DaySummary {
  day: number;
  cashEarned: number;
  credEarned: number;
  heatDelta: number;
  undermineGained: number;
  clashesWon: number;
  clashesTotal: number;
  relFlips: { name: string; from: RelTier; to: RelTier; rel: number }[];
  ritualsSurvived: string[];
  showdown?: ShowdownResult;
  lunchOutcome?: string;
}

export interface GameState {
  version: 3;
  phase: Phase;
  stage: StageId;
  day: number;
  endless: boolean;
  clockMin: number;
  speed: 1 | 2 | 4;
  paused: boolean;
  muted: boolean;
  cash: number;
  credibility: number;
  heat: number;
  undermineStacks: number;
  agenda: DailyAgenda;
  focusTargetId: string | null;
  equipped: string[];
  shopOffers: string[];
  rerollCost: number;
  seed: number;
  currentRitualIndex: number;
  currentRitualBanner: string;
  currentRitualSubtitle: string;
  clashedBeats: number[];
  ambientFiredBeats: number[];
  actors: Record<string, ActorState>;
  popups: FloatingPopup[];
  clashHighlight: ClashHighlight | null;
  ticker: TickerItem[];
  activeLunchEvent: LunchEvent | null;
  lunchResolvedText: string | null;
  dayStartRel: Record<string, RelTier>;
  daySummary: DaySummary;
  nextPopupId: number;
  soundQueue: ("tap" | "hit" | "super" | "resist" | "win" | "alarm" | "fired")[];
}

export const SAVE_KEY = "culture_fit_save_v3";

export function nextRand(state: GameState): number {
  state.seed = (state.seed * 1664525 + 1013904223) >>> 0;
  return state.seed / 4294967296;
}

export function formatClock(clockMin: number): string {
  const total = Math.floor(clockMin);
  const h24 = Math.floor(total / 60);
  const m = total % 60;
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return h12 + ":" + m.toString().padStart(2, "0") + " " + suffix;
}

export function currentVenue(state: GameState): VenueDef {
  return VENUES[state.stage];
}

export function activeSynergies(state: GameState): SynergyBonus[] {
  return evaluateSynergies(state.equipped);
}

export function getShiftForecast(state: GameState): string {
  const venue = currentVenue(state);
  const idx = Math.max(0, state.day - venue.startDay) % venue.forecasts.length;
  return venue.forecasts[idx];
}

export function getTodayMilestone(state: GameState): MilestoneDef | undefined {
  const venue = currentVenue(state);
  return venue.milestones.find((m) => m.day === state.day);
}

export function getNextMilestone(state: GameState): MilestoneDef | undefined {
  const venue = currentVenue(state);
  return venue.milestones.find((m) => m.day >= state.day);
}

function buildActorsForVenue(venue: VenueDef): Record<string, ActorState> {
  const actors: Record<string, ActorState> = {};
  actors.player = {
    id: "player",
    name: "You",
    role: venue.id === "liquor_store" ? "New Hire" : "Associate",
    family: "manipulator",
    isPlayer: true,
    x: venue.playerStart.x,
    y: venue.playerStart.y,
    facing: 1,
    walkCycle: 0,
    path: [],
    roomId: venue.rooms[0].id,
    shirtColor: "#2563eb",
    hairColor: "#27272a",
    skinColor: "#f1c27d",
    accentColor: "#60a5fa",
    rel: 0,
    basePower: 14,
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
      facing: 1,
      walkCycle: 0,
      path: [],
      roomId: c.homeRoom,
      shirtColor: c.shirtColor,
      hairColor: c.hairColor,
      skinColor: c.skinColor,
      accentColor: c.accentColor,
      rel: c.startRel,
      basePower: c.basePower,
    };
  }
  return actors;
}

export function rollShopOffers(state: GameState): string[] {
  const pool = TRAIT_CATALOG.filter((t) => !state.equipped.includes(t.id));
  const picked: string[] = [];
  const copy = [...pool];
  while (picked.length < 4 && copy.length > 0) {
    const idx = Math.floor(nextRand(state) * copy.length);
    picked.push(copy.splice(idx, 1)[0].id);
  }
  state.shopOffers = picked;
  return picked;
}

function emptyDaySummary(day: number): DaySummary {
  return {
    day,
    cashEarned: 0,
    credEarned: 0,
    heatDelta: 0,
    undermineGained: 0,
    clashesWon: 0,
    clashesTotal: 0,
    relFlips: [],
    ritualsSurvived: [],
  };
}

export function createNewGame(stage: StageId = "liquor_store", seed = 1337): GameState {
  const venue = VENUES[stage];
  const actors = buildActorsForVenue(venue);
  const startRel: Record<string, RelTier> = {};
  for (const c of venue.coworkers) {
    startRel[c.id] = relTier(c.startRel);
  }

  const state: GameState = {
    version: 3,
    phase: "title",
    stage,
    day: venue.startDay,
    endless: false,
    clockMin: 540,
    speed: 1,
    paused: false,
    muted: false,
    cash: stage === "liquor_store" ? 75 : 140,
    credibility: stage === "liquor_store" ? 20 : 45,
    heat: 10,
    undermineStacks: 0,
    agenda: "alliances",
    focusTargetId: null,
    equipped: starterLoadout(),
    shopOffers: [],
    rerollCost: 15,
    seed,
    currentRitualIndex: 0,
    currentRitualBanner: venue.rituals[0].banner,
    currentRitualSubtitle: venue.rituals[0].subtitle,
    clashedBeats: [],
    ambientFiredBeats: [],
    actors,
    popups: [],
    clashHighlight: null,
    ticker: [
      {
        timeLabel: "8:55 AM",
        text: "Clock-in approaching at " + venue.name + ". Prep your traits & daily agenda!",
        tone: "ritual",
      },
    ],
    activeLunchEvent: null,
    lunchResolvedText: null,
    dayStartRel: startRel,
    daySummary: emptyDaySummary(venue.startDay),
    nextPopupId: 1,
    soundQueue: [],
  };

  rollShopOffers(state);
  return state;
}

export function startStage(state: GameState, stage: StageId, keepProgress = false): void {
  const venue = VENUES[stage];
  const prevCash = state.cash;
  const prevCred = state.credibility;
  const prevEquipped = [...state.equipped];
  const prevMuted = state.muted;
  const prevSpeed = state.speed;

  state.stage = stage;
  state.day = venue.startDay;
  state.endless = false;
  state.clockMin = 540;
  state.heat = 12;
  state.undermineStacks = 0;
  state.focusTargetId = null;
  state.actors = buildActorsForVenue(venue);
  state.popups = [];
  state.clashHighlight = null;
  state.clashedBeats = [];
  state.ambientFiredBeats = [];
  state.currentRitualIndex = 0;
  state.currentRitualBanner = venue.rituals[0].banner;
  state.currentRitualSubtitle = venue.rituals[0].subtitle;
  state.activeLunchEvent = null;
  state.lunchResolvedText = null;
  state.rerollCost = 15;
  state.muted = prevMuted;
  state.speed = prevSpeed;

  if (keepProgress) {
    state.cash = prevCash;
    state.credibility = prevCred;
    state.equipped = prevEquipped;
  } else {
    state.cash = stage === "liquor_store" ? 75 : 140;
    state.credibility = stage === "liquor_store" ? 20 : 45;
    state.equipped = starterLoadout();
  }

  state.dayStartRel = {};
  for (const c of venue.coworkers) {
    state.dayStartRel[c.id] = relTier(c.startRel);
  }
  state.daySummary = emptyDaySummary(state.day);
  state.ticker = [
    {
      timeLabel: "8:55 AM",
      text: "Day " + state.day + " at " + venue.name + ". Review your Morning Briefing.",
      tone: "ritual",
    },
  ];
  rollShopOffers(state);
  state.phase = "morning_briefing";
}

export function buyTrait(state: GameState, traitId: string): boolean {
  const trait = TRAIT_BY_ID[traitId];
  if (!trait) return false;
  if (state.equipped.includes(traitId)) return false;
  if (state.cash < trait.cost) return false;

  state.cash -= trait.cost;
  if (state.equipped.length < 4) {
    state.equipped.push(traitId);
  } else {
    state.equipped[3] = traitId;
  }
  state.shopOffers = state.shopOffers.filter((id) => id !== traitId);
  state.soundQueue.push("tap");
  return true;
}

export function rerollShop(state: GameState): boolean {
  if (state.cash < state.rerollCost) return false;
  state.cash -= state.rerollCost;
  state.rerollCost += 10;
  rollShopOffers(state);
  state.soundQueue.push("tap");
  return true;
}

export function reorderTrait(state: GameState, index: number, dir: -1 | 1): void {
  const target = index + dir;
  if (index < 0 || index >= state.equipped.length) return;
  if (target < 0 || target >= state.equipped.length) return;
  const tmp = state.equipped[index];
  state.equipped[index] = state.equipped[target];
  state.equipped[target] = tmp;
  state.soundQueue.push("tap");
}

export function removeTrait(state: GameState, index: number): void {
  if (state.equipped.length <= 1) return;
  if (index < 0 || index >= state.equipped.length) return;
  const [removed] = state.equipped.splice(index, 1);
  const def = TRAIT_BY_ID[removed];
  if (def) {
    state.cash += Math.floor(def.cost * 0.5);
  }
  state.soundQueue.push("tap");
}

export function clockInMorning(state: GameState): void {
  if (state.phase !== "morning_briefing") return;
  const venue = currentVenue(state);
  state.phase = "morning_auto";
  state.paused = false;
  state.clockMin = 540;
  state.clashedBeats = [];
  state.ambientFiredBeats = [];
  state.daySummary = emptyDaySummary(state.day);
  state.dayStartRel = {};
  for (const c of venue.coworkers) {
    state.dayStartRel[c.id] = relTier(state.actors[c.id]?.rel ?? c.startRel);
    if (state.actors[c.id]) {
      state.actors[c.id].voteBadge = undefined;
    }
  }

  const syns = activeSynergies(state);
  for (const s of syns) {
    if (s.wildcardCash) {
      state.cash += s.wildcardCash;
      state.daySummary.cashEarned += s.wildcardCash;
      addTicker(state, "SYNERGY: " + s.name + " triggers (+$" + s.wildcardCash + " chaos bonus)!", "good");
    }
  }

  if (state.agenda === "lay_low") {
    applyHeat(state, -8);
    addTicker(state, "Agenda: Lay Low — staying off the radar today (-8 Heat).", "good");
  }

  assignActorsToBeat(state, 0);
  state.soundQueue.push("tap");
}

export function pickLunchChoice(state: GameState, choiceId: string): boolean {
  if (state.phase !== "lunch_break" || !state.activeLunchEvent) return false;
  if (state.lunchResolvedText) return false;
  const choice = state.activeLunchEvent.choices.find((c) => c.id === choiceId);
  if (!choice) return false;

  state.cash = Math.max(0, state.cash + choice.cashDelta);
  state.credibility = Math.max(0, state.credibility + choice.credDelta);
  state.undermineStacks = Math.max(0, state.undermineStacks + choice.undermineDelta);
  applyHeat(state, choice.heatDelta);

  state.daySummary.cashEarned += choice.cashDelta;
  state.daySummary.credEarned += choice.credDelta;
  state.daySummary.undermineGained += choice.undermineDelta;

  for (const [cid, delta] of Object.entries(choice.relChanges)) {
    const actor = state.actors[cid];
    if (actor) {
      actor.rel = clampRel(actor.rel + delta);
    }
  }

  state.lunchResolvedText = choice.outcomeText;
  state.daySummary.lunchOutcome = choice.outcomeText;
  addTicker(state, "LUNCH: " + choice.outcomeText, "ritual");
  state.soundQueue.push(choice.heatDelta > 6 ? "alarm" : "super");
  return true;
}

export function returnFromLunch(state: GameState): void {
  if (state.phase !== "lunch_break") return;
  state.phase = "afternoon_auto";
  state.paused = false;
  state.clockMin = 780;
  state.activeLunchEvent = null;
  state.lunchResolvedText = null;
  const afternoonIdx = findBeatIndexForTime(currentVenue(state), 780);
  assignActorsToBeat(state, afternoonIdx);
  state.soundQueue.push("tap");
}

export function advanceAfterEod(state: GameState): void {
  if (state.phase !== "eod_report") return;

  if (state.heat >= 100) {
    state.phase = "fired";
    state.soundQueue.push("fired");
    return;
  }

  const venue = currentVenue(state);
  const milestone = getTodayMilestone(state);

  if (state.stage === "liquor_store" && state.day >= venue.endDay) {
    if (milestone && state.daySummary.showdown?.won) {
      state.phase = "stage_transition";
      state.soundQueue.push("win");
      return;
    }
    state.heat = Math.min(state.heat, 75);
    prepareNextMorning(state, state.day);
    return;
  }

  if (state.stage === "corporate_office" && state.day >= venue.endDay && !state.endless) {
    if (milestone && state.daySummary.showdown?.won) {
      state.phase = "victory";
      state.soundQueue.push("win");
      return;
    }
    state.heat = Math.min(state.heat, 75);
    prepareNextMorning(state, state.day);
    return;
  }

  prepareNextMorning(state, state.day + 1);
}

export function continueEndlessWallStreet(state: GameState): void {
  state.endless = true;
  prepareNextMorning(state, state.day + 1);
}

function prepareNextMorning(state: GameState, nextDay: number): void {
  const venue = currentVenue(state);
  state.day = nextDay;
  state.clockMin = 540;
  state.phase = "morning_briefing";
  state.rerollCost = 15;
  state.clashHighlight = null;
  state.popups = [];
  rollShopOffers(state);
  state.currentRitualIndex = 0;
  state.currentRitualBanner = venue.rituals[0].banner;
  state.currentRitualSubtitle = venue.rituals[0].subtitle;
  for (const a of Object.values(state.actors)) {
    a.speech = undefined;
    a.voteBadge = undefined;
    a.carryingLaptop = false;
  }
  addTicker(state, "Morning Briefing ready for Day " + state.day + ".", "ritual");
}

function clampRel(v: number): number {
  return Math.max(-100, Math.min(100, Math.round(v)));
}

function applyHeat(state: GameState, delta: number): number {
  if (delta > 0) {
    const syns = activeSynergies(state);
    const dodge = syns.reduce((acc, s) => Math.max(acc, s.heatDodgeChance ?? 0), 0);
    if (dodge > 0 && nextRand(state) < dodge) {
      addPopup(
        state,
        state.actors.player.x,
        state.actors.player.y - 36,
        "DODGED HEAT!",
        "#14b8a6",
        true,
      );
      return 0;
    }
  }
  const before = state.heat;
  state.heat = Math.max(0, Math.min(100, Math.round(state.heat + delta)));
  const actual = state.heat - before;
  state.daySummary.heatDelta += actual;
  return actual;
}

function addPopup(
  state: GameState,
  x: number,
  y: number,
  text: string,
  color: string,
  big = false,
): void {
  state.popups.push({
    id: state.nextPopupId++,
    x,
    y,
    text,
    color,
    ttl: big ? 2.1 : 1.6,
    maxTtl: big ? 2.1 : 1.6,
    big,
  });
}

function addTicker(
  state: GameState,
  text: string,
  tone: TickerItem["tone"] = "normal",
): void {
  state.ticker.unshift({
    timeLabel: formatClock(state.clockMin),
    text,
    tone,
  });
  if (state.ticker.length > 24) state.ticker.pop();
}

function findBeatIndexForTime(venue: VenueDef, clockMin: number): number {
  for (let i = 0; i < venue.rituals.length; i++) {
    const b = venue.rituals[i];
    if (clockMin >= b.startMin && clockMin < b.endMin) return i;
  }
  return venue.rituals.length - 1;
}

function assignActorsToBeat(state: GameState, beatIdx: number): void {
  const venue = currentVenue(state);
  const beat: RitualBeat = venue.rituals[beatIdx] ?? venue.rituals[0];
  state.currentRitualIndex = beatIdx;
  state.currentRitualBanner = beat.banner;
  state.currentRitualSubtitle = beat.subtitle;

  if (!state.daySummary.ritualsSurvived.includes(beat.banner)) {
    state.daySummary.ritualsSurvived.push(beat.banner);
  }

  addTicker(state, beat.banner + " — " + beat.subtitle, "ritual");

  const roomSlotCount: Record<string, number> = {};
  const nextAnchor = (roomId: string): Point => {
    const room = venue.rooms.find((r) => r.id === roomId) ?? venue.rooms[0];
    const idx = roomSlotCount[roomId] ?? 0;
    roomSlotCount[roomId] = idx + 1;
    const base = room.anchors[idx % room.anchors.length];
    return { x: base.x, y: base.y };
  };

  let playerRoom = beat.playerRoom;
  if (
    state.focusTargetId &&
    beat.assignments[state.focusTargetId] &&
    beatIdx % 2 === 1
  ) {
    playerRoom = beat.assignments[state.focusTargetId];
  }

  const milestone = getTodayMilestone(state);
  const isFinalMilestoneBeat =
    Boolean(milestone) && beatIdx === venue.rituals.length - 1;

  const targetPlayerRoom = isFinalMilestoneBeat ? milestone!.roomId : playerRoom;
  const pDest = nextAnchor(targetPlayerRoom);
  const player = state.actors.player;
  player.roomId = targetPlayerRoom;
  player.path = findPath(venue, player.x, player.y, pDest.x, pDest.y);
  player.carryingLaptop = Boolean(beat.carryLaptop);

  for (const c of venue.coworkers) {
    const actor = state.actors[c.id];
    if (!actor) continue;
    const roomId = isFinalMilestoneBeat
      ? milestone!.roomId
      : beat.assignments[c.id] ?? c.homeRoom;
    const dest = nextAnchor(roomId);
    actor.roomId = roomId;
    actor.path = findPath(venue, actor.x, actor.y, dest.x, dest.y);
    actor.carryingLaptop = Boolean(beat.carryLaptop && !c.isBoss && !c.isHr);
  }
}

function triggerAmbientForBeat(state: GameState, beatIdx: number): void {
  if (state.ambientFiredBeats.includes(beatIdx)) return;
  state.ambientFiredBeats.push(beatIdx);
  const venue = currentVenue(state);
  const beat = venue.rituals[beatIdx];
  if (!beat) return;

  for (const line of beat.ambientLines) {
    const actor = state.actors[line.speakerId];
    if (actor) {
      actor.speech = {
        text: line.text,
        ttl: 3.4,
        tone: actor.isBoss ? "boss" : "normal",
      };
    }
  }
}

function resolveInWorldClash(state: GameState, beatIdx: number): void {
  if (state.clashedBeats.includes(beatIdx)) return;
  state.clashedBeats.push(beatIdx);

  const venue = currentVenue(state);
  const beat = venue.rituals[beatIdx];
  if (!beat) return;

  const player = state.actors.player;
  let opponent: ActorState | undefined;
  if (
    state.focusTargetId &&
    state.actors[state.focusTargetId]?.roomId === player.roomId
  ) {
    opponent = state.actors[state.focusTargetId];
  }
  if (!opponent) {
    for (const cid of beat.clashCandidates) {
      if (state.actors[cid]?.roomId === player.roomId) {
        opponent = state.actors[cid];
        break;
      }
    }
  }
  if (!opponent) {
    opponent = Object.values(state.actors).find(
      (a) => !a.isPlayer && a.roomId === player.roomId,
    );
  }
  if (!opponent) return;

  const traitId = state.equipped[beatIdx % state.equipped.length] ?? state.equipped[0];
  const trait = TRAIT_BY_ID[traitId] ?? TRAIT_CATALOG[0];
  const { mult, relation } = counterMultiplier(trait.family, opponent.family);
  const syns = activeSynergies(state);

  let cashMult = 1;
  let credMult = 1;
  let powerMult = 1;
  let allyCredHeal = 0;

  for (const s of syns) {
    if (s.cashMult) cashMult *= s.cashMult;
    if (s.credMult) credMult *= s.credMult;
    if (s.wildcardPowerMult) powerMult *= s.wildcardPowerMult;
    if (s.allyCredHeal) allyCredHeal += s.allyCredHeal;
  }

  let agendaCashMult = 1;
  let agendaAllyMult = 1;
  let agendaHeatAdd = 0;
  let agendaUndermineAdd = 0;
  if (state.agenda === "alliances") {
    agendaAllyMult = 1.5;
  } else if (state.agenda === "steal_credit") {
    agendaCashMult = 1.65;
    agendaHeatAdd = 5;
  } else if (state.agenda === "undermine") {
    agendaUndermineAdd = 2;
  } else if (state.agenda === "lay_low") {
    agendaHeatAdd = -4;
  }

  const playerPower = (player.basePower + trait.power) * mult * powerMult;
  const foePower = opponent.basePower + (state.day - venue.startDay) * 1.4;
  const won = playerPower >= foePower * 0.92;

  state.daySummary.clashesTotal++;
  if (won) state.daySummary.clashesWon++;

  const baseCash = won ? 18 + trait.cashBonus : 8;
  const cashGain = Math.round(baseCash * cashMult * agendaCashMult);
  const credGain = Math.round((won ? 7 : 2) * credMult + (relTier(opponent.rel) === "Ally" ? allyCredHeal : 0));

  let relDelta = Math.round((trait.allyBonus + (won ? 4 : -2)) * agendaAllyMult);
  if (state.agenda === "steal_credit") relDelta -= 8;
  if (state.agenda === "alliances" && relDelta < 6) relDelta = 8;

  const undermineGain = Math.max(
    0,
    (won ? Math.ceil(trait.undermineBonus * 0.5) : 0) + agendaUndermineAdd,
  );
  const heatDelta = trait.heatDelta + agendaHeatAdd + (won ? 0 : 4);

  state.cash += cashGain;
  state.credibility += credGain;
  state.undermineStacks += undermineGain;
  opponent.rel = clampRel(opponent.rel + relDelta);
  const actualHeat = applyHeat(state, heatDelta);

  state.daySummary.cashEarned += cashGain;
  state.daySummary.credEarned += credGain;
  state.daySummary.undermineGained += undermineGain;

  player.speech = { text: trait.quip, ttl: 2.8, tone: "clash" };
  const foeDef = venue.coworkers.find((c) => c.id === opponent!.id);
  const foeQuip =
    foeDef?.signatureQuips[beatIdx % foeDef.signatureQuips.length] ??
    "Let's circle back!";
  opponent.speech = { text: foeQuip, ttl: 2.8, tone: "clash" };

  const midX = (player.x + opponent.x) / 2;
  const midY = (player.y + opponent.y) / 2;
  state.clashHighlight = {
    x: midX,
    y: midY,
    otherId: opponent.id,
    ttl: 2.1,
    relation,
    traitName: trait.name,
  };

  if (relation === "counter") {
    addPopup(state, midX, midY - 46, "COUNTER! " + trait.name, "#facc15", true);
    state.soundQueue.push("super");
  } else if (relation === "blocked") {
    addPopup(state, midX, midY - 46, "BLOCKED!", "#f87171", true);
    state.soundQueue.push("resist");
  } else {
    addPopup(state, midX, midY - 46, trait.name, "#93c5fd", false);
    state.soundQueue.push("hit");
  }

  addPopup(state, player.x, player.y - 26, "+$" + cashGain, "#4ade80", false);
  if (relDelta >= 4) {
    addPopup(state, opponent.x, opponent.y - 28, "+" + relDelta + " ALLY", "#34d399", false);
  } else if (relDelta <= -4) {
    addPopup(state, opponent.x, opponent.y - 28, relDelta + " GRUDGE", "#fb7185", false);
  }
  if (actualHeat > 0) {
    addPopup(state, player.x + 26, player.y - 12, "+" + actualHeat + " HEAT", "#f97316", false);
  }

  const tag = relation === "counter" ? " [COUNTER!]" : relation === "blocked" ? " [BLOCKED]" : "";
  addTicker(
    state,
    "You used " + trait.name + " vs " + opponent.name + tag + " -> +$" + cashGain + ", " + (relDelta >= 0 ? "+" : "") + relDelta + " Rel.",
    won ? "good" : "bad",
  );
}

function resolveMilestoneShowdown(state: GameState, milestone: MilestoneDef): void {
  const venue = currentVenue(state);

  let bossActor: ActorState | undefined;
  if (milestone.bossId === "dynamic_vendetta") {
    const nonBosses = venue.coworkers
      .filter((c) => !c.isBoss && !c.isHr)
      .map((c) => state.actors[c.id])
      .filter(Boolean);
    nonBosses.sort((a, b) => a.rel - b.rel);
    bossActor = nonBosses[0];
  } else {
    bossActor = state.actors[milestone.bossId];
  }
  if (!bossActor) return;

  const syns = activeSynergies(state);
  const bossPowerMult = syns.reduce((m, s) => m * (s.bossPowerMult ?? 1), 1);
  const allyVoteBonus = syns.reduce((b, s) => b + (s.allyVoteBonus ?? 0), 0);

  let votes: ShowdownResult["votes"];
  let voteSwing = 0;
  if (milestone.isTribalCouncil) {
    votes = [];
    for (const c of venue.coworkers) {
      if (c.isHr) continue;
      const actor = state.actors[c.id];
      if (!actor) continue;
      const isKeep = actor.rel >= 5;
      const weight = isKeep && relTier(actor.rel) === "Ally" ? 1 + allyVoteBonus : 1;
      actor.voteBadge = isKeep ? "KEEP" : "FIRE";
      votes.push({
        coworkerId: c.id,
        name: c.name,
        vote: isKeep ? "KEEP" : "FIRE",
        weight,
      });
      voteSwing += isKeep ? weight * 12 : -10;
    }
  }

  const traitPowerSum = state.equipped.reduce(
    (sum, id) => sum + (TRAIT_BY_ID[id]?.power ?? 12),
    0,
  );
  const alliesCount = venue.coworkers.filter(
    (c) => !c.isBoss && !c.isHr && relTier(state.actors[c.id]?.rel ?? 0) === "Ally",
  ).length;
  const vendettasCount = venue.coworkers.filter(
    (c) => !c.isBoss && !c.isHr && relTier(state.actors[c.id]?.rel ?? 0) === "Vendetta",
  ).length;

  const playerScore = Math.round(
    (traitPowerSum + state.credibility * 0.45 + alliesCount * 16 + state.undermineStacks * 7 + voteSwing) *
      bossPowerMult,
  );
  const bossScore = Math.round(
    bossActor.basePower * 3.1 + vendettasCount * 12 + state.heat * 0.25,
  );

  const won = playerScore >= bossScore;
  const rewardCash = won ? milestone.rewardCash : Math.round(milestone.rewardCash * 0.25);

  state.cash += rewardCash;
  state.daySummary.cashEarned += rewardCash;
  if (won) {
    state.credibility += 20;
    state.daySummary.credEarned += 20;
    applyHeat(state, -14);
    state.undermineStacks = Math.max(0, state.undermineStacks - 4);
    state.soundQueue.push("win");
  } else {
    applyHeat(state, 18);
    state.soundQueue.push("alarm");
  }

  state.daySummary.showdown = {
    title: milestone.title,
    bossName: bossActor.name,
    won,
    headline: won ? milestone.winHeadline : milestone.loseHeadline,
    rewardCash,
    playerScore,
    bossScore,
    votes,
  };

  bossActor.speech = {
    text: won ? "Wait—how did you get those receipts?!" : "Better luck next review!",
    ttl: 3.5,
    tone: "boss",
  };
  addPopup(
    state,
    bossActor.x,
    bossActor.y - 42,
    won ? "SHOWDOWN WON! +$" + rewardCash : "SHOWDOWN LOST!",
    won ? "#4ade80" : "#f87171",
    true,
  );
  addTicker(
    state,
    "SHOWDOWN (" + milestone.title + "): " + (won ? milestone.winHeadline : milestone.loseHeadline),
    "boss",
  );
}

function finalizeEod(state: GameState): void {
  const venue = currentVenue(state);
  const milestone = getTodayMilestone(state);
  if (milestone) {
    resolveMilestoneShowdown(state, milestone);
  }

  const flips: DaySummary["relFlips"] = [];
  for (const c of venue.coworkers) {
    const actor = state.actors[c.id];
    if (!actor) continue;
    const before = state.dayStartRel[c.id] ?? "Neutral";
    const after = relTier(actor.rel);
    if (before !== after) {
      flips.push({ name: c.name, from: before, to: after, rel: actor.rel });
    }
  }
  state.daySummary.relFlips = flips;
  state.phase = "eod_report";
}

function openLunchBreak(state: GameState): void {
  const venue = currentVenue(state);
  const eventIdx = Math.max(0, state.day - venue.startDay) % venue.lunchEvents.length;
  state.activeLunchEvent = venue.lunchEvents[eventIdx];
  state.lunchResolvedText = null;
  state.currentRitualBanner = "LUNCH BREAK (12:00 PM)";
  state.currentRitualSubtitle =
    venue.id === "liquor_store"
      ? "Counter sub sandwiches & back-office schemes"
      : "Sad desk salads & breakroom alliances";
  state.phase = "lunch_break";
  addTicker(state, "12:00 PM — Lunch Break! Everyone drifts to the breakroom.", "ritual");
  state.soundQueue.push("tap");
}

export function stepShift(state: GameState, dtSeconds: number): void {
  const visualDt = Math.min(0.1, dtSeconds);
  for (let i = state.popups.length - 1; i >= 0; i--) {
    state.popups[i].ttl -= visualDt;
    state.popups[i].y -= visualDt * 22;
    if (state.popups[i].ttl <= 0) state.popups.splice(i, 1);
  }
  if (state.clashHighlight) {
    state.clashHighlight.ttl -= visualDt;
    if (state.clashHighlight.ttl <= 0) state.clashHighlight = null;
  }
  for (const a of Object.values(state.actors)) {
    if (a.speech) {
      a.speech.ttl -= visualDt;
      if (a.speech.ttl <= 0) a.speech = undefined;
    }
  }

  if (state.paused) return;
  if (state.phase !== "morning_auto" && state.phase !== "afternoon_auto") return;

  const simDt = visualDt * state.speed;
  state.clockMin += simDt * 11;

  const walkSpeed = 165 * state.speed;
  for (const a of Object.values(state.actors)) {
    if (a.path.length === 0) continue;
    let remaining = walkSpeed * visualDt;
    while (remaining > 0 && a.path.length > 0) {
      const next = a.path[0];
      const dx = next.x - a.x;
      const dy = next.y - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= remaining) {
        a.x = next.x;
        a.y = next.y;
        remaining -= dist;
        a.path.shift();
      } else {
        a.x += (dx / dist) * remaining;
        a.y += (dy / dist) * remaining;
        remaining = 0;
      }
      if (Math.abs(dx) > 0.5) a.facing = dx >= 0 ? 1 : -1;
      a.walkCycle += visualDt * 10 * state.speed;
    }
  }

  const venue = currentVenue(state);

  if (state.phase === "morning_auto" && state.clockMin >= 720) {
    state.clockMin = 720;
    openLunchBreak(state);
    return;
  }

  if (state.phase === "afternoon_auto" && state.clockMin >= 1020) {
    state.clockMin = 1020;
    finalizeEod(state);
    return;
  }

  const beatIdx = findBeatIndexForTime(venue, state.clockMin);
  if (beatIdx !== state.currentRitualIndex) {
    assignActorsToBeat(state, beatIdx);
  }

  const beat = venue.rituals[beatIdx];
  if (beat) {
    const progress = (state.clockMin - beat.startMin) / Math.max(1, beat.endMin - beat.startMin);
    if (progress >= 0.22) {
      triggerAmbientForBeat(state, beatIdx);
    }
    if (progress >= 0.55) {
      resolveInWorldClash(state, beatIdx);
    }
  }
}

export function saveGame(state: GameState): void {
  try {
    if (typeof localStorage === "undefined") return;
    const payload = {
      version: 3,
      stage: state.stage,
      day: state.day,
      endless: state.endless,
      cash: state.cash,
      credibility: state.credibility,
      heat: state.heat,
      undermineStacks: state.undermineStacks,
      agenda: state.agenda,
      focusTargetId: state.focusTargetId,
      equipped: state.equipped,
      muted: state.muted,
      speed: state.speed,
      seed: state.seed,
      rels: Object.fromEntries(
        Object.values(state.actors)
          .filter((a) => !a.isPlayer)
          .map((a) => [a.id, a.rel]),
      ),
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
}

export function loadSavedGame(): GameState | null {
  try {
    if (typeof localStorage === "undefined") return null;
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || data.version !== 3 || !VENUES[data.stage as StageId]) {
      return null;
    }
    const state = createNewGame(data.stage as StageId, Number(data.seed) || 1337);
    state.day = Math.max(VENUES[state.stage].startDay, Number(data.day) || VENUES[state.stage].startDay);
    state.endless = Boolean(data.endless);
    state.cash = Math.max(0, Number(data.cash) || 0);
    state.credibility = Math.max(0, Number(data.credibility) || 0);
    state.heat = Math.max(0, Math.min(100, Number(data.heat) || 0));
    state.undermineStacks = Math.max(0, Number(data.undermineStacks) || 0);
    if (data.agenda && AGENDAS[data.agenda as DailyAgenda]) {
      state.agenda = data.agenda as DailyAgenda;
    }
    state.focusTargetId = typeof data.focusTargetId === "string" ? data.focusTargetId : null;
    if (Array.isArray(data.equipped)) {
      const valid = data.equipped.filter((id: unknown) => typeof id === "string" && TRAIT_BY_ID[id]);
      if (valid.length > 0) state.equipped = valid.slice(0, 4);
    }
    state.muted = Boolean(data.muted);
    if (data.speed === 1 || data.speed === 2 || data.speed === 4) {
      state.speed = data.speed;
    }
    if (data.rels && typeof data.rels === "object") {
      for (const [id, rel] of Object.entries(data.rels)) {
        if (state.actors[id] && typeof rel === "number") {
          state.actors[id].rel = clampRel(rel);
        }
      }
    }
    state.phase = "morning_briefing";
    rollShopOffers(state);
    return state;
  } catch {
    return null;
  }
}

export function clearSave(): void {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(SAVE_KEY);
    }
  } catch {
    // Ignore
  }
}
