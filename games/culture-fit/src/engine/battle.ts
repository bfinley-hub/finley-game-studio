import { getTypeEffectiveness } from "../data/disc.ts";
import { F500_RIVALS, GRASS_ZONES, ITEMS, MOVES, SPECIES } from "../data/roster.ts";
import type {
  BattleContext,
  BattleKind,
  GymId,
  ItemId,
  Move,
  SaveState,
  TrainerDef,
  TrainerUnitSpec,
  UnitInstance,
} from "../types.ts";

let uidCounter = 1;
export function nextUid(): string {
  uidCounter += 1;
  return `u_${Date.now().toString(36)}_${uidCounter}`;
}

export function xpNeededForLevel(level: number): number {
  return Math.floor(24 + level * level * 7);
}

export function computeStats(speciesId: string, level: number) {
  const sp = SPECIES[speciesId];
  const maxHp = Math.floor(((sp.baseHp * 2) * level) / 50) + level + 16;
  const atk = Math.floor(((sp.baseAtk * 2) * level) / 55) + 8;
  const def = Math.floor(((sp.baseDef * 2) * level) / 55) + 8;
  const spd = Math.floor(((sp.baseSpd * 2) * level) / 55) + 8;
  return { maxHp, atk, def, spd };
}

export function createUnit(speciesId: string, level: number, nickname?: string): UnitInstance {
  const sp = SPECIES[speciesId];
  if (!sp) throw new Error(`Unknown species: ${speciesId}`);
  const stats = computeStats(speciesId, level);
  const learned = sp.learnset
    .filter((entry) => entry.level <= level)
    .slice(-4)
    .map((entry) => {
      const m = MOVES[entry.moveId];
      return { moveId: m.id, pp: m.maxPp, maxPp: m.maxPp };
    });
  return {
    uid: nextUid(),
    speciesId,
    nickname,
    level,
    xp: 0,
    xpToNext: xpNeededForLevel(level),
    hp: stats.maxHp,
    maxHp: stats.maxHp,
    atk: stats.atk,
    def: stats.def,
    spd: stats.spd,
    moves: learned,
  };
}

export function createInitialSave(starterSpeciesId: string): SaveState {
  return {
    version: 5,
    playerX: 4,
    playerY: 21,
    facing: "down",
    party: [createUnit(starterSpeciesId, 5)],
    bench: [],
    cash: 250,
    bag: {
      espresso: 3,
      double_shot: 0,
      offer_letter: 5,
      headhunter: 1,
      endorsement: 0,
    },
    keyItems: [],
    badges: [],
    defeatedTrainers: [],
    eliteFourCleared: false,
    hasBusinessIntelligence: false,
    companyName: null,
    f500Rank: 500,
    f500DefeatedRanks: [],
    muted: false,
    stats: {
      battlesWon: 0,
      recruited: 0,
      evolutions: 0,
    },
  };
}

export function healParty(party: UnitInstance[]): void {
  for (const u of party) {
    u.hp = u.maxHp;
    for (const m of u.moves) {
      m.pp = m.maxPp;
    }
  }
}

export function unitDisplayName(u: UnitInstance): string {
  return u.nickname ? `${u.nickname}` : SPECIES[u.speciesId].name;
}

export interface DamageResult {
  damage: number;
  effectiveness: number;
  crit: boolean;
  missed: boolean;
}

function stageMult(stage: number): number {
  const clamped = Math.max(-3, Math.min(3, stage));
  return clamped >= 0 ? 1 + clamped * 0.25 : 1 / (1 + Math.abs(clamped) * 0.25);
}

export function calculateDamage(
  attacker: UnitInstance,
  defender: UnitInstance,
  move: Move,
  atkStage = 0,
  defStage = 0,
  rng: () => number = Math.random
): DamageResult {
  if (move.power <= 0) {
    return { damage: 0, effectiveness: 1, crit: false, missed: false };
  }
  if (rng() * 100 > move.accuracy) {
    return { damage: 0, effectiveness: 1, crit: false, missed: true };
  }
  const atkSp = SPECIES[attacker.speciesId];
  const defSp = SPECIES[defender.speciesId];
  const effectiveness = getTypeEffectiveness(move.type, defSp.type);
  const stab = move.type === atkSp.type ? 1.2 : 1.0;
  const crit = rng() < 0.08;
  const critMult = crit ? 1.45 : 1.0;
  const variance = 0.9 + rng() * 0.15;

  const effAtk = attacker.atk * stageMult(atkStage);
  const effDef = Math.max(4, defender.def * stageMult(defStage));
  const base = (((2 * attacker.level) / 5 + 2) * move.power * (effAtk / effDef)) / 26 + 2;
  const damage = Math.max(1, Math.round(base * stab * effectiveness * critMult * variance));

  return { damage, effectiveness, crit, missed: false };
}

