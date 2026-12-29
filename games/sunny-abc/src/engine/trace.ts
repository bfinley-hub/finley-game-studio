export interface Pt {
  x: number;
  y: number;
}

/** Strokes in a 0–100 box, drawn in kid stroke order (top to bottom, left to right). */
export type Glyph = Pt[][];

const p = (x: number, y: number): Pt => ({ x, y });

function arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, steps = 16): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    pts.push(p(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry));
  }
  return pts;
}

const DEG = Math.PI / 180;

export const GLYPHS: Record<string, Glyph> = {
  A: [[p(50, 8), p(18, 92)], [p(50, 8), p(82, 92)], [p(32, 58), p(68, 58)]],
  B: [
    [p(28, 8), p(28, 92)],
    [p(28, 8), p(62, 8), p(76, 22), p(62, 46), p(28, 46)],
    [p(28, 46), p(68, 46), p(82, 68), p(66, 92), p(28, 92)],
  ],
  C: [arc(54, 50, 34, 42, 140 * DEG, 220 * DEG, 22).concat(arc(54, 50, 34, 42, 220 * DEG, 400 * DEG, 8).slice(1))],
  D: [[p(26, 8), p(26, 92)], [p(26, 8), p(58, 10), p(82, 32), p(82, 68), p(58, 90), p(26, 92)]],
  E: [[p(74, 10), p(26, 10), p(26, 90), p(76, 90)], [p(26, 50), p(64, 50)]],
  F: [[p(74, 10), p(26, 10), p(26, 92)], [p(26, 48), p(64, 48)]],
  G: [
    arc(52, 50, 34, 42, 150 * DEG, 390 * DEG, 24),
    [p(78, 58), p(56, 58)],
  ],
  H: [[p(26, 8), p(26, 92)], [p(74, 8), p(74, 92)], [p(26, 50), p(74, 50)]],
  I: [[p(50, 8), p(50, 92)], [p(32, 8), p(68, 8)], [p(32, 92), p(68, 92)]],
  J: [[p(66, 8), p(66, 68), p(54, 90), p(34, 84), p(28, 68)]],
  K: [[p(28, 8), p(28, 92)], [p(76, 8), p(28, 52)], [p(40, 44), p(78, 92)]],
  L: [[p(30, 8), p(30, 90), p(78, 90)]],
  M: [[p(18, 92), p(18, 8), p(50, 58), p(82, 8), p(82, 92)]],
  N: [[p(24, 92), p(24, 8), p(76, 92), p(76, 8)]],
  O: [arc(50, 50, 32, 42, -90 * DEG, 270 * DEG, 28)],
  P: [[p(28, 92), p(28, 8), p(64, 8), p(80, 26), p(64, 48), p(28, 48)]],
  Q: [arc(50, 48, 32, 40, -90 * DEG, 270 * DEG, 28), [p(62, 68), p(84, 92)]],
  R: [[p(28, 92), p(28, 8), p(64, 8), p(80, 26), p(64, 48), p(28, 48)], [p(46, 48), p(80, 92)]],
  S: [
    [
      p(74, 24),
      p(58, 10),
      p(36, 14),
      p(28, 32),
      p(42, 46),
      p(62, 54),
      p(74, 70),
      p(60, 90),
      p(34, 86),
      p(24, 72),
    ],
  ],
  T: [[p(18, 10), p(82, 10)], [p(50, 10), p(50, 92)]],
  U: [[p(24, 8), p(24, 62), p(36, 88), p(64, 88), p(76, 62), p(76, 8)]],
  V: [[p(18, 8), p(50, 92), p(82, 8)]],
  W: [[p(12, 8), p(30, 92), p(50, 42), p(70, 92), p(88, 8)]],
  X: [[p(22, 8), p(78, 92)], [p(78, 8), p(22, 92)]],
  Y: [[p(20, 8), p(50, 48), p(80, 8)], [p(50, 48), p(50, 92)]],
  Z: [[p(22, 10), p(78, 10), p(22, 90), p(78, 90)]],
  "1": [[p(36, 26), p(52, 10), p(52, 90)], [p(34, 90), p(70, 90)]],
  "2": [[p(26, 30), p(38, 12), p(64, 12), p(76, 30), p(68, 48), p(26, 90), p(78, 90)]],
  "3": [
    [p(28, 22), p(46, 10), p(70, 18), p(66, 40), p(46, 48)],
    [p(46, 48), p(72, 56), p(74, 78), p(52, 92), p(28, 80)],
  ],
  "4": [[p(64, 10), p(24, 62), p(80, 62)], [p(64, 36), p(64, 92)]],
  "5": [[p(72, 12), p(32, 12), p(28, 46), p(52, 40), p(74, 54), p(70, 80), p(46, 92), p(26, 80)]],
  "6": [[p(68, 14), p(40, 28), p(28, 58), p(36, 84), p(60, 90), p(76, 72), p(66, 52), p(40, 50), p(30, 64)]],
  "7": [[p(22, 12), p(78, 12), p(42, 92)]],
  "8": [
    arc(50, 30, 22, 20, -90 * DEG, 270 * DEG, 20),
    arc(50, 70, 26, 22, -90 * DEG, 270 * DEG, 22),
  ],
  "9": [[p(70, 46), p(52, 54), p(32, 42), p(36, 18), p(60, 10), p(76, 28), p(70, 58), p(52, 90)]],
  "10": [
    [p(22, 26), p(34, 10), p(34, 90)],
    arc(68, 50, 18, 40, -90 * DEG, 270 * DEG, 24),
  ],
};

