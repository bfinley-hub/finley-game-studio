import { GAME_TITLE } from "./config";
export const zones = [
  GAME_TITLE + " Village",
  "Whispering Woods",
  "Redrock Quarry",
  "Ashen Keep",
];
export const size = 96,
  tile = 32;
export type Point = { x: number; y: number };
export const pos = (x: number, y: number) => ({
  x: x * 32 + 16,
  y: y * 32 + 16,
});
export const zone = (x: number, y: number) =>
  x >= 68 && y >= 28 ? 3 : y >= 63 ? 2 : y < 34 || x > 34 ? 1 : 0;
export const area = (p: Point) =>
  zone(Math.floor(p.x / 32), Math.floor(p.y / 32));
export const spawn = pos(22, 49),
  hearth = pos(22, 47);
export const houses = [
  [14, 41],
  [25, 41],
  [13, 53],
  [26, 54],
  [6, 46],
  [29, 36],
  [33, 52],
];
export const hash = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
export function terrain(x: number, y: number) {
  if (x < 1 || y < 1 || x >= 95 || y >= 95) return "wall";
  const z = zone(x, y),
    river = Math.abs(x - 45 - Math.round(2 * Math.sin(y * 0.2))) <= 1 && y < 63;
  const road =
    (Math.abs(x - 22) <= 1 && y >= 17 && y <= 82) ||
    (Math.abs(y - 48) <= 1 && x <= 87) ||
    (Math.abs(y - 18) <= 1 && x >= 21 && x < 64) ||
    (Math.abs(y - 76) <= 1 && x >= 21 && x <= 59);
  if (houses.some(([a, b]) => x >= a && x < a + 5 && y >= b && y < b + 4))
    return "house";
  if (z === 0 && Math.hypot(x - 22, (y - 48) * 1.2) < 5.7) return "plaza";
  if (road) return river ? "bridge" : "road";
  if (river) return "water";
  if (z === 3)
    return ((x % 11 === 4 && y % 13 < 10) || y === 36 || y === 60) &&
      x % 9 !== 2
      ? "wall"
      : "stone";
  if (z === 2)
    return y === 79 && x > 23 && x < 60
      ? "rail"
      : (y % 12 === 7 && x % 15 < 10) || (x % 21 === 8 && y % 12 < 6)
        ? "wall"
        : "sand";
  if (z === 0 && x >= 13 && x <= 31 && y >= 40 && y <= 56) return "grass";
  return hash(x, y) < (z === 1 ? 0.24 : 0.15) ? "tree" : "grass";
}
export const map = Array.from({ length: size }, (_, y) =>
  Array.from({ length: size }, (_, x) => terrain(x, y)),
);
export function open(x: number, y: number) {
  const t = map[Math.floor(y / 32)]?.[Math.floor(x / 32)];
  return !!t && !["house", "water", "wall", "tree"].includes(t);
}
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);
// Breadth-first paths also handle clicks on the far side of rivers and buildings.
export function route(a: Point, b: Point) {
  const key = (p: Point) => Math.floor(p.y / 32) * size + Math.floor(p.x / 32);
  const center = (n: number) => pos(n % size, Math.floor(n / size));
  const start = key(a),
    end = key(b),
    queue = [start],
    prev = new Int32Array(size * size).fill(-1);
  prev[start] = start;
  let best = start;
  for (const n of queue) {
    if (distance(center(n), b) < distance(center(best), b)) best = n;
    if (n === end) break;
    for (const k of [n - 1, n + 1, n - size, n + size]) {
      const p = center(k);
      if (prev[k] === -1 && open(p.x, p.y)) {
        prev[k] = n;
        queue.push(k);
      }
    }
  }
  const path: Point[] = [];
  if (best === end && open(b.x, b.y)) path.push(b);
  for (let n = best; n !== start; n = prev[n]) path.push(center(n));
  return path.reverse();
}