export interface LevelUpSummary {
  leveledUp: boolean;
  levelsGained: number;
  newLevel: number;
  evolvedFrom?: string;
  evolvedTo?: string;
  learnedMoves: string[];
}

export function awardXpAndLevelUp(unit: UnitInstance, xpGain: number): LevelUpSummary {
  let levelsGained = 0;
  let evolvedFrom: string | undefined;
  let evolvedTo: string | undefined;
  const learnedMoves: string[] = [];

  unit.xp += xpGain;
  while (unit.xp >= unit.xpToNext && unit.level < 50) {
    unit.xp -= unit.xpToNext;
    unit.level += 1;
    levelsGained += 1;
    unit.xpToNext = xpNeededForLevel(unit.level);

    // Check evolution
    const curSp = SPECIES[unit.speciesId];
    if (curSp.evolveLevel && curSp.evolvesTo && unit.level >= curSp.evolveLevel) {
      evolvedFrom = curSp.name;
      unit.speciesId = curSp.evolvesTo;
      evolvedTo = SPECIES[unit.speciesId].name;
    }

    // Recompute stats and scale HP up
    const prevMax = unit.maxHp;
    const stats = computeStats(unit.speciesId, unit.level);
    unit.maxHp = stats.maxHp;
    unit.atk = stats.atk;
    unit.def = stats.def;
    unit.spd = stats.spd;
    unit.hp = Math.min(unit.maxHp, unit.hp + Math.max(2, stats.maxHp - prevMax));

    // Learn new moves for this level
    const sp = SPECIES[unit.speciesId];
    for (const entry of sp.learnset) {
      if (entry.level <= unit.level && !unit.moves.some((m) => m.moveId === entry.moveId)) {
        const mDef = MOVES[entry.moveId];
        if (unit.moves.length < 4) {
          unit.moves.push({ moveId: mDef.id, pp: mDef.maxPp, maxPp: mDef.maxPp });
        } else {
          unit.moves.shift();
          unit.moves.push({ moveId: mDef.id, pp: mDef.maxPp, maxPp: mDef.maxPp });
        }
        learnedMoves.push(mDef.name);
      }
    }
  }

  return {
    leveledUp: levelsGained > 0,
    levelsGained,
    newLevel: unit.level,
    evolvedFrom,
    evolvedTo,
    learnedMoves,
  };
}

export function calculateRecruitChance(target: UnitInstance, itemId: "offer_letter" | "headhunter"): number {
  const sp = SPECIES[target.speciesId];
  const hpRatio = target.hp / Math.max(1, target.maxHp);
  const itemMult = itemId === "headhunter" ? 1.8 : 1.0;
  // Lower HP drastically raises recruit chance (classic Pokemon feel!)
  const hpFactor = 0.35 + (1 - hpRatio) * 0.85;
  const raw = sp.catchRate * hpFactor * itemMult;
  return Math.max(0.08, Math.min(0.96, raw));
}

export function attemptRecruit(
  state: SaveState,
  target: UnitInstance,
  itemId: "offer_letter" | "headhunter",
  rng: () => number = Math.random
): { success: boolean; chance: number; destination: "party" | "bench" | "none" } {
  if ((state.bag[itemId] ?? 0) <= 0) {
    return { success: false, chance: 0, destination: "none" };
  }
  state.bag[itemId] -= 1;
  const chance = calculateRecruitChance(target, itemId);
  const roll = rng();
  if (roll <= chance) {
    const recruited: UnitInstance = {
      ...target,
      uid: nextUid(),
      moves: target.moves.map((m) => ({ ...m })),
    };
    state.stats.recruited += 1;
    if (state.party.length < 6) {
      state.party.push(recruited);
      return { success: true, chance, destination: "party" };
    }
    state.bench.push(recruited);
    return { success: true, chance, destination: "bench" };
  }
  return { success: false, chance, destination: "none" };
}

export function useHealingItem(
  state: SaveState,
  unit: UnitInstance,
  itemId: "espresso" | "double_shot"
): { healed: number; ok: boolean } {
  if ((state.bag[itemId] ?? 0) <= 0 || unit.hp <= 0 || unit.hp >= unit.maxHp) {
    return { healed: 0, ok: false };
  }
  state.bag[itemId] -= 1;
  const before = unit.hp;
  if (itemId === "double_shot") {
    unit.hp = unit.maxHp;
  } else {
    unit.hp = Math.min(unit.maxHp, unit.hp + 45);
  }
  return { healed: unit.hp - before, ok: true };
}

export function useEndorsementItem(
  state: SaveState,
  unit: UnitInstance
): LevelUpSummary | null {
  if ((state.bag.endorsement ?? 0) <= 0 || unit.level >= 50) return null;
  state.bag.endorsement -= 1;
  const needed = Math.max(1, unit.xpToNext - unit.xp);
  const summary = awardXpAndLevelUp(unit, needed);
  if (summary.evolvedTo) state.stats.evolutions += 1;
  return summary;
}

