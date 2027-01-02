import type { Mode } from "../data/config";
export interface Point {
  x: number;
  y: number;
}
export interface Island extends Point {
  width: number;
  upper: boolean;
}
export interface Pickup extends Point {
  kind: "star" | "fairy";
}
export interface World {
  seed: number;
  islands: Island[];
  items: Pickup[];
  end: number;
  level: number;
  index: number;
  multiplier: number;
}
export type Cue =
  | "jump"
  | "wings"
  | "dash"
  | "star"
  | "fairy"
  | "rescue"
  | "wish"
  | "dolphin"
  | "finish"
  | "biome"
  | "super";
export interface Effect extends Point {
  kind: Cue;
  points?: number;
}
export interface Run extends Point {
  mode: Mode;
  world: World;
  phase: "playing" | "between" | "summary" | "paused" | "finished";
  elapsed: number;
  race?: import("./race").Race;
  wishes: number[];
  events: Effect[];
  speed: number;
  speedMultiplier: number;
  travelBonus: number;
  dashBuffer: number;
  dashChain: boolean;
  vy: number;
  ground: boolean;
  wings: boolean;
  held: boolean;
  coyote: number;
  buffer: number;
  hold: number;
  dash: number;
  cooldown: number;
  rescue: number;
  shield: number;
  bonus: number;
  stars: number;
  fairies: number;
  combo: { points: number; chain: number; until: number; superUntil: number };
  starCombo: number;
  fairyCombo: number;
  starTime: number;
  fairyTime: number;
}
