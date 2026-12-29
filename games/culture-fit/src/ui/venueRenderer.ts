import { FAMILIES } from "../data/traits";
import { WORLD_H, WORLD_W, type StageId, type VenueDef } from "../data/venues";
import {
  currentVenue,
  relTier,
  type ActorState,
  type GameState,
} from "../engine/simulation";

const INK = "#14132e";
const sceneryCache = new Map<StageId, HTMLCanvasElement>();

function rRect(
  c: CanvasRenderingContext2D,
  color: string,
  x: number,
  y: number,
  w: number,
  h: number,
  r = 0,
): void {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}

function oval(
  c: CanvasRenderingContext2D,
  color: string,
  x: number,
  y: number,
  rx: number,
  ry = rx,
): void {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
}

function drawText(
  c: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  color: string,
  outline = 0,
  align: CanvasTextAlign = "center",
): void {
  c.font = "700 " + size + "px \"Space Grotesk Variable\", system-ui, sans-serif";
  c.textAlign = align;
  c.textBaseline = "middle";
  if (outline > 0) {
    c.strokeStyle = INK;
    c.lineWidth = outline;
    c.lineJoin = "round";
    c.strokeText(text, x, y);
  }
  c.fillStyle = color;
  c.fillText(text, x, y);
}

function drawBlock(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  top: string,
  front: string,
  depth = 6,
): void {
  rRect(c, "rgba(15, 23, 42, 0.34)", x + 3, y + 5, w, h, 4);
  rRect(c, "#1e293b", x, y, w, h, 4);
  rRect(c, front, x + 2, y + 2, w - 4, h - 4, 3);
  rRect(c, top, x + 2, y + 2, w - 4, Math.max(4, h - 4 - depth), 3);
  rRect(c, "rgba(255,255,255,0.28)", x + 4, y + 3, w - 8, 2, 1);
}