export function buyItem(state: SaveState, itemId: ItemId, qty = 1): boolean {
  const def = ITEMS[itemId];
  const total = def.price * qty;
  if (state.cash < total) return false;
  state.cash -= total;
  state.bag[itemId] = (state.bag[itemId] ?? 0) + qty;
  return true;
}

export function spawnWildEncounter(zoneId: string, rng: () => number = Math.random): BattleContext {
  const zone = GRASS_ZONES[zoneId] ?? GRASS_ZONES.job_fair;
  const speciesId = zone.pool[Math.floor(rng() * zone.pool.length)];
  const level = zone.minLv + Math.floor(rng() * (zone.maxLv - zone.minLv + 1));
  const wildUnit = createUnit(speciesId, level);
  return {
    kind: "wild",
    title: `Wild ${SPECIES[speciesId].name}`,
    subtitle: `${zone.name} Encounter`,
    rewardCash: 25 + level * 6,
    enemyTeam: [wildUnit],
    enemyActiveIdx: 0,
    playerActiveIdx: 0,
    playerAtkStage: 0,
    playerDefStage: 0,
    enemyAtkStage: 0,
    enemyDefStage: 0,
    log: [`A wild ${SPECIES[speciesId].name} (Lv ${level}) appeared at the ${zone.name}!`],
    finished: false,
    outcome: "ongoing",
  };
}

export function createTrainerBattle(
  kind: BattleKind,
  trainer: TrainerDef,
  extras?: { gymId?: GymId; e4Index?: number; f500Rank?: number; titleOverride?: string }
): BattleContext {
  const enemyTeam = trainer.team.map((spec: TrainerUnitSpec) =>
    createUnit(spec.speciesId, spec.level, spec.nickname)
  );
  return {
    kind,
    title: extras?.titleOverride ?? trainer.name,
    subtitle: trainer.title,
    trainerId: trainer.id,
    gymId: extras?.gymId,
    e4Index: extras?.e4Index,
    f500Rank: extras?.f500Rank,
    rewardCash: trainer.rewardCash,
    quoteAfter: trainer.quoteAfter,
    enemyTeam,
    enemyActiveIdx: 0,
    playerActiveIdx: 0,
    playerAtkStage: 0,
    playerDefStage: 0,
    enemyAtkStage: 0,
    enemyDefStage: 0,
    log: [`${trainer.name}: "${trainer.quoteBefore}"`, `${trainer.name} sent out ${unitDisplayName(enemyTeam[0])}!`],
    finished: false,
    outcome: "ongoing",
  };
}

export function pickEnemyMove(enemy: UnitInstance, player: UnitInstance, rng: () => number = Math.random): Move {
  const defType = SPECIES[player.speciesId].type;
  const available = enemy.moves.filter((m) => m.pp > 0).map((m) => MOVES[m.moveId]);
  if (available.length === 0) return MOVES.interrupt;

  // Prefer heal if below 35% HP
  if (enemy.hp < enemy.maxHp * 0.35) {
    const healMove = available.find((m) => m.effect === "heal");
    if (healMove && rng() < 0.65) return healMove;
  }

  // Prefer super-effective damaging moves
  const scored = available.map((m) => {
    const eff = m.power > 0 ? getTypeEffectiveness(m.type, defType) : 1;
    return { move: m, score: m.power > 0 ? m.power * eff : 38 };
  });
  scored.sort((a, b) => b.score - a.score);
  return rng() < 0.72 ? scored[0].move : available[Math.floor(rng() * available.length)];
}

export function firstAliveIndex(team: UnitInstance[]): number {
  return team.findIndex((u) => u.hp > 0);
}

export function canChallengeEliteFour(state: SaveState): boolean {
  return state.badges.length >= 4;
}

export function recordGymVictory(state: SaveState, gymId: GymId): boolean {
  if (!state.badges.includes(gymId)) {
    state.badges.push(gymId);
    return true;
  }
  return false;
}

export function recordEliteFourVictory(state: SaveState): void {
  state.eliteFourCleared = true;
  state.hasBusinessIntelligence = true;
  if (!state.keyItems.includes("business_intelligence")) {
    state.keyItems.push("business_intelligence");
  }
}

export function foundCompany(state: SaveState, companyName: string): void {
  const trimmed = companyName.trim() || "Finley Ventures";
  state.companyName = trimmed;
  if (state.f500Rank > 500 || state.f500Rank <= 0) {
    state.f500Rank = 500;
  }
}

export function getNextF500Rival(state: SaveState) {
  return F500_RIVALS.find((r) => !state.f500DefeatedRanks.includes(r.rank)) ?? null;
}

export function recordF500Victory(state: SaveState, targetRank: number): void {
  if (!state.f500DefeatedRanks.includes(targetRank)) {
    state.f500DefeatedRanks.push(targetRank);
  }
  if (targetRank < state.f500Rank) {
    state.f500Rank = targetRank;
  }
}
