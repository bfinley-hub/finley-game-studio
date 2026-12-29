import { classes, type Hero } from "../data/classes";
import { pos, spawn } from "../data/worldMap";
import type { WorldState, NpcState, EnemyState, ResourceNode } from "./types";
export function createWorld(
  hero: Hero = "Warrior",
  name = "Shrimp",
): WorldState {
  const body = { face: Math.PI / 2, walking: false, flash: 0 };
  const npcs: NpcState[] = [],
    enemies: EnemyState[] = [],
    nodes: ResourceNode[] = [];
  function npc(
    id: string,
    name: string,
    x: number,
    y: number,
    chat = "",
    ...points: number[][]
  ) {
    npcs.push({
      ...body,
      id,
      name,
      ...pos(x, y),
      next: 0,
      chat,
      waypoints: points.map(([a, b]) => pos(a, b)),
    });
  }
  npc("rowan", "Elder Rowan", 20, 48);
  npc("borin", "Master Borin", 26, 46);
  npc("anvil", "Anvil", 28, 46);
  npc("mira", "Merchant Mira", 16, 47);
  npc(
    "alden",
    "Alden the Squire",
    22,
    41,
    "The north road needs us!",
    [22, 45],
    [22, 36],
  );
  npc(
    "lyra",
    "Lyra Swiftbow",
    18,
    51,
    "Heading to the quarry?",
    [24, 51],
    [17, 51],
  );
  npc(
    "bram",
    "Bram the Tinker",
    30,
    49,
    "Fine day for forging.",
    [26, 49],
    [34, 49],
  );
  function group(name: string, level: number, ...points: number[][]) {
    points.forEach(([x, y], i) => {
      const lv = level + (level === 7 ? 0 : i % 2),
        maxHp = level === 7 ? 1050 : level === 0 ? 9999 : 25 + lv * 23;
      enemies.push({
        ...body,
        id: "e" + enemies.length,
        name,
        level: lv,
        ...pos(x, y),
        home: pos(x, y),
        maxHp,
        hp: maxHp,
        aggro: false,
        attackTimer: 0,
        respawn: 0,
        root: 0,
        slow: 0,
        stun: 0,
        slam: 2,
      });
    });
  }
  group("Training Dummy", 0, [27, 51]);
  group(
    "Timber Wolf",
    1,
    [21, 32],
    [23, 28],
    [21, 24],
    [23, 20],
    [28, 17],
    [35, 19],
    [37, 48],
    [42, 47],
  );
  group(
    "Forest Bandit",
    2,
    [39, 18],
    [49, 17],
    [53, 19],
    [58, 17],
    [62, 19],
    [51, 48],
    [58, 49],
  );
  group(
    "Kobold Miner",
    3,
    [23, 70],
    [21, 75],
    [27, 77],
    [33, 75],
    [39, 77],
    [46, 75],
  );
  group("Stone Golem", 4, [22, 81], [50, 77], [56, 75]);
  group("Skeletal Guard", 5, [69, 48], [73, 47], [77, 49], [86, 48]);
  group("Warden Malakor", 7, [82, 48]);
  function resource(item: ResourceNode["item"], ...points: number[][]) {
    for (const [x, y] of points)
      nodes.push({ id: "n" + nodes.length, item, ...pos(x, y), respawn: 0 });
  }
  resource("copper", [21, 64], [23, 67], [21, 72], [30, 75], [43, 77]);
  resource("iron", [23, 65], [21, 68], [23, 73], [36, 77], [53, 75]);
  resource("herb", [23, 30], [21, 21], [32, 17], [54, 48]);
  resource("wood", [21, 26], [23, 18], [36, 19], [60, 47]);
  return {
    player: {
      ...body,
      ...spawn,
      hero,
      name,
      level: 1,
      xp: 0,
      gold: 20,
      hp: classes[hero].hp,
      resource: 100,
      cooldowns: [0, 0, 0, 0, 0],
      bag: { potion: 4 },
      gear: {},
      quest: 0,
      accepted: false,
      credit: 0,
      crafted: false,
      target: "",
      auto: false,
      attackTimer: 0,
      combat: 0,
      armor: 0,
      speed: 0,
      shield: 0,
      absorb: 0,
      move: { x: 0, y: 0 },
      path: [],
      pending: "",
      mining: "",
      cast: 0,
    },
    npcs,
    enemies,
    nodes,
    loot: [],
    projectiles: [],
    texts: [],
    zones: [],
    time: 0,
    sequence: 0,
  };
}
