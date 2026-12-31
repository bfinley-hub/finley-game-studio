import type { DiscType } from "../types.ts";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  shape: "circle" | "star" | "ring" | "check" | "heart" | "confetti" | "laser";
  rot: number;
  vrot: number;
  targetX?: number;
  targetY?: number;
}

interface FloatingPopup {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  big: boolean;
  life: number;
  maxLife: number;
}

interface OfferThrowAnim {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  elapsed: number;
  duration: number;
  caught: boolean;
  burstDone: boolean;
}

export class BattleVfxEngine {
  private canvas: HTMLCanvasElement | null = null;
  private particles: Particle[] = [];
  private popups: FloatingPopup[] = [];
  private offerAnim: OfferThrowAnim | null = null;
  private rafId: number | null = null;
  private lastTs = 0;

  public attach(canvas: HTMLCanvasElement | null): void {
    this.canvas = canvas;
    if (!canvas) {
      this.stop();
      return;
    }
    this.resize();
    if (this.rafId === null) {
      this.lastTs = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - this.lastTs) / 1000);
        this.lastTs = now;
        this.update(dt);
        this.render();
        if (this.canvas && this.canvas.isConnected) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          this.rafId = null;
        }
      };
      this.rafId = requestAnimationFrame(tick);
    }
  }

  public stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public resize(): void {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  private anchorFor(target: "enemy" | "player"): { x: number; y: number } {
    if (!this.canvas) return { x: 200, y: 120 };
    const w = this.canvas.width;
    const h = this.canvas.height;
    // Matches CSS layout: enemy sprite on top-right, player sprite on bottom-left
    if (target === "enemy") {
      return { x: w * 0.74, y: h * 0.30 };
    }
    return { x: w * 0.26, y: h * 0.72 };
  }

  public playDiscAttack(type: DiscType, target: "enemy" | "player", effectiveness = 1): void {
    this.resize();
    const pos = this.anchorFor(target);
    const origin = this.anchorFor(target === "enemy" ? "player" : "enemy");
    const scale = Math.max(1, (this.canvas?.width || 600) / 560);
    const countBoost = effectiveness >= 2 ? 1.5 : 1;

    if (type === "D") {
      // Megaphone shockwave rings + fiery red/orange impact sparks
      for (let i = 0; i < 3; i++) {
        this.particles.push({
          x: pos.x,
          y: pos.y,
          vx: 0,
          vy: 0,
          size: (14 + i * 16) * scale,
          color: i === 0 ? "#fef08a" : "#ef4444",
          alpha: 0.95,
          life: 0,
          maxLife: 0.45 + i * 0.1,
          shape: "ring",
          rot: 0,
          vrot: 0,
        });
      }
      const n = Math.round(22 * countBoost);
      for (let i = 0; i < n; i++) {
        const ang = (Math.PI * 2 * i) / n + Math.random() * 0.3;
        const spd = (110 + Math.random() * 190) * scale;
        this.particles.push({
          x: pos.x,
          y: pos.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: (3 + Math.random() * 5) * scale,
          color: i % 3 === 0 ? "#fde047" : i % 2 === 0 ? "#f97316" : "#ef4444",
          alpha: 1,
          life: 0,
          maxLife: 0.4 + Math.random() * 0.3,
          shape: "circle",
          rot: 0,
          vrot: 0,
        });
      }
    } else if (type === "I") {
      // Swirling golden charisma stars & sparkle burst
      const n = Math.round(18 * countBoost);
      for (let i = 0; i < n; i++) {
        const ang = (Math.PI * 2 * i) / n;
        const spd = (90 + Math.random() * 160) * scale;
        this.particles.push({
          x: pos.x,
          y: pos.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 30 * scale,
          size: (6 + Math.random() * 6) * scale,
          color: i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? "#facc15" : "#fb923c",
          alpha: 1,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35,
          shape: "star",
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 9,
        });
      }
    } else if (type === "S") {
      // Protective emerald zen aura waves & floating heart/coffee motes
      for (let i = 0; i < 3; i++) {
        this.particles.push({
          x: pos.x,
          y: pos.y,
          vx: 0,
          vy: 0,
          size: (18 + i * 14) * scale,
          color: i % 2 === 0 ? "#4ade80" : "#86efac",
          alpha: 0.9,
          life: 0,
          maxLife: 0.55 + i * 0.12,
          shape: "ring",
          rot: 0,
          vrot: 0,
        });
      }
      const n = Math.round(14 * countBoost);
      for (let i = 0; i < n; i++) {
        this.particles.push({
          x: pos.x + (Math.random() - 0.5) * 80 * scale,
          y: pos.y + (Math.random() - 0.3) * 50 * scale,
          vx: (Math.random() - 0.5) * 45 * scale,
          vy: -(60 + Math.random() * 80) * scale,
          size: (6 + Math.random() * 4) * scale,
          color: i % 2 === 0 ? "#22c55e" : "#bbf7d0",
          alpha: 1,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.3,
          shape: "heart",
          rot: 0,
          vrot: 0,
        });
      }
    } else {
      // C: Holographic cobalt spreadsheet laser grid + snapping red-pen checkmarks!
      for (let i = 0; i < 4; i++) {
        this.particles.push({
          x: origin.x + (Math.random() - 0.5) * 20 * scale,
          y: origin.y + (Math.random() - 0.5) * 20 * scale,
          vx: 0,
          vy: 0,
          size: (3 + i) * scale,
          color: i % 2 === 0 ? "#38bdf8" : "#60a5fa",
          alpha: 0.95,
          life: 0,
          maxLife: 0.32 + i * 0.05,
          shape: "laser",
          rot: 0,
          vrot: 0,
          targetX: pos.x + (Math.random() - 0.5) * 50 * scale,
          targetY: pos.y + (Math.random() - 0.5) * 50 * scale,
        });
      }
      const n = Math.round(12 * countBoost);
      for (let i = 0; i < n; i++) {
        const ang = (Math.PI * 2 * i) / n;
        const spd = (75 + Math.random() * 115) * scale;
        this.particles.push({
          x: pos.x,
          y: pos.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: (7 + Math.random() * 5) * scale,
          color: i % 3 === 0 ? "#f87171" : "#38bdf8",
          alpha: 1,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.25,
          shape: "check",
          rot: 0,
          vrot: 0,
        });
      }
    }
  }

  public playRecruitThrow(caught: boolean): void {
    this.resize();
    const start = this.anchorFor("player");
    const end = this.anchorFor("enemy");
    this.offerAnim = {
      startX: start.x,
      startY: start.y,
      endX: end.x,
      endY: end.y,
      elapsed: 0,
      duration: 1.05,
      caught,
      burstDone: false,
    };
  }

  public spawnFloatingText(target: "enemy" | "player", text: string, color: string, big = false, yOffset = 0): void {
    this.resize();
    const pos = this.anchorFor(target);
    const scale = Math.max(1, (this.canvas?.width || 600) / 560);
    this.popups.push({
      x: pos.x,
      y: pos.y - (32 + yOffset) * scale,
      vy: -36 * scale,
      text,
      color,
      big,
      life: 0,
      maxLife: big ? 1.15 : 0.9,
    });
  }

  private update(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      const prog = p.life / p.maxLife;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.shape === "confetti") {
        p.vy += 260 * dt;
      } else if (p.shape === "ring") {
        p.size += 210 * dt;
      } else {
        p.vx *= 0.95;
        p.vy *= 0.95;
      }
      p.rot += p.vrot * dt;
      p.alpha = Math.max(0, 1 - prog);
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const f = this.popups[i];
      f.life += dt;
      if (f.life >= f.maxLife) {
        this.popups.splice(i, 1);
        continue;
      }
      f.y += f.vy * dt;
      f.vy *= 0.94;
    }

    if (this.offerAnim) {
      this.offerAnim.elapsed += dt;
      if (!this.offerAnim.burstDone && this.offerAnim.elapsed >= this.offerAnim.duration * 0.65) {
        this.offerAnim.burstDone = true;
        const scale = Math.max(1, (this.canvas?.width || 600) / 560);
        const colors = this.offerAnim.caught
          ? ["#facc15", "#22c55e", "#38bdf8", "#f472b6", "#ffffff"]
          : ["#94a3b8", "#cbd5e1", "#64748b"];
        for (let i = 0; i < (this.offerAnim.caught ? 28 : 12); i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = (90 + Math.random() * 190) * scale;
          this.particles.push({
            x: this.offerAnim.endX,
            y: this.offerAnim.endY,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 90 * scale,
            size: (5 + Math.random() * 5) * scale,
            color: colors[i % colors.length],
            alpha: 1,
            life: 0,
            maxLife: 0.75 + Math.random() * 0.4,
            shape: this.offerAnim.caught ? "confetti" : "circle",
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 12,
          });
        }
      }
      if (this.offerAnim.elapsed >= this.offerAnim.duration) {
        this.offerAnim = null;
      }
    }
  }

  private render(): void {
    if (!this.canvas) return;
    const ctx = this.canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw particles
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      if (p.shape === "ring") {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.shape === "laser" && p.targetX !== undefined && p.targetY !== undefined) {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.targetX, p.targetY);
        ctx.stroke();
        // Grid crosshairs at target
        ctx.lineWidth = 2;
        ctx.strokeRect(p.targetX - 16, p.targetY - 12, 32, 24);
      } else if (p.shape === "star") {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        drawStar(ctx, 0, 0, 5, p.size, p.size * 0.45);
        ctx.fill();
      } else if (p.shape === "check") {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.x - p.size * 0.5, p.y);
        ctx.lineTo(p.x - p.size * 0.1, p.y + p.size * 0.45);
        ctx.lineTo(p.x + p.size * 0.65, p.y - p.size * 0.45);
        ctx.stroke();
      } else if (p.shape === "heart") {
        ctx.fillStyle = p.color;
        const s = p.size * 0.65;
        ctx.beginPath();
        ctx.arc(p.x - s * 0.5, p.y - s * 0.2, s * 0.55, 0, Math.PI * 2);
        ctx.arc(p.x + s * 0.5, p.y - s * 0.2, s * 0.55, 0, Math.PI * 2);
        ctx.lineTo(p.x, p.y + s);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === "confetti") {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Draw Offer Letter envelope arc + bounce
    if (this.offerAnim) {
      const a = this.offerAnim;
      const t = Math.min(1, a.elapsed / (a.duration * 0.55));
      const scale = Math.max(1, this.canvas.width / 560);
      let ex = a.startX + (a.endX - a.startX) * t;
      let ey = a.startY + (a.endY - a.startY) * t - Math.sin(t * Math.PI) * 110 * scale;
      let rot = t * Math.PI * 3;
      if (a.elapsed > a.duration * 0.55) {
        const bt = (a.elapsed - a.duration * 0.55) / (a.duration * 0.45);
        ex = a.endX + Math.sin(bt * Math.PI * 6) * 8 * scale;
        ey = a.endY - Math.abs(Math.sin(bt * Math.PI * 3)) * 18 * scale;
        rot = Math.sin(bt * Math.PI * 6) * 0.35;
      }
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(rot);
      const w = 28 * scale;
      const h = 19 * scale;
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 2.5 * scale;
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.strokeRect(-w / 2, -h / 2, w, h);
      ctx.beginPath();
      ctx.moveTo(-w / 2, -h / 2);
      ctx.lineTo(0, h * 0.12);
      ctx.lineTo(w / 2, -h / 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw floating damage / effectiveness popups
    const scale = Math.max(1, this.canvas.width / 560);
    for (const f of this.popups) {
      const prog = f.life / f.maxLife;
      const alpha = prog > 0.72 ? (1 - prog) / 0.28 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = `900 ${Math.round((f.big ? 17 : 15) * scale)}px 'Space Grotesk', sans-serif`;
      ctx.textAlign = "center";
      ctx.lineWidth = 4 * scale;
      ctx.strokeStyle = "rgba(2, 6, 23, 0.92)";
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
  }
}

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, spikes: number, outerR: number, innerR: number): void {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
}
