import { rainbow, type Palette } from "../data/config";
import type { Effect, Island, Point, Run } from "../engine/types";
import { type C, gradient, oval, shine, glow, path } from "./art";
import { crystal } from "./sky";
import { unicorn } from "./unicorn";
import { biomeAt } from "../engine/biomes";
import { camera } from "./camera";
import { barrier, racers, fireworks } from "./race";
import { boostIntensity } from "../engine/boost";
import { themedIsland } from "./islands";
import { speedLines } from "./effects";
function island(c: C, x: number, y: number, w: number, upper: boolean) {
  c.save();
  c.translate(x, y);
  const depth = upper ? 42 : 105;
  for (let j = 25; j < w - 15; j += 39)
    crystal(
      c,
      j,
      9,
      depth * (0.52 + 0.48 * Math.sin((j / w) * Math.PI) ** 2),
      Math.PI + 0.21 * Math.cos(j),
    );
  const cloud = gradient(c, 9, depth, "#fff", "#ffdcff", "#a490ff");
  for (let i = 21; i < w; i += 37)
    oval(
      c,
      Math.min(w - 19, i),
      17,
      31,
      17 + depth * (0.15 + 0.12 * Math.sin(i)),
      cloud,
    );
  const meadow = gradient(c, 0, 27, "#d7ff8b", "#51efb0", "#24bcb2");
  c.fillStyle = meadow;
  c.beginPath();
  c.roundRect(-5, 0, w + 10, 26, 12);
  c.fill();
  for (let j = 5; j < w; j += 18) {
    oval(c, j, 18, 11, 6 + 4 * Math.sin(j), meadow);
    if (Math.sin(j * 24) > 0.34) {
      oval(c, j, -3, 3, 9, "#5cce91", 0.6);
      for (let i = 0; i < 5; i++)
        oval(
          c,
          j + 4 * Math.cos(i * 1.257),
          -10 + 4 * Math.sin(i * 1.257),
          3.4,
          3.4,
          j % 5 ? "#fff" : "#ff94d3",
        );
      oval(c, j, -10, 3, 3, "#ffbf27");
    }
  }
  c.fillStyle = "#efffb9";
  c.fillRect(3, 0, w - 6, 4);
  c.restore();
}

interface Sprite {
  canvas: HTMLCanvasElement;
  ctx: C;
}
const sprites = new Map<string, Sprite>();
function sprite(
  key: string,
  w: number,
  h: number,
  protect?: HTMLCanvasElement,
) {
  let s = sprites.get(key);
  if (s) {
    sprites.delete(key);
    sprites.set(key, s);
    return { s, fresh: false };
  }
  if (sprites.size >= 24) {
    const oldest = [...sprites].find(
      ([, value]) => value.canvas !== protect,
    )![0];
    s = sprites.get(oldest)!;
    sprites.delete(oldest);
    s.canvas.width = w;
    s.canvas.height = h;
  } else {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    s = { canvas, ctx: canvas.getContext("2d")! };
  }
  sprites.set(key, s);
  return { s, fresh: true };
}
let blendCanvas: HTMLCanvasElement | undefined;

