import { rainbow, type Palette } from "../data/config";
import type { Effect, Point, Run } from "../engine/types";
import { type C, gradient, oval, shine, glow, path } from "./art";
import { crystal } from "./sky";
import { unicorn } from "./unicorn";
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
  burst(e: Effect) {
    const big = e.kind === "star" || e.kind === "wish";
    if (big) this.shake = 0.22;
    const count = big ? 90 : e.kind === "rescue" ? 36 : 11;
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
    if (e.label)
      this.particles.push({
        x: e.x,
        y: e.y - 54,
        vx: 100,
        vy: -84,
        life: 0.95,
        ink: "white",
        shape: e.label,
      });
  }
  draw(c: C, w: number, h: number, r: Run, p: Palette, t: number, dt: number) {
    const scale = Math.min(h / 670, w / 660),
      left = (w * 0.24) / scale,
      base = (h * 0.664) / scale + Math.max(0, -r.y - 220);
    c.save();
    c.scale(scale, scale);
    this.shake = Math.max(0, this.shake - dt);
    c.translate(
      left - r.x + this.shake * 14 * Math.sin(t * 190),
      base + this.shake * 13 * Math.cos(t * 150),
    );
    for (const a of r.world.islands)
      if (a.x - r.x < w / scale && a.x + a.width > r.x - left - 60)
        island(c, a.x, a.y, a.width, a.upper);
    for (const a of r.world.items) {
      if (a.x - r.x > w / scale) continue;
      c.save();
      c.translate(a.x, a.y + 5 * Math.sin(t * 4 + a.x));
      if (a.kind === "star") star(c, t);
      else fairy(c, t);
      c.restore();
    }
    if (r.phase === "playing") {
      const last = this.trail.at(-1);
      if (!last || last.x !== r.x) this.trail.push({ x: r.x, y: r.y });
      this.trail = this.trail.filter((q) => q.x > r.x - 410);
      c.lineCap = "round";
      p.trail.forEach((color, i) => {
        c.beginPath();
        for (const q of this.trail)
          c.lineTo(
            q.x - 27,
            q.y -
              47 +
              (i - 3) * (r.dash ? 10 : 5) +
              6 * Math.sin(q.x * 0.032 + t * 6),
          );
        c.lineWidth = r.dash ? 11 : 6;
        c.strokeStyle = color;
        c.globalAlpha = r.dash ? 0.98 : 0.68;
        c.stroke();
      });
      c.globalAlpha = 1;
      if (Math.random() < dt * 38)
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
      if (r.dash || r.shield)
        glow(c, 0, -46, 105, r.dash ? "#fff89d" : "#ffffffbb");
      if (r.dash) {
        for (let i = 0; i < 12; i++)
          oval(c, -Math.random() * 121, -Math.random() * 96, 60, 1.8, "#fff9");
        path(c, "M-80 -108Q158 -92 49 -9Q94 -80 -80 -108", "#fffbc2");
      }
      c.scale(0.69, 0.69);
      unicorn(c, p, t, r.dash ? "dash" : r.ground ? "run" : "fly", r.wings);
      c.restore();
    }
    this.particles = this.particles.filter((q) => q.life > 0);
    for (const q of this.particles) {
      q.life -= dt;
      q.x += dt * q.vx;
      q.y += dt * q.vy;
      c.save();
      c.translate(q.x, q.y);
      c.globalAlpha = Math.max(0, Math.min(1, q.life * 3));
      c.fillStyle = q.ink;
      if (q.shape.startsWith("×") || q.shape.startsWith("+")) {
        c.font = "700 23px Fredoka";
        c.lineWidth = 5;
        c.strokeStyle = "#69349c";
        c.strokeText(q.shape, 0, 0);
        c.fillText(q.shape, 0, 0);
      } else {
        q.vy += 240 * dt;
        c.rotate(q.life * 6);
        if (q.shape === "shine") shine(c, 0, 0, 8, q.ink);
        if (q.shape === "confetti") c.fillRect(-4, -8, 8, 16);
        if (q.shape === "shard") path(c, "M0 -12L6 4L-3 9Z", q.ink, "white", 1);
        if (q.shape === "heart")
          path(c, "M0 8C-24 -8 -5 -14 0 -6C6 -14 23 -8 0 8", q.ink);
      }
      c.restore();
    }
    c.restore();
  }
}
