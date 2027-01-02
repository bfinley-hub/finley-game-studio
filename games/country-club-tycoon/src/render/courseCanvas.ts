import { type Club, type Group, queue, pace } from "../engine/game";
type Point = [number, number];
type Route = [number, number, number, number, number, number];
// Tee, dogleg control point, pin
const routes: Route[] = [
  [363, 465, 215, 404, 91, 472],
  [64, 377, 144, 274, 102, 109],
  [181, 87, 316, 56, 458, 110],
  [550, 102, 689, 51, 837, 102],
  [926, 151, 875, 287, 943, 397],
  [865, 470, 717, 511, 609, 461],
  [591, 376, 746, 393, 800, 253],
  [749, 183, 613, 236, 437, 231],
  [300, 177, 193, 322, 391, 368],
];
function at(i: number, t: number, offset = 0): Point {
  const [x, y, a, b, u, v] = routes[i % 9],
    s = 1 - t;
  const dx = s * (a - x) + t * (u - a),
    dy = s * (b - y) + t * (v - b),
    d = Math.hypot(dx, dy);
  return [
    s * s * x + 2 * s * t * a + t * t * u - (offset * dy) / d,
    s * s * y + 2 * s * t * b + t * t * v + (offset * dx) / d,
  ];
}
function seeded(n: number) {
  return () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296;
}
type C = CanvasRenderingContext2D;
function oval(c: C, [x, y]: Point, w: number, h: number, color: string, r = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, w, h, r, 0, Math.PI * 2);
  c.fill();
}
function line(c: C, points: Point[], color: string, width = 1, close = false) {
  c.beginPath();
  for (const p of points) c.lineTo(...p);
  if (close) {
    c.closePath();
    c.fillStyle = color;
    c.fill();
  } else {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
}
function box(c: C, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function tree(c: C, x: number, y: number, r: number, pine: boolean, t: number) {
  oval(c, [x + r * 0.45, y + 2], r * 1.13, r * 0.55, "#092e214f", 0.3);
  box(c, x - 1, y - r, 2, r + 2, "#594322");
  if (pine) {
    for (let j = 0; j < 3; j++) {
      const a = r * (1 - j * 0.18),
        b = y - r * j * 0.63;
      line(
        c,
        [
          [x - a, b],
          [x, b - a * 1.78],
          [x + a, b],
          [x, b + a * 0.18],
        ],
        j === 0 ? "#123f32" : "#18513a",
        1,
        true,
      );
      line(
        c,
        [
          [x - a, b],
          [x, b - a * 1.78],
          [x - a * 0.15, b - a * 0.27],
        ],
        t > 0.5 ? "#48823c" : "#347344",
        1,
        true,
      );
      line(
        c,
        [
          [x - a * 0.73, b - a * 0.4],
          [x, b - a * 1.78],
          [x - a * 0.24, b - a * 0.68],
        ],
        "#85aa44",
        1,
        true,
      );
    }
  } else {
    oval(c, [x, y - r * 0.72], r, r, "#174e32");
    for (let j = 0; j < 5; j++)
      oval(
        c,
        [x + Math.cos(j * 3) * r * 0.47, y - r * (0.69 + j * 0.17)],
        r * 0.63,
        r * 0.54,
        [
          ["#286433", "#3c812f", "#6b9f36", "#96b746", "#aecb51"],
          ["#215b38", "#2c743b", "#488c36", "#62a23e", "#8ab542"],
        ][+(t > 0.32)][j],
      );
  }
}
function house(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  roof = "#b45c38",
) {
  box(c, x + 7, y + 8, w, h, "#233e3266");
  box(c, x, y, w, h, "#eee1b5");
  for (let j = 4; j < w - 3; j += 8)
    box(c, x + j, y + h - 12, 4, 10, "#26473b");
  line(
    c,
    [
      [x - 4, y + h - 14],
      [x + 6, y - 4],
      [x + w - 6, y - 4],
      [x + w + 4, y + h - 14],
    ],
    roof,
    1,
    true,
  );
  line(
    c,
    [
      [x - 4, y + h - 14],
      [x + 6, y - 4],
      [x + 15, y + 5],
      [x + w - 14, y + 5],
      [x + w - 6, y - 4],
      [x + w + 4, y + h - 14],
    ],
    "#542c284d",
    1,
    true,
  );
  box(c, x + 6, y - 4, w - 12, 2, "#ffce89");
}
function pond(c: C, x: number, y: number, w: number, h: number, r: number) {
  c.save();
  c.translate(x, y);
  c.rotate(r);
  for (const [pad, color] of [
    [6, "#a4c658"],
    [3, "#527c39"],
    [1, "#b9dda2"],
    [0, "#55bcb8"],
    [-4, "#279ca8"],
    [-10, "#20899c"],
  ] as const) {
    const pts: Point[] = [];
    for (let a = 0; a < 6.29; a += 0.08) {
      const f = 1 + 0.14 * Math.sin(3 * a) + 0.09 * Math.cos(5 * a);
      pts.push([Math.cos(a) * (w + pad) * f, Math.sin(a) * (h + pad) * f]);
    }
    line(c, pts, color, 1, true);
  }
  c.restore();
}
function ribbon(c: C, i: number, width: number, color: string) {
  const points: Point[] = [];
  for (const side of [1, -1])
    for (let j = 0; j <= 60; j++) {
      const t = (side === 1 ? j : 60 - j) / 60;
      points.push(
        at(
          i,
          t,
          side *
            width *
            (0.8 + 0.17 * Math.sin(t * 11 + i) + 0.06 * Math.sin(t * 21)) *
            Math.min(1, Math.sqrt(t * 6), Math.sqrt((1 - t) * 9)),
        ),
      );
    }
  line(c, points, color, 1, true);
}
function landscape(c: C, club: Club, start: number, regional = false) {
  const rand = seeded(91 + club.id * 253 + start);
  const grass = ["#69a441", "#80b749", "#629c41", "#589443"][club.id];
  box(c, 0, 0, 1000, 560, grass);
  for (let j = 0; j < 850; j++)
    oval(
      c,
      [rand() * 1000, rand() * 560],
      rand() * 65,
      rand() * 26,
      rand() > 0.5 ? "#f0ef6710" : "#264f2310",
      -0.45,
    );
  const paths: Point[] = [];
  const lakes: Point[] = [];
  if (regional) {
    pond(c, 470, 230, 145, 164, -0.7);
    pond(c, 110, 450, 168, 68, -0.6);
    for (let i = 0; i < 4; i++) {
      const p: Point[] = [];
      for (let j = 0; j <= 100; j++)
        p.push([j * 10, 100 + i * 110 + 56 * Math.sin(j * 0.08 + i * 2)]);
      line(c, p, "#dfcc95", 6);
      line(c, p, "#ffedbe", 3);
    }
  } else {
    if (club.id === 1) {
      pond(c, 100, 555, 380, 60, 0);
      pond(c, 1000, 60, 167, 100, 0);
    }
    pond(c, 503, 333, 67, 39, 0.14);
    pond(c, 4, 48, 72, 109, 0.1);
    pond(c, 983, 556, 112, 98, 0.1);
    for (let i = 0; i < 9; i++) {
      const path = Array.from({ length: 34 }, (_, j) =>
        at(i, j / 33, -48 - 7 * Math.sin(j * 0.28)),
      );
      paths.push(...path);
      const next = at(i + 1, 0, -48);
      const road = [...path, next];
      line(c, road, "#65563466", 7);
      line(
        c,
        road,
        club.holes[start + i][3] ? "#e7e2d1" : "#d9b879",
        club.holes[start + i][3] ? 6 : 3,
      );
    }
    for (let i = 0; i < 9; i++) {
      const [sand, water, trees, , speed] = club.holes[start + i];
      const width = 52 - trees * 9;
      ribbon(c, i, width + 5, "#528d36");
      ribbon(c, i, width + 2, "#b1d259");
      ribbon(c, i, width, "#94c94d");
      c.save();
      c.clip();
      for (let j = 0; j < 20; j += 2)
        line(
          c,
          [
            at(i, j / 20, -90),
            at(i, j / 20, 90),
            at(i, (j + 1) / 20, 90),
            at(i, (j + 1) / 20, -90),
          ],
          "#619e394a",
          1,
          true,
        );
      c.restore();
      if (water) {
        const pos = at(i, water === 2 ? 1 : 0.61, water === 2 ? 0 : 40);
        pond(
          c,
          ...pos,
          water === 2 ? 58 : 48,
          water === 2 ? 48 : 30,
          i === 1 ? 1.3 : -0.25,
        );
        lakes.push(pos);
        if (water === 2) line(c, [at(i, 0.69), at(i, 0.94)], "#bf9558", 8);
      }
      const pin = at(i, 1);
      oval(c, pin, 35, 27, "#4b8e37");
      oval(c, pin, 32, 24, "#c2db58");
      oval(c, pin, 28, 21, ["#bce766", "#aadd54", "#93cf5b"][speed]);
      for (let j = 0; j < sand * 2; j++) {
        const pos = at(i, [0.95, 0.79, 0.39, 0.52][j], [28, -26, 27, -26][j]);
        for (let k = 0; k < 2; k++) {
          const p: Point = [pos[0] + k * 9, pos[1] + k * 4];
          oval(c, p, 12, 8, "#89783b", -0.4);
          oval(c, [p[0], p[1] + 1], 11, 7, "#ffe9af", -0.4);
          oval(c, [p[0], p[1] + 2], 10, 5, "#fff3cb", -0.4);
        }
      }
      const [x, y] = at(i, 0);
      box(c, x - 15, y - 9, 30, 18, "#447d32");
      box(c, x - 14, y - 8, 28, 15, "#acda5c");
      for (const a of [-10, 10]) box(c, x + a, y - 3, 3, 3, "#fff");
    }
  }
  const forest: Point[] = [];
  const centers = Array.from({ length: regional ? 70 : 140 }, () => [
    rand() * 1000,
    rand() * 560,
  ]);
  const course = routes.map((_, i) =>
    Array.from({ length: 19 }, (_, j) => at(i, j / 18)),
  );
  for (const [cx, cy] of centers)
    for (let j = 0; j < 31; j++) {
      const x = cx + (rand() - 0.5) * 106,
        y = cy + (rand() - 0.5) * 88;
      if (
        regional
          ? Math.hypot((x - 470) * 1.1, y - 230) < 175 ||
            Math.hypot(x - 110, y - 450) < 125
          : (x > 340 && x < 665 && y > 408) ||
            Math.hypot(x - 503, (y - 333) * 1.45) < 76 ||
            x + y < 134 ||
            x + y > 1437 ||
            lakes.some(([a, b]) => (x - a) ** 2 + (y - b) ** 2 < 2650) ||
            paths.some(([a, b]) => (x - a) ** 2 + (y - b) ** 2 < 105) ||
            course.some((points, i) =>
              points.some(
                ([a, b], k) =>
                  (x - a) ** 2 + (y - b - 9) ** 2 <
                  (k === 0 || k === 18
                    ? 46
                    : 65 - club.holes[i + start][2] * 10) **
                    2,
              ),
            )
      )
        continue;
      forest.push([x, y]);
    }
  if (!regional)
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < club.holes[i + start][2] * 5; j++)
        forest.push(
          at(i, 0.14 + j * 0.06, 39 + (2 - club.holes[i + start][2]) * 14),
        );
  forest.sort((a, b) => a[1] - b[1]);
  for (const [x, y] of forest) {
    tree(
      c,
      x,
      y,
      5 + rand() * 8,
      rand() < (club.id === 2 ? 0.24 : 0.62),
      rand(),
    );
    if (club.id === 3 && rand() < 0.25) oval(c, [x, y], 5, 3, "#ea749d");
  }
  if (regional) {
    for (const [x, y] of [
      [240, 161],
      [640, 102],
      [286, 361],
      [720, 340],
    ]) {
      oval(c, [x, y + 11], 49, 13, "#628e38");
      house(c, x - 27, y - 21, 54, 32);
      house(c, x - 12, y - 26, 24, 39);
    }
  }
  if (start) {
    pond(c, 518, 492, 120, 44, 0.13);
    house(c, 451, 417, 76, 33, "#2c6754");
  } else if (!regional) {
    line(
      c,
      [
        [497, 560],
        [497, 468],
        [371, 468],
      ],
      "#eee1bf",
      13,
    );
    oval(c, [494, 488], 65, 24, "#e6dbb9");
    oval(c, [494, 489], 46, 15, "#619537");
    house(c, 437, 431, 116, 41);
    house(c, 426, 423, 36, 55);
    house(c, 528, 423, 36, 55);
    house(c, 474, 420, 41, 56);
    for (let j = 0; j < 4; j++) box(c, 477 + j * 11, 459, 4, 17, "#fff9df");
    line(
      c,
      [
        [470, 459],
        [494, 442],
        [519, 459],
      ],
      "#fff2cb",
      1,
      true,
    );
    box(c, 493, 402, 2, 22, "#fff");
    box(c, 495, 402, 14, 8, "#e3ac27");
    if (club.built[0]) {
      box(c, 378, 486, 45, 69, "#a5d351");
      for (let j = 0; j < 5; j++) {
        box(c, 378 + j * 9, 486, 5, 69, "#94c34d");
        box(c, 378 + j * 9, 547, 7, 9, "#fff");
      }
    }
    for (let j = 1; j <= 3; j++)
      if (club.built[j])
        house(
          c,
          505 + j * 46,
          510,
          39,
          33,
          ["", "#535c68", "#437676", "#b35739"][j],
        );
    if (club.built[4])
      for (let j = 0; j < 9; j++)
        for (let k = 0; k < 8; k++)
          oval(c, at(j, 0.3 + k * 0.013, 30 - k * 2), 1.7, 1.7, "#c3faff");
    if (club.built[5])
      for (let j = 0; j < 5; j++) box(c, 426 + j * 13, 523, 10, 8, "#fff");
    if (club.built[7]) {
      for (let j = 0; j < 5; j++) box(c, 337, 399 + j * 5, 85, 4, "#ddd3bd");
      if (club.event >= 0)
        for (let j = 0; j < 62; j++)
          oval(
            c,
            [339 + rand() * 80, 398 + rand() * 23],
            2,
            3,
            ["#bf4441", "#fff", "#344766"][j % 3],
          );
    }
  }
  for (let j = 0; j < 60000; j++)
    box(
      c,
      rand() * 1000,
      rand() * 560,
      1.5,
      1,
      rand() > 0.5 ? "#ffffff18" : "#102f181c",
    );
}
export class Course {
  private layer = document.createElement("canvas");
  private key = "";
  players: { p: Point; g: Group }[] = [];
  pins: Point[] = [];
  private wide = false;
  constructor(private canvas: HTMLCanvasElement) {}
  point(i: number, t: number, o = 0): Point {
    const [x, y] = at(i, t, o);
    return this.wide ? [i >= 9 ? 1000 - x * 0.5 : x * 0.5, y] : [x, y];
  }
  private transfer(i: number, count: number, t: number): Point {
    const [x, y] = this.point(i, 1, -48);
    const [u, v] = this.point((i + 1) % count, 0, -48);
    return [x + (u - x) * t, y + (v - y) * t];
  }
  hit(x: number, y: number) {
    const rect = this.canvas.getBoundingClientRect();
    const dist = ([a, b]: Point) =>
      Math.hypot(
        ((x - rect.left) * 1000) / rect.width - a,
        ((y - rect.top) * 560) / rect.height - b,
      );
    // Include the golfers' heads and queue indicator above their feet.
    const group = this.players
      .map((player) => {
        const [a, b] = player.p;
        const distance = dist([a, b - 3]);
        return { player, distance: player.g.wait
          ? Math.min(distance, dist([a + 7, b - 18]))
          : distance };
      })
      .filter(({ distance }) => distance < (rect.width < 550 ? 27 : 19))
      .sort((a, b) => a.distance - b.distance)[0]?.player;
    let hole = -1,
      d = 48;
    this.pins.forEach((p, i) => {
      const distance = Math.min(
        dist(p),
        ...Array.from({ length: 21 }, (_, j) => dist(this.point(i, j / 20))),
      );
      if (distance < d) {
        d = distance;
        hole = i;
      }
    });
    return { group, hole };
  }
  draw(club: Club, time: number, selected: number, region: boolean) {
    const canvas = this.canvas,
      c = canvas.getContext("2d")!;
    const w = Math.round(Math.max(1100, canvas.clientWidth * devicePixelRatio)),
      h = Math.round(w * 0.56);
    this.wide = club.holes.length > 9 && !region;
    const key = JSON.stringify([
      club.id,
      club.holes,
      club.built,
      club.event,
      w,
      region,
    ]);
    if (key !== this.key) {
      this.key = key;
      canvas.width = this.layer.width = w;
      canvas.height = this.layer.height = h;
      const bg = this.layer.getContext("2d")!;
      bg.setTransform((w / 1000) * (this.wide ? 0.5 : 1), 0, 0, h / 560, 0, 0);
      landscape(bg, club, 0, region);
      if (this.wide) {
        bg.translate(2000, 0);
        bg.scale(-1, 1);
        landscape(bg, club, 9);
      }
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(this.layer, 0, 0);
    c.setTransform(w / 1000, 0, 0, h / 560, 0, 0);
    this.pins = [];
    this.players = [];
    if (region) return;
    club.holes.forEach((hole, i) => {
      const [x, y] = this.point(i, 1);
      if (hole[1]) {
        const p = this.point(
          i,
          hole[1] === 2 ? 1 : 0.61,
          hole[1] === 2 ? 36 : 40,
        );
        for (let k = 0; k < 4; k++)
          box(
            c,
            p[0] + Math.sin(time * 0.3 + k) * 10 - 7,
            p[1] + k * 2,
            11,
            1.3,
            "#ffffff88",
          );
      }
      oval(c, [x, y], 5, 2, "#293323");
      box(c, x - 1, y - 29, 2, 29, "#fff");
      line(
        c,
        [
          [x, y - 30],
          [x + 20 + Math.sin(time) * 3, y - 24 + Math.sin(time * 2) * 2],
          [x, y - 18],
        ],
        "#e93c31",
        1,
        true,
      );
      const [a, b] = this.point(i, 0, -28);
      this.pins.push([a, b]);
      oval(c, [a, b + 2], 18, 18, "#052e2366");
      oval(c, [a, b], 17, 17, selected === i ? "#ffd353" : "#fff4cc");
      oval(c, [a, b], 15, 15, selected === i ? "#be8e18" : "#103e31");
      c.textAlign = "center";
      c.fillStyle = "#fff";
      c.font = "bold 18px Arial";
      c.fillText(String(i + 1), a, b + 6);
    });
    for (const g of club.groups) {
      const i = g.h;
      const pos = Math.min(1, g.p + (g.wait ? 0 : (time % 1) / pace(club, i)));
      const t = Math.min(1, Math.max(0, (pos - 0.12) * 1.65));
      const rank = club.groups.filter(
        (p) => p.h === i && p.wait && p.id < g.id,
      ).length;
      const p = this.point(i, t);
      if (g.wait) {
        const dir = i % 9 === 4 ? -1 : 1;
        p[0] += ((rank % 4) - 1.5) * 22 * dir;
        p[1] +=
          i % 9 === 0 || i % 9 === 5
            ? -30 - Math.floor(rank / 4) * 24
            : 32 + Math.floor(rank / 4) * 24;
        p[0] = Math.max(12, Math.min(988, p[0]));
      }
      if (pos > 0.82 && i + 1 < club.holes.length) {
        const next = this.point(i + 1, 0),
          u = (pos - 0.82) / 0.18;
        p[0] += (next[0] - p[0]) * u;
        p[1] += (next[1] - p[1]) * u;
      }

      const [x, y] = p;
      this.players.push({ p, g });
      if (!g.wait && pos < 0.78) {
        const from = pos < 0.42 ? 0 : 0.42,
          f = (pos - from) * 5;
        if (f < 1.3) {
          const arc = (a: number): Point => {
            const [u, v] = this.point(i, from === 0 ? a * 0.5 : 0.5 + a * 0.5);
            return [u, v - Math.sin(Math.PI * a) * 48];
          };
          const end = arc(Math.min(1, f));
          line(
            c,
            Array.from({ length: 21 }, (_, j) =>
              arc((Math.min(1, f) * j) / 20),
            ),
            "#ffffffe6",
            2,
          );
          oval(c, end, 3.6, 3.6, "#fff");
          if (f >= 1) oval(c, end, 40 * (f - 1), 20 * (f - 1), "#fff9");
        }
      }
      for (let j = 0; j < 4; j++) {
        const a = x + (j % 2) * 10 - 5,
          b = y + Math.floor(j / 2) * 10 - 2 + Math.sin(time * 3 + j);
        oval(c, [a + 2, b + 2], 5, 2, "#14392b88");
        box(c, a - 2, b - 4, 4, 7, "#252f38");
        oval(
          c,
          [a, b - 5],
          3.7,
          4,
          ["#fff9ec", "#fe6747", "#4085e5", "#ffca35"][(g.id + j) % 4],
        );
        oval(c, [a, b - 10], 3.1, 3, "#f9bf89");
        box(c, a - 3, b - 13, 7, 3, j % 2 ? "#fff" : "#142f3b");
      }
      if (g.wait) {
        oval(
          c,
          [x + 7, y - 18],
          8,
          8,
          queue(club, i).status === 2 ? "#ce4234" : "#eb931f",
        );
        c.fillStyle = "#fff";
        c.font = "bold 15px Arial";
        c.fillText("!", x + 7, y - 13);
      }
    }
    for (const role of [0, 3])
      for (let j = 0; j < club.staff[role]; j++) {
        const target = club.groups.find((p) => p.wait);
        const u = (time / 25 + j * 2.34 + role) % club.holes.length;
        const i = Math.floor(u),
          t = u % 1;
        const [x, y] =
          role === 0 && target
            ? this.point(target.h, 0.2 + 0.16 * Math.sin(time * 0.15 + j), -48)
            : t < 0.8
              ? this.point(
                  i,
                  t / 0.8,
                  -48 - 7 * Math.sin((t / 0.8) * 33 * 0.28),
                )
              : this.transfer(i, club.holes.length, (t - 0.8) * 5);
        box(c, x - 11, y - 3, 22, 10, "#19312a");
        box(c, x - 12, y - 11, 24, 14, role ? "#fff2d9" : "#153c67");
        c.fillStyle = role ? "#ac4521" : "#fff";
        c.font = "bold 13px Arial";
        c.fillText(role ? "B" : "M", x, y + 1);
      }
  }
}
