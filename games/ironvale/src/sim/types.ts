import type { Hero } from "../data/classes";
import type { Item, Slot } from "../data/items";
import type { Point } from "../data/worldMap";
import type { recipes } from "../data/recipes";
export interface Actor extends Point {
  name: string;
  face: number;
  walking: boolean;
  flash: number;
}
export interface PlayerState extends Actor {
  hero: Hero;
  level: number;
  xp: number;
  gold: number;
  hp: number;
  resource: number;
  cooldowns: number[];
  bag: Partial<Record<Item, number>>;
  gear: Partial<Record<Slot, Item>>;
  quest: number;
  accepted: boolean;
  credit: number;
  crafted: boolean;
  target: string;
  auto: boolean;
  attackTimer: number;
  combat: number;
  armor: number;
  speed: number;
  shield: number;
  absorb: number;
  move: Point;
  path: Point[];
  pending: string;
  mining: string;
  cast: number;
}
export interface EnemyState extends Actor {
  id: string;
  home: Point;
  level: number;
  hp: number;
  maxHp: number;
  aggro: boolean;
  respawn: number;
  attackTimer: number;
  slam: number;
  root: number;
  slow: number;
  stun: number;
}
export interface NpcState extends Actor {
  id: string;
  waypoints: Point[];
  next: number;
  chat: string;
}
export interface ResourceNode extends Point {
  id: string;
  item: "copper" | "iron" | "herb" | "wood";
  respawn: number;
}
export interface LootDrop extends Point {
  id: string;
  item: Item;
  gold: number;
}
export interface Projectile extends Point {
  target: string;
  kind: string;
  damage: number;
  speed: number;
}
export interface TelegraphZone extends Point {
  time: number;
  radius: number;
}
export interface FloatingText extends Point {
  text: string;
  color: string;
  time: number;
}
export interface WorldState {
  player: PlayerState;
  enemies: EnemyState[];
  npcs: NpcState[];
  nodes: ResourceNode[];
  loot: LootDrop[];
  projectiles: Projectile[];
  zones: TelegraphZone[];
  texts: FloatingText[];
  time: number;
  sequence: number;
}
export type PlayerIntent =
  | ({ type: "move" | "moveTo" } & Point)
  | { type: "target"; id: string }
  | { type: "castAbility"; slot: number }
  | { type: "interact"; id?: string }
  | { type: "equipItem" | "useItem" | "buyItem" | "sellItem"; item: Item }
  | { type: "craftRecipe"; recipe: keyof typeof recipes }
  | { type: "acceptQuest" | "turnInQuest" | "respawn" | "attack" };
export type SimEvent =
  | { type: "log" | "panel" | "sound" | "banner"; value: string }
  | { type: "effect"; value: string; x: number; y: number; angle: number };
