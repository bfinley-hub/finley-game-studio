import { describe, expect, it } from "vitest";
import { ANIMALS, animalPhrase } from "../src/data/animals";
import { SHAPE_ITEMS, shapeLabel } from "../src/data/shapes";
import { countWord } from "../src/data/friends";
import {
  choiceCountForRound,
  choicesAreUnique,
  makeColorRound,
  roundHasTarget,
  tapColor,
} from "../src/engine/colors";
import {
  friendPositions,
  makeCountRound,
  maxForRange,
  tapFriend,
  totalForRound,
} from "../src/engine/count";
import { allRevealedOnce, doorCountForViewport, makePeekRound, tapDoor } from "../src/engine/peekaboo";
import { mulberry32 } from "../src/engine/rng";
import { loadSave, writeSave, DEFAULT_SAVE } from "../src/engine/save";
import { addStickers, isStickerMilestone } from "../src/engine/stickers";
import { Speaker, speechAvailable } from "../src/audio/speech";

describe("colors and shapes", () => {
  it("has the six toddler color-shape pairs", () => {
    expect(SHAPE_ITEMS.map(shapeLabel)).toEqual([
      "Red Circle",
      "Blue Star",
      "Yellow Triangle",
      "Green Square",
      "Purple Heart",
      "Orange Diamond",
    ]);
  });

  it("starts with 3 choices and grows to 4", () => {
    expect(choiceCountForRound(0)).toBe(3);
    expect(choiceCountForRound(2)).toBe(3);
    expect(choiceCountForRound(3)).toBe(4);
    const early = makeColorRound(mulberry32(1), 0);
    const later = makeColorRound(mulberry32(2), 5);
    expect(early.choices).toHaveLength(3);
    expect(later.choices).toHaveLength(4);
  });

  it("always includes the spoken target exactly once", () => {
    for (let seed = 1; seed < 40; seed++) {
      const round = makeColorRound(mulberry32(seed), seed % 6);
      expect(roundHasTarget(round)).toBe(true);
      expect(choicesAreUnique(round)).toBe(true);
      expect(round.prompt).toBe(`Tap the ${shapeLabel(round.target)}!`);
      expect(round.solved).toBe(false);
    }
  });

  it("avoids repeating the previous target when possible", () => {
    const first = makeColorRound(mulberry32(7), 1);
    for (let seed = 1; seed < 20; seed++) {
      const next = makeColorRound(mulberry32(seed), 2, first.target.id);
      expect(next.target.id).not.toBe(first.target.id);
    }
  });

  it("celebrates the matching tap and never fails a different tap", () => {
    const round = makeColorRound(mulberry32(3), 4);
    const wrong = round.choices.find((c) => c.id !== round.target.id)!;
    const gentle = tapColor(round, wrong.id);
    expect(gentle.result.kind).toBe("gentle");
    expect(gentle.round.solved).toBe(false);
    expect(gentle.result.speech).toBe(`That's a ${shapeLabel(wrong)}!`);
    expect(gentle.result.speech.toLowerCase()).not.toMatch(/wrong|no|buzz|try again/);

    const again = tapColor(gentle.round, wrong.id);
    expect(again.result.kind).toBe("gentle");
    expect(again.round.solved).toBe(false);

    const win = tapColor(again.round, round.target.id);
    expect(win.result.kind).toBe("correct");
    expect(win.round.solved).toBe(true);
    expect(win.result.speech).toBe(`Yay! ${shapeLabel(round.target)}!`);
  });
});

describe("count the friends", () => {
  it("keeps totals inside the chosen range", () => {
    for (let i = 0; i < 30; i++) {
      const small = totalForRound("1-5", i, mulberry32(i + 3));
      const big = totalForRound("1-10", i, mulberry32(i + 9));
      expect(small).toBeGreaterThanOrEqual(1);
      expect(small).toBeLessThanOrEqual(5);
      expect(big).toBeGreaterThanOrEqual(1);
      expect(big).toBeLessThanOrEqual(10);
    }
    expect(maxForRange("1-5")).toBe(5);
    expect(maxForRange("1-10")).toBe(10);
  });

  it("starts small before opening up", () => {
    for (let seed = 1; seed < 15; seed++) {
      expect(totalForRound("1-5", 0, mulberry32(seed))).toBeLessThanOrEqual(3);
    }
  });

  it("counts each friend once, in order, and finishes with all counted", () => {
    let round = makeCountRound("1-5", 0, mulberry32(4), 3);
    expect(round.friends).toHaveLength(3);
    expect(round.complete).toBe(false);
    const ids = round.friends.map((f) => f.id);
    const first = tapFriend(round, ids[1]!);
    expect(first.result).toMatchObject({ kind: "counted", order: 1, word: "One", complete: false });
    round = first.round;
    const repeat = tapFriend(round, ids[1]!);
    expect(repeat.result.kind).toBe("again");
    expect(repeat.round.counted).toBe(1);
    round = tapFriend(round, ids[0]!).round;
    const last = tapFriend(round, ids[2]!);
    expect(last.result).toMatchObject({ kind: "counted", order: 3, word: "Three", complete: true });
    expect(last.round.complete).toBe(true);
    expect(last.round.friends.every((f) => f.counted)).toBe(true);
    expect(last.result.kind === "counted" && last.result.speech).toContain("You counted them all");
  });

  it("speaks number words from one to ten", () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(countWord)).toEqual([
      "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    ]);
  });

  it("places every friend on the meadow without stacking them", () => {
    for (const total of [1, 2, 3, 5, 6, 8, 10]) {
      const spots = friendPositions(total);
      expect(spots).toHaveLength(total);
      for (const s of spots) {
        expect(s.x).toBeGreaterThan(0);
        expect(s.x).toBeLessThan(100);
        expect(s.y).toBeGreaterThan(0);
        expect(s.y).toBeLessThan(100);
      }
      for (let i = 0; i < spots.length; i++) {
        for (let j = i + 1; j < spots.length; j++) {
          const d = Math.hypot(spots[i]!.x - spots[j]!.x, spots[i]!.y - spots[j]!.y);
          expect(d).toBeGreaterThan(12);
        }
      }
    }
  });
});