function buildScenery(venue: VenueDef): HTMLCanvasElement {
  const cached = sceneryCache.get(venue.id);
  if (cached) return cached;

  const off = document.createElement("canvas");
  off.width = WORLD_W * 2;
  off.height = WORLD_H * 2;
  const c = off.getContext("2d")!;
  c.scale(2, 2);

  // Outer dark backdrop
  rRect(c, "#0c1122", 0, 0, WORLD_W, WORLD_H);

  // Draw each room floor
  for (const room of venue.rooms) {
    c.save();
    c.beginPath();
    c.rect(room.x, room.y, room.w, room.h);
    c.clip();
    c.translate(room.x, room.y);

    if (room.floorTheme === "linoleum" || room.floorTheme === "aisle_tile") {
      const sz = 32;
      for (let row = 0; row * sz < room.h; row++) {
        for (let col = 0; col * sz < room.w; col++) {
          const alt = (row + col) % 2 === 0;
          const colr =
            room.floorTheme === "linoleum"
              ? alt
                ? "#d8ccb4"
                : "#c9bba0"
              : alt
                ? "#cfc5b2"
                : "#c2b69f";
          rRect(c, colr, col * sz, row * sz, sz, sz);
          rRect(c, "rgba(20,19,46,0.08)", col * sz, row * sz, sz, 1);
          rRect(c, "rgba(20,19,46,0.08)", col * sz, row * sz, 1, sz);
        }
      }
    } else if (room.floorTheme === "frost") {
      const sz = 36;
      for (let row = 0; row * sz < room.h; row++) {
        for (let col = 0; col * sz < room.w; col++) {
          const alt = (row + col) % 2 === 0;
          rRect(c, alt ? "#bae6fd" : "#a5d8f3", col * sz, row * sz, sz, sz);
          rRect(c, "rgba(255,255,255,0.35)", col * sz, row * sz, sz, 1);
        }
      }
    } else if (room.floorTheme === "concrete") {
      rRect(c, "#94a3b8", 0, 0, room.w, room.h);
      for (let y = 0; y < room.h; y += 44) {
        rRect(c, "rgba(15,23,42,0.12)", 0, y, room.w, 1);
      }
      for (let x = 0; x < room.w; x += 56) {
        rRect(c, "rgba(15,23,42,0.1)", x, 0, 1, room.h);
      }
    } else if (room.floorTheme === "stained_carpet") {
      rRect(c, "#8c5a4a", 0, 0, room.w, room.h);
      for (let y = 0; y < room.h; y += 14) {
        rRect(c, "rgba(20,19,46,0.07)", 0, y, room.w, 2);
      }
      oval(c, "rgba(59,30,22,0.28)", 120, 390, 44, 24);
    } else if (room.floorTheme === "wood") {
      const pw = 110;
      const ph = 18;
      const shades = ["#e5ad76", "#ebb783", "#e2a46f", "#edb986", "#dca06a"];
      for (let row = 0; row * ph < room.h; row++) {
        for (let col = -1; col * pw < room.w; col++) {
          const x = col * pw + ((row * 37) % pw);
          rRect(c, shades[(row * 3 + col + 5) % shades.length], x, row * ph, pw, ph);
          rRect(c, "rgba(30,20,10,0.14)", x, row * ph, pw, 1);
        }
      }
    } else if (room.floorTheme === "checker_mint") {
      const sz = 34;
      for (let row = 0; row * sz < room.h; row++) {
        for (let col = 0; col * sz < room.w; col++) {
          const alt = (row + col) % 2 === 0;
          rRect(c, alt ? "#f5ebd4" : "#a8d5cb", col * sz, row * sz, sz, sz);
        }
      }
    } else if (room.floorTheme === "carpet_blue") {
      const sz = 36;
      for (let row = 0; row * sz < room.h; row++) {
        for (let col = 0; col * sz < room.w; col++) {
          const alt = (row + col) % 2 === 0;
          rRect(c, alt ? "#8ea9bc" : "#96b1c3", col * sz, row * sz, sz, sz);
        }
      }
    } else if (room.floorTheme === "hr_mint") {
      rRect(c, "#c7dfe6", 0, 0, room.w, room.h);
      for (let x = 0; x < room.w; x += 36) rRect(c, "rgba(15,23,42,0.06)", x, 0, 1, room.h);
      for (let y = 0; y < room.h; y += 36) rRect(c, "rgba(15,23,42,0.06)", 0, y, room.w, 1);
    } else {
      rRect(c, "#dfd4be", 0, 0, room.w, room.h);
      for (let x = 0; x < room.w; x += 40) rRect(c, "rgba(15,23,42,0.07)", x, 0, 1, room.h);
      for (let y = 0; y < room.h; y += 40) rRect(c, "rgba(15,23,42,0.07)", 0, y, room.w, 1);
    }
    c.restore();

    // Room walls
    c.strokeStyle = "#1e293b";
    c.lineWidth = 10;
    c.strokeRect(room.x, room.y, room.w, room.h);
    c.strokeStyle = "#334155";
    c.lineWidth = 4;
    c.strokeRect(room.x, room.y, room.w, room.h);
  }

  // Carve doorways cleanly
  for (const d of venue.doors) {
    rRect(c, "#e2d9c5", d.x, d.y, d.w, d.h, 2);
    rRect(c, "rgba(15,23,42,0.22)", d.x, d.y, d.w, 2);
    rRect(c, "rgba(15,23,42,0.22)", d.x, d.y + d.h - 2, d.w, 2);
  }

  // Venue-specific props & hilarious visual details
  if (venue.id === "liquor_store") {
    // Front Register counter + lottery rack + cash register
    drawBlock(c, 70, 560, 190, 42, "#92400e", "#78350f", 7);
    drawBlock(c, 92, 565, 44, 26, "#cbd5e1", "#64748b", 4); // Register
    rRect(c, "#22c55e", 100, 570, 26, 8, 2);
    // Scratch-off lotto display
    for (let i = 0; i < 4; i++) {
      rRect(c, ["#facc15", "#f43f5e", "#38bdf8", "#a855f7"][i], 155 + i * 22, 567, 18, 20, 2);
    }
    // Neon LIQUOR sign on bottom wall
    rRect(c, "#1e1b4b", 120, 694, 150, 24, 6);
    drawText(c, "SLICK RICK'S", 195, 706, 12, "#fb7185", 2);

    // Spirits Aisles with Peach Schnapps & colorful bottles
    for (const sx of [525, 695]) {
      drawBlock(c, sx, 470, 80, 120, "#64748b", "#475569", 6);
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 4; col++) {
          const bColor = row === 0 ? "#fb923c" : ["#ef4444", "#22c55e", "#eab308", "#38bdf8"][(row + col) % 4];
          oval(c, bColor, sx + 14 + col * 17, 484 + row * 21, 5, 5);
        }
      }
    }
    drawText(c, "2019 PEACH SCHNAPPS", 648, 454, 10, "#9a3412", 0);

    // Walk-In Beer Cooler kegs & frosty crates
    drawBlock(c, 65, 75, 120, 55, "#7dd3fc", "#0284c7", 6);
    drawBlock(c, 255, 75, 120, 55, "#7dd3fc", "#0284c7", 6);
    for (let i = 0; i < 3; i++) {
      oval(c, "#cbd5e1", 92 + i * 32, 100, 12, 12);
      oval(c, "#94a3b8", 92 + i * 32, 100, 6, 6);
    }
    drawText(c, "38°F · BEST WI-FI", 225, 60, 10, "#0369a1", 0);

    // Stockroom broken ice machine + cardboard pallets
    drawBlock(c, 455, 75, 110, 65, "#e2e8f0", "#94a3b8", 7);
    rRect(c, "#ef4444", 468, 86, 84, 16, 3);
    drawText(c, "RECALIBRATING", 510, 94, 9, "#ffffff", 0);
    drawBlock(c, 720, 75, 100, 65, "#d6a46d", "#a16207", 7);
    drawText(c, "BOXES", 770, 102, 10, "#713f12", 0);

    // Rick's Cramped Back Office desk + 4 security camera monitors
    drawBlock(c, 990, 130, 130, 60, "#7c2d12", "#431407", 7);
    for (let i = 0; i < 4; i++) {
      rRect(c, "#0f172a", 1000 + i * 28, 138, 24, 18, 2);
      rRect(c, "#22c55e", 1003 + i * 28, 141, 18, 12, 1);
    }
    drawText(c, "CAM 1-4 (NO AUDIO)", 1055, 116, 9, "#fde68a", 2);
  } else {
    // Stage 2: Corporate Office props
    // Cubicle desks + monitors
    for (const dx of [75, 265]) {
      drawBlock(c, dx, 520, 120, 48, "#e2e8f0", "#94a3b8", 6);
      rRect(c, "#0f172a", dx + 18, 528, 34, 20, 2);
      rRect(c, "#38bdf8", dx + 21, 531, 28, 14, 1);
      rRect(c, "#0f172a", dx + 70, 528, 34, 20, 2);
      rRect(c, "#4ade80", dx + 73, 531, 28, 14, 1);
    }
    // Breakroom counter + microwave + coffee pot + birthday cake
    drawBlock(c, 70, 72, 210, 44, "#f8fafc", "#cbd5e1", 6);
    rRect(c, "#334155", 84, 78, 46, 26, 3); // Microwave
    rRect(c, "#f97316", 90, 83, 26, 15, 2);
    oval(c, "#451a03", 160, 92, 11, 11); // Coffee pot
    oval(c, "#fbcfe8", 228, 92, 14, 14); // Mandatory Fun cake
    drawText(c, "NO FISH IN MICROWAVE", 175, 130, 9, "#991b1b", 0);

    // Central Hall water cooler
    oval(c, "#38bdf8", 516, 420, 14, 14);
    oval(c, "#e0f2fe", 516, 420, 8, 8);

    // Dale's Corner Office executive desk
    drawBlock(c, 560, 75, 140, 52, "#92400e", "#78350f", 7);
    rRect(c, "#facc15", 610, 88, 40, 16, 2);

    // HR Office desk + "MANDATORY FUN" poster
    drawBlock(c, 920, 75, 140, 52, "#f1f5f9", "#94a3b8", 6);
    rRect(c, "#be185d", 1070, 56, 76, 20, 4);
    drawText(c, "HR ZONE", 1108, 66, 10, "#ffffff", 0);

    // Boardroom conference table
    drawBlock(c, 905, 445, 130, 130, "#7c2d12", "#431407", 8);
    rRect(c, "#a16207", 922, 462, 96, 96, 6);
    drawText(c, "BOARDROOM", 970, 510, 11, "#fde68a", 2);
  }

  // Crisp room watermark labels in top-left of every room
  for (const room of venue.rooms) {
    rRect(c, "rgba(15, 23, 42, 0.72)", room.x + 12, room.y + 12, room.shortName.length * 8 + 18, 22, 6);
    drawText(c, room.shortName, room.x + 21, room.y + 23, 11, "#e2e8f0", 0, "left");
  }

  sceneryCache.set(venue.id, off);
  return off;
}

