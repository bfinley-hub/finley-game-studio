import { hash, houses, map, zone } from "../data/worldMap";
export type Brush = CanvasRenderingContext2D;
export const terrainColors = {
  grass: "#69954c",
  water: "#387eae",
  road: "#caa467",
  plaza: "#a5987b",
  house: "#813e31",
  sand: "#b57250",
  wall: "#554e58",
  tree: "#285639",
  stone: "#625d69",
  bridge: "#945733",
  rail: "#996044",
};
export function brush(c: Brush) {
  return (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
}
export function ground(c: Brush, x: number, y: number, time: number) {
  const t = map[y][x],
    z = zone(x, y),
    r = brush(c);
  const grass = t === "tree" || t === "grass" || t === "house",
    rock = t === "stone" || t === "wall";
  const base = grass
    ? z === 1
      ? "#50864c"
      : "#74a451"
    : t === "wall" && z === 2
      ? "#814939"
      : terrainColors[t];
  r(base, 0, 0, 32, 32);
  if (t === "plaza" || rock) {
    const wall = t === "wall";
    for (let j = 0; j < 4; j++)
      for (let i = -1; i < 3; i++) {
        const k = i * 16 + (j % 2) * 8,
          l = j * 8,
          a = Math.max(k, 0),
          b = Math.min(k + 15, 32) - a;
        if (b <= 0) continue;
        r(hash(x + i, y + j) > 0.5 ? "#fff4cf26" : "#1a0d2017", a, l, b, 7);
        r("#160d232f", a, l + 6, b, 2);
        r("#fff9df38", a, l, b, 1);
      }
    if (wall) {
      r("#241a2c84", 0, 10, 32, 22);
      r("#1b1526", 0, 29, 32, 3);
      r("#ffda973f", 0, 0, 32, 3);
    }
    if (rock) {
      r("#23192b80", 14, 7, 2, 7);
      r("#23192b80", 16, 14, 4, 2);
      r("#23192b80", 19, 16, 2, 4);
    }
  } else if (t === "bridge" || t === "rail") {
    for (let i = 0; i < 4; i++) {
      r("#543724", i * 8, 0, 7, 32);
      r("#b67644", i * 8, 0, 5, 32);
    }
    for (const j of [3, 25]) {
      r("#352a2a", 0, j, 32, 5);
      r(t === "rail" ? "#c2b6aa" : "#e2a461", 0, j, 32, 2);
    }
  } else if (t === "water") {
    for (let i = 0; i < 6; i++)
      r(
        "#91e4ff85",
        (i * 17 + x * 9 + Math.floor(time * 12)) % 27,
        i * 5,
        5,
        1,
      );
  } else {
    for (let i = 0; i < 12; i++) {
      const a = hash(x * 13 + i, y),
        b = hash(y * 17 + i, x),
        u = a * 29,
        v = b * 29;
      r(i % 2 ? "#f5f59d42" : "#271b3027", u, v, 3, 2);
      if (grass && i % 3 === 0) {
        r("#26493257", u, v - 2, 1, 4);
        r("#ccdf6988", u + 2, v - 1, 1, 3);
      }
    }
    if (grass && hash(y, x) < 0.24)
      for (let j = 0; j < 3; j++) {
        r("#2e633b", 7 + j * 5, 15 + j * 3, 2, 5);
        r(x % 2 ? "#ffe774" : "#fff3df", 6 + j * 5, 14 + j * 3, 4, 3);
      }
  }
}
export function tree(c: Brush, x: number, y: number) {
  const r = brush(c),
    v = hash(x, y);
  r("#17283966", -17, -5, 38, 10);
  r("#482a25", -6, -29, 12, 31);
  r("#935632", -4, -26, 4, 26);
  for (const [u, a, s] of [
    [0, -30, 23],
    [-13, -36, 14],
    [14, -37, 13],
    [0, -51, 18],
  ]) {
    for (let i = -s; i <= s; i += 3) {
      const width =
        Math.round(Math.sqrt(s * s - i * i) * 0.5 + hash(x + i, y + a) * 2) * 2;
      r(
        i > s * 0.45
          ? "#183e32"
          : i > 0
            ? "#235639"
            : v > 0.5
              ? "#30713d"
              : "#3e783a",
        u - width,
        a + i,
        width * 2,
        4,
      );
      if (i < 0) r(v > 0.5 ? "#599544" : "#7fa840", u - width, a + i, width, 3);
    }
  }
  for (let i = 0; i < 18; i++)
    r("#99b84e", hash(i, x) * 28 - 17, hash(y, i) * 26 - 60, 5, 3);
}
export function house(c: Brush, index: number) {
  const r = brush(c),
    blue = index % 3 === 1;
  r("#251e28", 0, 0, 160, 128);
  r("#d19b65", 4, 59, 152, 64);
  for (let j = 0; j < 5; j++) r("#b97849", 5, 67 + j * 11, 150, 2);
  for (const i of [5, 52, 102, 148]) r("#532e28", i, 54, 7, 71);
  r("#442729", 62, 80, 36, 48);
  r("#875332", 66, 84, 28, 44);
  for (let i = 68; i < 94; i += 6) r("#603524", i, 85, 2, 42);
  r("#ffc765", 86, 106, 4, 4);
  for (const x of [18, 114]) {
    r("#422331", x, 84, 28, 30);
    r("#ffb046", x + 3, 87, 22, 24);
    r("#ffe684", x + 4, 88, 20, 11);
    r("#5f3126", x + 12, 85, 4, 28);
    r("#5f3126", x, 98, 28, 3);
    r("#7a4529", x - 3, 112, 34, 5);
  }
  r("#392132", -5, 0, 170, 77);
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 10; i++) {
      const x = i * 16,
        y = j * 10;
      r(blue ? "#294058" : "#802f30", x, y, 16, 10);
      r(
        blue ? "#496484" : hash(i, j) > 0.35 ? "#be5036" : "#ac4030",
        x,
        y,
        15,
        8,
      );
      r(blue ? "#738eaa" : "#ef8550", x, y, 15, 2);
    }
  r("#4b2b2a", -5, -4, 170, 9);
  r("#ce8947", -5, -5, 170, 4);
  r("#4d3a41", 121, -19, 19, 43);
  r("#96736a", 124, -19, 13, 40);
  r("#463240", 118, -21, 25, 8);
  if (index === 0) {
    for (let i = 0; i < 8; i++)
      r(i % 2 ? "#fff0b9" : "#b13436", 15 + i * 14, 114, 14, 20);
  }
  if (index === 1) {
    r("#463338", 74, 88, 46, 41);
    r("#170f23", 79, 93, 36, 33);
    r("#ff8028", 80, 115, 34, 11);
  }
}
export function buildings(
  c: Brush,
  left: number,
  top: number,
  width: number,
  height: number,
) {
  houses.forEach(([x, y], i) => {
    if (
      x * 32 < left - 170 ||
      x * 32 > left + width ||
      y * 32 < top - 140 ||
      y * 32 > top + height + 25
    )
      return;
    c.save();
    c.translate(x * 32, y * 32);
    house(c, i);
    c.restore();
  });
}

