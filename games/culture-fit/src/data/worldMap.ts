import type { GymId } from "../types.ts";

export type TileKind =
  | "grass"
  | "road"
  | "tree"
  | "water"
  | "plaza"
  | "tall_job_fair"
  | "tall_linkedin"
  | "tall_happy_hour"
  | "tall_exec_mixer"
  | "building"
  | "door";

export interface BuildingDef {
  id: string;
  name: string;
  shortLabel: string;
  x: number;
  y: number;
  w: number;
  h: number;
  doorX: number;
  doorY: number;
  roofColor: string;
  wallColor: string;
  kind: "mom" | "coffee" | "mart" | "gym" | "hq" | "player_hq";
  gymId?: GymId;
  fastTravelX: number;
  fastTravelY: number;
}

export interface WorldSignDef {
  x: number;
  y: number;
  title: string;
  text: string;
}

export const MAP_W = 32;
export const MAP_H = 24;
export const TILE_SIZE = 32;

export const BUILDINGS: BuildingDef[] = [
  {
    id: "mom_house",
    name: "Mom's House",
    shortLabel: "MOM'S HOUSE",
    x: 2,
    y: 17,
    w: 5,
    h: 4,
    doorX: 4,
    doorY: 20,
    roofColor: "#b45309",
    wallColor: "#fef3c7",
    kind: "mom",
    fastTravelX: 4,
    fastTravelY: 21,
  },
  {
    id: "coffee_shop",
    name: "Bean & Heal Coffee Shop",
    shortLabel: "COFFEE HEAL",
    x: 9,
    y: 11,
    w: 5,
    h: 4,
    doorX: 11,
    doorY: 14,
    roofColor: "#dc2626",
    wallColor: "#fee2e2",
    kind: "coffee",
    fastTravelX: 11,
    fastTravelY: 15,
  },
  {
    id: "office_mart",
    name: "Office Mart",
    shortLabel: "OFFICE MART",
    x: 18,
    y: 11,
    w: 5,
    h: 4,
    doorX: 20,
    doorY: 14,
    roofColor: "#2563eb",
    wallColor: "#dbeafe",
    kind: "mart",
    fastTravelX: 20,
    fastTravelY: 15,
  },
  {
    id: "gym_rick",
    name: "Slick Rick's Liquors",
    shortLabel: "GYM 1: RICK'S",
    x: 2,
    y: 9,
    w: 5,
    h: 4,
    doorX: 4,
    doorY: 12,
    roofColor: "#991b1b",
    wallColor: "#fca5a5",
    kind: "gym",
    gymId: "rick",
    fastTravelX: 4,
    fastTravelY: 13,
  },
  {
    id: "gym_freshmart",
    name: "FreshMart Grocery",
    shortLabel: "GYM 2: FRESHMART",
    x: 24,
    y: 17,
    w: 6,
    h: 4,
    doorX: 27,
    doorY: 20,
    roofColor: "#1d4ed8",
    wallColor: "#bfdbfe",
    kind: "gym",
    gymId: "freshmart",
    fastTravelX: 27,
    fastTravelY: 21,
  },
  {
    id: "gym_boiler",
    name: "Boiler Room Call Center",
    shortLabel: "GYM 3: BOILER RM",
    x: 2,
    y: 2,
    w: 6,
    h: 4,
    doorX: 5,
    doorY: 5,
    roofColor: "#d97706",
    wallColor: "#fde68a",
    kind: "gym",
    gymId: "boiler",
    fastTravelX: 5,
    fastTravelY: 6,
  },
  {
    id: "gym_apex",
    name: "Apex Synergy Corp",
    shortLabel: "GYM 4: APEX",
    x: 24,
    y: 2,
    w: 6,
    h: 4,
    doorX: 27,
    doorY: 5,
    roofColor: "#15803d",
    wallColor: "#bbf7d0",
    kind: "gym",
    gymId: "apex",
    fastTravelX: 27,
    fastTravelY: 6,
  },
  {
    id: "luminary_hq",
    name: "Luminary Global HQ Tower",
    shortLabel: "LUMINARY HQ (E4)",
    x: 12,
    y: 1,
    w: 8,
    h: 5,
    doorX: 16,
    doorY: 5,
    roofColor: "#ca8a04",
    wallColor: "#fef08a",
    kind: "hq",
    fastTravelX: 16,
    fastTravelY: 6,
  },
  {
    id: "player_hq",
    name: "Your Company HQ",
    shortLabel: "YOUR HQ (F500)",
    x: 25,
    y: 10,
    w: 5,
    h: 4,
    doorX: 27,
    doorY: 13,
    roofColor: "#7c3aed",
    wallColor: "#ede9fe",
    kind: "player_hq",
    fastTravelX: 27,
    fastTravelY: 14,
  },
];

