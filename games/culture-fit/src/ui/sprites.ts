import { SPECIES } from "../data/roster.ts";

export function portraitStyle(sheet: "starters" | "foes", col: number, row: number): string {
  const cols = sheet === "starters" ? 2 : 4;
  const rows = sheet === "starters" ? 2 : 4;
  const posX = cols > 1 ? (col / (cols - 1)) * 100 : 0;
  const posY = rows > 1 ? (row / (rows - 1)) * 100 : 0;
  const src = sheet === "starters" ? "./starters.png" : "./foes.png";
  return `background-image:url('${src}');background-size:${cols * 100}% ${rows * 100}%;background-position:${posX}% ${posY}%;`;
}

export function speciesPortraitStyle(speciesId: string): string {
  const sp = SPECIES[speciesId];
  if (!sp) return "";
  return portraitStyle(sp.spriteSheet, sp.spriteCol, sp.spriteRow);
}