// Cache static ground in 8x8 tile chunks. Water and foreground objects are animated separately.
const chunks = new Map<number, HTMLCanvasElement>();
export function drawGround(
  c: Brush,
  left: number,
  top: number,
  width: number,
  height: number,
  time: number,
) {
  for (
    let j = Math.floor(top / 256);
    j < Math.min(12, (top + height) / 256);
    j++
  )
    for (
      let i = Math.floor(left / 256);
      i < Math.min(12, (left + width) / 256);
      i++
    ) {
      const key = j * 12 + i;
      let chunk = chunks.get(key);
      if (!chunk) {
        chunk = document.createElement("canvas");
        chunk.width = chunk.height = 256;
        const ctx = chunk.getContext("2d")!;
        for (let y = 0; y < 8; y++)
          for (let x = 0; x < 8; x++) {
            ctx.setTransform(1, 0, 0, 1, x * 32, y * 32);
            ground(ctx, i * 8 + x, j * 8 + y, 0);
          }
        chunks.set(key, chunk);
      }
      c.drawImage(chunk, i * 256, j * 256);
    }
  for (let y = Math.floor(top / 32); y < Math.min(96, (top + height) / 32); y++)
    for (
      let x = Math.max(41, Math.floor(left / 32));
      x < Math.min(50, (left + width) / 32);
      x++
    ) {
      if (map[y][x] !== "water") continue;
      c.save();
      c.translate(x * 32, y * 32);
      ground(c, x, y, time);
      c.restore();
    }
}

