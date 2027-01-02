import { levels, type Race } from "./race";
export const biomeNames = levels.map((l) => l.name);
const duration = 18;
export function biomeAt(seconds: number, race?: Race) {
  const index = race ? race.level.id - 1 : Math.floor(seconds / duration) % 4;
  const since = race ? seconds : seconds % duration;
  const weights = biomeNames.map((_, i) => Number(index === i));
  if (!race && seconds >= duration - 2) {
    const next = (index + 1) % 4,
      prev = (index + 3) % 4;
    const t = Math.min(
      1,
      Math.max(0, (since < 2 ? 2 - since : since - duration + 2) / 4),
    );
    const mix = t * t * (3 - 2 * t);
    weights[index] = 1 - mix;
    weights[since < 2 ? prev : next] = mix;
  }
  return { index, weights, since, name: biomeNames[index] };
}
