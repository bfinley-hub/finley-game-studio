/** Sticker stars only ever go up — there is no way to lose one. */
export const MAX_STICKERS = 9999;

export function addStickers(current: number, amount = 1): number {
  const base = Number.isFinite(current) ? Math.max(0, Math.floor(current)) : 0;
  const add = Number.isFinite(amount) ? Math.max(0, Math.floor(amount)) : 0;
  return Math.min(MAX_STICKERS, base + add);
}

/** Milestone every 10 stickers earns a little "sticker book" cheer. */
export function isStickerMilestone(total: number): boolean {
  return total > 0 && total % 10 === 0;
}
