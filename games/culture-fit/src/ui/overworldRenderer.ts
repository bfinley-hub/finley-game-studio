import { BUILDINGS, MAP_H, MAP_W, TILE_SIZE, WORLD_SIGNS, WORLD_TILES } from "../data/worldMap.ts";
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

export function computeCamera(canvas: HTMLCanvasElement, state: SaveState): CameraInfo {
  const w = canvas.width;
  const h = canvas.height;
  // Crisp zoomed-in pixel RPG feel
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

export function renderOverworld({ canvas, state, timeMs, walkPhase, targetTile }: OverworldRenderParams): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;

  const { camX, camY, scale } = computeCamera(canvas, state);
  ctx.fillStyle = "#14532d";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.scale(scale, scale);
  ctx.translate(-Math.round(camX), -Math.round(camY));

  const sway = Math.sin(timeMs / 340) * 1.6;

  // Draw tiles
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const t = WORLD_TILES[y][x];
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;

      if (t === "grass" || t === "tree") {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#4ade80" : "#3fd275";
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        // Subtle grass tufts
        if ((x * 7 + y * 13) % 5 === 0) {
          ctx.fillStyle = "#22c55e";
          ctx.fillRect(px + 6, py + 12, 3, 5);
          ctx.fillRect(px + 10, py + 14, 3, 4);
        }
      } else if (t === "road") {
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = "#cbd5e1";
        ctx.fillRect(px, py, TILE_SIZE, 2);
        ctx.fillRect(px, py + TILE_SIZE - 2, TILE_SIZE, 2);
        if ((x + y) % 2 === 0) {
          ctx.fillStyle = "#f1f5f9";
          ctx.fillRect(px + 12, py + 14, 8, 3);
        }
      } else if (t === "plaza") {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#fef9c3" : "#fef08a";
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = "rgba(180,83,9,0.16)";
        ctx.strokeRect(px + 0.5, py + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
      } else if (t === "water") {
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = "#bae6fd";
        const wave = Math.sin(timeMs / 400 + x) * 3;
        ctx.fillRect(px + 6 + wave, py + 10, 14, 3);
        ctx.fillRect(px + 10 - wave, py + 20, 12, 3);
      } else if (t.startsWith("tall_")) {
        const bg =
          t === "tall_job_fair"
            ? "#16a34a"
            : t === "tall_linkedin"
              ? "#0284c7"
              : t === "tall_happy_hour"
                ? "#d97706"
                : "#7e22ce";
        const blade =
          t === "tall_job_fair"
            ? "#86efac"
            : t === "tall_linkedin"
              ? "#7dd3fc"
              : t === "tall_happy_hour"
                ? "#fde047"
                : "#e9d5ff";
        ctx.fillStyle = bg;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = blade;
        for (let i = 0; i < 4; i++) {
          const bx = px + 4 + i * 7 + sway * (i % 2 === 0 ? 1 : -0.8);
          ctx.fillRect(bx, py + 6, 3, 10);
          ctx.fillRect(bx + 1, py + 18, 3, 9);
        }
      } else {
        ctx.fillStyle = "#4ade80";
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      }

      if (t === "tree") {
        ctx.fillStyle = "#78350f";
        ctx.fillRect(px + 12, py + 20, 8, 10);
        ctx.fillStyle = "#15803d";
        ctx.beginPath();
        ctx.arc(px + 16, py + 14, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#22c55e";
        ctx.beginPath();
        ctx.arc(px + 13, py + 11, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Tall Grass Zone Labels
  drawZoneTag(ctx, 11.5 * TILE_SIZE, 18.8 * TILE_SIZE, "JOB FAIR · Lv 3-6", "#14532d");
  drawZoneTag(ctx, 19.5 * TILE_SIZE, 18.8 * TILE_SIZE, "LINKEDIN · Lv 8-12", "#0c4a6e");
  drawZoneTag(ctx, 9.8 * TILE_SIZE, 9.3 * TILE_SIZE, "HAPPY HR · Lv 14-19", "#78350f");
  drawZoneTag(ctx, 21.4 * TILE_SIZE, 9.3 * TILE_SIZE, "EXEC MIXER · Lv 22+", "#4c1d95");

  // World Signs
  for (const s of WORLD_SIGNS) {
    const sx = s.x * TILE_SIZE;
    const sy = s.y * TILE_SIZE;
    ctx.fillStyle = "#78350f";
    ctx.fillRect(sx + 13, sy + 18, 6, 12);
    ctx.fillStyle = "#fde68a";
    ctx.fillRect(sx + 5, sy + 6, 22, 14);
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 2;
    ctx.strokeRect(sx + 5, sy + 6, 22, 14);
    ctx.fillStyle = "#92400e";
    ctx.fillRect(sx + 9, sy + 10, 14, 2);
    ctx.fillRect(sx + 9, sy + 14, 10, 2);
  }

  // Draw Buildings
  for (const b of BUILDINGS) {
    const bx = b.x * TILE_SIZE;
    const by = b.y * TILE_SIZE;
    const bw = b.w * TILE_SIZE;
    const bh = b.h * TILE_SIZE;

    // Shadow
    ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
    ctx.fillRect(bx + 4, by + 6, bw, bh);

    // Walls
    ctx.fillStyle = b.wallColor;
    ctx.fillRect(bx, by + 18, bw, bh - 18);

    // Roof
    const isPlayerHqActive = b.kind === "player_hq" && Boolean(state.companyName);
    const isHqUnlocked = b.kind === "hq" && state.badges.length >= 4;
    ctx.fillStyle = b.kind === "player_hq" && !isPlayerHqActive ? "#64748b" : b.roofColor;
    ctx.fillRect(bx - 2, by, bw + 4, 26);
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fillRect(bx, by + 2, bw, 5);

    // Glow pulse for unlocked HQ or Founded Company HQ
    if (isHqUnlocked || isPlayerHqActive) {
      ctx.strokeStyle = isPlayerHqActive ? "#a855f7" : "#facc15";
      ctx.lineWidth = 2.5 + Math.sin(timeMs / 250) * 1;
      ctx.strokeRect(bx - 2, by - 1, bw + 4, bh + 2);
    }

    // Windows
    ctx.fillStyle = "#0ea5e9";
    for (let wx = bx + 12; wx < bx + bw - 18; wx += 26) {
      ctx.fillRect(wx, by + 34, 16, 16);
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(wx + 2, by + 36, 5, 6);
      ctx.fillStyle = "#0ea5e9";
    }

    // Door
    const dx = b.doorX * TILE_SIZE;
    const dy = b.doorY * TILE_SIZE;
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(dx + 4, dy + 2, TILE_SIZE - 8, TILE_SIZE - 2);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(dx + TILE_SIZE - 10, dy + 16, 3, 3);
    // Welcome mat
    ctx.fillStyle = "#f97316";
    ctx.fillRect(dx + 5, dy + TILE_SIZE - 3, TILE_SIZE - 10, 4);

    // Roof Sign Label
    const label =
      b.kind === "player_hq"
        ? state.companyName
          ? `${state.companyName.toUpperCase().slice(0, 14)} (#${state.f500Rank})`
          : "FUTURE HQ (BEAT E4)"
        : b.shortLabel;

    ctx.font = "bold 9px 'Space Grotesk', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(bx + 4, by + 7, bw - 8, 14);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(label, bx + bw / 2, by + 17);

    // Gym Badge checkmark if defeated!
    if (b.gymId && state.badges.includes(b.gymId)) {
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.arc(bx + bw - 10, by + 10, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 11px sans-serif";
      ctx.fillText("✓", bx + bw - 10, by + 14);
    }
  }

  // Tap-to-walk target ring
  if (targetTile) {
    const tx = (targetTile.x + 0.5) * TILE_SIZE;
    const ty = (targetTile.y + 0.5) * TILE_SIZE;
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(tx, ty, 8 + Math.sin(timeMs / 150) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Draw Player Sprite
  drawPlayer(ctx, state.playerX * TILE_SIZE, state.playerY * TILE_SIZE, state.facing, walkPhase);

  ctx.restore();
}

function drawZoneTag(ctx: CanvasRenderingContext2D, cx: number, cy: number, text: string, bg: string) {
  ctx.font = "bold 8.5px 'Space Grotesk', sans-serif";
  const w = ctx.measureText(text).width + 10;
  ctx.fillStyle = bg;
  ctx.globalAlpha = 0.88;
  ctx.fillRect(cx - w / 2, cy - 7, w, 14);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.fillText(text, cx, cy + 3);
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  facing: Direction,
  walkPhase: number
) {
  const bob = Math.abs(Math.sin(walkPhase * Math.PI)) * 2.5;
  // Shadow
  ctx.fillStyle = "rgba(15,23,42,0.35)";
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 27, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(px + 10, py + 20 - bob * 0.4, 5, 7);
  ctx.fillRect(px + 17, py + 20 + bob * 0.4, 5, 7);

  // Blazer/Torso (sharp corporate blue + red tie!)
  ctx.fillStyle = "#1d4ed8";
  ctx.fillRect(px + 8, py + 12 - bob, 16, 10);
  ctx.fillStyle = "#ef4444";
  ctx.fillRect(px + 14, py + 13 - bob, 4, 7);

  // Head
  ctx.fillStyle = "#fed7aa";
  ctx.fillRect(px + 9, py + 3 - bob, 14, 10);

  // Hair / Cap (classic Pokemon red/gold cap!)
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(px + 8, py + 1 - bob, 16, 5);
  ctx.fillStyle = "#facc15";
  ctx.fillRect(px + 12, py + 2 - bob, 8, 2);

  // Eyes based on facing
  ctx.fillStyle = "#0f172a";
  if (facing === "down") {
    ctx.fillRect(px + 11, py + 8 - bob, 2, 3);
    ctx.fillRect(px + 19, py + 8 - bob, 2, 3);
  } else if (facing === "left") {
    ctx.fillRect(px + 10, py + 8 - bob, 2, 3);
  } else if (facing === "right") {
    ctx.fillRect(px + 20, py + 8 - bob, 2, 3);
  }
}
