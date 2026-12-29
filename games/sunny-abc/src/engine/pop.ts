import { LETTERS, letterGentle, letterInfo, letterPraise, letterPrompt, type LetterInfo } from "../data/letters";
import { pick, shuffle, type Rng } from "./rng";

export interface PopRound {
  target: LetterInfo;
  choices: LetterInfo[];
  prompt: string;
  solved: boolean;
}

export type PopTap =
  | { kind: "correct"; letter: LetterInfo; speech: string }
  | { kind: "gentle"; letter: LetterInfo; speech: string }
  | { kind: "ignored"; speech: string };

export function makePopRound(rng: Rng, previous?: string): PopRound {
  const pool = LETTERS.filter((l) => l.letter !== previous);
  const target = pick(pool, rng);
  const others = shuffle(
    LETTERS.filter((l) => l.letter !== target.letter),
    rng,
  ).slice(0, 3);
  return {
    target,
    choices: shuffle([target, ...others], rng),
    prompt: letterPrompt(target),
    solved: false,
  };
}

export function tapPop(round: PopRound, letter: string): { round: PopRound; result: PopTap } {
  const info = round.choices.find((c) => c.letter === letter.toUpperCase());
  if (!info) return { round, result: { kind: "ignored", speech: round.prompt } };
  if (round.solved) return { round, result: { kind: "ignored", speech: info.letter } };
  if (info.letter === round.target.letter) {
    return {
      round: { ...round, solved: true },
      result: { kind: "correct", letter: info, speech: letterPraise(info) },
    };
  }
  return {
    round,
    result: { kind: "gentle", letter: info, speech: letterGentle(info, round.target) },
  };
}

export function popRoundIsValid(round: PopRound): boolean {
  const letters = round.choices.map((c) => c.letter);
  return (
    round.choices.length === 4 &&
    new Set(letters).size === 4 &&
    letters.includes(round.target.letter) &&
    letterInfo(round.target.letter) !== undefined
  );
}
