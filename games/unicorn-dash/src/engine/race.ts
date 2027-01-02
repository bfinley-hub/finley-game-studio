import { styles, type UnicornStyleId } from "../data/config";
import type { Run } from "./types";

export const levels = [
  {
    id: 1,
    name: "Cupcake Land",
    icon: "🧁",
    seconds: 38,
    start: 1,
    boost: 0.14,
  },
  {
    id: 2,
    name: "Rainbow Cloud Kingdom",
    icon: "🌈",
    seconds: 48,
    start: 1.2,
    boost: 0.2,
  },
  {
    id: 3,
    name: "Outer Space",
    icon: "🪐",
    seconds: 54,
    start: 1.55,
    boost: 0.32,
  },
  {
    id: 4,
    name: "Candy Galaxy",
    icon: "🍭",
    seconds: 60,
    start: 2,
    boost: 0.4,
  },
] as const;
export type Level = (typeof levels)[number];
export interface Result {
  place: number;
  stars: number;
}
export function createRace(level: Level, player: UnicornStyleId) {
  const rivals = (Object.keys(styles) as UnicornStyleId[])
    .filter((id) => id !== player)
    .map((id) => ({ id, distance: 0 }));
  return {
    level,
    player,
    rivals,
    distance: 0,
    finish: level.seconds * 100,
    result: undefined as Result | undefined,
  };
}
export type Race = ReturnType<typeof createRace>;
export function awards(place: number, fairies: number, stars: number): Result {
  const gems = fairies + 3 * stars;
  return {
    place,
    stars:
      1 + Number(gems >= 10 || place === 1) + Number(gems >= 25 && place <= 2),
  };
}
export function progress(race: Race) {
  return [race, ...race.rivals].map((v) =>
    Math.min(1, v.distance / race.finish),
  );
}

// Course metres are independent of the stretching platforms. Cap the pace
// bonus so even sustained warp speed leaves time to enjoy every race.
export function advanceRace(r: Run, race: Race, dt: number) {
  const kid = r.mode === "little-kid";
  const gain = r.speedMultiplier - race.level.start;
  const pace = 100 + Math.min(9, gain * 5) + (r.dash ? 10 : 0);
  const remaining = race.finish - race.distance;
  const step = Math.min(dt, remaining / pace);
  for (const [i, other] of race.rivals.entries()) {
    const gap = other.distance - race.distance;
    const target =
      (kid ? 102 : 107) - i * 3 + Math.cos(r.elapsed * 1.4 + i * 3) * 5;
    // Keep the pack together but let the last sprint decide close races.
    const pull = remaining > 300 ? gap * 0.18 : 0;
    other.distance = Math.min(
      race.finish,
      other.distance + (target - pull) * step,
    );
  }
  race.distance = Math.min(race.finish, race.distance + pace * step);
  if (race.distance >= race.finish) {
    const place =
      1 + race.rivals.filter((o) => o.distance >= race.finish).length;
    race.result = awards(place, r.fairies, r.stars);
    r.phase = "finished";
    r.events.push({ kind: "finish", x: r.x, y: r.y - 80 });
  }
}
