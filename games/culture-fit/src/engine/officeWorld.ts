import { milestones } from "../data/officeFloor";
import { meetingTarget, type Game } from "./game";

export type Point = { x: number; y: number };
export type Box = Point & { w: number; h: number; kind: string };
const box = (
  kind: string,
  x: number,
  y: number,
  w: number,
  h: number,
): Box => ({ kind, x, y, w, h });
export const rooms = [
  box("Cubicle Farm", 0, 0, 530, 470),
  box("Breakroom", 0, 470, 530, 290),
  box("Corner Office", 710, 0, 490, 245),
  box("HR Office", 710, 245, 490, 225),
  box("Boardroom", 710, 470, 490, 290),
  box("Central Hall", 530, 0, 180, 760),
];
export const doors = [
  [530, 112],
  [530, 324],
  [530, 576],
  [710, 112],
  [710, 324],
  [710, 576],
];
const walls = [
  box("wall", 0, 0, 1200, 30),
  box("wall", 0, 0, 12, 760),
  box("wall", 1188, 0, 12, 760),
  box("wall", 0, 746, 1200, 14),
  box("wall", 0, 462, 530, 16),
  box("glass", 710, 237, 490, 16),
  box("glass", 710, 462, 490, 16),
  ...[530, 710].flatMap((x) =>
    [
      [24, 88],
      [214, 110],
      [426, 150],
      [678, 70],
    ].map(([y, h]) => box(x === 530 ? "wall" : "glass", x - 7, y, 14, h)),
  ),
];
const furniture = [
  ...[62, 274].flatMap((y) =>
    [32, 282].flatMap((x) => [
      box("partition", x, y - 12, 212, 12),
      box("partition", x, y, 10, 120),
      box(x === 282 && y === 274 ? "shop" : "desk", x + 13, y, 119, 55),
      box("chair", x + 50, y + 66, 38, 36),
    ]),
  ),
  box("executive", 935, 102, 189, 75),
  box("leather", 1006, 53, 48, 45),
  box("files", 1028, 284, 140, 64),
  box("forms", 970, 381, 144, 55),
  box("cooler", 40, 535, 46, 57),
  box("counter", 96, 520, 161, 56),
  box("lunch", 266, 620, 78, 74),
  box("chair", 226, 639, 35, 36),
  box("chair", 349, 639, 35, 36),
  box("board", 1012, 489, 141, 51),
  box("table", 923, 592, 234, 83),
  ...[554, 680].flatMap((y) =>
    [939, 1021, 1103].map((x) => box("leather", x, y, 36, 34)),
  ),
  ...[
    [38, 410],
    [461, 410],
    [550, 53],
    [654, 53],
    [551, 694],
    [654, 694],
    [1138, 61],
    [744, 61],
    [1139, 398],
    [45, 668],
    [752, 683],
  ].map(([x, y]) => box("plant", x, y, 34, 34)),
];
export const solids = [...walls, ...furniture];
const radius = 12;
export function walkable({ x, y }: Point) {
  return (
    x >= radius &&
    x <= 1200 - radius &&
    y >= radius &&
    y <= 760 - radius &&
    !solids.some(
      (b) =>
        x > b.x - radius &&
        x < b.x + b.w + radius &&
        y > b.y - radius &&
        y < b.y + b.h + radius,
    )
  );
}
// Clip the swept player center against each box expanded by the player's half-size.
function clear(a: Point, b: Point) {
  return !solids.some((o) => {
    let lo = 0,
      hi = 1;
    for (const axis of ["x", "y"] as const) {
      const min = o[axis] - radius,
        max = o[axis] + (axis === "x" ? o.w : o.h) + radius,
        d = b[axis] - a[axis];
      if (!d) {
        if (a[axis] <= min || a[axis] >= max) return false;
        continue;
      }
      const t1 = (min - a[axis]) / d,
        t2 = (max - a[axis]) / d;
      lo = Math.max(lo, Math.min(t1, t2));
      hi = Math.min(hi, Math.max(t1, t2));
      if (lo >= hi) return false;
    }
    return true;
  });
}
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export type Station = Point & { id: string; room: string; quip: string };
export function createOfficeWorld(week = 1) {
  const station = (
    id: string,
    room: number,
    x: number,
    y: number,
    quip: string,
  ): Station => ({ id, room: rooms[room].kind, x, y, quip });
  const stations = [
    station("benny", 0, 207, 177, "Sorry, is this my mug?"),
    station("tina", 0, 457, 177, "Per my last email…"),
    station("priya", 0, 207, 389, "I have the data."),
    station("desk", 0, 457, 389, ""),
    station("marcus", 1, 150, 684, "Quick sync?"),
    station("trevor", 1, 444, 645, "Synergy!"),
    station("dale", 2, 837, 179, "Let’s circle back Friday."),
    week === 9
      ? station("brenda", 4, 781, 637, "All rise.")
      : station("brenda", 3, 837, 404, "Did you file Form 4B?"),
    station(
      "vance",
      4,
      week === 9 ? 891 : 833,
      week === 9 ? 689 : 653,
      "Think bigger.",
    ),
  ];
  return {
    width: 1200,
    height: 760,
    rooms,
    solids,
    stations,
    player: { x: 620, y: 386 },
    time: 0,
    stride: 0,
    path: [] as Point[],
    target: undefined as Station | undefined,
  };
}
export type OfficeWorld = ReturnType<typeof createOfficeWorld>;
export function milestoneTarget(g: Game, w: OfficeWorld) {
  const label = milestones[g.week];
  if (!label) return;
  const id = g.week === 9 ? "brenda" : meetingTarget(g).id;
  return { ...w.stations.find((s) => s.id === id)!, label };
}
export function hitTest(w: OfficeWorld, x: number, y: number) {
  const shop = furniture.find((b) => b.kind === "shop")!;
  return w.stations.find(
    (s) =>
      (Math.abs(x - s.x) < (y < s.y - 55 ? 54 : 30) &&
        y >= s.y - 96 &&
        y <= s.y + 12) ||
      (s.id === "desk" &&
        x >= shop.x &&
        x <= shop.x + shop.w &&
        y >= shop.y &&
        y <= shop.y + shop.h),
  );
}
function inRange(w: OfficeWorld, s: Station) {
  if (s.id === "desk") {
    const desk = furniture.find((b) => b.kind === "shop")!;
    const { x, y } = w.player;
    if (
      x >= desk.x - 15 &&
      x <= desk.x + desk.w + 15 &&
      y >= desk.y &&
      y <= desk.y + desk.h + 36
    )
      return true;
  }
  return distance(w.player, s) <= 70 && clear(w.player, s);
}
export function nearby(w: OfficeWorld) {
  return w.stations
    .filter((s) => inRange(w, s))
    .sort((a, b) => distance(w.player, a) - distance(w.player, b))[0];
}