function drawActor(c: CanvasRenderingContext2D, a: ActorState, timeSec: number, isHighlighted: boolean): void {
  const moving = a.path.length > 0;
  const bob = moving ? Math.sin(a.walkCycle) * 3.5 : Math.sin(timeSec * 2.5 + a.x) * 1.1;
  const x = a.x;
  const y = a.y + bob;

  // Clash highlight ring
  if (isHighlighted) {
    const pulse = 26 + Math.sin(timeSec * 12) * 4;
    c.strokeStyle = "#facc15";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x, a.y + 6, pulse, 0, Math.PI * 2);
    c.stroke();
  }

  // Player golden ring
  if (a.isPlayer) {
    c.strokeStyle = "#60a5fa";
    c.lineWidth = 2.5;
    c.beginPath();
    c.ellipse(x, a.y + 14, 18, 9, 0, 0, Math.PI * 2);
    c.stroke();
  }

  // Ground shadow
  oval(c, "rgba(15, 23, 42, 0.35)", x, a.y + 14, 14, 7);

  // Body / shirt
  rRect(c, INK, x - 12, y - 4, 24, 20, 7);
  rRect(c, a.shirtColor, x - 10, y - 2, 20, 16, 5);
  // Tie / accent
  rRect(c, a.accentColor, x - 2, y, 4, 11, 2);

  // Head
  oval(c, INK, x, y - 13, 12, 11);
  oval(c, a.skinColor, x, y - 13, 10, 9);
  // Hair cap
  c.fillStyle = a.hairColor;
  c.beginPath();
  c.arc(x, y - 15, 10, Math.PI, Math.PI * 2);
  c.fill();

  // Eyes
  const ex = a.facing * 2.5;
  oval(c, INK, x - 3 + ex, y - 12, 1.6, 1.8);
  oval(c, INK, x + 3 + ex, y - 12, 1.6, 1.8);

  // Open laptop during "BRISK LAPTOP POWER-WALK"!
  if (a.carryingLaptop) {
    const lx = x + a.facing * 12;
    rRect(c, "#1e293b", lx - 7, y + 1, 14, 9, 2);
    rRect(c, "#38bdf8", lx - 5, y + 3, 10, 5, 1);
  }

  // Nameplate + Family color dot + Relationship badge
  const famColor = FAMILIES[a.family].color;
  const plateY = y + 27;
  const labelText = a.isPlayer ? "YOU" : a.name;
  const plateW = Math.max(46, labelText.length * 7.5 + 18);
  rRect(c, "rgba(15, 23, 42, 0.85)", x - plateW / 2, plateY - 9, plateW, 18, 9);
  oval(c, famColor, x - plateW / 2 + 8, plateY, 4, 4);
  drawText(c, labelText, x + 4, plateY + 0.5, 10, "#f8fafc", 0);

  if (!a.isPlayer) {
    const tier = relTier(a.rel);
    const badgeColor =
      tier === "Ally"
        ? "#22c55e"
        : tier === "Vendetta"
          ? "#ef4444"
          : tier === "Suspicious"
            ? "#f59e0b"
            : "#64748b";
    if (tier !== "Neutral") {
      rRect(c, badgeColor, x - 24, plateY + 11, 48, 13, 6);
      drawText(c, tier.toUpperCase(), x, plateY + 17.5, 8, "#0f172a", 0);
    }
  }

  // Live Tribal Council KEEP / FIRE vote badge!
  if (a.voteBadge) {
    const isKeep = a.voteBadge === "KEEP";
    rRect(c, isKeep ? "#22c55e" : "#ef4444", x - 26, y - 46, 52, 20, 6);
    drawText(c, a.voteBadge, x, y - 36, 11, "#0f172a", 0);
  }
}

