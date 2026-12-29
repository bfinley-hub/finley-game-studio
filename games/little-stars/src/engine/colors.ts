import { SHAPE_ITEMS, shapeLabel, type ShapeItem } from "../data/shapes";
import { pick, shuffle, type Rng } from "./rng";

export interface ColorRound {
  target: ShapeItem;
  choices: ShapeItem[];
  prompt: string;
  solved: boolean;
}

export type ColorTapResult =
  | { kind: "correct"; item: ShapeItem; speech: string; praise: string }
  | { kind: "gentle"; item: ShapeItem; speech: string }
  | { kind: "ignored"; item: ShapeItem; speech: string };

/** 3 choices early, 4 once the toddler has a few wins. */
export function choiceCountForRound(roundIndex: number): number {
  return roundIndex < 3 ? 3 : 4;
}

export function makeColorRound(rng: Rng, roundIndex: number, previousTargetId?: string): ColorRound {
  const count = choiceCountForRound(roundIndex);
  const pool = SHAPE_ITEMS.filter((s) => s.id !== previousTargetId);
  const target = pick(pool.length ? pool : SHAPE_ITEMS, rng);
  const others = shuffle(
    SHAPE_ITEMS.filter((s) => s.id !== target.id),
    rng,
  ).slice(0, count - 1);
  const choices = shuffle([target, ...others], rng);
  return {
    target,
    choices,
    prompt: `Tap the ${shapeLabel(target)}!`,
    solved: false,
  };
}

export function tapColor(round: ColorRound, id: string): { round: ColorRound; result: ColorTapResult } {
  const item = round.choices.find((c) => c.id === id);
  if (!item) {
    return { round, result: { kind: "ignored", item: round.target, speech: round.prompt } };
  }
  if (round.solved) {
    return { round, result: { kind: "ignored", item, speech: shapeLabel(item) } };
  }
  if (item.id === round.target.id) {
    const label = shapeLabel(item);
    return {
      round: { ...round, solved: true },
      result: { kind: "correct", item, speech: `Yay! ${label}!`, praise: `Yay! ${label}!` },
    };
  }
  return {
    round,
    result: { kind: "gentle", item, speech: `That's a ${shapeLabel(item)}!` },
  };
}

export function roundHasTarget(round: ColorRound): boolean {
  return round.choices.some((c) => c.id === round.target.id);
}

export function choicesAreUnique(round: ColorRound): boolean {
  return new Set(round.choices.map((c) => c.id)).size === round.choices.length;
}
