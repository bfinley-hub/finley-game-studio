import { letterInfo } from "../data/letters";
import { WORDS, type WordInfo } from "../data/words";
import { pick, shuffle, type Rng } from "./rng";

export interface WordRound {
  info: WordInfo;
  slots: (string | null)[];
  tiles: { id: string; letter: string; used: boolean }[];
  nextIndex: number;
  complete: boolean;
}

export type WordTap =
  | { kind: "placed"; letter: string; speech: string; complete: boolean; wordSpeech: string | null }
  | { kind: "gentle"; letter: string; speech: string }
  | { kind: "ignored"; speech: string };

const DISTRACTORS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export function makeWordRound(rng: Rng, previous?: string): WordRound {
  const pool = WORDS.filter((w) => w.word !== previous);
  const info = pick(pool.length ? pool : WORDS, rng);
  const needed = info.word.split("");
  const extras: string[] = [];
  const blocked = new Set(needed);
  const candidates = shuffle(
    DISTRACTORS.filter((l) => !blocked.has(l)),
    rng,
  );
  extras.push(candidates[0]!, candidates[1]!);
  const letters = shuffle([...needed, ...extras], rng);
  return {
    info,
    slots: [null, null, null],
    tiles: letters.map((letter, i) => ({ id: `tile-${i}`, letter, used: false })),
    nextIndex: 0,
    complete: false,
  };
}

export function tapTile(round: WordRound, tileId: string): { round: WordRound; result: WordTap } {
  const tile = round.tiles.find((t) => t.id === tileId);
  if (!tile || tile.used || round.complete) {
    return { round, result: { kind: "ignored", speech: "" } };
  }
  const expected = round.info.word[round.nextIndex]!;
  if (tile.letter !== expected) {
    return {
      round,
      result: {
        kind: "gentle",
        letter: tile.letter,
        speech: `That's ${tile.letter}! Look for ${expected}!`,
      },
    };
  }
  const slots = round.slots.slice();
  slots[round.nextIndex] = tile.letter;
  const nextIndex = round.nextIndex + 1;
  const complete = nextIndex >= round.info.word.length;
  const info = letterInfo(tile.letter);
  const sound = info ? `${tile.letter} says ${info.sound}!` : `${tile.letter}!`;
  return {
    round: {
      ...round,
      slots,
      tiles: round.tiles.map((t) => (t.id === tileId ? { ...t, used: true } : t)),
      nextIndex,
      complete,
    },
    result: {
      kind: "placed",
      letter: tile.letter,
      speech: sound,
      complete,
      wordSpeech: complete ? `${round.info.word}! ${spokenWord(round.info.word)}` : null,
    },
  };
}

export function spokenWord(word: string): string {
  return word.charAt(0) + word.slice(1).toLowerCase();
}

export function wordRoundHasLetters(round: WordRound): boolean {
  const available = round.tiles.map((t) => t.letter);
  const need = round.info.word.split("");
  const counts = new Map<string, number>();
  for (const l of available) counts.set(l, (counts.get(l) ?? 0) + 1);
  for (const l of need) {
    const n = counts.get(l) ?? 0;
    if (n <= 0) return false;
    counts.set(l, n - 1);
  }
  return round.info.word.length === 3 && round.slots.length === 3;
}
