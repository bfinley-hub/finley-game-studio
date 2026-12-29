export type C = CanvasRenderingContext2D;
export type Ink = string | CanvasGradient;
const paths = new Map<string, Path2D>();
export function path(c: C, d: string, fill: Ink, line?: Ink, w = 2) {
  let p = paths.get(d);
  if (!p) {
    p = new Path2D(d);
    paths.set(d, p);
  }
  c.fillStyle = fill;
  c.fill(p);
  if (line) {
    c.strokeStyle = line;
    c.lineWidth = w;
    c.stroke(p);
  }
}
export function oval(
  c: C,
  x: number,
  y: number,
  a: number,
  b: number,
  color: Ink,
  angle = 0,
) {
  c.beginPath();
  c.ellipse(x, y, a, b, angle, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}
export function gradient(c: C, y: number, end: number, ...colors: string[]) {
  const g = c.createLinearGradient(0, y, 0, end);
  colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
  return g;
}
export function glow(c: C, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + "00");
  oval(c, x, y, r, r, g);
}
const sparkle = new Path2D(
  "M0 -1Q.08 -.08 .76 0Q.08 .08 0 1Q-.08 .08 -.76 0Q-.08 -.08 0 -1",
);
export function shine(c: C, x: number, y: number, r: number, color = "#fff") {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  c.fillStyle = color;
  c.fill(sparkle);
  c.restore();
}
