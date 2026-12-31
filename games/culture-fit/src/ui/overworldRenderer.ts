import { BUILDINGS, MAP_H, MAP_W, TILE_SIZE, WORLD_SIGNS, WORLD_TILES } from "../data/worldMap.ts";
import type { BuildingDef } from "../data/worldMap.ts";
import type { Direction, SaveState } from "../types.ts";

export interface OverworldRenderParams {
  canvas: HTMLCanvasElement;
  state: SaveState;
  timeMs: number;
  walkPhase: number;
  targetTile: { x: number; y: number } | null;
}

export interface CameraInfo {
  camX: number;
  camY: number;
  scale: number;
}

// Decorative Town NPCs placed on safe non-blocking plaza/sidewalk tiles
const TOWN_NPCS = [
  { x: 13, y: 15, hair: "#92400e", coat: "#db2777", facing: "down" as Direction },
  { x: 18, y: 8, hair: "#1e293b", coat: "#0284c7", facing: "left" as Direction },
  { x: 6, y: 20, hair: "#f59e0b", coat: "#16a34a", facing: "right" as Direction },
];

// Decorative streetlamps & park benches on safe grass/plaza corners
const LAMPS = [
  { x: 8, y: 14 },
  { x: 17, y: 14 },
  { x: 12, y: 6 },
  { x: 19, y: 6 },
  { x: 8, y: 20 },
  { x: 22, y: 20 },
];

const BENCHES = [
  { x: 13, y: 9 },
  { x: 18, y: 9 },
];

export function computeCamera(canvas: HTMLCanvasElement, state: SaveState): CameraInfo {
  const w = canvas.width;
  const h = canvas.height;
  const scale = w < 520 ? 1.25 : 1.5;
  const viewW = w / scale;
  const viewH = h / scale;
  const worldW = MAP_W * TILE_SIZE;
  const worldH = MAP_H * TILE_SIZE;
  const px = (state.playerX + 0.5) * TILE_SIZE;
  const py = (state.playerY + 0.5) * TILE_SIZE;
  const camX = Math.max(0, Math.min(worldW - viewW, px - viewW / 2));
  const camY = Math.max(0, Math.min(worldH - viewH, py - viewH / 2));
  return { camX, camY, scale };
}

export function screenToTile(
  canvas: HTMLCanvasElement,
  state: SaveState,
  clientX: number,
  clientY: number
): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  const dprX = canvas.width / Math.max(1, rect.width);
  const dprY = canvas.height / Math.max(1, rect.height);
  const sx = (clientX - rect.left) * dprX;
  const sy = (clientY - rect.top) * dprY;
  const { camX, camY, scale } = computeCamera(canvas, state);
  const wx = sx / scale + camX;
  const wy = sy / scale + camY;
  return {
    x: Math.max(0, Math.min(MAP_W - 1, Math.floor(wx / TILE_SIZE))),
    y: Math.max(0, Math.min(MAP_H - 1, Math.floor(wy / TILE_SIZE))),
  };
}

function tileAt(x: number, y: number): string {
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return "tree";
  return WORLD_TILES[y][x];
}

