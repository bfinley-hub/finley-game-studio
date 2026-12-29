import { FRIEND_KINDS, countWord, type FriendKind } from "../data/friends";
import { pick, type Rng } from "./rng";

export type CountRange = "1-5" | "1-10";

export interface CountFriend {
  id: string;
  kind: FriendKind;
  counted: boolean;
  order: number | null;
}

export interface CountRound {
  range: CountRange;
  total: number;
  friends: CountFriend[];
  counted: number;
  complete: boolean;
  kind: FriendKind;
}

export function maxForRange(range: CountRange): number {
  return range === "1-5" ? 5 : 10;
}

export function minForRange(_range: CountRange): number {
  return 1;
}

/**
 * Early rounds stay small. roundIndex is how many counting rounds have been played.
 * 1–5: starts at 1–3, then opens up to 5.
 * 1–10: starts around 4–6, then can reach 10.
 */
export function totalForRound(range: CountRange, roundIndex: number, rng: Rng): number {
  const max = maxForRange(range);
  let cap: number;
  if (range === "1-5") {
    cap = roundIndex < 2 ? 3 : roundIndex < 4 ? 4 : 5;
  } else {
    cap = roundIndex < 2 ? 6 : roundIndex < 4 ? 8 : 10;
  }
  cap = Math.min(max, Math.max(1, cap));
  const floor = range === "1-10" && roundIndex >= 2 ? 3 : 1;
  const span = cap - floor + 1;
  return floor + Math.floor(rng() * span);
}

export function makeCountRound(range: CountRange, roundIndex: number, rng: Rng, forcedTotal?: number): CountRound {
  const total = forcedTotal ?? totalForRound(range, roundIndex, rng);
  const clamped = Math.max(1, Math.min(maxForRange(range), total));
  const kind = pick(FRIEND_KINDS, rng).kind;
  const friends: CountFriend[] = Array.from({ length: clamped }, (_, i) => ({
    id: `friend-${i}`,
    kind,
    counted: false,
    order: null,
  }));
  return { range, total: clamped, friends, counted: 0, complete: false, kind };
}

export type CountTapResult =
  | { kind: "counted"; order: number; word: string; speech: string; complete: boolean }
  | { kind: "again"; order: number; word: string; speech: string }
  | { kind: "ignored" };

export function tapFriend(round: CountRound, id: string): { round: CountRound; result: CountTapResult } {
  const idx = round.friends.findIndex((f) => f.id === id);
  if (idx < 0) return { round, result: { kind: "ignored" } };
  const friend = round.friends[idx]!;
  if (friend.counted && friend.order !== null) {
    const word = countWord(friend.order);
    return { round, result: { kind: "again", order: friend.order, word, speech: `${word}!` } };
  }
  if (round.complete) return { round, result: { kind: "ignored" } };
  const order = round.counted + 1;
  const friends = round.friends.map((f, i) => (i === idx ? { ...f, counted: true, order } : f));
  const complete = order >= round.total;
  const word = countWord(order);
  return {
    round: { ...round, friends, counted: order, complete },
    result: {
      kind: "counted",
      order,
      word,
      speech: complete ? `${word}! You counted them all!` : `${word}!`,
      complete,
    },
  };
}

/** Positions on the meadow, percentages, kept apart so big fingers can hit one friend. */
export function friendPositions(total: number): { x: number; y: number }[] {
  const cols = total <= 3 ? total : total <= 6 ? 3 : total <= 8 ? 4 : 5;
  const rows = Math.ceil(total / cols);
  const spots: { x: number; y: number }[] = [];
  for (let i = 0; i < total; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const inRow = Math.min(cols, total - row * cols);
    const x = ((col + 1) / (inRow + 1)) * 100;
    const y = ((row + 1) / (rows + 1)) * 100;
    spots.push({ x, y });
  }
  return spots;
}
