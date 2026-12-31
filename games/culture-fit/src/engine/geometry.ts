import type { LevelDef, NpcState, Rect, Vec2 } from "../types";

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function normalizeAngle(a: number): number {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

export function pointInRect(x: number, y: number, r: Rect): boolean {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function circleIntersectsRect(cx: number, cy: number, radius: number, r: Rect): boolean {
  const nx = clamp(cx, r.x, r.x + r.w);
  const ny = clamp(cy, r.y, r.y + r.h);
  const dx = cx - nx;
  const dy = cy - ny;
  return dx * dx + dy * dy < radius * radius;
}

export function resolveCircleRects(
  x: number,
  y: number,
  radius: number,
  rects: Rect[],
): Vec2 {
  let cx = x;
  let cy = y;
  for (let pass = 0; pass < 2; pass++) {
    for (const r of rects) {
      const nx = clamp(cx, r.x, r.x + r.w);
      const ny = clamp(cy, r.y, r.y + r.h);
      const dx = cx - nx;
      const dy = cy - ny;
      const distSq = dx * dx + dy * dy;
      if (distSq < radius * radius) {
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const overlap = radius - dist;
          cx += (dx / dist) * overlap;
          cy += (dy / dist) * overlap;
        } else {
          // Center inside rect — push out via shallowest axis
          const left = cx - r.x;
          const right = r.x + r.w - cx;
          const top = cy - r.y;
          const bottom = r.y + r.h - cy;
          const m = Math.min(left, right, top, bottom);
          if (m === left) cx = r.x - radius;
          else if (m === right) cx = r.x + r.w + radius;
          else if (m === top) cy = r.y - radius;
          else cy = r.y + r.h + radius;
        }
      }
    }
  }
  return { x: cx, y: cy };
}

export function rayRectIntersectDist(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  maxDist: number,
  r: Rect,
): number | null {
  let tmin = 0;
  let tmax = maxDist;

  if (Math.abs(dx) < 1e-8) {
    if (ox < r.x || ox > r.x + r.w) return null;
  } else {
    const inv = 1 / dx;
    let t1 = (r.x - ox) * inv;
    let t2 = (r.x + r.w - ox) * inv;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }

  if (Math.abs(dy) < 1e-8) {
    if (oy < r.y || oy > r.y + r.h) return null;
  } else {
    const inv = 1 / dy;
    let t1 = (r.y - oy) * inv;
    let t2 = (r.y + r.h - oy) * inv;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }

  return tmin >= 0 && tmin <= maxDist ? tmin : null;
}

export function raycastDistance(
  ox: number,
  oy: number,
  angle: number,
  maxDist: number,
  blockers: Rect[],
): number {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let best = maxDist;
  for (const r of blockers) {
    const d = rayRectIntersectDist(ox, oy, dx, dy, best, r);
    if (d !== null && d < best) {
      best = d;
    }
  }
  return best;
}

export function hasLineOfSight(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  blockers: Rect[],
): boolean {
  const dist = Math.hypot(bx - ax, by - ay);
  if (dist < 1e-3) return true;
  const angle = Math.atan2(by - ay, bx - ax);
  const hit = raycastDistance(ax, ay, angle, dist, blockers);
  return hit >= dist - 2;
}

export function getSightBlockers(level: LevelDef): Rect[] {
  const out: Rect[] = [...level.walls];
  for (const f of level.furniture) {
    if (f.blocksSight) out.push(f.rect);
  }
  return out;
}

export function getSolidColliders(level: LevelDef): Rect[] {
  return [...level.walls, ...level.furniture.map((f) => f.rect)];
}

export function isPointInVisionCone(
  npc: Pick<NpcState, "x" | "y" | "facing" | "def">,
  px: number,
  py: number,
  blockers: Rect[],
): boolean {
  const dx = px - npc.x;
  const dy = py - npc.y;
  const dist = Math.hypot(dx, dy);
  if (dist > npc.def.visionRange) return false;
  if (dist < 16) return hasLineOfSight(npc.x, npc.y, px, py, blockers);
  const angleToTarget = Math.atan2(dy, dx);
  const diff = Math.abs(normalizeAngle(angleToTarget - npc.facing));
  if (diff > npc.def.visionHalfAngle) return false;
  return hasLineOfSight(npc.x, npc.y, px, py, blockers);
}

export function computeVisionPolygon(
  npc: Pick<NpcState, "x" | "y" | "facing" | "def">,
  blockers: Rect[],
  rayCount = 30,
): Vec2[] {
  const pts: Vec2[] = [{ x: npc.x, y: npc.y }];
  const startAngle = npc.facing - npc.def.visionHalfAngle;
  const step = (npc.def.visionHalfAngle * 2) / rayCount;
  for (let i = 0; i <= rayCount; i++) {
    const a = startAngle + step * i;
    const d = raycastDistance(npc.x, npc.y, a, npc.def.visionRange, blockers);
    pts.push({
      x: npc.x + Math.cos(a) * d,
      y: npc.y + Math.sin(a) * d,
    });
  }
  return pts;
}

// A* pathfinding on a 20px sub-grid for buttery mobile tap-to-walk around walls & desks
export function findPath(
  start: Vec2,
  goal: Vec2,
  level: LevelDef,
  agentRadius = 13,
): Vec2[] {
  const cell = 20;
  const cols = Math.floor(level.width / cell);
  const rows = Math.floor(level.height / cell);
  const solids = getSolidColliders(level);

  const isWalkable = (c: number, r: number): boolean => {
    if (c < 1 || r < 1 || c >= cols - 1 || r >= rows - 1) return false;
    const cx = c * cell + cell / 2;
    const cy = r * cell + cell / 2;
    for (const s of solids) {
      if (circleIntersectsRect(cx, cy, agentRadius - 1, s)) return false;
    }
    return true;
  };

  const toCell = (p: Vec2): { c: number; r: number } => ({
    c: clamp(Math.floor(p.x / cell), 1, cols - 2),
    r: clamp(Math.floor(p.y / cell), 1, rows - 2),
  });

  const sCell = toCell(start);
  let gCell = toCell(goal);

  // If tapped inside a wall/desk, snap goal to nearest walkable cell within 4 cells
  if (!isWalkable(gCell.c, gCell.r)) {
    let found: { c: number; r: number } | null = null;
    let bestD = Infinity;
    for (let dr = -4; dr <= 4; dr++) {
      for (let dc = -4; dc <= 4; dc++) {
        const nc = gCell.c + dc;
        const nr = gCell.r + dr;
        if (isWalkable(nc, nr)) {
          const d = dc * dc + dr * dr;
          if (d < bestD) {
            bestD = d;
            found = { c: nc, r: nr };
          }
        }
      }
    }
    if (!found) return [];
    gCell = found;
  }

  if (sCell.c === gCell.c && sCell.r === gCell.r) {
    return [{ x: gCell.c * cell + cell / 2, y: gCell.r * cell + cell / 2 }];
  }

  const key = (c: number, r: number) => r * cols + c;
  const startK = key(sCell.c, sCell.r);
  const goalK = key(gCell.c, gCell.r);

  const gScore = new Float32Array(cols * rows).fill(Infinity);
  const fScore = new Float32Array(cols * rows).fill(Infinity);
  const cameFrom = new Int32Array(cols * rows).fill(-1);
  const closed = new Uint8Array(cols * rows);
  const open: number[] = [startK];

  gScore[startK] = 0;
  fScore[startK] = Math.hypot(gCell.c - sCell.c, gCell.r - sCell.r);

  const dirs = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, 1.414],
    [-1, 1, 1.414],
    [1, -1, 1.414],
    [-1, -1, 1.414],
  ];

  let iterations = 0;
  while (open.length > 0 && iterations++ < 2200) {
    let bestIdx = 0;
    for (let i = 1; i < open.length; i++) {
      if (fScore[open[i]] < fScore[open[bestIdx]]) bestIdx = i;
    }
    const curr = open[bestIdx];
    open.splice(bestIdx, 1);

    if (curr === goalK) {
      const rev: Vec2[] = [];
      let k = curr;
      while (k !== -1 && k !== startK) {
        const c = k % cols;
        const r = Math.floor(k / cols);
        rev.push({ x: c * cell + cell / 2, y: r * cell + cell / 2 });
        k = cameFrom[k];
      }
      rev.reverse();
      // Simple thinning: keep every 2nd node + final node so motion stays crisp
      if (rev.length <= 2) return rev;
      const smooth: Vec2[] = [];
      for (let i = 0; i < rev.length; i++) {
        if (i === rev.length - 1 || i % 2 === 1) smooth.push(rev[i]);
      }
      return smooth;
    }

    closed[curr] = 1;
    const cc = curr % cols;
    const cr = Math.floor(curr / cols);

    for (const [dc, dr, cost] of dirs) {
      const nc = cc + dc;
      const nr = cr + dr;
      if (!isWalkable(nc, nr)) continue;
      // Avoid diagonal corner cutting
      if (dc !== 0 && dr !== 0) {
        if (!isWalkable(cc + dc, cr) || !isWalkable(cc, cr + dr)) continue;
      }
      const nk = key(nc, nr);
      if (closed[nk]) continue;
      const tentative = gScore[curr] + cost;
      if (tentative < gScore[nk]) {
        cameFrom[nk] = curr;
        gScore[nk] = tentative;
        fScore[nk] = tentative + Math.hypot(gCell.c - nc, gCell.r - nr);
        if (!open.includes(nk)) open.push(nk);
      }
    }
  }

  return [];
}
