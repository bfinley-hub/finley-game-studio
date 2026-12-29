import { rainbow } from "../data/config";
import { type C, oval, gradient, glow, path, shine } from "./art";
const rand = (i: number) => Math.abs(Math.sin(i * 452.23 + 32) * 8921) % 1;
export function crystal(
  c: C,
  x: number,
  y: number,
  size: number,
  angle: number,
) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size / 100, size / 100);
  path(
    c,
    "M-23 0L-21 -62L0 -100L22 -66L24 0Z",
    gradient(c, -100, 0, "#fff", "#6effff", "#985bff", "#552795"),
    "#ffeaff",
    1.5,
  );
  path(c, "M0 -100L-6 -56L-21 -62Z M-6 -56L22 -66L3 0Z", "#ffffff8a");
  path(c, "M0 -100L22 -66L-6 -56Z M-6 -56L3 0L-23 0Z", "#744aff85");
  path(c, "M-21 -62L-6 -56L-3 -11L-10 -53Z", "white");
  shine(c, -6, -56, 9);
  c.restore();
}
function clouds(c: C, w: number, h: number, layer: number) {
  const palette = [
    ["#fff6dd", "#ffbada", "#e39ee7"],
    ["#fff0ef", "#eeaffc", "#a379eb"],
    ["#ffdfff", "#c895ff", "#8262db"],
    ["#f4c6ff", "#9d75ee", "#583cb9"],
  ][layer];
  for (let row = 0; row < 3; row++) {
    for (let i = -2; i < (w / h) * 16 + 3; i++) {
      const n = i + row * 89 + layer * 310,
        x = (h * (i + rand(n) * 0.6)) / 16;
      const r = Math.min(h, w * 1.15) * (0.055 + 0.078 * rand(n + 1));
      const y =
        h *
        (0.68 +
          layer * 0.123 +
          0.075 * row -
          0.23 * Math.pow(Math.min(1, Math.abs(x / w - 0.5) * 2), 4) +
          rand(n + 7) * 0.062);
      oval(c, x, y, r * 1.32, r, gradient(c, y - r, y + r * 0.4, ...palette));
    }
  }
}
function paint(c: C, w: number, h: number) {
  c.fillStyle = gradient(
    c,
    0,
    h,
    "#271474",
    "#5430b0",
    "#9354db",
    "#d788ef",
    "#ffb4cf",
    "#ffdcba",
    "#b37bf6",
    "#6445c3",
  );
  c.fillRect(0, 0, w, h);
  glow(c, w * 0.5, h * 0.55, h * 0.59, "#ffb5f680");
  for (let i = 0; i < 70; i++) {
    const x = rand(i) * w,
      y = (0.24 + 0.13 * Math.sin((x / w) * 6) + rand(77 + i) * 0.16) * h;
    glow(c, x, y, h * (0.03 + rand(i) * 0.14), "#ff92f21b");
  }
  for (let i = 0; i < 600; i++)
    oval(
      c,
      w * rand(i),
      h * rand(i + 93) * 0.8,
      rand(i + 54) * 1.3,
      rand(i + 54) * 1.3,
      "#fff9",
    );
  c.save();
  c.translate(w * 0.32, h * 0.88);
  c.rotate(-0.23);
  c.globalAlpha = 0.74;
  rainbow.forEach((color, i) => {
    const tint = c.createLinearGradient(-w * 0.24, 0, w * 0.27, 0);
    tint.addColorStop(0, color);
    tint.addColorStop(1, color + "00");
    c.beginPath();
    c.arc(0, 0, h * (0.65 - i * 0.022), -3.3, -0.1);
    c.lineWidth = h * 0.023;
    c.strokeStyle = tint;
    c.stroke();
  });
  c.restore();
  clouds(c, w, h, 0);
}
function dolphin(c: C, x: number, y: number, s: number, angle: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(s, s);
  glow(c, 0, 0, 85, "#73ffff66");
  path(
    c,
    "M-50 16Q-43 -7 -17 -15Q-18 -22 -28 -27Q-11 -30 -4 -17Q29 -22 39 -5L54 -2Q61 5 38 5Q28 15 -4 7Q-37 4 -48 24Q-46 39 -66 40L-57 25Q-75 24 -77 12Q-64 17 -50 16Z",
    gradient(c, -20, 19, "#f0ffff", "#42deff", "#4583eb", "#8956ec"),
    "#b5ffff",
    1.6,
  );
  path(c, "M-41 15Q-23 -2 10 3Q31 9 42 1Q38 13 4 9Q-27 3 -41 15", "#e6ffff");
  path(c, "M7 4Q-3 21 -20 21L-9 3", gradient(c, 0, 20, "#54c2f9", "#7760e9"));
  oval(c, 26, -5, 3.6, 4, "#362484");
  oval(c, 27, -6, 1.6, 1.6, "white");
  shine(c, -7, -14, 6);
  c.restore();
}
function foreground(c: C, w: number, h: number, menu: boolean) {
  clouds(c, w, h, 1);
  clouds(c, w, h, 2);
  if (menu) {
    for (const side of [0, 1]) {
      c.save();
      c.translate(w * side, h);
      c.scale(side ? -1 : 1, 1);
      for (let i = 0; i < 6; i++)
        crystal(
          c,
          h * (0.03 + i * 0.043),
          0,
          h * [0.32, 0.25, 0.39, 0.23, 0.3, 0.21][i],
          [-0.35, -0.1, 0.16, 0.35, 0.54, 0.77][i],
        );
      c.restore();
    }
    clouds(c, w, h, 3);
  }
}
export class Sky {
  foreground = document.createElement("canvas");
  private menu?: boolean;
  cache = document.createElement("canvas");
  render(
    c: C,
    w: number,
    h: number,
    t: number,
    distance: number,
    menu: boolean,
  ) {
    const bg = this.cache;
    if (bg.width !== c.canvas.width || bg.height !== c.canvas.height) {
      bg.width = c.canvas.width;
      bg.height = c.canvas.height;
      const b = bg.getContext("2d")!;
      b.scale(bg.width / w, bg.height / h);
      paint(b, w, h);
    }
    const fg = this.foreground;
    if (
      this.menu !== menu ||
      fg.width !== bg.width ||
      fg.height !== bg.height
    ) {
      this.menu = menu;
      fg.width = bg.width;
      fg.height = bg.height;
      const f = fg.getContext("2d")!;
      f.scale(fg.width / w, fg.height / h);
      foreground(f, w, h, menu);
    }
    c.drawImage(bg, 0, 0, w, h);
    for (let i = 0; i < 8; i++)
      glow(
        c,
        ((rand(i) * w + t * 6) % (w + h * 0.4)) - h * 0.2,
        h * rand(i + 39) * 0.62,
        h * 0.23,
        "#fa92ff29",
      );
    for (let i = 0; i < 78; i++) {
      const x = rand(i + 121) * w,
        y = rand(i) * h * 0.67,
        r =
          (0.004 + 0.01 * rand(i + 1)) * h * (0.7 + 0.3 * Math.sin(i + t * 3));
      if (i % 3 === 0) glow(c, x, y, r * 3, "#ffcdf07f");
      shine(c, x, y, r, i % 4 ? "white" : "#fff4a4");
    }
    for (let i = 0; i < 2; i++) {
      const f = (t / 5 + 0.37 - i * 0.105 + 1) % 1,
        a = 4 * f * (1 - f);
      const x = w * (0.74 + 0.32 * f),
        y = h * (0.72 - a * (0.424 - i * 0.103));
      const s = Math.min(w / 1120, h / 740) * (1 - i * 0.32);
      for (let j = 1; j < 34; j++) {
        const q = f - j * 0.006;
        if (q > 0)
          shine(
            c,
            w * (0.74 + 0.32 * q) + rand(j) * 16,
            h * (0.72 - 4 * q * (1 - q) * (0.424 - i * 0.103)) +
              rand(41 + j) * 32,
            rand(j) * 6,
            "#cdffff",
          );
      }
      if (f < 0.19) {
        const u = f / 0.19;
        for (let j = 0; j < 24; j++) {
          const vx = rand(j + 78) - 0.5;
          shine(
            c,
            w * 0.74 + vx * u * 185,
            h * (0.68 - 0.18 * (rand(j) + 0.23) * 4 * u * (1 - u)),
            7 * (1 - u),
            "#aaffff",
          );
        }
      }
      dolphin(c, x, y, s, Math.atan((f - 0.5) * 4));
    }
    for (let i = 0; i < (w / h) * 6 + 4; i++) {
      const x = (i * h) / 6 - ((distance * 0.077) % (h / 6)) - h / 6;
      const k = i + Math.floor((distance * 0.077) / (h / 6));
      c.globalAlpha = 0.52;
      crystal(
        c,
        x,
        h * 0.9,
        h * (0.16 + 0.24 * rand(k)),
        (rand(k + 1) - 0.5) * 0.65,
      );
    }
    c.globalAlpha = 1;
    c.drawImage(this.foreground, 0, 0, w, h);
  }
}
