export interface WordInfo {
  word: string;
  icon: string;
}

export const WORDS: readonly WordInfo[] = [
  { word: "CAT", icon: "cat" },
  { word: "DOG", icon: "dog" },
  { word: "SUN", icon: "sun" },
  { word: "BUG", icon: "bug" },
  { word: "HAT", icon: "hat" },
  { word: "PIG", icon: "pig" },
  { word: "BUS", icon: "bus" },
  { word: "CUP", icon: "cup" },
  { word: "BEE", icon: "bee" },
  { word: "FOX", icon: "fox" },
  { word: "BAT", icon: "bat" },
  { word: "CAR", icon: "car" },
];

export function isThreeLetterWord(word: string): boolean {
  return /^[A-Z]{3}$/.test(word);
}
