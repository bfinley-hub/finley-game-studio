import { rainbow, styles } from "../data/config";
import type { Run } from "../engine/types";
import { type C, glow, path, shine, gradient } from "./art";
import { unicorn } from "./unicorn";

export function barrier(c: C, t: number) {
  glow(c, 0, 0, 82 + 8 * Math.sin(t * 7), "#ff206a");
  for (let j = 0; j < 8; j++) {
    path(c, "M-15 -17L0 -49L15 -17Z", "#ff397b", "#540e67", 3);
    c.rotate(Math.PI / 4);
  }
  path(
    c,
    "M-26 -25H26L31 0L26 25H-26L-31 0Z",
    gradient(c, -25, 25, "#ae2c92", "#32155d"),
    "white",
    3,
  );
  path(c, "M-17 -13L-4 0L-17 13M1 -13L14 0L1 13", "transparent", "#fffb6b", 7);
}

export function racers(c: C, r: Run, t: number, split: number) {
  const race = r.race!;
  race.rivals.forEach(({ id, distance }, i) => {
    const x = r.x + (distance - race.distance) * 2.6;
    const arc = Math.max(0, Math.sin(t * 2.6 + i * 3));
    c.save();
    c.translate(x, -112 - i * 85 - arc * 15);
    c.scale(0.46, 0.46);
    rainbow.forEach((color, j) => {
      c.strokeStyle = color;
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(-36, -55 + j * 5);
      c.quadraticCurveTo(
        -96,
        -60 + j * 5 - arc * 26,
        -182,
        -42 + j * 5 + Math.sin(t * 8) * 14,
      );
      c.stroke();
    });
    unicorn(c, styles[id], t + i, "run", arc > 0.3);
    c.restore();
  });
  const ahead = (race.finish - race.distance) * 4;
  if (ahead > 3000) return;
  c.save();
  c.translate(r.x + ahead, 0);
  rainbow.forEach((color, i) => {
    const radius = 158 - i * 9;
    c.beginPath();
    c.moveTo(-radius, 48);
    c.lineTo(-radius, -150);
    c.arc(0, -150, radius, Math.PI, 2 * Math.PI);
    c.lineTo(radius, 48);
    c.lineWidth = 10;
    c.strokeStyle = color;
    c.stroke();
  });
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    for (let i = 0; i < 21; i++)
      for (let j = 0; j < 2; j++) {
        c.fillStyle = (i + j) % 2 ? "#311457" : "white";
        c.fillRect(124 + j * 10, -162 + i * 10, 10, 10);
      }
    c.fillStyle = "white";
    c.fillRect(131, -309, 5, 148);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 5; j++) {
        c.fillStyle = (i + j) % 2 ? "#290950" : "white";
        c.fillRect(
          135 + i * 10,
          -309 + j * 10 + 6 * Math.sin(t * 7 - i * 0.6),
          11,
          11,
        );
      }
    shine(c, 134, -311, 14, "#ffe041");
    c.translate(155 * split, -118 - 90 * split);
    c.rotate(split * 1.6);
    path(
      c,
      "M0 -33H192L173 0L192 33H0Z",
      gradient(c, -33, 33, "#ff78af", "#e51270"),
      "white",
      4,
    );
    c.restore();
  }
  if (split < 0.1) {
    c.font = "700 54px Fredoka";
    c.textAlign = "center";
    c.fillStyle = "white";
    c.fillText("FINISH!", 0, -101);
  }
  c.restore();
}

export function fireworks(c: C, w: number, h: number, time: number) {
  for (let i = 0; i < 6; i++) {
    const age = (time + i * 0.26) % 1.6;
    const x = w * (i % 2 ? 0.84 : 0.16) + Math.sin(i * 13) * w * 0.1,
      y = h * (0.18 + 0.12 * i);
    c.save();
    c.globalAlpha = Math.max(0, 1 - age * 0.75);
    for (let j = 0; j < 42; j++) {
      const a = j * 2.4,
        radius =
          Math.min(w, h) *
          0.2 *
          (1 - Math.exp(-3 * age)) *
          (1 - (j % 4) * 0.13);
      shine(
        c,
        x + Math.sin(a) * radius,
        y + Math.cos(a) * radius + age * age * 55,
        7,
        rainbow[(j + i) % 6],
      );
    }
    c.restore();
  }
}
