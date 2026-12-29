export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface SaveData {
  stickers: number;
  sound: boolean;
}

export const DEFAULT_SAVE: SaveData = { stickers: 0, sound: true };

export function loadSave(key: string, storage: StorageLike | null | undefined): SaveData {
  if (!storage) return { ...DEFAULT_SAVE };
  try {
    const raw = storage.getItem(key);
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return { ...DEFAULT_SAVE };
    const obj = parsed as Record<string, unknown>;
    const stickers =
      typeof obj.stickers === "number" && Number.isFinite(obj.stickers) && obj.stickers >= 0
        ? Math.floor(obj.stickers)
        : 0;
    const sound = typeof obj.sound === "boolean" ? obj.sound : true;
    return { stickers, sound };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function writeSave(key: string, data: SaveData, storage: StorageLike | null | undefined): void {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify({ stickers: data.stickers, sound: data.sound }));
  } catch {
    /* storage blocked — keep playing */
  }
}

export function browserStorage(): StorageLike | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}
