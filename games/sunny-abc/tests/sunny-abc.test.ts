import { describe, expect, it } from "vitest";
import { ALPHABET, LETTERS, letterGentle, letterPraise, letterPrompt } from "../src/data/letters";
import { WORDS, isThreeLetterWord } from "../src/data/words";
import { makePopRound, popRoundIsValid, tapPop } from "../src/engine/pop";
import { mulberry32 } from "../src/engine/rng";
import { loadSave, writeSave, DEFAULT_SAVE } from "../src/engine/save";
import { addStickers } from "../src/engine/stickers";
import {
  GLYPHS,
  TRACE_KEYS,
  checkTrace,
  densify,
  glyphFor,
  nextKey,
  pathCoverage,
  sampleGlyph,
  tracePraise,
} from "../src/engine/trace";
import { makeWordRound, spokenWord, tapTile, wordRoundHasLetters } from "../src/engine/words";
import { Speaker, speechAvailable } from "../src/audio/speech";

describe("phonics data", () => {
  it("covers A through Z with a sound and picture word", () => {
    expect(ALPHABET.join("")).toBe("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
    expect(LETTERS).toHaveLength(26);
    for (const info of LETTERS) {
      expect(info.sound.length).toBeGreaterThan(0);
      expect(info.word.length).toBeGreaterThan(1);
      expect(info.icon.length).toBeGreaterThan(1);
    }
    const b = LETTERS.find((l) => l.letter === "B")!;
    expect(letterPrompt(b)).toBe("Find the letter B! B says buh, like Bear!");
    expect(letterPraise(b)).toContain("Yes! B!");
    expect(letterGentle(LETTERS[3]!, b)).toBe("That's D! Look for B!");
  });

  it("has at least 12 three-letter preschool words", () => {
    expect(WORDS.length).toBeGreaterThanOrEqual(12);
    expect(WORDS.map((w) => w.word)).toEqual([
      "CAT", "DOG", "SUN", "BUG", "HAT", "PIG", "BUS", "CUP", "BEE", "FOX", "BAT", "CAR",
    ]);
    for (const w of WORDS) expect(isThreeLetterWord(w.word)).toBe(true);
  });
});

describe("letter pop", () => {
  it("always offers 4 unique bubbles including the target", () => {
    for (let seed = 1; seed < 40; seed++) {
      const round = makePopRound(mulberry32(seed));
      expect(popRoundIsValid(round)).toBe(true);
      expect(round.solved).toBe(false);
    }
  });

  it("does not repeat the previous target", () => {
    const first = makePopRound(mulberry32(2));
    for (let seed = 1; seed < 25; seed++) {
      expect(makePopRound(mulberry32(seed), first.target.letter).target.letter).not.toBe(first.target.letter);
    }
  });

  it("celebrates the match and gently names a wrong letter without failing", () => {
    const round = makePopRound(mulberry32(9));
    const wrong = round.choices.find((c) => c.letter !== round.target.letter)!;
    const gentle = tapPop(round, wrong.letter);
    expect(gentle.result.kind).toBe("gentle");
    expect(gentle.round.solved).toBe(false);
    expect(gentle.result.speech).toBe(`That's ${wrong.letter}! Look for ${round.target.letter}!`);
    expect(gentle.result.speech.toLowerCase()).not.toMatch(/wrong|lose|fail/);
    const win = tapPop(gentle.round, round.target.letter);
    expect(win.result.kind).toBe("correct");
    expect(win.round.solved).toBe(true);
  });
});

describe("build-a-word", () => {
  it("includes every letter of the word among the tiles", () => {
    for (let seed = 1; seed < 30; seed++) {
      const round = makeWordRound(mulberry32(seed));
      expect(wordRoundHasLetters(round)).toBe(true);
      expect(round.tiles.length).toBe(5);
      expect(round.slots).toEqual([null, null, null]);
    }
  });

  it("snaps letters in order, sounds them out, and reads the word", () => {
    let round = makeWordRound(mulberry32(4));
    const word = round.info.word;
    for (let i = 0; i < 3; i++) {
      const need = word[i]!;
      const tile = round.tiles.find((t) => !t.used && t.letter === need)!;
      const step = tapTile(round, tile.id);
      expect(step.result.kind).toBe("placed");
      if (step.result.kind === "placed") {
        expect(step.result.letter).toBe(need);
        expect(step.result.speech).toContain(need);
        expect(step.result.complete).toBe(i === 2);
        if (i === 2) expect(step.result.wordSpeech).toContain(spokenWord(word));
      }
      round = step.round;
    }
    expect(round.complete).toBe(true);
    expect(round.slots.join("")).toBe(word);
  });

  it("gently redirects a wrong tile and leaves the slots unchanged", () => {
    const round = makeWordRound(mulberry32(6));
    const expected = round.info.word[0]!;
    const wrong = round.tiles.find((t) => t.letter !== expected)!;
    const miss = tapTile(round, wrong.id);
    expect(miss.result.kind).toBe("gentle");
    expect(miss.round.slots).toEqual([null, null, null]);
    expect(miss.round.nextIndex).toBe(0);
    expect(miss.result.speech).toBe(`That's ${wrong.letter}! Look for ${expected}!`);
    const again = tapTile(miss.round, wrong.id);
    expect(again.result.kind).toBe("gentle");
    expect(again.round.complete).toBe(false);
  });

  it("handles double letters such as BEE", () => {
    let found = false;
    for (let seed = 1; seed < 200 && !found; seed++) {
      let round = makeWordRound(mulberry32(seed));
      if (round.info.word !== "BEE") continue;
      found = true;
      for (const need of ["B", "E", "E"]) {
        const tile = round.tiles.find((t) => !t.used && t.letter === need)!;
        const step = tapTile(round, tile.id);
        expect(step.result.kind).toBe("placed");
        round = step.round;
      }
      expect(round.complete).toBe(true);
    }
    expect(found).toBe(true);
  });
});

describe("rainbow trace coverage", () => {
  it("defines every letter A-Z and numbers 1-10", () => {
    expect(TRACE_KEYS).toHaveLength(36);
    for (const key of TRACE_KEYS) {
      expect(GLYPHS[key]?.length).toBeGreaterThan(0);
      expect(sampleGlyph(glyphFor(key)).length).toBeGreaterThan(8);
    }
  });

  it("reports full coverage when the drawing follows the glyph", () => {
    for (const key of ["A", "B", "C", "O", "S", "8", "10"]) {
      const samples = sampleGlyph(glyphFor(key), 3);
      const drawn = sampleGlyph(glyphFor(key), 2);
      const check = checkTrace(samples, drawn);
      expect(check.coverage).toBeGreaterThan(0.95);
      expect(check.complete).toBe(true);
    }
  });

  it("does not complete from a tiny tap or an empty board", () => {
    const samples = sampleGlyph(glyphFor("A"), 3);
    expect(checkTrace(samples, []).complete).toBe(false);
    expect(checkTrace(samples, [{ x: 50, y: 8 }]).complete).toBe(false);
    expect(pathCoverage(samples, [], 9)).toBe(0);
  });

  it("does not complete when the drawing misses most of the letter", () => {
    const samples = sampleGlyph(glyphFor("L"), 3);
    const drawn = [{ x: 10, y: 8 }, { x: 90, y: 8 }, { x: 90, y: 16 }];
    const check = checkTrace(samples, drawn);
    expect(check.coverage).toBeLessThan(0.72);
    expect(check.complete).toBe(false);
  });

  it("fills gaps along fast strokes", () => {
    const dense = densify([{ x: 0, y: 0 }, { x: 40, y: 0 }], 2);
    expect(dense.length).toBeGreaterThan(10);
  });

  it("cycles the picker and praises the traced glyph", () => {
    expect(nextKey("A", 1)).toBe("B");
    expect(nextKey("A", -1)).toBe("10");
    expect(nextKey("Z", 1)).toBe("1");
    expect(nextKey("10", 1)).toBe("A");
    expect(tracePraise("A")).toBe("Great job tracing A!");
    expect(tracePraise("10")).toBe("Great job tracing 10!");
  });
});

describe("stickers, saves, speech", () => {
  it("never removes stickers", () => {
    expect(addStickers(2, 2)).toBe(4);
    expect(addStickers(5, -3)).toBe(5);
  });

  it("persists stars and ignores corrupt saves", () => {
    const memory = new Map<string, string>();
    const storage = {
      getItem: (k: string) => memory.get(k) ?? null,
      setItem: (k: string, v: string) => {
        memory.set(k, v);
      },
    };
    writeSave("sunny_abc_save_v1", { stickers: 8, sound: true }, storage);
    expect(loadSave("sunny_abc_save_v1", storage)).toEqual({ stickers: 8, sound: true });
    memory.set("sunny_abc_save_v1", "{");
    expect(loadSave("sunny_abc_save_v1", storage)).toEqual(DEFAULT_SAVE);
  });

  it("falls back quietly when speech is unavailable", () => {
    const speaker = new Speaker();
    expect(speechAvailable()).toBe(false);
    expect(speaker.say("Find the letter B!").spoken).toBe(false);
    expect(speaker.repeat().text).toBe("Find the letter B!");
  });
});
