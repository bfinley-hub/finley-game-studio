import { SPECIES } from "../data/roster.ts";
import type { BattleContext } from "../types.ts";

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

/** Clean transparent alpha-keyed PNG battle sprite for any character cell */
export function spriteUrl(sheet: "starters" | "foes", col: number, row: number): string {
  return `./sprites/${sheet}_${col}_${row}.png`;
}

export function speciesSpriteUrl(speciesId: string): string {
  const sp = SPECIES[speciesId];
  if (!sp) return "./sprites/starters_0_0.png";
  return spriteUrl(sp.spriteSheet, sp.spriteCol, sp.spriteRow);
}

/** Themed 16-bit GBA pixel-art battle backdrop matching location / progression */
export function battleBackdropUrl(battle: BattleContext): string {
  if (battle.gymId === "rick") return "./bg/bg-liquor.jpg";
  if (battle.kind === "elite_four" || battle.kind === "f500") return "./bg/bg-penthouse.jpg";
  if (battle.gymId === "freshmart" || battle.gymId === "boiler" || battle.gymId === "apex") {
    return "./bg/bg-office.jpg";
  }
  return "./bg/bg-street.jpg";
}