// Fix C: a single open curve from upper right, around the left, to lower right.
GLYPHS.C = [arc(52, 50, 34, 42, -50 * DEG, -310 * DEG, 28)];

export const TRACE_KEYS = [
  ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""),
  ..."123456789".split(""),
  "10",
];

export function glyphFor(key: string): Glyph {
  const g = GLYPHS[key];
  if (!g) throw new Error(`Unknown glyph ${key}`);
  return g;
}

export function dist(a: Pt, b: Pt): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function polylineLength(points: readonly Pt[]): number {
  let len = 0;
  for (let i = 1; i < points.length; i++) len += dist(points[i - 1]!, points[i]!);
  return len;
}

export function sampleStroke(points: readonly Pt[], step: number): Pt[] {
  if (points.length === 0) return [];
  const out: Pt[] = [{ ...points[0]! }];
  let carry = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const seg = dist(a, b);
    if (seg === 0) continue;
    let d = step - carry;
    while (d <= seg) {
      const t = d / seg;
      out.push(p(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t));
      d += step;
    }
    carry = seg - (d - step);
  }
  const last = points[points.length - 1]!;
  if (dist(out[out.length - 1]!, last) > step * 0.4) out.push({ ...last });
  return out;
}

export function sampleGlyph(glyph: Glyph, step = 3): Pt[] {
  return glyph.flatMap((stroke) => sampleStroke(stroke, step));
}

/** Insert points along drawn segments so a fast swipe still covers the path. */
export function densify(points: readonly Pt[], step = 2): Pt[] {
  if (points.length <= 1) return points.map((pt) => ({ ...pt }));
  return sampleStroke(points, step);
}

export function pathCoverage(samples: readonly Pt[], drawn: readonly Pt[], radius: number): number {
  if (samples.length === 0) return 0;
  if (drawn.length === 0) return 0;
  let hit = 0;
  for (const s of samples) {
    if (drawn.some((d) => dist(s, d) <= radius)) hit++;
  }
  return hit / samples.length;
}

export function drawnLength(points: readonly Pt[]): number {
  return polylineLength(points);
}

export interface TraceCheck {
  coverage: number;
  complete: boolean;
}

export const TRACE_RADIUS = 9;
export const TRACE_COVERAGE = 0.72;
export const TRACE_MIN_LENGTH = 28;

export function checkTrace(samples: readonly Pt[], drawn: readonly Pt[]): TraceCheck {
  const dense = densify(drawn, 2);
  const coverage = pathCoverage(samples, dense, TRACE_RADIUS);
  const complete = coverage >= TRACE_COVERAGE && drawnLength(dense) >= TRACE_MIN_LENGTH;
  return { coverage, complete };
}

export function tracePraise(key: string): string {
  const spoken = key === "10" ? "10" : key;
  return `Great job tracing ${spoken}!`;
}

export function nextKey(key: string, dir: 1 | -1): string {
  const i = TRACE_KEYS.indexOf(key);
  const n = TRACE_KEYS.length;
  const idx = i < 0 ? 0 : (i + dir + n) % n;
  return TRACE_KEYS[idx]!;
}

/** Point along the glyph at progress 0..1, used by the animated star guide. */
export function pointAlongGlyph(glyph: Glyph, t: number): Pt {
  const samples = sampleGlyph(glyph, 2);
  if (samples.length === 0) return p(50, 50);
  const clamped = Math.max(0, Math.min(1, t));
  const i = Math.min(samples.length - 1, Math.floor(clamped * (samples.length - 1)));
  return samples[i]!;
}
