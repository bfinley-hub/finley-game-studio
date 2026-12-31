export type DiscType = "D" | "I" | "S" | "C";

export type PropKind = "coffee" | "forged_form" | "exec_memo";

export type GamePhase =
  | "title"
  | "playing"
  | "bluff"
  | "level_clear"
  | "fired"
  | "victory";

export interface Vec2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RoomDef {
  id: string;
  name: string;
  subtitle?: string;
  rect: Rect;
  floorColor: string;
  tileColor: string;
}

export interface FurnitureDef {
  id: string;
  label?: string;
  rect: Rect;
  color: string;
  accent?: string;
  blocksSight?: boolean;
}

export interface HidingSpotDef {
  id: string;
  label: string;
  x: number;
  y: number;
  radius: number;
  kind: "cooler" | "plant" | "crates" | "closet" | "table";
}

export interface PickupDef {
  id: string;
  kind: PropKind;
  label: string;
  x: number;
  y: number;
  replenishable?: boolean;
}

export interface ObjectiveDef {
  id: string;
  title: string;
  shortLabel: string;
  actionVerb: string;
  x: number;
  y: number;
  doneToast: string;
}

export interface NpcDef {
  id: string;
  name: string;
  role: string;
  disc: DiscType;
  shirtColor: string;
  hairColor: string;
  waypoints: Vec2[];
  speed: number;
  visionRange: number;
  visionHalfAngle: number; // radians
  accusations: string[];
}

export interface LevelDef {
  id: string;
  index: number;
  name: string;
  subtitle: string;
  briefing: string;
  width: number;
  height: number;
  tileSize: number;
  playerStart: Vec2;
  exit: {
    x: number;
    y: number;
    w: number;
    h: number;
    label: string;
  };
  walls: Rect[];
  rooms: RoomDef[];
  furniture: FurnitureDef[];
  hidingSpots: HidingSpotDef[];
  pickups: PickupDef[];
  objectives: ObjectiveDef[];
  npcs: NpcDef[];
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: number;
  radius: number;
  hidingSpotId: string | null;
  laptopWalkTimer: number;
  laptopWalkCooldown: number;
  decoyCooldown: number;
  props: Record<PropKind, number>;
  path: Vec2[];
  walkPhase: number;
}

export interface NpcState {
  def: NpcDef;
  x: number;
  y: number;
  facing: number;
  radius: number;
  waypointIndex: number;
  pauseTimer: number;
  suspicion: number; // 0..100
  alertState: "patrol" | "suspicious" | "lured" | "grace" | "accomplice";
  graceTimer: number;
  lureTarget: Vec2 | null;
  lureTimer: number;
  speech: { text: string; timer: number } | null;
  walkPhase: number;
}

export interface DecoyState {
  x: number;
  y: number;
  timer: number;
  maxTimer: number;
  radius: number;
  line: string;
}

export interface BluffChoice {
  id: string;
  label: string;
  tag: string;
  kind: "disc" | "prop" | "vouch";
  disc?: DiscType;
  prop?: PropKind;
  vouchNpcName?: string;
}

export interface BluffResolution {
  success: boolean;
  exposedDelta: number;
  npcReply: string;
  summary: string;
  recruitedAccomplice?: boolean;
}

export interface BluffModalState {
  npcId: string;
  npcName: string;
  npcRole: string;
  npcDisc: DiscType;
  accusation: string;
  choices: BluffChoice[];
  resolution: BluffResolution | null;
}

export interface ToastItem {
  id: number;
  text: string;
  tone: "info" | "good" | "warn" | "bad";
  timer: number;
}

export interface ContextAction {
  kind: "objective" | "pickup" | "hide" | "unhide" | "befriend" | "exit";
  targetId: string;
  label: string;
  x: number;
  y: number;
}

export interface LevelStats {
  elapsedSec: number;
  bluffsPassed: number;
  bluffsFailed: number;
  accomplicesMade: number;
  decoysUsed: number;
}

export interface GameState {
  phase: GamePhase;
  levelIndex: number;
  level: LevelDef;
  player: PlayerState;
  npcs: NpcState[];
  completedObjectives: Set<string>;
  collectedPickups: Set<string>;
  exposed: number; // 0..100
  decoy: DecoyState | null;
  bluff: BluffModalState | null;
  toasts: ToastItem[];
  nextToastId: number;
  nearestAction: ContextAction | null;
  stats: LevelStats;
  firedReason: string;
  soundMuted: boolean;
}