function drawSpeechBubble(c: CanvasRenderingContext2D, a: ActorState): void {
  if (!a.speech) return;
  const text = a.speech.text;
  c.font = "600 11px \"Plus Jakarta Sans Variable\", system-ui, sans-serif";
  const textW = Math.min(240, c.measureText(text).width + 20);
  const bx = Math.max(16, Math.min(WORLD_W - textW - 16, a.x - textW / 2));
  const by = Math.max(14, a.y - 62);
  const bg = a.speech.tone === "boss" ? "#fef08a" : a.speech.tone === "clash" ? "#ffffff" : "#f1f5f9";

  rRect(c, "rgba(15, 23, 42, 0.35)", bx + 2, by + 3, textW, 26, 8);
  rRect(c, INK, bx - 1.5, by - 1.5, textW + 3, 29, 9);
  rRect(c, bg, bx, by, textW, 26, 8);
  c.fillStyle = INK;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(text, bx + textW / 2, by + 13, textW - 12);
}

export function renderVenueCanvas(
  canvas: HTMLCanvasElement,
  state: GameState,
  timeSec: number,
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (w === 0 || h === 0) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const targetW = Math.round(w * dpr);
  const targetH = Math.round(h * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const venue = currentVenue(state);
  const bg = buildScenery(venue);

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.fillStyle = "#0b1020";
  ctx.fillRect(0, 0, w, h);

  // Responsive fit-to-viewport scaling with gentle camera follow on narrow mobile screens
  const fitScale = Math.min(w / WORLD_W, h / WORLD_H);
  const isNarrow = w < 640;
  const scale = isNarrow ? Math.max(fitScale, h / WORLD_H * 0.85) : fitScale;

  const player = state.actors.player;
  let offsetX = (w - WORLD_W * scale) / 2;
  let offsetY = (h - WORLD_H * scale) / 2;
  if (isNarrow && player) {
    const desiredX = w / 2 - player.x * scale;
    const desiredY = h / 2 - player.y * scale;
    const minX = w - WORLD_W * scale;
    const minY = h - WORLD_H * scale;
    offsetX = minX >= 0 ? minX / 2 : Math.max(minX, Math.min(0, desiredX));
    offsetY = minY >= 0 ? minY / 2 : Math.max(minY, Math.min(0, desiredY));
  }

  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  // Draw cached static venue scenery
  ctx.drawImage(bg, 0, 0, WORLD_W, WORLD_H);

  // Subtle live flickering neon / HR beacon animation
  if (venue.id === "liquor_store") {
    const flicker = Math.sin(timeSec * 14) > -0.7 ? 0.25 : 0.06;
    oval(ctx, "rgba(251, 113, 133, " + flicker + ")", 195, 706, 85, 22);
  } else if (state.heat >= 50) {
    const pulse = 0.14 + Math.sin(timeSec * 6) * 0.08;
    rRect(ctx, "rgba(239, 68, 68, " + pulse + ")", 785, 45, 370, 250, 4);
  }

  // Clash spotlight circle
  if (state.clashHighlight) {
    const ch = state.clashHighlight;
    const ringColor =
      ch.relation === "counter"
        ? "rgba(250, 204, 21, 0.25)"
        : ch.relation === "blocked"
          ? "rgba(239, 68, 68, 0.22)"
          : "rgba(96, 165, 250, 0.22)";
    oval(ctx, ringColor, ch.x, ch.y, 76, 48);
  }

  // Sort actors by Y for clean top-down overlap
  const sortedActors = Object.values(state.actors).sort((a, b) => a.y - b.y);
  for (const a of sortedActors) {
    const hi = Boolean(
      state.clashHighlight && (a.isPlayer || a.id === state.clashHighlight.otherId),
    );
    drawActor(ctx, a, timeSec, hi);
  }

  // Draw speech bubbles above all actors
  for (const a of sortedActors) {
    drawSpeechBubble(ctx, a);
  }

  // Floating popups (+Cash, COUNTER!, +ALLY, +HEAT)
  for (const p of state.popups) {
    const alpha = Math.max(0, Math.min(1, p.ttl / (p.maxTtl * 0.45)));
    ctx.save();
    ctx.globalAlpha = alpha;
    drawText(ctx, p.text, p.x, p.y, p.big ? 16 : 13, p.color, 4);
    ctx.restore();
  }

  ctx.restore();
}
