import { ANIMALS, HIDERS, animalPhrase, type Animal, type HiderKind } from "../data/animals";
import { shuffle, type Rng } from "./rng";

export interface PeekDoor {
  id: string;
  hider: HiderKind;
  animal: Animal;
  open: boolean;
  revealedOnce: boolean;
}

export interface PeekRound {
  doors: PeekDoor[];
}

export function doorCountForViewport(width: number): number {
  return width < 700 ? 4 : 6;
}

export function makePeekRound(rng: Rng, doorCount = 6): PeekRound {
  const count = Math.max(3, Math.min(ANIMALS.length, doorCount));
  const animals = shuffle(ANIMALS, rng).slice(0, count);
  const doors = animals.map((animal, i) => ({
    id: `door-${i}`,
    hider: HIDERS[i % HIDERS.length]!,
    animal,
    open: false,
    revealedOnce: false,
  }));
  return { doors };
}

export type PeekTapResult =
  | { kind: "reveal"; animal: Animal; speech: string; firstTime: boolean }
  | { kind: "close"; animal: Animal; speech: string }
  | { kind: "ignored" };

export function tapDoor(round: PeekRound, id: string): { round: PeekRound; result: PeekTapResult } {
  const door = round.doors.find((d) => d.id === id);
  if (!door) return { round, result: { kind: "ignored" } };
  if (door.open) {
    return {
      round: { doors: round.doors.map((d) => (d.id === id ? { ...d, open: false } : d)) },
      result: { kind: "close", animal: door.animal, speech: "Peek-a-boo!" },
    };
  }
  const firstTime = !door.revealedOnce;
  return {
    round: {
      doors: round.doors.map((d) => (d.id === id ? { ...d, open: true, revealedOnce: true } : d)),
    },
    result: { kind: "reveal", animal: door.animal, speech: animalPhrase(door.animal), firstTime },
  };
}

export function allRevealedOnce(round: PeekRound): boolean {
  return round.doors.length > 0 && round.doors.every((d) => d.revealedOnce);
}
