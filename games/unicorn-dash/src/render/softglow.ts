import { type C, oval } from "./art";

// Cache soft radial gradients to avoid repeatedly shading large nebulae.
const cache = new Map<string, HTMLCanvasElement>();
export function softGlow(c: C, x: number, y: number, r: number, color: string) {
  let sprite = cache.get(color);
  if (!sprite) {
    sprite = document.createElement("canvas");
    sprite.width = sprite.height = 128;
    const b = sprite.getContext("2d")!;
    const g = b.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    oval(b, 64, 64, 64, 64, g);
    cache.set(color, sprite);
  }
  c.drawImage(sprite, x - r, y - r, r * 2, r * 2);
}