// BFS on a static 10-unit lattice. Snap blocked clicks to the closest reachable
// cell, then remove intermediate corners wherever the full player box fits.
const cells = Array.from({ length: 120 * 76 }, (_, i) => ({
  x: (i % 120) * 10,
  y: Math.floor(i / 120) * 10,
}));
const open = cells.map(walkable);
function route(start: Point, end: Point) {
  if (walkable(end) && clear(start, end)) return [end];
  const parent = new Int32Array(cells.length).fill(-1),
    queue: number[] = [];
  cells.forEach((p, i) => {
    if (open[i] && distance(p, start) < 16 && clear(start, p)) {
      parent[i] = i;
      queue.push(i);
    }
  });
  let best = queue[0],
    min = Infinity;
  for (const i of queue) {
    const d = distance(cells[i], end);
    if (d < min) {
      best = i;
      min = d;
      if (d < 7.1) break;
    }
    for (const j of [i - 120, i + 120, i - 1, i + 1]) {
      if (open[j] && parent[j] === -1) {
        parent[j] = i;
        queue.push(j);
      }
    }
  }
  if (best === undefined) return [];
  const reverse: Point[] = [];
  if (walkable(end) && clear(cells[best], end)) reverse.push(end);
  for (let i = best; ; i = parent[i]) {
    reverse.push(cells[i]);
    if (parent[i] === i) break;
  }
  const path: Point[] = [];
  while (reverse.length) {
    const i = reverse.findIndex((p) => clear(path.at(-1) ?? start, p));
    if (i < 0) break;
    path.push(reverse[i]);
    reverse.length = i;
  }
  return path;
}
export function setWalkTarget(
  w: OfficeWorld,
  x: number,
  y: number,
  target?: Station,
) {
  w.target = w.stations.find((s) => s.id === target?.id);
  w.path = route(
    w.player,
    w.target ? { x: w.target.x, y: w.target.y } : { x, y },
  );
}
export function stepOffice(w: OfficeWorld, dt: number, dx = 0, dy = 0) {
  w.time += dt;
  for (const s of w.stations) {
    if (s.id !== "marcus" && s.id !== "trevor") continue;
    const marcus = s.id === "marcus",
      t = w.time * 0.65 + (marcus ? 0 : Math.PI);
    s.x = (marcus ? 150 : 444) + 25 * Math.sin(t);
    s.y = (marcus ? 670 : 659) + 14 * Math.cos(t);
  }
  const p = w.player,
    len = Math.hypot(dx, dy);
  let travel = dt * 275;
  if (len) {
    w.path = [];
    w.target = undefined;
    while (travel > 0) {
      const step = Math.min(travel, 4);
      const x = p.x + (dx / len) * step,
        y = p.y + (dy / len) * step;
      if (walkable({ x, y: p.y })) p.x = x;
      if (walkable({ x: p.x, y })) p.y = y;
      travel -= step;
    }
  } else {
    while (travel > 0 && w.path.length) {
      const next = w.path[0],
        d = distance(p, next);
      if (d <= travel) {
        p.x = next.x;
        p.y = next.y;
        w.path.shift();
        travel -= d;
      } else {
        p.x += ((next.x - p.x) * travel) / d;
        p.y += ((next.y - p.y) * travel) / d;
        break;
      }
    }
  }
  w.stride = len || w.path.length ? w.stride + dt * 16 : 0;
  if (w.target && inRange(w, w.target)) {
    const s = w.target;
    w.target = undefined;
    w.path = [];
    return s;
  }
  if (w.target && !w.path.length) w.path = route(p, w.target);
}
