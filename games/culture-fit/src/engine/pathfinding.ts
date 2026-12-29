import type { Rect, VenueDef } from "../data/venues";

export const TILE = 20;

export interface Point {
  x: number;
  y: number;
}

export interface NavGrid {
  cols: number;
  rows: number;
  walkable: Uint8Array;
}

const gridCache = new Map<string, NavGrid>();

function pointInRect(x: number, y: number, r: Rect, pad = 0): boolean {
  return (
    x >= r.x - pad &&
    x <= r.x + r.w + pad &&
    y >= r.y - pad &&
    y <= r.y + r.h + pad
  );
}

export function buildNavGrid(venue: VenueDef): NavGrid {
  const cached = gridCache.get(venue.id);
  if (cached) return cached;

  const cols = Math.floor(venue.worldWidth / TILE);
  const rows = Math.floor(venue.worldHeight / TILE);
  const walkable = new Uint8Array(cols * rows);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cx = col * TILE + TILE / 2;
      const cy = row * TILE + TILE / 2;

      const inDoor = venue.doors.some((d) => pointInRect(cx, cy, d, 4));
      if (inDoor) {
        walkable[row * cols + col] = 1;
        continue;
      }

      const inRoom = venue.rooms.some(
        (r) =>
          cx >= r.x + 12 &&
          cx <= r.x + r.w - 12 &&
          cy >= r.y + 12 &&
          cy <= r.y + r.h - 12,
      );
      if (!inRoom) continue;

      const inSolid = venue.solids.some((s) => pointInRect(cx, cy, s, 8));
      if (!inSolid) {
        walkable[row * cols + col] = 1;
      }
    }
  }

  const nav: NavGrid = { cols, rows, walkable };
  gridCache.set(venue.id, nav);
  return nav;
}

function clampTile(grid: NavGrid, x: number, y: number): { col: number; row: number } {
  const col = Math.max(0, Math.min(grid.cols - 1, Math.floor(x / TILE)));
  const row = Math.max(0, Math.min(grid.rows - 1, Math.floor(y / TILE)));
  if (grid.walkable[row * grid.cols + col]) return { col, row };

  for (let radius = 1; radius <= 10; radius++) {
    for (let dr = -radius; dr <= radius; dr++) {
      for (let dc = -radius; dc <= radius; dc++) {
        const nr = row + dr;
        const nc = col + dc;
        if (
          nr >= 0 &&
          nr < grid.rows &&
          nc >= 0 &&
          nc < grid.cols &&
          grid.walkable[nr * grid.cols + nc]
        ) {
          return { col: nc, row: nr };
        }
      }
    }
  }
  return { col, row };
}

export function findPath(
  venue: VenueDef,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
): Point[] {
  const grid = buildNavGrid(venue);
  const start = clampTile(grid, fromX, fromY);
  const goal = clampTile(grid, toX, toY);

  if (start.col === goal.col && start.row === goal.row) {
    return [{ x: toX, y: toY }];
  }

  const total = grid.cols * grid.rows;
  const visited = new Uint8Array(total);
  const parent = new Int32Array(total).fill(-1);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const startIdx = start.row * grid.cols + start.col;
  const goalIdx = goal.row * grid.cols + goal.col;
  visited[startIdx] = 1;
  queue[tail++] = startIdx;

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  let found = false;
  while (head < tail) {
    const cur = queue[head++];
    if (cur === goalIdx) {
      found = true;
      break;
    }
    const cr = Math.floor(cur / grid.cols);
    const cc = cur % grid.cols;

    for (const [dc, dr] of dirs) {
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nc >= grid.cols || nr < 0 || nr >= grid.rows) continue;
      const nIdx = nr * grid.cols + nc;
      if (visited[nIdx] || !grid.walkable[nIdx]) continue;
      visited[nIdx] = 1;
      parent[nIdx] = cur;
      queue[tail++] = nIdx;
    }
  }

  if (!found) {
    return [{ x: toX, y: toY }];
  }

  const raw: { col: number; row: number }[] = [];
  let cur = goalIdx;
  while (cur !== -1 && cur !== startIdx) {
    raw.push({ col: cur % grid.cols, row: Math.floor(cur / grid.cols) });
    cur = parent[cur];
  }
  raw.reverse();

  const points: Point[] = [];
  for (let i = 0; i < raw.length; i++) {
    const prev = i === 0 ? start : raw[i - 1];
    const curr = raw[i];
    const next = raw[i + 1];
    if (next) {
      const dx1 = curr.col - prev.col;
      const dy1 = curr.row - prev.row;
      const dx2 = next.col - curr.col;
      const dy2 = next.row - curr.row;
      if (dx1 === dx2 && dy1 === dy2) continue;
    }
    points.push({
      x: curr.col * TILE + TILE / 2,
      y: curr.row * TILE + TILE / 2,
    });
  }

  return points;
}

export function clearNavCache(): void {
  gridCache.clear();
}
