import { type Disc, types } from "../data/config";
export function icon(path: string, size = 20) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
}
export const bag = `<svg width="36" height="32" viewBox="0 0 18 16" shape-rendering="crispEdges"><path fill="#fff1a9" d="M6 1h6v4h-1V2H7v3H6z"/><path fill="#b86b33" d="M1 5h16v10H1z"/><path fill="#ffba49" d="M2 5h14v9H2z"/><path fill="#ffdc78" d="M1 4h16v5H1z"/><path stroke="#713e37" d="M1 9h16"/><path fill="#fff4be" d="M8 8h2v3H8z"/></svg>`;
export const wheel = `<svg class="wheel" viewBox="0 0 100 100" aria-label="D beats S beats I beats C beats D">${["D", "S", "I", "C"].map((d, i) => `<g transform="rotate(${90 * i} 50 50)"><path stroke="#bbbada" stroke-width="3" fill="none" d="M39 19H61l-6 -5m6 5-6 5"/><circle class="${d}" cx="19" cy="19" r="16" fill="var(--color)"/><text x="19" y="25" transform="rotate(${-90 * i} 19 19)" font-size="18" font-weight="bold" text-anchor="middle">${d}</text></g>`).join("")}</svg>`;
export function face(type: Disc, index?: number) {
  const n = index ?? types.indexOf(type),
    size = index === undefined ? 2 : 4;
  return `<div class="face" style="background-image:url(./${size === 2 ? "starters" : "foes"}.png);background-size:${size * 100}%;background-position:${((n % size) * 100) / (size - 1)}% ${(Math.floor(n / size) * 100) / (size - 1)}%"></div>`;
}
export function skyline() {
  let seed = 57;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let buildings = "";
  for (let layer = 0; layer < 2; layer++) {
    for (let x = 0; x < 800;) {
      const w = 15 + Math.floor(random() * 34),
        h = Math.floor((40 + random() * 108) * (1 - layer * 0.38));
      const fill = layer ? "#0b0c20" : "#191936";
      buildings += `<path fill="${fill}" d="M${x} 180v-${h}h${w}v${h}zM${x + 6} ${180 - h}v-5h9v5zM${x + 8} ${180 - h}v-14h1v14z"/>`;
      for (let y = 185 - h; y < 180; y += 6)
        for (let j = x + 3; j < x + w - 3; j += 5)
          if (random() < 0.24)
            buildings += `<rect width="2" height="3" x="${j}" y="${y}" fill="${random() > 0.84 ? "#ffae70" : "#827ff7"}" opacity="${random() * 0.45 + 0.1}"/>`;
      x += w + 2;
    }
  }
  return `<svg viewBox="0 0 800 180" preserveAspectRatio="none" shape-rendering="crispEdges">${buildings}</svg>`;
}