function star(c: C, t: number) {
  glow(c, 0, 0, 84, "#ffff72db");
  for (let j = 0; j < 10; j++) {
    c.rotate(Math.PI / 5);
    c.save();
    c.rotate(t * 0.5);
    path(c, "M-6 0L0 -72L6 0", "#fff8ae55");
    c.restore();
  }
  const colors = [
    "#ffb02b",
    "#fff491",
    "#ffdd36",
    "#fff6a2",
    "#ffb72b",
    "#ff883a",
    "#ffc62d",
    "#fff6ad",
    "#ffbe1b",
    "#ff8e30",
  ];
  for (let j = 0; j < 5; j++) {
    path(c, "M0 0L-11 -15L0 -40L11 -15Z", colors[j * 2], "#fff6b7", 2);
    path(c, "M0 0L0 -40L11 -15Z", colors[j * 2 + 1]);
    c.rotate(Math.PI * 0.4);
  }
  shine(c, -10, -10, 9 + 5 * Math.sin(t * 7));
}
function fairy(c: C, t: number) {
  glow(c, 0, 0, 37, "#fff6b1");
  for (let j = 0; j < 7; j++)
    shine(c, -12 - j * 6, Math.sin(t * 5 - j) * 4, 4 - j * 0.4);
  const flap = 10 + Math.sin(21 * t) * 6;
  for (const dir of [-1, 1]) {
    oval(c, dir * flap, -6, flap, 7, "#b4ffffe6", dir * -0.7);
    oval(c, dir * 8, 6, 10, 5, "#ffb1f3", dir * 0.6);
  }
  oval(c, 0, 0, 6, 11, "#fff");
  shine(c, 0, 0, 9, "#fff685");
}
function cloud(c: C, r: number) {
  c.save();
  c.translate(-85 * Math.max(0, r - 0.74) * 6, 12 + (1 - r) * 40);
  c.scale(
    Math.min(1, r * 4),
    Math.min(1, r * 4) * (0.9 + 0.2 * Math.sin(r * 17)),
  );
  rainbow.forEach((col, i) => oval(c, 0, 9, 56 - i * 4, 36 - i * 4, col));
  for (let i = -2; i <= 2; i++)
    oval(
      c,
      i * 24,
      15,
      26,
      i ? 21 : 28,
      gradient(c, -10, 39, "#fff", "#ffe9ff", "#afcaff"),
    );
  for (const d of [-1, 1]) {
    oval(c, d * 16, 11, 3, 5, "#54216b");
    oval(c, d * 23, 19, 6, 3, "#ffaaca");
  }
  path(c, "M-7 18Q0 29 7 18", "transparent", "#54216b", 3);
  c.restore();
}
interface Particle extends Point {
  vx: number;
  vy: number;
  life: number;
  ink: string;
  shape: string;
}
export class GameArt {
  particles: Particle[] = [];
  trail: Point[] = [];
  shake = 0;
  private split = 0;
  private wave = 0;
  private viewMultiplier?: number;
  private animationTime?: number;
  burst(e: Effect) {
    if (e.kind === "super" || e.kind === "biome") this.wave = 1;
    const big =
      e.kind === "finish" ||
      e.kind === "super" ||
      e.kind === "biome" ||
      e.kind === "star" ||
      e.kind === "wish";
    if (big) this.shake = 0.22;
    const count =
      e.kind === "super" ? 150 : big ? 90 : e.kind === "rescue" ? 36 : 11;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * 6.28,
        v = (big ? 440 : 170) * Math.random();
      this.particles.push({
        x: e.x,
        y: e.y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - 100,
        life: 0.4 + Math.random() * 0.55,
        ink: rainbow[i % 6],
        shape: big
          ? i % 2
            ? "shard"
            : "confetti"
          : e.kind === "rescue"
            ? "heart"
            : "shine",
      });
    }
  }
  draw(
    c: C,
    w: number,
    h: number,
    r: Run,
    p: Palette,
    t: number,
    dt: number,
    accessory: import("../engine/save").Accessory,
  ) {
    if (
      this.viewMultiplier === undefined ||
      r.speedMultiplier < this.viewMultiplier
    ) {
      this.viewMultiplier = r.speedMultiplier;
      if (r.x < 10) {
        this.trail = [];
      }
    } else {
      this.viewMultiplier +=
        (r.speedMultiplier - this.viewMultiplier) * (1 - Math.exp(-dt * 5));
    }
    this.animationTime =
      this.animationTime === undefined
        ? t
        : this.animationTime +
          dt * (r.phase === "playing" ? r.speedMultiplier : 1);
    const animation = this.animationTime;
    const { scale, left, base } = camera(w, h, r, this.viewMultiplier);
    c.save();
    c.scale(scale, scale);
    this.shake = Math.max(0, this.shake - dt);
    c.translate(
      left - r.x + this.shake * 14 * Math.sin(t * 190),
      base + this.shake * 13 * Math.cos(t * 150),
    );
    const weights = biomeAt(r.elapsed, r.race).weights;
    const active = weights
      .map((alpha, index) => ({ alpha, index }))
      .filter((v) => v.alpha > 0);
    const transform = c.getTransform();
    // Keep cached island resolution stable while the camera zooms.
    const originalScale = Math.min(h / 670, w / 660);
    const resolution = Math.min(
      2,
      Math.max(
        0.5,
        Math.ceil(((Math.abs(transform.a) * originalScale) / scale) * 2) / 2,
      ),
    );
    const cachedIsland = (
      a: Island,
      biome: number,
      offset: number,
      tileWidth: number,
      protect?: HTMLCanvasElement,
    ) => {
      const key = [
        a.x,
        a.width,
        a.upper,
        biome,
        resolution,
        offset,
        tileWidth,
      ].join(":");
      const { s, fresh } = sprite(
        key,
        Math.ceil(tileWidth * resolution),
        240 * resolution,
        protect,
      );
      if (fresh) {
        s.ctx.save();
        s.ctx.scale(resolution, resolution);
        s.ctx.translate(-offset, 0);
        s.ctx.beginPath();
        s.ctx.rect(offset, 0, tileWidth, 240);
        s.ctx.clip();
        if (biome === 1) island(s.ctx, 20, 24, a.width, a.upper);
        else themedIsland(s.ctx, 20, 24, a.width, a.upper, biome, 0, a.x);
        s.ctx.restore();
      }
      return s.canvas;
    };
    for (const a of r.world.islands) {
      if (a.x - r.x >= w / scale || a.x + a.width <= r.x - left - 60) continue;
      const fullWidth = a.width + 40;
      const chunk = fullWidth <= 1100 ? fullWidth : 768;
      for (let offset = 0; offset < fullWidth; offset += chunk) {
        const tileWidth = Math.min(chunk, fullWidth - offset);
        const tileX = a.x - 20 + offset;
        if (tileX - r.x >= w / scale || tileX + tileWidth <= r.x - left - 60)
          continue;
        const image = cachedIsland(a, active[0].index, offset, tileWidth);
        if (active.length > 1) {
          blendCanvas ??= document.createElement("canvas");
          const target = cachedIsland(
            a,
            active[1].index,
            offset,
            tileWidth,
            image,
          );
          if (blendCanvas.width < Math.max(image.width, target.width))
            blendCanvas.width = Math.max(image.width, target.width);
          if (blendCanvas.height < Math.max(image.height, target.height))
            blendCanvas.height = Math.max(image.height, target.height);
          const b = blendCanvas.getContext("2d")!;
          b.setTransform(1, 0, 0, 1, 0, 0);
          b.clearRect(0, 0, blendCanvas.width, blendCanvas.height);
          b.globalCompositeOperation = "lighter";
          b.globalAlpha = active[0].alpha;
          b.drawImage(image, 0, 0);
          b.globalAlpha = active[1].alpha;
          b.drawImage(target, 0, 0);
          b.globalAlpha = 1;
          b.globalCompositeOperation = "source-over";
          c.drawImage(
            blendCanvas,
            0,
            0,
            image.width,
            image.height,
            tileX,
            a.y - 24,
            image.width / resolution,
            image.height / resolution,
          );
        } else {
          c.drawImage(
            image,
            tileX,
            a.y - 24,
            image.width / resolution,
            image.height / resolution,
          );
        }
      }
    }
    c.save();
    c.setTransform(c.canvas.width / w, 0, 0, c.canvas.height / h, 0, 0);
    speedLines(c, w, h, r, t, animation);
    c.restore();
    if (r.race) {
      if (r.phase === "finished") this.split += dt;
      racers(c, r, animation, Math.min(1, this.split * 1.7));
    }
    for (const a of r.world.items) {
      if (a.x - r.x > w / scale) continue;
      c.save();
      c.translate(a.x, a.y + 5 * Math.sin(animation * 4 + a.x));
      if (a.kind === "star")
        (r.mode === "classic" ? barrier : star)(c, animation);
      else fairy(c, animation);
      c.restore();
    }
    if (this.wave > 0) {
      this.wave = Math.max(0, this.wave - dt * 1.7);
      c.save();
      c.globalAlpha = this.wave;
      rainbow.forEach((color, i) => {
        c.beginPath();
        c.arc(
          r.x,
          r.y - 45,
          50 + i * 6 + (1 - this.wave) * 360,
          0,
          2 * Math.PI,
        );
        c.lineWidth = 6;
        c.strokeStyle = color;
        c.stroke();
      });
      c.restore();
    }
    if (r.phase === "playing" || r.phase === "finished") {
      const last = this.trail.at(-1);
      if (!last || last.x !== r.x) this.trail.push({ x: r.x, y: r.y });
      const boosted = boostIntensity(r);
      const pulse = boosted * (0.75 + 0.25 * Math.sin(t * 18));
      const trailLength = 410 + Math.min(5, r.speedMultiplier - 1) * 390;
      this.trail = this.trail.filter((q) => q.x > r.x - trailLength);
      c.lineCap = "round";
      if (r.speedMultiplier >= 2) {
        c.save();
        const tail = r.x - trailLength;
        const g = c.createLinearGradient(tail, 0, r.x, 0);
        g.addColorStop(0, "#a970ff00");
        g.addColorStop(0.55, "#ff79df44");
        g.addColorStop(1, "#fff7bbaa");
        c.beginPath();
        c.moveTo(r.x - 20, r.y - 83 - boosted * 12);
        for (const q of [...this.trail].reverse()) {
          const f = Math.max(0, 1 - (r.x - q.x) / trailLength);
          c.lineTo(q.x - 27, q.y - 47 - (32 + boosted * 30) * f);
        }
        c.lineTo(
          Math.max(tail, this.trail[0]?.x ?? tail),
          (this.trail[0]?.y ?? r.y) - 47,
        );
        for (const q of this.trail) {
          const f = Math.max(0, 1 - (r.x - q.x) / trailLength);
          c.lineTo(q.x - 27, q.y - 47 + (32 + boosted * 30) * f);
        }
        c.closePath();
        c.fillStyle = g;
        c.fill();
        c.restore();
      }
      p.trail.forEach((color, i) => {
        c.beginPath();
        for (const q of this.trail)
          c.lineTo(
            q.x - 27,
            q.y -
              47 +
              (i - 3) * ((r.dash ? 10 : 5) + pulse * 7) +
              6 * Math.sin(q.x * 0.032 + animation * 6),
          );
        c.lineWidth = (r.dash ? 11 : 6) + pulse * 8;
        c.strokeStyle = color;
        c.globalAlpha = Math.max(
          r.dash ? 0.98 : 0.68,
          Math.min(1, 0.68 + pulse * 0.4),
        );
        if (boosted) {
          // A wider translucent stroke gives the trail a glow without costly blur.
          c.save();
          c.globalAlpha = 0.22 * pulse;
          c.lineWidth += 7;
          c.stroke();
          c.restore();
        }
        c.stroke();
      });
      if (boosted) {
        c.beginPath();
        for (const q of this.trail)
          c.lineTo(q.x - 27, q.y - 52 + 6 * Math.sin(q.x * 0.032 + t * 6));
        c.lineWidth = 2 + pulse * 2;
        c.strokeStyle = "#ffffff";
        c.globalAlpha = 0.65 * pulse;
        c.stroke();
      }
      c.globalAlpha = 1;
      if (Math.random() < dt * 38 * r.speedMultiplier)
        this.particles.push({
          x: r.x - 29,
          y: r.y - (r.ground ? 4 : 49),
          vx: -90,
          vy: -75,
          life: 0.42,
          ink: "#fff",
          shape: "shine",
        });
      c.save();
      c.translate(r.x, r.y);
      if (r.rescue) cloud(c, r.rescue);
      if (boosted && !r.dash) glow(c, 0, -46, 90 + 15 * pulse, "#ffe9ff99");
      if (r.dash || r.shield)
        glow(c, 0, -46, 105, r.dash ? "#fff89d" : "#ffffffbb");
      if (r.dash) {
        for (let i = 0; i < 12; i++)
          oval(c, -Math.random() * 121, -Math.random() * 96, 60, 1.8, "#fff9");
        path(c, "M-80 -108Q158 -92 49 -9Q94 -80 -80 -108", "#fffbc2");
      }
      c.scale(0.69, 0.69);
      unicorn(
        c,
        p,
        animation,
        r.dash ? "dash" : r.ground ? "run" : "fly",
        r.wings,
        accessory,
      );
      c.restore();
    }
    this.particles = this.particles.filter((q) => q.life > 0);
    if (this.particles.length > 650)
      this.particles.splice(0, this.particles.length - 650);
    for (const q of this.particles) {
      q.life -= dt;
      q.x += dt * q.vx * Math.sqrt(r.speedMultiplier);
      q.y += dt * q.vy;
      c.save();
      c.translate(q.x, q.y);
      c.globalAlpha = Math.max(0, Math.min(1, q.life * 3));
      c.fillStyle = q.ink;
      q.vy += 240 * dt;
      c.rotate(q.life * 6);
      if (q.shape === "shine") shine(c, 0, 0, 8, q.ink);
      if (q.shape === "confetti") c.fillRect(-4, -8, 8, 16);
      if (q.shape === "shard") path(c, "M0 -12L6 4L-3 9Z", q.ink, "white", 1);
      if (q.shape === "heart")
        path(c, "M0 8C-24 -8 -5 -14 0 -6C6 -14 23 -8 0 8", q.ink);
      c.restore();
    }
    c.restore();
    c.save();
    c.setTransform(c.canvas.width / w, 0, 0, c.canvas.height / h, 0, 0);
    if (this.split) fireworks(c, w, h, this.split);
    c.restore();
  }
}
