import { colors, items } from "../data/items";
import { quests } from "../data/quests";
import { hearth, map, pos, type Point } from "../data/worldMap";
import { ready } from "../sim/progress";
import type { WorldState, SimEvent, Actor } from "../sim/types";
import { sprite } from "./sprites";
import { brush, buildings, drawGround, tree, villageDetails } from "./tiles";
type Effect = Extract<SimEvent, { type: "effect" }> & { time: number };
export class Renderer {
  left = 0;
  top = 0;
  zoom = 1;
  effects: Effect[] = [];
  constructor(private canvas: HTMLCanvasElement) {}
  point(x: number, y: number) {
    return { x: this.left + x / this.zoom, y: this.top + y / this.zoom };
  }
  draw(w: WorldState, dt: number) {
    const canvas = this.canvas,
      c = canvas.getContext("2d")!,
      r = brush(c),
      p = w.player,
      t = w.time;
    const reset = canvas.width !== innerWidth || canvas.height !== innerHeight;
    if (reset) {
      canvas.width = innerWidth;
      canvas.height = innerHeight;
    }
    this.zoom = innerWidth < 720 ? 1 : 1.35;
    const width = canvas.width / this.zoom,
      height = canvas.height / this.zoom;
    const follow = (v: number, a: number, len: number) =>
      Math.max(
        0,
        Math.min(
          3072 - len,
          v +
            (a - len / 2 - v) *
              (reset || Math.abs(a - len / 2 - v) > 400
                ? 1
                : Math.min(1, dt * 12)),
        ),
      );
    this.left = follow(this.left, p.x, width);
    this.top = follow(this.top, p.y, height);
    const shake = this.effects.some(
      (e) => ["hurt", "slam"].includes(e.value) && e.time < 0.17,
    )
      ? Math.sin(t * 135) * 4
      : 0;
    c.setTransform(
      this.zoom,
      0,
      0,
      this.zoom,
      Math.round((-this.left + shake) * this.zoom),
      Math.round(-this.top * this.zoom),
    );
    c.imageSmoothingEnabled = false;
    const visible = (a: Point) =>
      a.x > this.left - 80 &&
      a.x < this.left + width + 80 &&
      a.y > this.top - 70 &&
      a.y < this.top + height + 90;
    function ring(
      a: Point,
      radius: number,
      col: string,
      fill = "",
      aspect = 1,
    ) {
      c.beginPath();
      c.ellipse(a.x, a.y, radius, radius * aspect, 0, 0, 7);
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      c.strokeStyle = col;
      c.lineWidth = 2;
      c.stroke();
    }
    function label(
      a: Point,
      text: string,
      y: number,
      color = "#fff3ce",
      size = 11,
    ) {
      c.font = "bold " + size + "px sans-serif";
      c.textAlign = "center";
      c.lineJoin = "round";
      c.lineWidth = 3;
      c.strokeStyle = "#171522";
      c.strokeText(text, a.x, a.y + y);
      c.fillStyle = color;
      c.fillText(text, a.x, a.y + y);
    }
    function glow(a: Point, radius: number, color: string) {
      const g = c.createRadialGradient(a.x, a.y, 0, a.x, a.y, radius);
      g.addColorStop(0, color);
      g.addColorStop(1, "transparent");
      c.fillStyle = g;
      c.fillRect(a.x - radius, a.y - radius, radius * 2, radius * 2);
    }
    drawGround(c, this.left, this.top, width, height, t);
    const trees: Point[] = [];
    for (
      let y = Math.max(0, Math.floor(this.top / 32));
      y < Math.min(96, (this.top + height) / 32 + 3);
      y++
    )
      for (
        let x = Math.max(0, Math.floor(this.left / 32) - 1);
        x < Math.min(96, (this.left + width) / 32 + 1);
        x++
      ) {
        if (map[y][x] === "tree") trees.push(pos(x, y));
      }
    buildings(c, this.left, this.top, width, height);
    if (this.left < 1100 && this.top < 1750 && this.top + height > 1350)
      villageDetails(c, t);
    for (const a of trees) {
      c.save();
      c.translate(a.x, a.y + 12);
      tree(c, a.x, a.y);
      c.restore();
    }
    for (const a of [
      hearth,
      pos(80, 46),
      pos(80, 50),
      pos(84, 46),
      pos(84, 50),
      pos(70, 46),
      pos(70, 50),
    ]) {
      if (!visible(a)) continue;
      ring(a, 20, "#52403b", "#372431", 0.58);
      for (let i = 0; i < 12; i++)
        r(
          i % 2 ? "#b8a186" : "#857269",
          a.x + Math.cos(i * 0.524) * 18 - 4,
          a.y + Math.sin(i * 0.524) * 10 - 4,
          8,
          7,
        );
      glow(a, 62 + Math.sin(t * 8) * 4, "#ff9422cf");
      for (let i = 0; i < 21; i++) {
        const f = (t * 1.4 + i / 21) % 1,
          s = 10 - Math.floor(f * 9);
        r(
          f > 0.7 ? "#ff8425" : i % 2 ? "#fff098" : "#ffd532",
          a.x - 5 + Math.sin(i * 12 + t * 4) * 8,
          a.y - f * 35,
          s,
          s + 3,
        );
      }
    }
    const goal = p.path.at(-1);
    if (goal) ring(goal, 12 + 3 * Math.sin(t * 6), "#ffef99", "", 0.6);
    for (const z of w.zones) {
      ring(z, z.radius, "#ff5529", "#ff241d50");
      ring(z, z.radius * (1 - z.time / 1.5), "#ffad3f", "#ff500635");
    }
    for (const a of w.nodes)
      if (a.respawn <= 0 && visible(a)) {
        const ore = ["iron", "copper"].includes(a.item);
        for (let i = 0; i < 5; i++) {
          const x = a.x - 16 + i * 6,
            y = a.y - Math.sin(i * 0.8) * 10;
          r(
            ore ? "#45394a" : a.item === "herb" ? "#1d582d" : "#75422c",
            x,
            y - 10,
            10,
            14,
          );
          r(ore ? "#716473" : "#8fbd42", x, y - 11, 8, 9);
          r(
            a.item === "iron" ? "#c6e6ff" : ore ? "#ff974f" : "#ffe39e",
            x + 2,
            y - 9,
            5,
            5,
          );
        }
        label(a, items[a.item].name, -28, "#ffdda1");
        label(a, "✦", -8, "white", 12 + Math.floor(Math.sin(t * 4) * 4));
      }
    for (const l of w.loot)
      if (visible(l)) {
        const col = colors[items[l.item].rarity];
        ring(l, 13, col, "#231728aa", 0.6);
        label(l, "✦", 3 + Math.sin(t * 5) * 3, col, 19);
      }
    function actor(
      a: Actor,
      kind: string,
      name: string,
      col: string,
      selected = false,
      scale = 1.3,
    ) {
      ring(a, 17, selected ? "#ffd149" : "transparent", "#10132462", 0.45);
      sprite(
        c,
        kind,
        a.x,
        a.y,
        scale,
        a.face,
        a.walking ? Math.abs(Math.sin(t * 11)) * 2 : 0,
        a.flash > 0,
      );
      label(
        a,
        name,
        -scale *
          (kind === "Timber Wolf" ||
          kind === "Training Dummy" ||
          kind === "Stone Golem"
            ? 16
            : 30) -
          8,
        col,
      );
    }
    for (const [i, n] of w.npcs.entries())
      if (visible(n)) {
        if (n.id === "anvil") {
          const { x, y } = n;
          r("#35283a", x - 12, y - 6, 24, 7);
          r("#454057", x - 7, y - 20, 14, 15);
          r("#342b3e", x - 16, y - 22, 32, 9);
          r("#c3c8d7", x - 21, y - 24, 38, 4);
          label(n, n.name, -31);
          continue;
        }
        actor(
          n,
          n.name,
          n.name,
          n.chat ? "#9adfff" : "#fff0a4",
          n.id === p.target,
        );
        if (quests[p.quest]?.npc === n.id && (!p.accepted || ready(p)))
          label(
            n,
            p.accepted ? "?" : "!",
            -62 + Math.sin(t * 4) * 2,
            "#ffda27",
            26,
          );
        if (n.chat && (t + i * 6) % 18 < 4) {
          c.fillStyle = "#fff1cf";
          c.beginPath();
          c.roundRect(n.x - 73, n.y - 84, 146, 22, 6);
          c.fill();
          c.fillStyle = "#241827";
          c.font = "11px sans-serif";
          c.fillText(n.chat, n.x, n.y - 69);
        }
      }
    for (const e of w.enemies)
      if (e.hp && visible(e)) {
        const s =
          e.level === 7 ? 2 : e.name.includes("Golem") || !e.level ? 1.8 : 1.3;
        actor(
          e,
          e.name,
          e.name + (e.level ? " · " + e.level : ""),
          "#ffd2bd",
          e.id === p.target,
          s,
        );
        const barY = e.y - (/Wolf|Dummy|Golem/.test(e.name) ? 16 : 30) * s - 24;
        r("#251422", e.x - 21, barY, 42, 6);
        r("#e85447", e.x - 20, barY + 1, (40 * e.hp) / e.maxHp, 4);
        if (e.stun || e.root || e.slow)
          label(
            e,
            e.stun ? "Stunned" : e.root ? "Rooted" : "Slowed",
            14,
            "#87ebff",
          );
      }
    actor(p, p.hero, p.name, "#fff", false, 1.45);
    if ((p.shield && p.absorb) || p.armor || p.speed)
      ring(
        { x: p.x, y: p.y - 20 },
        29,
        p.armor ? "#ffdd59" : "#64dafe",
        "#b2eaff28",
      );
    for (const b of w.projectiles) {
      const e = w.enemies.find((e) => e.id === b.target);
      if (!e) continue;
      const col =
        b.kind === "fire"
          ? "#ff671e"
          : b.kind === "bolt"
            ? "#b889ff"
            : "#68e7ff";
      c.save();
      c.translate(b.x, b.y - 15);
      c.rotate(Math.atan2(e.y - b.y, e.x - b.x));
      if (b.kind === "arrow" || b.kind === "ice") {
        r(b.kind === "ice" ? col : "#64371c", -14, 0, 17, 2);
        r("#ffedcd", 1, -2, 5, 5);
      } else {
        glow({ x: 0, y: 0 }, 19, col);
        r(col, -10, -3, 14, 7);
        r("#fff4ba", 0, -3, 7, 7);
      }
      c.restore();
    }
    this.effects = this.effects.filter((e) => {
      e.time += dt;
      const f = e.time / 0.45;
      if (f > 1) return false;
      c.save();
      c.globalAlpha = 1 - f;
      if (e.value === "level" || e.value === "buff") {
        for (let i = 0; i < 22; i++)
          r(
            "#ffdf56",
            e.x + Math.sin(i * 5) * 34,
            e.y - 95 * f + (i % 5) * 7,
            3,
            8,
          );
      } else if (["slam", "spin", "ice"].includes(e.value))
        ring(
          e,
          108 * f,
          e.value === "ice"
            ? "#aaffff"
            : e.value === "slam"
              ? "#ff5222"
              : "#fff2b2",
        );
      else if (e.value === "swing") {
        c.beginPath();
        c.arc(e.x, e.y - 12, 42, e.angle - 1 + f, e.angle + 0.7 + f);
        c.lineWidth = 5;
        c.strokeStyle = "#fff6cb";
        c.stroke();
      }
      c.restore();
      return true;
    });
    for (const a of w.texts) label(a, a.text, 0, a.color, 15);
  }
}
