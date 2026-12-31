import { DISC_META, PROP_META } from "../data/disc";
import { allObjectivesDone } from "../engine/game";
import { clamp, computeVisionPolygon, getSightBlockers } from "../engine/geometry";
import type { GameState, NpcState, Vec2 } from "../types";

export interface ThumbstickVisual {
  active: boolean;
  originX: number;
  originY: number;
  currX: number;
  currY: number;
}

export interface CameraState {
  x: number;
  y: number;
  zoom: number;
}

export class StealthRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  public camera: CameraState = { x: 0, y: 0, zoom: 1 };
  private dpr = 1;
  private cssW = 800;
  private cssH = 600;
  private initializedCam = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2D canvas context unavailable");
    this.ctx = ctx;
    this.resize();
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.cssW = Math.max(200, Math.floor(rect.width));
    this.cssH = Math.max(200, Math.floor(rect.height));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.cssW * this.dpr);
    this.canvas.height = Math.floor(this.cssH * this.dpr);
  }

  resetCamera(state: GameState): void {
    this.initializedCam = false;
    this.updateCamera(state, 1);
  }

  screenToWorld(clientX: number, clientY: number): Vec2 {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      x: (sx - this.cssW / 2) / this.camera.zoom + this.camera.x,
      y: (sy - this.cssH / 2) / this.camera.zoom + this.camera.y,
    };
  }

  private updateCamera(state: GameState, dt: number): void {
    const lvl = state.level;
    const isMobile = this.cssW < 640;
    // Zoom in nicely on mobile so characters, badges, and cones are super readable;
    // on desktop fit most/all of the level comfortably.
    const fitW = this.cssW / lvl.width;
    const fitH = this.cssH / lvl.height;
    const targetZoom = isMobile
      ? clamp(this.cssW / 440, 0.88, 1.15)
      : clamp(Math.min(fitW, fitH) * 0.96, 0.78, 1.2);

    this.camera.zoom = targetZoom;

    const halfViewW = this.cssW / (2 * targetZoom);
    const halfViewH = this.cssH / (2 * targetZoom);

    let tx = state.player.x;
    let ty = state.player.y;

    if (lvl.width <= halfViewW * 2) {
      tx = lvl.width / 2;
    } else {
      tx = clamp(tx, halfViewW - 24, lvl.width - halfViewW + 24);
    }

    if (lvl.height <= halfViewH * 2) {
      ty = lvl.height / 2;
    } else {
      ty = clamp(ty, halfViewH - 24, lvl.height - halfViewH + 24);
    }

    if (!this.initializedCam) {
      this.camera.x = tx;
      this.camera.y = ty;
      this.initializedCam = true;
    } else {
      const t = 1 - Math.exp(-9 * dt);
      this.camera.x += (tx - this.camera.x) * t;
      this.camera.y += (ty - this.camera.y) * t;
    }
  }

  render(state: GameState, dt: number, thumbstick: ThumbstickVisual, timeSec: number): void {
    this.updateCamera(state, dt);
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Background slate
    ctx.fillStyle = "#0b1020";
    ctx.fillRect(0, 0, this.cssW, this.cssH);

    // World transform
    ctx.save();
    ctx.translate(this.cssW / 2, this.cssH / 2);
    ctx.scale(this.camera.zoom, this.camera.zoom);
    ctx.translate(-this.camera.x, -this.camera.y);

    this.drawRooms(ctx, state);
    this.drawExit(ctx, state, timeSec);
    this.drawHidingSpots(ctx, state, timeSec);
    this.drawFurniture(ctx, state);
    this.drawWalls(ctx, state);
    this.drawVisionCones(ctx, state, timeSec);
    this.drawDecoy(ctx, state, timeSec);
    this.drawTapPath(ctx, state, timeSec);
    this.drawPickups(ctx, state, timeSec);
    this.drawObjectives(ctx, state, timeSec);
    this.drawNpcs(ctx, state, timeSec);
    this.drawPlayer(ctx, state, timeSec);
    this.drawActionPrompt(ctx, state, timeSec);
    this.drawSpeechBubbles(ctx, state);

    ctx.restore();

    // Screen-space floating virtual thumbstick (mobile touch)
    if (thumbstick.active) {
      this.drawThumbstick(ctx, thumbstick);
    }

    ctx.restore();
  }

  private drawRooms(ctx: CanvasRenderingContext2D, state: GameState): void {
    const tile = state.level.tileSize;
    // Neutral floor base so every doorway threshold reads as an open passage
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(tile, tile, state.level.width - tile * 2, state.level.height - tile * 2);
    for (const room of state.level.rooms) {
      const r = room.rect;
      ctx.fillStyle = room.floorColor;
      ctx.fillRect(r.x, r.y, r.w, r.h);

      // Subtle checker floor tiles
      ctx.fillStyle = room.tileColor;
      for (let y = r.y; y < r.y + r.h; y += tile) {
        for (let x = r.x; x < r.x + r.w; x += tile) {
          if (((x / tile + y / tile) | 0) % 2 === 0) {
            ctx.fillRect(x, y, Math.min(tile, r.x + r.w - x), Math.min(tile, r.y + r.h - y));
          }
        }
      }

      // Room title watermark
      ctx.fillStyle = "rgba(15, 23, 42, 0.42)";
      ctx.font = "800 12px 'Space Grotesk', system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(room.name.toUpperCase(), r.x + 12, r.y + 10);
      if (room.subtitle) {
        ctx.fillStyle = "rgba(15, 23, 42, 0.34)";
        ctx.font = "700 9.5px 'Plus Jakarta Sans', system-ui, sans-serif";
        ctx.fillText(room.subtitle, r.x + 12, r.y + 26);
      }
    }
  }

  private drawExit(ctx: CanvasRenderingContext2D, state: GameState, timeSec: number): void {
    const ex = state.level.exit;
    const unlocked = allObjectivesDone(state);
    const pulse = 0.55 + 0.45 * Math.sin(timeSec * 5.5);

    ctx.save();
    ctx.fillStyle = unlocked
      ? `rgba(34, 197, 94, ${0.28 + pulse * 0.25})`
      : "rgba(100, 116, 139, 0.24)";
    ctx.strokeStyle = unlocked ? "#22c55e" : "#64748b";
    ctx.lineWidth = unlocked ? 3 : 2;
    ctx.setLineDash(unlocked ? [] : [6, 4]);
    this.roundRect(ctx, ex.x, ex.y, ex.w, ex.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = unlocked ? "#14532d" : "#475569";
    ctx.font = "800 10px 'Space Grotesk', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(unlocked ? `★ ${ex.label}` : `🔒 ${ex.label}`, ex.x + ex.w / 2, ex.y + ex.h / 2);
    ctx.restore();
  }

  private drawHidingSpots(ctx: CanvasRenderingContext2D, state: GameState, timeSec: number): void {
    for (const spot of state.level.hidingSpots) {
      const isHiddenHere = state.player.hidingSpotId === spot.id;
      ctx.save();
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, spot.radius, 0, Math.PI * 2);
      ctx.fillStyle = isHiddenHere
        ? "rgba(34, 197, 94, 0.28)"
        : "rgba(15, 23, 42, 0.14)";
      ctx.fill();
      ctx.strokeStyle = isHiddenHere ? "#22c55e" : "rgba(51, 65, 85, 0.45)";
      ctx.lineWidth = isHiddenHere ? 2.5 : 1.5;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Icon based on kind
      ctx.font = "18px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const icon =
        spot.kind === "cooler"
          ? "🧊"
          : spot.kind === "plant"
            ? "🪴"
            : spot.kind === "closet"
              ? "🚪"
              : "📦";
      ctx.fillText(icon, spot.x, spot.y - 4);

      ctx.fillStyle = isHiddenHere ? "#15803d" : "#334155";
      ctx.font = "700 9px 'Plus Jakarta Sans', system-ui, sans-serif";
      ctx.fillText(isHiddenHere ? "HIDDEN" : "HIDE", spot.x, spot.y + 15);

      if (isHiddenHere) {
        const ring = spot.radius + 4 + Math.sin(timeSec * 4) * 2;
        ctx.beginPath();
        ctx.arc(spot.x, spot.y, ring, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(34, 197, 94, 0.55)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private drawFurniture(ctx: CanvasRenderingContext2D, state: GameState): void {
    for (const f of state.level.furniture) {
      const r = f.rect;
      // Drop shadow
      ctx.fillStyle = "rgba(15, 23, 42, 0.18)";
      this.roundRect(ctx, r.x + 3, r.y + 4, r.w, r.h, 6);
      ctx.fill();

      ctx.fillStyle = f.color;
      this.roundRect(ctx, r.x, r.y, r.w, r.h, 6);
      ctx.fill();

      if (f.accent) {
        ctx.fillStyle = f.accent;
        ctx.fillRect(r.x + 4, r.y + 4, r.w - 8, 5);
      }

      if (f.label) {
        ctx.fillStyle = "#f8fafc";
        ctx.font = "800 9px 'Space Grotesk', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(f.label, r.x + r.w / 2, r.y + r.h / 2 + 2);
      }
    }
  }

  private drawWalls(ctx: CanvasRenderingContext2D, state: GameState): void {
    for (const w of state.level.walls) {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(w.x + 0.75, w.y + 0.75, w.w - 1.5, w.h - 1.5);
    }
  }

  private drawVisionCones(ctx: CanvasRenderingContext2D, state: GameState, timeSec: number): void {
    const blockers = getSightBlockers(state.level);
    for (const npc of state.npcs) {
      if (npc.alertState === "grace") continue;
      const poly = computeVisionPolygon(npc, blockers, 28);
      if (poly.length < 3) continue;

      const meta = DISC_META[npc.def.disc];
      const isAlly = npc.alertState === "accomplice";
      const susp = npc.suspicion / 100;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(poly[0].x, poly[0].y);
      for (let i = 1; i < poly.length; i++) {
        ctx.lineTo(poly[i].x, poly[i].y);
      }
      ctx.closePath();

      if (isAlly) {
        ctx.fillStyle = "rgba(34, 197, 94, 0.10)";
        ctx.strokeStyle = "rgba(34, 197, 94, 0.30)";
      } else if (susp > 0.05) {
        const pulse = 0.28 + susp * 0.32 + Math.sin(timeSec * 14) * 0.06;
        ctx.fillStyle = `rgba(239, 68, 68, ${clamp(pulse, 0.2, 0.65)})`;
        ctx.strokeStyle = "rgba(239, 68, 68, 0.85)";
      } else {
        ctx.fillStyle = `rgba(${meta.coneRgb}, 0.18)`;
        ctx.strokeStyle = `rgba(${meta.coneRgb}, 0.42)`;
      }
      ctx.lineWidth = susp > 0.05 ? 2 : 1.25;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawDecoy(ctx: CanvasRenderingContext2D, state: GameState, timeSec: number): void {
    if (!state.decoy) return;
    const d = state.decoy;
    const ripple = ((timeSec * 1.4) % 1) * 85;
    ctx.save();
    ctx.beginPath();
    ctx.arc(d.x, d.y, 18 + ripple, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(245, 158, 11, ${1 - ripple / 85})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(d.x, d.y, 15, 0, Math.PI * 2);
    ctx.fillStyle = "#fef3c7";
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2.5;
    ctx.fill();
    ctx.stroke();

    ctx.font = "15px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🗣️", d.x, d.y);
    ctx.restore();
  }

  private drawTapPath(ctx: CanvasRenderingContext2D, state: GameState, timeSec: number): void {
    const path = state.player.path;
    if (path.length === 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(state.player.x, state.player.y);
    for (const pt of path) ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    const goal = path[path.length - 1];
    const r = 9 + Math.sin(timeSec * 7) * 2;
    ctx.beginPath();
    ctx.arc(goal.x, goal.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  private drawPickups(ctx: CanvasRenderingContext2D, state: GameState, timeSec: number): void {
    for (const pk of state.level.pickups) {
      if (!pk.replenishable && state.collectedPickups.has(pk.id)) continue;
      if (pk.replenishable && state.player.props[pk.kind] >= 2) continue;

      const bob = Math.sin(timeSec * 4 + pk.x * 0.05) * 2.5;
      ctx.save();
      ctx.beginPath();
      ctx.arc(pk.x, pk.y + bob, 16, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#0ea5e9";
      ctx.lineWidth = 2.5;
      ctx.fill();
      ctx.stroke();

      ctx.font = "15px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(PROP_META[pk.kind].icon, pk.x, pk.y + bob);

      ctx.fillStyle = "#0f172a";
      ctx.font = "800 9px 'Plus Jakarta Sans', system-ui, sans-serif";
      ctx.fillText(PROP_META[pk.kind].short.toUpperCase(), pk.x, pk.y + 24);
      ctx.restore();
    }
  }

  private drawObjectives(ctx: CanvasRenderingContext2D, state: GameState, timeSec: number): void {
    for (const obj of state.level.objectives) {
      const done = state.completedObjectives.has(obj.id);
      if (done) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(obj.x, obj.y, 13, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(34, 197, 94, 0.2)";
        ctx.strokeStyle = "#22c55e";
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#15803d";
        ctx.font = "800 13px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("✓", obj.x, obj.y);
        ctx.restore();
        continue;
      }

      const pulse = 17 + Math.sin(timeSec * 5) * 3;
      ctx.save();
      ctx.beginPath();
      ctx.arc(obj.x, obj.y, pulse, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(250, 204, 21, 0.24)";
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 2.5;
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#854d0e";
      ctx.font = "900 14px 'Space Grotesk', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("★", obj.x, obj.y);

      // Clean pill label
      const label = obj.shortLabel;
      ctx.font = "800 9.5px 'Plus Jakarta Sans', system-ui, sans-serif";
      const tw = ctx.measureText(label).width + 12;
      ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
      this.roundRect(ctx, obj.x - tw / 2, obj.y + 20, tw, 16, 6);
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.fillText(label, obj.x, obj.y + 28);
      ctx.restore();
    }
  }

  private drawNpcs(ctx: CanvasRenderingContext2D, state: GameState, timeSec: number): void {
    for (const npc of state.npcs) {
      this.drawCharacter(
        ctx,
        npc.x,
        npc.y,
        npc.facing,
        npc.def.shirtColor,
        npc.def.hairColor,
        npc.walkPhase,
        false,
        false,
      );

      // DiSC badge or Ally Star
      const meta = DISC_META[npc.def.disc];
      const isAlly = npc.alertState === "accomplice";
      ctx.save();
      ctx.beginPath();
      ctx.arc(npc.x + 13, npc.y - 13, 10, 0, Math.PI * 2);
      ctx.fillStyle = isAlly ? "#16a34a" : meta.color;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 10px 'Space Grotesk', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(isAlly ? "★" : npc.def.disc, npc.x + 13, npc.y - 13);

      // Nameplate
      ctx.font = "800 9.5px 'Plus Jakarta Sans', system-ui, sans-serif";
      const label = npc.def.name;
      const tw = ctx.measureText(label).width + 10;
      ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
      this.roundRect(ctx, npc.x - tw / 2, npc.y + 17, tw, 15, 5);
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(label, npc.x, npc.y + 24.5);

      // Suspicion fill ring when alerted
      if (npc.suspicion > 4) {
        const pct = clamp(npc.suspicion / 100, 0, 1);
        ctx.beginPath();
        ctx.arc(npc.x, npc.y, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
        ctx.strokeStyle = pct > 0.65 ? "#ef4444" : "#f59e0b";
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.fillStyle = "#ef4444";
        ctx.font = "900 15px 'Space Grotesk', system-ui, sans-serif";
        const bounce = Math.sin(timeSec * 16) * 2;
        ctx.fillText(pct > 0.7 ? "!" : "?", npc.x - 14, npc.y - 18 + bounce);
      } else if (npc.alertState === "lured") {
        ctx.fillStyle = "#d97706";
        ctx.font = "900 13px system-ui, sans-serif";
        ctx.fillText("💬", npc.x - 14, npc.y - 18);
      }
      ctx.restore();
    }
  }

  private drawPlayer(ctx: CanvasRenderingContext2D, state: GameState, timeSec: number): void {
    const p = state.player;
    const isHidden = p.hidingSpotId !== null;
    const isLaptop = p.laptopWalkTimer > 0;

    ctx.save();
    if (isHidden) ctx.globalAlpha = 0.45;

    // Subtle player aura ring
    ctx.beginPath();
    ctx.arc(p.x, p.y, 19 + Math.sin(timeSec * 4) * 1.5, 0, Math.PI * 2);
    ctx.strokeStyle = isLaptop ? "#38bdf8" : "#a855f7";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    this.drawCharacter(
      ctx,
      p.x,
      p.y,
      p.facing,
      "#7c3aed",
      "#1e293b",
      p.walkPhase,
      isLaptop,
      true,
    );

    // YOU tag
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
    this.roundRect(ctx, p.x - 18, p.y + 18, 36, 15, 5);
    ctx.fill();
    ctx.fillStyle = isLaptop ? "#7dd3fc" : "#e9d5ff";
    ctx.font = "800 9px 'Space Grotesk', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(isLaptop ? "BUSY!" : "YOU", p.x, p.y + 25.5);
    ctx.restore();
  }

  private drawCharacter(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    facing: number,
    shirt: string,
    hair: string,
    walkPhase: number,
    holdingLaptop: boolean,
    isPlayer: boolean,
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(facing);

    const bob = Math.sin(walkPhase) * 1.5;

    // Shadow
    ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
    ctx.beginPath();
    ctx.ellipse(-1, 3, 14, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shoulders
    ctx.fillStyle = shirt;
    ctx.strokeStyle = isPlayer ? "#f8fafc" : "#0f172a";
    ctx.lineWidth = 2;
    this.roundRect(ctx, -9 + bob * 0.3, -13, 16, 26, 7);
    ctx.fill();
    ctx.stroke();

    // Open Laptop Power-Walk prop!
    if (holdingLaptop) {
      ctx.fillStyle = "#e2e8f0";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, 7, -8, 10, 16, 2);
      ctx.fill();
      ctx.stroke();
    }

    // Head
    ctx.beginPath();
    ctx.arc(2, 0, 9.5, 0, Math.PI * 2);
    ctx.fillStyle = "#fde68a";
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Hair cap (back of head)
    ctx.beginPath();
    ctx.arc(0, 0, 9.2, Math.PI * 0.55, Math.PI * 1.45);
    ctx.fillStyle = hair;
    ctx.fill();

    // Eyes facing forward
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(7, -3.2, 1.4, 0, Math.PI * 2);
    ctx.arc(7, 3.2, 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawActionPrompt(ctx: CanvasRenderingContext2D, state: GameState, timeSec: number): void {
    const act = state.nearestAction;
    if (!act || state.phase !== "playing") return;

    const bob = Math.sin(timeSec * 6) * 2.5;
    const text = `[E] ${act.label}`;
    ctx.save();
    ctx.font = "800 11px 'Space Grotesk', system-ui, sans-serif";
    const tw = ctx.measureText(text).width + 18;
    const bx = act.x - tw / 2;
    const by = act.y - 44 + bob;

    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    this.roundRect(ctx, bx, by, tw, 24, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, act.x, by + 12);
    ctx.restore();
  }

  private drawSpeechBubbles(ctx: CanvasRenderingContext2D, state: GameState): void {
    // Draw at most 2 active bubbles cleanly without clutter
    let drawn = 0;
    for (const npc of state.npcs) {
      if (!npc.speech || drawn >= 2) continue;
      this.drawBubble(ctx, npc, npc.speech.text);
      drawn++;
    }
  }

  private drawBubble(ctx: CanvasRenderingContext2D, npc: NpcState, text: string): void {
    ctx.save();
    ctx.font = "700 10.5px 'Plus Jakarta Sans', system-ui, sans-serif";
    const maxW = 190;
    const clipped = text.length > 44 ? text.slice(0, 42) + "…" : text;
    const tw = Math.min(maxW, ctx.measureText(clipped).width + 16);
    const bx = clamp(npc.x - tw / 2, 10, npc.x + 200);
    const by = npc.y - 52;

    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.8;
    this.roundRect(ctx, bx, by, tw, 24, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(clipped, bx + tw / 2, by + 12);
    ctx.restore();
  }

  private drawThumbstick(ctx: CanvasRenderingContext2D, stick: ThumbstickVisual): void {
    ctx.save();
    ctx.beginPath();
    ctx.arc(stick.originX, stick.originY, 44, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
    ctx.strokeStyle = "rgba(248, 250, 252, 0.5)";
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();

    const dx = stick.currX - stick.originX;
    const dy = stick.currY - stick.originY;
    const dist = Math.hypot(dx, dy);
    const maxR = 34;
    const kx = dist > maxR ? stick.originX + (dx / dist) * maxR : stick.currX;
    const ky = dist > maxR ? stick.originY + (dy / dist) * maxR : stick.currY;

    ctx.beginPath();
    ctx.arc(kx, ky, 18, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(56, 189, 248, 0.85)";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
