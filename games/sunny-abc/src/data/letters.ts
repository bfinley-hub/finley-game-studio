export interface LetterInfo {
  letter: string;
  sound: string;
  word: string;
  icon: string;
}

export const LETTERS: readonly LetterInfo[] = [
  { letter: "A", sound: "ah", word: "Apple", icon: "apple" },
  { letter: "B", sound: "buh", word: "Bear", icon: "bear" },
  { letter: "C", sound: "kuh", word: "Cat", icon: "cat" },
  { letter: "D", sound: "duh", word: "Dog", icon: "dog" },
  { letter: "E", sound: "eh", word: "Egg", icon: "egg" },
  { letter: "F", sound: "fff", word: "Fish", icon: "fish" },
  { letter: "G", sound: "guh", word: "Goat", icon: "goat" },
  { letter: "H", sound: "huh", word: "Hat", icon: "hat" },
  { letter: "I", sound: "ih", word: "Igloo", icon: "igloo" },
  { letter: "J", sound: "juh", word: "Jam", icon: "jam" },
  { letter: "K", sound: "kuh", word: "Kite", icon: "kite" },
  { letter: "L", sound: "lll", word: "Lion", icon: "lion" },
  { letter: "M", sound: "mmm", word: "Moon", icon: "moon" },
  { letter: "N", sound: "nnn", word: "Nest", icon: "nest" },
  { letter: "O", sound: "ah", word: "Octopus", icon: "octopus" },
  { letter: "P", sound: "puh", word: "Pig", icon: "pig" },
  { letter: "Q", sound: "kwuh", word: "Queen", icon: "queen" },
  { letter: "R", sound: "rrr", word: "Rainbow", icon: "rainbow" },
  { letter: "S", sound: "sss", word: "Sun", icon: "sun" },
  { letter: "T", sound: "tuh", word: "Turtle", icon: "turtle" },
  { letter: "U", sound: "uh", word: "Umbrella", icon: "umbrella" },
  { letter: "V", sound: "vvv", word: "Van", icon: "van" },
  { letter: "W", sound: "wuh", word: "Whale", icon: "whale" },
  { letter: "X", sound: "ks", word: "Fox", icon: "fox" },
  { letter: "Y", sound: "yuh", word: "Yo-yo", icon: "yoyo" },
  { letter: "Z", sound: "zzz", word: "Zebra", icon: "zebra" },
];

export const ALPHABET = LETTERS.map((l) => l.letter);

export function letterInfo(letter: string): LetterInfo | undefined {
  return LETTERS.find((l) => l.letter === letter.toUpperCase());
}

export function letterPrompt(info: LetterInfo): string {
  return `Find the letter ${info.letter}! ${info.letter} says ${info.sound}, like ${info.word}!`;
}

export function letterPraise(info: LetterInfo): string {
  return `Yes! ${info.letter}! ${info.letter} says ${info.sound}, like ${info.word}!`;
}

export function letterGentle(tapped: LetterInfo, target: LetterInfo): string {
  return `That's ${tapped.letter}! Look for ${target.letter}!`;
}
