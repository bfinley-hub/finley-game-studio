import { hash } from "../data/worldMap";
// Low resolution canvas keeps the skyline and foreground on the same pixel grid.
export function landscape(canvas: HTMLCanvasElement) {
  const w = (canvas.width = Math.round(innerWidth / 2.65)),
    h = (canvas.height = Math.round(innerHeight / 2.65));
  const c = canvas.getContext("2d")!;
  let seed = 5;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function rect(x: number, y: number, a: number, b: number, color: string) {
    c.fillStyle = color;
    c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(a), Math.ceil(b));
  }
  function disk(x: number, y: number, r: number, color: string) {
    for (let i = -Math.floor(r); i <= r; i++) {
      const dx = Math.round(Math.sqrt(r * r - i * i));
      rect(x - dx, y + i, dx * 2, 1, color);
    }
  }
  const sky = c.createLinearGradient(0, 0, 0, h * 0.76);
  ["#192342", "#40457a", "#926596", "#ed9082", "#ffca83", "#ffedaf"].forEach(
    (s, i) => sky.addColorStop(i / 5, s),
  );
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < w * 0.48; i++) {
    const x = rand() * w,
      y = rand() * h * 0.31;
    rect(x, y, 1, 1, "#ffeec688");
    if (i % 15 === 0) {
      rect(x - 1, y, 3, 1, "#fff7bf");
      rect(x, y - 1, 1, 3, "#ffefd0");
    }
  }
  const sx = 0.823 * w,
    sy = h * 0.398,
    r = Math.min(w, h) * 0.061;
  for (let i = 6; i; i--) disk(sx, sy, r * (1 + i * 0.34), "#ffbf5312");
  disk(sx, sy, r, "#fff6bf");
  for (let i = 0; i < 54; i++) {
    const x = rand() * w,
      y = (0.16 + rand() * 0.36) * h,
      len = rand() * w * 0.15 + 6;
    const light = y > h * 0.35;
    for (let j = 0; j < len; j++) {
      const v = Math.sin((j / len) * Math.PI),
        dy =
          (Math.sin(j * 0.17) + Math.sin(j * 0.43) * 0.5 + 2) * v * len * 0.048;
      rect(x + j, y - dy, 1, dy + 1, light ? "#ffbc82aa" : "#db819579");
      if (rand() > 0.23)
        rect(x + j, y + 1, 1, 1, light ? "#ffdf94b0" : "#ffb5817a");
      if (rand() > 0.76) rect(x + j - 4, y + 3, 4, 1, "#ffe29755");
    }
  }
  function pine(x: number, y: number, s: number, col: string, bright: string) {
    rect(x, y - s, Math.max(1, s * 0.036), s, col);
    for (let i = 2; i < s * 0.92; i++) {
      const width =
        i * (0.14 + rand() * 0.08) * (1 - ((i % (s / 7)) / (s / 7)) * 0.37);
      rect(x - width, y - s + i, width * 2 + 1, 1, col);
      if (rand() > 0.42)
        rect(x - width, y - s + i, width * 0.43 + 0.6, 1, bright);
    }
  }
  for (let layer = 0; layer < 4; layer++) {
    const col = ["#ba7086", "#875a80", "#564975", "#343558"][layer];
    for (let x = 0; x < w; x++) {
      const t = x / w;
      const y =
        h *
          (0.525 +
            layer * 0.074 -
            0.115 * Math.abs(t - 0.5) +
            Math.sin(t * 16 + layer * 5) * 0.052 +
            Math.sin(t * 33 + layer) * 0.022 +
            Math.sin(x * 0.26) * 0.006) +
        rand() * 2;
      rect(x, y, 1, h, col);
      if (layer < 2) rect(x, y, 1, rand() * 4, "#ffaf8e50");
      else if (rand() < 0.32) pine(x, y + 3, rand() * h * 0.056, col, col);
    }
  }
  const water = c.createLinearGradient(0, h * 0.72, 0, h);
  water.addColorStop(0, "#eb9f96");
  water.addColorStop(0.5, "#785b89");
  water.addColorStop(1, "#29385b");
  c.fillStyle = water;
  c.fillRect(0, h * 0.72, w, h * 0.28);
  for (let i = 0; i < 900; i++) {
    const x = rand() * w,
      y = h * (0.72 + rand() * 0.28);
    rect(
      x,
      y,
      rand() * 8,
      1,
      Math.abs(x - sx) < rand() * 29 ? "#ffce90" : "#ffc3aa44",
    );
  }
  const u = Math.min(w / 520, h / 320),
    base = h * 0.535,
    cx = w * 0.13;
  function block(x: number, y: number, a: number, b: number, color: string) {
    rect(cx + x * u, base + y * u, a * u, b * u, color);
  }
  function tower(x: number, y: number, a: number, roof: number, flag = false) {
    block(x, y, a, -y + 6, "#312d51");
    block(x + a * 0.58, y, a * 0.42, -y + 6, "#574066");
    block(x + a - 1, y, 1, -y + 6, "#d17574");
    for (let i = y + 5; i < -1; i += 7)
      for (let j = 2; j < a - 1; j += 4)
        block(x + j, i, 1, 3, rand() > 0.63 ? "#ffcf73" : "#201f40");
    for (let j = 0; j < 3; j++)
      block(x - 1, y + j, a + 2, 1, j === 1 ? "#86536a" : "#242342");
    if (roof) {
      for (let j = 0; j < roof; j++) {
        const dx = ((a + 4) / 2) * (j / roof) ** 1.4;
        block(x + a / 2 - dx, y - roof + j, dx * 2 + 1, 1, "#252341");
        block(x + a / 2 + dx * 0.25, y - roof + j, dx * 0.75 + 1, 1, "#873f60");
      }
      if (flag) {
        block(x + a / 2, y - roof - 13, 1, 15, "#211d39");
        for (let i = 0; i < 15; i++)
          block(
            x + a / 2 - i,
            y - roof - 12 + Math.sin(i * 0.5),
            1,
            6 - i * 0.32,
            "#dc4943",
          );
      }
    } else for (let j = 0; j < a; j += 4) block(x + j, y - 3, 2, 4, "#282541");
  }
  tower(-30, -31, 12, 18);
  tower(-17, -51, 12, 24);
  tower(-7, -65, 16, 28, true);
  tower(12, -41, 12, 25);
  tower(-20, -35, 40, 0);
  tower(-26, -25, 12, 20);
  tower(-6, -27, 14, 0);
  tower(25, -23, 10, 16, true);
  tower(-42, -17, 12, 0);
  tower(5, -15, 24, 0);
  for (let x = 0; x < w; x++) {
    const t = x / w,
      y =
        base +
        Math.max(0, t - 0.16) * h * 1.52 +
        Math.sin(x * 0.09) * 3 +
        rand() * 3;
    const right = h * (0.8 - (t - 0.74) * 1.05) + Math.sin(x * 0.094) * 3;
    const foot = Math.min(y, right);
    rect(x, foot, 1, h, "#272846");
    rect(x, foot, 1, rand() * 19, "#393353");
    if (hash(x, 4) > 0.72)
      pine(x, foot + 3, (5 + rand() * 24) * u, "#232640", "#453552");
  }
  for (let i = 0; i < 13; i++) {
    const x = (0.7 + rand() * 0.23) * w,
      y = (0.2 + rand() * 0.17) * h;
    rect(x, y, 1, 1, "#392b49");
    rect(x - 2, y - 1, 2, 1, "#392b49");
    rect(x + 1, y - 1, 2, 1, "#392b49");
  }
  for (let i = 0; i < 110; i++) {
    const t = rand(),
      edge = Math.abs(t - 0.5) * 2;
    pine(
      t * w,
      h * (1.07 - edge * 0.19),
      h * (0.06 + rand() * 0.34) * edge ** 2,
      "#111d33",
      "#202a42",
    );
  }
  for (const [x, s] of [
    [0.025, 0.49],
    [0.083, 0.31],
    [0.94, 0.39],
    [0.986, 0.61],
    [0.89, 0.25],
  ])
    pine(x * w, h * 0.97, s * h, "#0b1629", "#172338");
  for (let x = 0; x < w; x++) {
    const y =
      h * (0.97 - 0.11 * Math.abs((2 * x) / w - 1) ** 2) +
      Math.sin(x * 0.09) * 2 +
      rand() * 4;
    rect(x, y, 1, h, "#0b1425");
    if (rand() < 0.33) rect(x, y - rand() * 5, 1, 7, "#0b1425");
    if (rand() < 0.09) rect(x, y - rand() * 7, 2, 1, "#f79a59");
  }
}