describe("animal peek-a-boo", () => {
  it("includes all eight animals with a sound", () => {
    expect(ANIMALS.map((a) => a.id)).toEqual(["cow", "duck", "dog", "cat", "frog", "lion", "elephant", "pig"]);
    expect(animalPhrase(ANIMALS[0]!)).toBe("Cow! Moo!");
  });

  it("uses fewer doors on a phone", () => {
    expect(doorCountForViewport(390)).toBe(4);
    expect(doorCountForViewport(1280)).toBe(6);
  });

  it("reveals an animal, then hides it again, with no fail state", () => {
    let round = makePeekRound(mulberry32(5), 6);
    expect(round.doors).toHaveLength(6);
    expect(new Set(round.doors.map((d) => d.animal.id)).size).toBe(6);
    const id = round.doors[0]!.id;
    const open = tapDoor(round, id);
    expect(open.result.kind).toBe("reveal");
    if (open.result.kind === "reveal") {
      expect(open.result.firstTime).toBe(true);
      expect(open.result.speech).toBe(animalPhrase(open.result.animal));
    }
    round = open.round;
    expect(round.doors[0]!.open).toBe(true);
    const close = tapDoor(round, id);
    expect(close.result.kind).toBe("close");
    round = close.round;
    const reopen = tapDoor(round, id);
    expect(reopen.result.kind).toBe("reveal");
    if (reopen.result.kind === "reveal") expect(reopen.result.firstTime).toBe(false);
  });

  it("knows when every door has been peeked", () => {
    let round = makePeekRound(mulberry32(8), 4);
    expect(allRevealedOnce(round)).toBe(false);
    for (const d of round.doors) round = tapDoor(round, d.id).round;
    expect(allRevealedOnce(round)).toBe(true);
  });
});

describe("stickers and saves", () => {
  it("only adds stickers and never subtracts", () => {
    expect(addStickers(0)).toBe(1);
    expect(addStickers(4, 2)).toBe(6);
    expect(addStickers(3, -5)).toBe(3);
    expect(addStickers(Number.NaN)).toBe(1);
    expect(isStickerMilestone(10)).toBe(true);
    expect(isStickerMilestone(0)).toBe(false);
    expect(isStickerMilestone(7)).toBe(false);
  });

  it("round trips sticker progress and survives bad storage", () => {
    const memory = new Map<string, string>();
    const storage = {
      getItem: (k: string) => memory.get(k) ?? null,
      setItem: (k: string, v: string) => {
        memory.set(k, v);
      },
    };
    writeSave("little_stars_save_v1", { stickers: 12, sound: false }, storage);
    expect(loadSave("little_stars_save_v1", storage)).toEqual({ stickers: 12, sound: false });
    memory.set("little_stars_save_v1", "nope");
    expect(loadSave("little_stars_save_v1", storage)).toEqual(DEFAULT_SAVE);
    expect(loadSave("little_stars_save_v1", null)).toEqual(DEFAULT_SAVE);
    const blocked = {
      getItem() {
        throw new Error("blocked");
      },
      setItem() {
        throw new Error("blocked");
      },
    };
    expect(loadSave("little_stars_save_v1", blocked)).toEqual(DEFAULT_SAVE);
    expect(() => writeSave("little_stars_save_v1", { stickers: 1, sound: true }, blocked)).not.toThrow();
  });
});

describe("speech fallback", () => {
  it("does not throw when speechSynthesis is unavailable", () => {
    const speaker = new Speaker();
    const result = speaker.say("Tap the Blue Star!");
    expect(result.text).toBe("Tap the Blue Star!");
    expect(typeof result.spoken).toBe("boolean");
    expect(speechAvailable()).toBe(false);
    expect(speaker.repeat().text).toBe("Tap the Blue Star!");
    speaker.enabled = false;
    expect(speaker.say("Yay!").spoken).toBe(false);
  });
});