export function renderOverworld({ canvas, state, timeMs, walkPhase, targetTile }: OverworldRenderParams): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;

  const { camX, camY, scale } = computeCamera(canvas, state);
  ctx.fillStyle = "#166534";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.scale(scale, scale);
  ctx.translate(-Math.round(camX), -Math.round(camY));

  const sway = Math.sin(timeMs / 340) * 1.6;
  const flowerSway = Math.sin(timeMs / 520) * 0.9;

  // 1) Draw Ground Tiles
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const t = WORLD_TILES[y][x];
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const hash = (x * 31 + y * 17) & 63;

      if (t === "grass" || t === "tree") {
        // Rich layered GBA meadow tile
        ctx.fillStyle = (x + y) % 2 === 0 ? "#48c76e" : "#40bc66";
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        // Subtle clover patch
        if (hash % 4 === 0) {
          ctx.fillStyle = "#35a858";
          ctx.fillRect(px + 4, py + 8, 6, 3);
          ctx.fillRect(px + 18, py + 22, 7, 3);
        }
        // Subtle grass blades
        if (hash % 3 === 0) {
          ctx.fillStyle = "#2b944b";
          ctx.fillRect(px + 7, py + 12, 2, 5);
          ctx.fillRect(px + 10, py + 14, 2, 4);
          ctx.fillStyle = "#6ee78e";
          ctx.fillRect(px + 8, py + 11, 2, 2);
        }
        // Animated wildflowers on non-tree grass
        if (t === "grass" && hash % 11 === 0) {
          const fc = hash % 3 === 0 ? "#fef08a" : hash % 3 === 1 ? "#f9a8d4" : "#ffffff";
          ctx.fillStyle = "#16a34a";
          ctx.fillRect(px + 20, py + 14, 2, 5);
          ctx.fillStyle = fc;
          ctx.fillRect(px + 19 + flowerSway, py + 11, 4, 4);
          ctx.fillStyle = "#f59e0b";
          ctx.fillRect(px + 20 + flowerSway, py + 12, 2, 2);
        }
      } else if (t === "road") {
        // Crisp asphalt road with sidewalk curbs & dashed yellow lines
        const upR = tileAt(x, y - 1) === "road";
        const dnR = tileAt(x, y + 1) === "road";
        const ltR = tileAt(x - 1, y) === "road";
        const rtR = tileAt(x + 1, y) === "road";

        ctx.fillStyle = "#334155";
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        // Subtle asphalt grain
        if ((x + y) % 2 === 0) {
          ctx.fillStyle = "#3b4a61";
          ctx.fillRect(px + 6, py + 6, 4, 3);
          ctx.fillRect(px + 20, py + 22, 4, 3);
        }
        // Sidewalk curbs on edges bordering non-road
        ctx.fillStyle = "#cbd5e1";
        if (!upR) {
          ctx.fillRect(px, py, TILE_SIZE, 3);
          ctx.fillStyle = "#94a3b8";
          ctx.fillRect(px, py + 3, TILE_SIZE, 1);
          ctx.fillStyle = "#cbd5e1";
        }
        if (!dnR) {
          ctx.fillRect(px, py + TILE_SIZE - 3, TILE_SIZE, 3);
        }
        if (!ltR) {
          ctx.fillRect(px, py, 3, TILE_SIZE);
        }
        if (!rtR) {
          ctx.fillRect(px + TILE_SIZE - 3, py, 3, TILE_SIZE);
        }

        // Dashed yellow lane dividers (single-lane & 2-lane boulevards) + crisp crosswalks only at true 4-way/T intersections
        const isTrueCross = (upR && dnR && ltR && rtR);
        if (isTrueCross) {
          ctx.fillStyle = "rgba(248,250,252,0.35)";
          ctx.fillRect(px + 4, py + 4, 4, 4);
          ctx.fillRect(px + TILE_SIZE - 8, py + 4, 4, 4);
          ctx.fillRect(px + 4, py + TILE_SIZE - 8, 4, 4);
          ctx.fillRect(px + TILE_SIZE - 8, py + TILE_SIZE - 8, 4, 4);
        } else if (ltR && rtR && !upR && dnR && x % 2 === 0) {
          // Top half of 2-lane horizontal boulevard -> yellow divider along bottom seam
          ctx.fillStyle = "#facc15";
          ctx.fillRect(px + 6, py + TILE_SIZE - 2, 18, 2);
        } else if (ltR && rtR && !upR && !dnR && x % 2 === 0) {
          ctx.fillStyle = "#facc15";
          ctx.fillRect(px + 8, py + 15, 14, 2);
        } else if (upR && dnR && !ltR && rtR && y % 2 === 0) {
          // Left half of 2-lane vertical boulevard -> yellow divider along right seam
          ctx.fillStyle = "#facc15";
          ctx.fillRect(px + TILE_SIZE - 2, py + 6, 2, 18);
        } else if (upR && dnR && !ltR && !rtR && y % 2 === 0) {
          ctx.fillStyle = "#facc15";
          ctx.fillRect(px + 15, py + 8, 2, 14);
        }
      } else if (t === "plaza") {
        // Warm GBA cobblestone plaza with subtle sandstone bricks
        ctx.fillStyle = (x + y) % 2 === 0 ? "#f5e6c8" : "#edd8b1";
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = "rgba(146, 64, 14, 0.14)";
        ctx.fillRect(px, py, TILE_SIZE, 1);
        ctx.fillRect(px, py + 16, TILE_SIZE, 1);
        ctx.fillRect(px + 15, py, 1, 16);
        ctx.fillRect(px + 7, py + 16, 1, 16);
        ctx.fillRect(px + 23, py + 16, 1, 16);
        // Subtle sunlit highlight brick
        if (hash % 5 === 0) {
          ctx.fillStyle = "rgba(255,255,255,0.28)";
          ctx.fillRect(px + 2, py + 2, 12, 12);
        }
      } else if (t === "water") {
        // Plaza fountain basin tile (fountain sculpture drawn cleanly over both water tiles below)
        ctx.fillStyle = "#0284c7";
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.fillStyle = "#bae6fd";
        const wave = Math.sin(timeMs / 360 + x * 1.4) * 3;
        ctx.fillRect(px + 6 + wave, py + 9, 12, 2);
        ctx.fillRect(px + 10 - wave, py + 21, 11, 2);
      } else if (t.startsWith("tall_")) {
        // Lush layered swaying Pokemon tall grass
        const palette =
          t === "tall_job_fair"
            ? { base: "#15803d", mid: "#22c55e", tip: "#86efac", spark: "#fde047" }
            : t === "tall_linkedin"
              ? { base: "#0369a1", mid: "#0ea5e9", tip: "#7dd3fc", spark: "#e0f2fe" }
              : t === "tall_happy_hour"
                ? { base: "#b45309", mid: "#f59e0b", tip: "#fde047", spark: "#fed7aa" }
                : { base: "#6b21a8", mid: "#9333ea", tip: "#e9d5ff", spark: "#f5d0fe" };

        ctx.fillStyle = palette.base;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        // Back row tufts
        for (let i = 0; i < 4; i++) {
          const bx = px + 3 + i * 7 + sway * (i % 2 === 0 ? 0.8 : -0.7);
          ctx.fillStyle = palette.mid;
          ctx.fillRect(bx, py + 4, 4, 11);
          ctx.fillStyle = palette.tip;
          ctx.fillRect(bx + 1, py + 3, 2, 4);
        }
        // Front row tufts
        for (let i = 0; i < 4; i++) {
          const bx = px + 5 + i * 7 - sway * (i % 2 === 0 ? 0.9 : -0.8);
          ctx.fillStyle = "#0f172a";
          ctx.globalAlpha = 0.22;
          ctx.fillRect(bx, py + 26, 4, 3);
          ctx.globalAlpha = 1;
          ctx.fillStyle = palette.mid;
          ctx.fillRect(bx, py + 16, 4, 11);
          ctx.fillStyle = palette.tip;
          ctx.fillRect(bx + 1, py + 15, 2, 4);
        }
      } else {
        ctx.fillStyle = "#48c76e";
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      }

      // Lush 3-tone GBA Tree
      if (t === "tree") {
        drawGbaTree(ctx, px, py);
      }
    }
  }

  // 2) Plaza Fountain Sculpture spanning (15,9)-(16,9)
  drawPlazaFountain(ctx, 15 * TILE_SIZE, 9 * TILE_SIZE, timeMs);

  // 3) Park Benches & Streetlamps
  for (const b of BENCHES) {
    drawBench(ctx, b.x * TILE_SIZE, b.y * TILE_SIZE);
  }
  for (const l of LAMPS) {
    drawStreetLamp(ctx, l.x * TILE_SIZE, l.y * TILE_SIZE, timeMs);
  }

  // 4) Parked Pixel Cars on safe road-adjacent margins
  drawParkedCar(ctx, 7 * TILE_SIZE + 4, 11 * TILE_SIZE + 4, "#ef4444");
  drawParkedCar(ctx, 23 * TILE_SIZE + 4, 13 * TILE_SIZE + 4, "#3b82f6");

  // 5) Tall Grass Zone Route Tags
  drawZoneTag(ctx, 11.5 * TILE_SIZE, 16.9 * TILE_SIZE, "JOB FAIR · Lv 3-6", "#14532d", "#4ade80");
  drawZoneTag(ctx, 19.5 * TILE_SIZE, 16.9 * TILE_SIZE, "LINKEDIN · Lv 8-12", "#0c4a6e", "#38bdf8");
  drawZoneTag(ctx, 9.8 * TILE_SIZE, 7.9 * TILE_SIZE, "HAPPY HR · Lv 14-19", "#78350f", "#fbbf24");
  drawZoneTag(ctx, 21.4 * TILE_SIZE, 7.9 * TILE_SIZE, "EXEC MIXER · Lv 22+", "#4c1d95", "#c084fc");

  // 6) Wooden World Signs
  for (const s of WORLD_SIGNS) {
    const sx = s.x * TILE_SIZE;
    const sy = s.y * TILE_SIZE;
    ctx.fillStyle = "rgba(15,23,42,0.28)";
    ctx.beginPath();
    ctx.ellipse(sx + 16, sy + 29, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#78350f";
    ctx.fillRect(sx + 13, sy + 18, 6, 11);
    ctx.fillStyle = "#fef3c7";
    ctx.fillRect(sx + 4, sy + 5, 24, 15);
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 2;
    ctx.strokeRect(sx + 4, sy + 5, 24, 15);
    ctx.fillStyle = "#92400e";
    ctx.fillRect(sx + 8, sy + 9, 16, 2);
    ctx.fillRect(sx + 8, sy + 14, 11, 2);
  }

  // 7) Custom Architectural Buildings
  for (const b of BUILDINGS) {
    drawBuilding(ctx, b, state, timeMs);
  }

  // 8) Town NPCs
  for (let i = 0; i < TOWN_NPCS.length; i++) {
    const npc = TOWN_NPCS[i];
    drawTownNpc(ctx, npc.x * TILE_SIZE, npc.y * TILE_SIZE, npc.hair, npc.coat, npc.facing, timeMs + i * 700);
  }

  // 9) Tap-to-walk target ring
  if (targetTile) {
    const tx = (targetTile.x + 0.5) * TILE_SIZE;
    const ty = (targetTile.y + 0.5) * TILE_SIZE;
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(tx, ty, 8 + Math.sin(timeMs / 150) * 2.5, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 10) Animated 4-Direction Player Sprite
  drawPlayer(ctx, state.playerX * TILE_SIZE, state.playerY * TILE_SIZE, state.facing, walkPhase);

  // 11) Ambient floating leaves & golden sparkles near Luminary HQ
  for (let i = 0; i < 8; i++) {
    const lx = ((i * 137 + timeMs * 0.015) % (MAP_W * TILE_SIZE));
    const ly = ((i * 89 + Math.sin(timeMs / 700 + i) * 18) % (MAP_H * TILE_SIZE));
    ctx.fillStyle = i % 2 === 0 ? "rgba(250, 204, 21, 0.55)" : "rgba(187, 247, 208, 0.6)";
    ctx.fillRect(lx, ly, 3, 2);
  }

  ctx.restore();
}

function drawGbaTree(ctx: CanvasRenderingContext2D, px: number, py: number): void {
  // Ground shadow
  ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 28, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Textured bark trunk
  ctx.fillStyle = "#713f12";
  ctx.fillRect(px + 12, py + 19, 8, 10);
  ctx.fillStyle = "#92400e";
  ctx.fillRect(px + 13, py + 20, 3, 8);
  // Dark under-canopy
  ctx.fillStyle = "#14532d";
  ctx.beginPath();
  ctx.arc(px + 16, py + 15, 13, 0, Math.PI * 2);
  ctx.fill();
  // Mid canopy clusters
  ctx.fillStyle = "#16a34a";
  ctx.beginPath();
  ctx.arc(px + 16, py + 12, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(px + 10, py + 15, 7, 0, Math.PI * 2);
  ctx.arc(px + 22, py + 15, 7, 0, Math.PI * 2);
  ctx.fill();
  // Sunlit top highlights
  ctx.fillStyle = "#4ade80";
  ctx.beginPath();
  ctx.arc(px + 13, py + 8, 5, 0, Math.PI * 2);
  ctx.arc(px + 19, py + 10, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#86efac";
  ctx.fillRect(px + 11, py + 5, 3, 2);
}

function drawPlazaFountain(ctx: CanvasRenderingContext2D, px: number, py: number, timeMs: number): void {
  // Stone rim around 2x1 fountain basin
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 4;
  ctx.strokeRect(px + 2, py + 2, TILE_SIZE * 2 - 4, TILE_SIZE - 4);
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 4, py + 4, TILE_SIZE * 2 - 8, TILE_SIZE - 8);

  // Center pedestal
  const cx = px + TILE_SIZE;
  const cy = py + TILE_SIZE / 2;
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(cx - 5, cy - 6, 10, 12);
  ctx.fillStyle = "#94a3b8";
  ctx.fillRect(cx - 3, cy - 8, 6, 4);

  // Animated water jet arcs + sparkles
  const jet = Math.sin(timeMs / 180) * 2;
  ctx.fillStyle = "#e0f2fe";
  ctx.fillRect(cx - 2, cy - 15 - jet, 4, 8 + jet);
  ctx.fillStyle = "#ffffff";
  for (let i = -2; i <= 2; i++) {
    const dropY = cy - 10 + Math.abs(Math.sin(timeMs / 240 + i)) * 9;
    ctx.fillRect(cx + i * 5 - 1, dropY, 2, 2);
  }
}

function drawBench(ctx: CanvasRenderingContext2D, px: number, py: number): void {
  ctx.fillStyle = "rgba(15,23,42,0.22)";
  ctx.fillRect(px + 5, py + 22, 22, 4);
  ctx.fillStyle = "#475569";
  ctx.fillRect(px + 6, py + 17, 3, 7);
  ctx.fillRect(px + 23, py + 17, 3, 7);
  ctx.fillStyle = "#b45309";
  ctx.fillRect(px + 4, py + 11, 24, 5);
  ctx.fillStyle = "#d97706";
  ctx.fillRect(px + 4, py + 17, 24, 4);
}

function drawStreetLamp(ctx: CanvasRenderingContext2D, px: number, py: number, timeMs: number): void {
  ctx.fillStyle = "rgba(15,23,42,0.25)";
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 28, 6, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#334155";
  ctx.fillRect(px + 14, py + 10, 4, 18);
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(px + 11, py + 6, 10, 5);
  const glow = 0.22 + Math.sin(timeMs / 600) * 0.06;
  ctx.fillStyle = `rgba(253, 224, 71, ${glow})`;
  ctx.beginPath();
  ctx.arc(px + 16, py + 9, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fef08a";
  ctx.fillRect(px + 13, py + 8, 6, 4);
}

function drawParkedCar(ctx: CanvasRenderingContext2D, px: number, py: number, color: string): void {
  ctx.fillStyle = "rgba(15,23,42,0.32)";
  ctx.fillRect(px + 2, py + 4, 22, 24);
  ctx.fillStyle = color;
  ctx.fillRect(px + 1, py + 2, 22, 24);
  ctx.fillStyle = "#bae6fd";
  ctx.fillRect(px + 4, py + 6, 16, 6);
  ctx.fillRect(px + 4, py + 17, 16, 4);
  ctx.fillStyle = "#fef08a";
  ctx.fillRect(px + 3, py + 2, 4, 2);
  ctx.fillRect(px + 17, py + 2, 4, 2);
  ctx.fillStyle = "#ef4444";
  ctx.fillRect(px + 3, py + 24, 4, 2);
  ctx.fillRect(px + 17, py + 24, 4, 2);
}

function drawBuilding(ctx: CanvasRenderingContext2D, b: BuildingDef, state: SaveState, timeMs: number): void {
  const bx = b.x * TILE_SIZE;
  const by = b.y * TILE_SIZE;
  const bw = b.w * TILE_SIZE;
  const bh = b.h * TILE_SIZE;
  const isEvilAct2 = state.hasBusinessIntelligence;
  const isPlayerHqActive = b.kind === "player_hq" && Boolean(state.companyName);
  const isHqUnlocked = b.kind === "hq" && state.badges.length >= 4;

  // Ground drop shadow
  ctx.fillStyle = "rgba(15, 23, 42, 0.34)";
  ctx.fillRect(bx + 6, by + 8, bw, bh);

  // Determine custom palette for Luminary HQ Act 2 Evil Reveal or inactive Player HQ
  let wallCol = b.wallColor;
  let roofCol = b.roofColor;
  if (b.kind === "hq" && isEvilAct2) {
    wallCol = "#3b0764";
    roofCol = "#991b1b";
  } else if (b.kind === "player_hq" && !isPlayerHqActive) {
    wallCol = "#cbd5e1";
    roofCol = "#475569";
  }

  // Main building body
  ctx.fillStyle = wallCol;
  ctx.fillRect(bx, by + 22, bw, bh - 22);
  // Subtle left/right depth trim
  ctx.fillStyle = "rgba(15, 23, 42, 0.16)";
  ctx.fillRect(bx + bw - 6, by + 22, 6, bh - 22);
  ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
  ctx.fillRect(bx, by + 22, 4, bh - 22);

  // Architectural Roofs by building type
  if (b.id === "mom_house") {
    // Cozy pitched shingled suburban roof
    ctx.fillStyle = "#9a3412";
    ctx.fillRect(bx - 4, by + 4, bw + 8, 24);
    ctx.fillStyle = "#c2410c";
    for (let ry = by + 6; ry < by + 26; ry += 5) {
      ctx.fillRect(bx - 2, ry, bw + 4, 2);
    }
    // Brick chimney with animated smoke puffs
    ctx.fillStyle = "#7c2d12";
    ctx.fillRect(bx + bw - 26, by - 8, 12, 16);
    for (let i = 0; i < 3; i++) {
      const puff = ((timeMs / 900 + i * 0.33) % 1);
      ctx.fillStyle = `rgba(248, 250, 252, ${(1 - puff) * 0.7})`;
      ctx.beginPath();
      ctx.arc(bx + bw - 20 + puff * 10, by - 10 - puff * 18, 4 + puff * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Warm cozy windows with shutters
    for (const wx of [bx + 14, bx + bw - 34]) {
      ctx.fillStyle = "#78350f";
      ctx.fillRect(wx - 3, by + 40, 24, 20);
      ctx.fillStyle = "#fde047";
      ctx.fillRect(wx, by + 42, 18, 16);
      ctx.fillStyle = "#92400e";
      ctx.fillRect(wx + 8, by + 42, 2, 16);
      ctx.fillRect(wx, by + 49, 18, 2);
    }
    // Red mailbox out front
    ctx.fillStyle = "#475569";
    ctx.fillRect(bx + 16, by + bh - 12, 3, 12);
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(bx + 13, by + bh - 17, 10, 6);
  } else if (b.id === "gym_rick") {
    // Slick Rick's Discount Liquors: brick texture, red/white striped awning & flickering NEON sign!
    ctx.fillStyle = "#7f1d1d";
    ctx.fillRect(bx - 2, by, bw + 4, 26);
    // Brick courses
    ctx.fillStyle = "rgba(127,29,29,0.22)";
    for (let ry = by + 32; ry < by + bh - 6; ry += 10) {
      ctx.fillRect(bx + 4, ry, bw - 8, 2);
    }
    // Red/white striped awning
    for (let ax = bx; ax < bx + bw; ax += 12) {
      ctx.fillStyle = ((ax - bx) / 12) % 2 === 0 ? "#dc2626" : "#f8fafc";
      ctx.fillRect(ax, by + 26, 12, 10);
    }
    // Neon LIQUOR sign with glow flicker
    const flicker = Math.sin(timeMs / 110) > -0.82 ? 1 : 0.45;
    ctx.fillStyle = `rgba(236, 72, 153, ${0.28 * flicker})`;
    ctx.fillRect(bx + 18, by - 12, bw - 36, 16);
    ctx.fillStyle = "#1e1b4b";
    ctx.fillRect(bx + 22, by - 10, bw - 44, 12);
    ctx.fillStyle = `rgba(244, 114, 182, ${flicker})`;
    ctx.font = "900 8px 'Space Grotesk', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("★ LIQUOR ★", bx + bw / 2, by - 1);
    // Storefront display windows with colorful bottles
    for (const wx of [bx + 12, bx + bw - 44]) {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(wx, by + 44, 32, 22);
      const bCols = ["#22c55e", "#f59e0b", "#a855f7", "#38bdf8"];
      for (let bi = 0; bi < 4; bi++) {
        ctx.fillStyle = bCols[bi];
        ctx.fillRect(wx + 4 + bi * 7, by + 53, 4, 10);
      }
    }
  } else if (b.id === "coffee_shop") {
    // Bean & Heal Coffee Shop: striped cafe awning + giant rooftop coffee cup with animated steam!
    ctx.fillStyle = "#991b1b";
    ctx.fillRect(bx - 2, by, bw + 4, 24);
    for (let ax = bx; ax < bx + bw; ax += 12) {
      ctx.fillStyle = ((ax - bx) / 12) % 2 === 0 ? "#15803d" : "#fef3c7";
      ctx.fillRect(ax, by + 24, 12, 10);
    }
    // Giant rooftop pixel coffee cup
    const cx = bx + bw / 2;
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(cx - 10, by - 14, 20, 15);
    ctx.fillStyle = "#b45309";
    ctx.fillRect(cx - 10, by - 9, 20, 5);
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(cx + 10, by - 11, 5, 8);
    // Animated rising steam wisps
    for (let s = 0; s < 3; s++) {
      const sp = ((timeMs / 800 + s * 0.33) % 1);
      ctx.fillStyle = `rgba(255,255,255,${(1 - sp) * 0.75})`;
      ctx.fillRect(cx - 6 + s * 6 + Math.sin(timeMs / 250 + s) * 2, by - 17 - sp * 14, 3, 4);
    }
    drawGlassWindows(ctx, bx, by + 42, bw, "#fef08a", "#fb923c");
  } else if (b.kind === "hq") {
    // Luminary Global HQ Tower: towering gleaming glass-and-gold art-deco skyscraper!
    const towerTop = by - 22;
    ctx.fillStyle = isEvilAct2 ? "#450a0a" : "#b45309";
    ctx.fillRect(bx - 3, towerTop, bw + 6, 46);
    // Stepped crown spire
    ctx.fillStyle = isEvilAct2 ? "#dc2626" : "#facc15";
    ctx.fillRect(bx + bw * 0.25, towerTop - 12, bw * 0.5, 14);
    ctx.fillRect(bx + bw * 0.42, towerTop - 22, bw * 0.16, 12);
    // Pulsing rooftop beacon
    const beacon = 0.55 + Math.sin(timeMs / 220) * 0.45;
    ctx.fillStyle = isEvilAct2 ? `rgba(239,68,68,${beacon})` : `rgba(254,240,138,${beacon})`;
    ctx.beginPath();
    ctx.arc(bx + bw / 2, towerTop - 24, 6, 0, Math.PI * 2);
    ctx.fill();

    // Gleaming glass curtain wall with animated diagonal sky-reflection shimmer!
    ctx.fillStyle = isEvilAct2 ? "#1e1b4b" : "#0284c7";
    ctx.fillRect(bx + 10, by + 26, bw - 20, bh - 46);
    const shimmerX = ((timeMs / 28) % (bw + 60)) - 30;
    ctx.save();
    ctx.beginPath();
    ctx.rect(bx + 10, by + 26, bw - 20, bh - 46);
    ctx.clip();
    ctx.fillStyle = isEvilAct2 ? "rgba(244,63,94,0.28)" : "rgba(254,249,195,0.42)";
    ctx.beginPath();
    ctx.moveTo(bx + shimmerX, by + 26);
    ctx.lineTo(bx + shimmerX + 24, by + 26);
    ctx.lineTo(bx + shimmerX - 18, by + bh);
    ctx.lineTo(bx + shimmerX - 42, by + bh);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Window mullions
    ctx.fillStyle = isEvilAct2 ? "#7f1d1d" : "#eab308";
    for (let gx = bx + 26; gx < bx + bw - 14; gx += 22) {
      ctx.fillRect(gx, by + 26, 2, bh - 46);
    }
    for (let gy = by + 42; gy < by + bh - 24; gy += 18) {
      ctx.fillRect(bx + 10, gy, bw - 20, 2);
    }
    // Glowing marquee banner
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(bx + 14, towerTop + 6, bw - 28, 13);
    ctx.fillStyle = isEvilAct2 ? "#f87171" : "#fde047";
    ctx.font = "800 7.5px 'Space Grotesk', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(isEvilAct2 ? "⚠ EVIL MEGA-CORP ⚠" : "★ #1 BEST PLACE TO WORK ★", bx + bw / 2, towerTop + 15);
  } else if (b.kind === "player_hq" && !isPlayerHqActive) {
    // Under-construction future startup lot
    ctx.fillStyle = "#475569";
    ctx.fillRect(bx - 2, by, bw + 4, 24);
    // Caution stripes
    for (let sx = bx; sx < bx + bw; sx += 14) {
      ctx.fillStyle = ((sx - bx) / 14) % 2 === 0 ? "#facc15" : "#0f172a";
      ctx.fillRect(sx, by + 24, 14, 6);
    }
    drawGlassWindows(ctx, bx, by + 42, bw, "#94a3b8", "#cbd5e1");
  } else {
    // Polished modern storefronts / corporate gyms (Office Mart, FreshMart, Boiler Room, Apex, Active Player HQ)
    ctx.fillStyle = roofCol;
    ctx.fillRect(bx - 2, by, bw + 4, 26);
    ctx.fillStyle = "rgba(255,255,255,0.26)";
    ctx.fillRect(bx, by + 2, bw, 5);
    // Rooftop AC units / satellite dish
    ctx.fillStyle = "#64748b";
    ctx.fillRect(bx + 10, by - 7, 16, 8);
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(bx + 12, by - 5, 12, 4);
    if (b.id === "gym_boiler") {
      // Blinking server LEDs
      ctx.fillStyle = Math.floor(timeMs / 350) % 2 === 0 ? "#22c55e" : "#ef4444";
      ctx.fillRect(bx + bw - 18, by - 5, 5, 5);
    }
    drawGlassWindows(ctx, bx, by + 38, bw, "#0ea5e9", "#bae6fd");
  }

  // Glow pulse for unlocked HQ or Founded Company HQ
  if (isHqUnlocked || isPlayerHqActive) {
    ctx.strokeStyle = isPlayerHqActive ? "#c084fc" : isEvilAct2 ? "#ef4444" : "#facc15";
    ctx.lineWidth = 2.5 + Math.sin(timeMs / 250) * 1;
    ctx.strokeRect(bx - 3, by - 2, bw + 6, bh + 4);
  }

  // Door + awning/welcome mat
  const dx = b.doorX * TILE_SIZE;
  const dy = b.doorY * TILE_SIZE;
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(dx + 3, dy + 1, TILE_SIZE - 6, TILE_SIZE - 1);
  ctx.fillStyle = b.kind === "hq" || b.kind === "mart" ? "#38bdf8" : "#334155";
  ctx.fillRect(dx + 6, dy + 4, TILE_SIZE - 12, TILE_SIZE - 6);
  ctx.fillStyle = "#facc15";
  ctx.fillRect(dx + TILE_SIZE - 10, dy + 16, 3, 3);
  ctx.fillStyle = b.kind === "coffee" ? "#dc2626" : "#f59e0b";
  ctx.fillRect(dx + 5, dy + TILE_SIZE - 3, TILE_SIZE - 10, 4);

  // Roof Sign Label Pill
  const label =
    b.kind === "player_hq"
      ? state.companyName
        ? `${state.companyName.toUpperCase().slice(0, 14)} (#${state.f500Rank})`
        : "FUTURE HQ (BEAT E4)"
      : b.shortLabel;

  ctx.font = "bold 9px 'Space Grotesk', sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
  ctx.fillRect(bx + 4, by + 6, bw - 8, 15);
  ctx.strokeStyle = "rgba(255,255,255,0.2)";
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 4, by + 6, bw - 8, 15);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(label, bx + bw / 2, by + 16.5);

  // Conquered Gym Badge Medallion!
  if (b.gymId && state.badges.includes(b.gymId)) {
    ctx.fillStyle = "#16a34a";
    ctx.beginPath();
    ctx.arc(bx + bw - 10, by + 10, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText("✓", bx + bw - 10, by + 14);
  }
}

function drawGlassWindows(
  ctx: CanvasRenderingContext2D,
  bx: number,
  wy: number,
  bw: number,
  glass: string,
  glint: string
): void {
  for (let wx = bx + 12; wx < bx + bw - 20; wx += 28) {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(wx - 1, wy - 1, 20, 19);
    ctx.fillStyle = glass;
    ctx.fillRect(wx, wy, 18, 17);
    ctx.fillStyle = glint;
    ctx.fillRect(wx + 2, wy + 2, 5, 7);
    ctx.fillRect(wx + 9, wy + 2, 3, 4);
  }
}

function drawZoneTag(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  bg: string,
  border: string
): void {
  ctx.font = "bold 8.5px 'Space Grotesk', sans-serif";
  const w = ctx.measureText(text).width + 12;
  ctx.fillStyle = bg;
  ctx.globalAlpha = 0.92;
  ctx.fillRect(cx - w / 2, cy - 8, w, 15);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(cx - w / 2, cy - 8, w, 15);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.fillText(text, cx, cy + 3);
}

function drawTownNpc(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  hair: string,
  coat: string,
  facing: Direction,
  timeMs: number
): void {
  const bob = Math.sin(timeMs / 420) * 1;
  ctx.fillStyle = "rgba(15,23,42,0.32)";
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 27, 8, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(px + 11, py + 20, 4, 7);
  ctx.fillRect(px + 17, py + 20, 4, 7);
  // Coat
  ctx.fillStyle = coat;
  ctx.fillRect(px + 9, py + 12 - bob, 14, 9);
  // Head
  ctx.fillStyle = "#fed7aa";
  ctx.fillRect(px + 10, py + 4 - bob, 12, 9);
  // Hair
  ctx.fillStyle = hair;
  ctx.fillRect(px + 9, py + 2 - bob, 14, 5);
  // Eyes
  ctx.fillStyle = "#0f172a";
  if (facing === "down") {
    ctx.fillRect(px + 12, py + 8 - bob, 2, 2);
    ctx.fillRect(px + 18, py + 8 - bob, 2, 2);
  } else if (facing === "left") {
    ctx.fillRect(px + 11, py + 8 - bob, 2, 2);
  } else if (facing === "right") {
    ctx.fillRect(px + 19, py + 8 - bob, 2, 2);
  }
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  facing: Direction,
  walkPhase: number
): void {
  const stride = Math.sin(walkPhase * Math.PI * 2);
  const bob = Math.abs(stride) * 2.2;

  // Soft oval shadow
  ctx.fillStyle = "rgba(15,23,42,0.38)";
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 28, 10, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Animated alternating legs + shoes
  const leftLegY = py + 20 - stride * 2;
  const rightLegY = py + 20 + stride * 2;
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(px + 9, leftLegY, 6, 8);
  ctx.fillRect(px + 17, rightLegY, 6, 8);
  ctx.fillStyle = "#334155";
  ctx.fillRect(px + 10, leftLegY, 4, 5);
  ctx.fillRect(px + 18, rightLegY, 4, 5);

  // Arms swinging with stride
  ctx.fillStyle = "#1e40af";
  ctx.fillRect(px + 6, py + 12 - bob + stride * 1.5, 3, 8);
  ctx.fillRect(px + 23, py + 12 - bob - stride * 1.5, 3, 8);

  // Crisp outlined corporate blazer + white shirt + red tie
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(px + 8, py + 11 - bob, 16, 11);
  ctx.fillStyle = "#1d4ed8";
  ctx.fillRect(px + 9, py + 12 - bob, 14, 9);
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(px + 13, py + 12 - bob, 6, 7);
  ctx.fillStyle = "#ef4444";
  ctx.fillRect(px + 15, py + 13 - bob, 2, 7);

  // Outlined head
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(px + 8, py + 2 - bob, 16, 11);
  ctx.fillStyle = "#fed7aa";
  ctx.fillRect(px + 9, py + 3 - bob, 14, 9);

  // Iconic GBA Red-and-Gold Cap
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(px + 8, py + 0 - bob, 16, 5);
  ctx.fillStyle = "#facc15";
  ctx.fillRect(px + 12, py + 2 - bob, 8, 2);
  // Cap brim based on facing
  ctx.fillStyle = "#b91c1c";
  if (facing === "left") ctx.fillRect(px + 5, py + 3 - bob, 5, 2);
  else if (facing === "right") ctx.fillRect(px + 22, py + 3 - bob, 5, 2);
  else if (facing === "down") ctx.fillRect(px + 9, py + 4 - bob, 14, 2);

  // Expressive Eyes
  ctx.fillStyle = "#0f172a";
  if (facing === "down") {
    ctx.fillRect(px + 11, py + 7 - bob, 2, 3);
    ctx.fillRect(px + 19, py + 7 - bob, 2, 3);
  } else if (facing === "left") {
    ctx.fillRect(px + 10, py + 7 - bob, 2, 3);
  } else if (facing === "right") {
    ctx.fillRect(px + 20, py + 7 - bob, 2, 3);
  }
}
