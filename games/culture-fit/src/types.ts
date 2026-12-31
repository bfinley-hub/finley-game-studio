export type DiscType = "D" | "I" | "S" | "C";

export type MoveEffect = "none" | "heal" | "atkUp" | "defDown" | "drain";

export interface Move {
  id: string;
  name: string;
  type: DiscType;
  power: number;
  accuracy: number;
  maxPp: number;
  effect: MoveEffect;
  desc: string;
}

export interface Species {
  id: string;
  name: string;
  type: DiscType;
  roleTitle: string;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
  spriteSheet: "starters" | "foes";
  spriteCol: number;
  spriteRow: number;
  evolveLevel?: number;
  evolvesTo?: string;
  learnset: { level: number; moveId: string }[];
  flavor: string;
  catchRate: number; // 0.25 - 0.85
}

export interface UnitMoveSlot {
  moveId: string;
  pp: number;
  maxPp: number;
}

export interface UnitInstance {
  uid: string;
  speciesId: string;
  nickname?: string;
  level: number;
  xp: number;
  xpToNext: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  moves: UnitMoveSlot[];
}

export type ItemId =
  | "espresso"
  | "double_shot"
  | "offer_letter"
  | "headhunter"
  | "endorsement";

export interface ItemDef {
  id: ItemId;
  name: string;
  price: number;
  category: "heal" | "recruit" | "xp";
  desc: string;
  icon: string;
}

export type GymId = "rick" | "freshmart" | "boiler" | "apex";

export interface TrainerUnitSpec {
  speciesId: string;
  level: number;
  nickname?: string;
}

export interface TrainerDef {
  id: string;
  name: string;
  title: string;
  quoteBefore: string;
  quoteAfter: string;
  rewardCash: number;
  team: TrainerUnitSpec[];
  spriteSheet: "starters" | "foes";
  spriteCol: number;
  spriteRow: number;
}

export interface GymDef {
  id: GymId;
  order: number;
  name: string;
  shortName: string;
  badgeName: string;
  badgeIcon: string;
  levelRange: string;
  specialty: DiscType;
  loreBlurb: string;
  trainers: TrainerDef[];
  leader: TrainerDef;
}

export interface F500RivalDef {
  rank: number; // 400, 300, 200, 100, 50, 10, 1
  companyName: string;
  ceoName: string;
  tagline: string;
  biWeaknessNote: string;
  rewardCash: number;
  team: TrainerUnitSpec[];
  spriteSheet: "starters" | "foes";
  spriteCol: number;
  spriteRow: number;
}

export type Direction = "up" | "down" | "left" | "right";

export type GameScreen =
  | "title"
  | "intro_mom"
  | "starter_pick"
  | "overworld"
  | "battle"
  | "twist_cutscene"
  | "company_founding";

export interface SaveState {
  version: 5;
  playerX: number;
  playerY: number;
  facing: Direction;
  party: UnitInstance[]; // max 6
  bench: UnitInstance[];
  cash: number;
  bag: Record<ItemId, number>;
  keyItems: string[]; // e.g. ["business_intelligence"]
  badges: GymId[];
  defeatedTrainers: string[];
  eliteFourCleared: boolean;
  hasBusinessIntelligence: boolean;
  companyName: string | null;
  f500Rank: number; // 500 when founded -> 400 -> 300 -> 200 -> 100 -> 50 -> 10 -> 1
  f500DefeatedRanks: number[];
  muted: boolean;
  stats: {
    battlesWon: number;
    recruited: number;
    evolutions: number;
  };
}

export type BattleKind = "wild" | "gym_trainer" | "gym_leader" | "elite_four" | "f500";

export interface BattleContext {
  kind: BattleKind;
  title: string;
  subtitle: string;
  trainerId?: string;
  gymId?: GymId;
  e4Index?: number;
  f500Rank?: number;
  rewardCash: number;
  quoteAfter?: string;
  enemyTeam: UnitInstance[];
  enemyActiveIdx: number;
  playerActiveIdx: number;
  playerAtkStage: number;
  playerDefStage: number;
  enemyAtkStage: number;
  enemyDefStage: number;
  log: string[];
  finished: boolean;
  outcome: "ongoing" | "win" | "lose" | "run" | "caught";
}