export const WORLD_SIGNS: WorldSignDef[] = [
  {
    x: 15,
    y: 15,
    title: "Luminary Global Billboard",
    text: "✨ LUMINARY GLOBAL — #1 Best Place to Work 10 Years Running! 'Making the World a Better Place!' Collect all 4 Job Badges to interview at HQ Tower!",
  },
  {
    x: 8,
    y: 19,
    title: "Job Fair Grass",
    text: "Networking Tall Grass! Walk in to meet wild Lv 3–6 Personalities and throw Offer Letters to recruit up to 6 employees!",
  },
];

export function buildWorldTiles(): TileKind[][] {
  const grid: TileKind[][] = Array.from({ length: MAP_H }, () =>
    Array.from({ length: MAP_W }, () => "grass" as TileKind)
  );

  // Border trees
  for (let x = 0; x < MAP_W; x++) {
    grid[0][x] = "tree";
    grid[MAP_H - 1][x] = "tree";
  }
  for (let y = 0; y < MAP_H; y++) {
    grid[y][0] = "tree";
    grid[y][MAP_W - 1] = "tree";
  }

  // Main paved roads
  // Horizontal main avenues: y = 7, y = 15, y = 21
  for (let x = 2; x < MAP_W - 2; x++) {
    grid[7][x] = "road";
    grid[15][x] = "road";
    grid[16][x] = "road";
    grid[21][x] = "road";
  }
  // Vertical main streets: x = 7, x = 15, x = 16, x = 23
  for (let y = 6; y < MAP_H - 2; y++) {
    grid[y][7] = "road";
    grid[y][15] = "road";
    grid[y][16] = "road";
    grid[y][23] = "road";
  }

  // Central Plaza in front of Luminary HQ & Coffee/Mart
  for (let y = 6; y <= 9; y++) {
    for (let x = 12; x <= 19; x++) {
      grid[y][x] = "plaza";
    }
  }
  // Fountain pond in plaza center-ish (decor)
  grid[9][15] = "water";
  grid[9][16] = "water";

  // 4 Networking Tall Grass Zones
  // 1) Job Fair (Lv 3-6) south-center
  for (let y = 17; y <= 20; y++) {
    for (let x = 9; x <= 14; x++) {
      grid[y][x] = "tall_job_fair";
    }
  }
  // 2) LinkedIn Feed (Lv 8-12) south-east-center
  for (let y = 17; y <= 20; y++) {
    for (let x = 17; x <= 22; x++) {
      grid[y][x] = "tall_linkedin";
    }
  }
  // 3) Happy Hour (Lv 14-19) mid-north-west
  for (let y = 8; y <= 10; y++) {
    for (let x = 8; x <= 11; x++) {
      grid[y][x] = "tall_happy_hour";
    }
  }
  // 4) Executive Mixer (Lv 22-29) mid-north-east
  for (let y = 8; y <= 10; y++) {
    for (let x = 20; x <= 22; x++) {
      grid[y][x] = "tall_exec_mixer";
    }
  }

  // Place buildings & doors
  for (const b of BUILDINGS) {
    for (let y = b.y; y < b.y + b.h; y++) {
      for (let x = b.x; x < b.x + b.w; x++) {
        grid[y][x] = "building";
      }
    }
    grid[b.doorY][b.doorX] = "door";
    // Ensure tile directly south of door is walkable road/plaza
    if (b.doorY + 1 < MAP_H - 1 && grid[b.doorY + 1][b.doorX] === "grass") {
      grid[b.doorY + 1][b.doorX] = "road";
    }
  }

  return grid;
}

export const WORLD_TILES = buildWorldTiles();

export function isWalkable(x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return false;
  const t = WORLD_TILES[y][x];
  return t !== "tree" && t !== "building" && t !== "water";
}

export function getGrassZoneAt(x: number, y: number): string | null {
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return null;
  const t = WORLD_TILES[y][x];
  if (t === "tall_job_fair") return "job_fair";
  if (t === "tall_linkedin") return "linkedin_feed";
  if (t === "tall_happy_hour") return "happy_hour";
  if (t === "tall_exec_mixer") return "exec_mixer";
  return null;
}

export function getBuildingAtDoor(x: number, y: number): BuildingDef | null {
  return BUILDINGS.find((b) => b.doorX === x && b.doorY === y) ?? null;
}

export function getSignAt(x: number, y: number): WorldSignDef | null {
  return WORLD_SIGNS.find((s) => s.x === x && s.y === y) ?? null;
}