export function villageDetails(c: Brush, time: number) {
  const r = brush(c);
  function barrel(x: number, y: number) {
    r("#301e27", x - 1, y, 18, 22);
    r("#ab6134", x + 1, y, 14, 20);
    for (let i = 2; i < 15; i += 5) r("#693631", x + i, y, 2, 20);
    for (const dy of [3, 15]) r("#41404f", x, y + dy, 16, 3);
    r("#da934e", x + 1, y - 2, 14, 4);
    r("#743e2a", x + 3, y - 1, 10, 2);
  }
  for (const [x, y] of [
    [459, 1459],
    [479, 1466],
    [784, 1421],
    [966, 1431],
    [981, 1440],
    [422, 1670],
    [795, 1708],
  ])
    barrel(x, y);
  for (const [x, y] of [
    [580, 1460],
    [775, 1451],
    [607, 1660],
    [782, 1658],
  ]) {
    r("#46302a", x - 4, y, 8, 29);
    r("#b86b38", x - 2, y, 2, 26);
    r("#332633", x - 7, y + 25, 14, 4);
    r("#382533", x - 8, y - 14, 16, 18);
    r("#ffad37", x - 6, y - 12, 12, 13);
    r("#ffef85", x - 3, y - 10, 6, 9);
    r("#422538", x - 10, y - 16, 20, 4);
    r("#4a292f", x - 6, y - 20, 12, 4);
    const g = c.createRadialGradient(
      x,
      y - 6,
      1,
      x,
      y - 6,
      24 + 3 * Math.sin(time * 7),
    );
    g.addColorStop(0, "#ffcd525e");
    g.addColorStop(1, "#ffab3500");
    c.fillStyle = g;
    c.fillRect(x - 30, y - 36, 60, 60);
  }
  for (const [x, y] of [
    [387, 1476],
    [917, 1666],
    [390, 1654],
    [960, 1460],
    [1020, 1410],
  ]) {
    r("#492b25", x, y, 96, 5);
    r("#794125", x, y - 2, 96, 4);
    r("#562f27", x, y + 9, 96, 4);
    for (let i = 0; i <= 96; i += 24) {
      r("#4e3026", x + i, y - 7, 7, 24);
      r("#b66d38", x + i + 1, y - 6, 3, 21);
      r("#da984d", x + i, y - 8, 7, 3);
    }
  }
  // Stall posts, scalloped awning and produce
  for (const x of [465, 569]) r("#543226", x, 1450, 6, 39);
  for (let i = 0; i < 8; i++)
    r(i % 2 ? "#e4bd88" : "#992738", 464 + i * 14, 1454, 12, 6);
  r("#4a2b26", 472, 1475, 94, 16);
  r("#aa6335", 473, 1476, 92, 10);
  for (let i = 0; i < 13; i++) {
    r(
      i < 5 ? "#b42e24" : i < 9 ? "#78ac38" : "#ed9e31",
      475 + i * 7,
      1471 + (i % 2) * 2,
      7,
      7,
    );
    r("#ffdd83", 476 + i * 7, 1472 + (i % 2) * 2, 3, 2);
  }
  for (let i = 0; i < 9; i++) {
    const h = 8 + Math.round(5 * Math.sin(time * 8 + i * 13));
    r("#ff6c20", 880 + i * 3, 1437 - h, 4, h);
    r("#ffd457", 880 + i * 3, 1440 - h / 2, 4, h / 2);
  }
}
