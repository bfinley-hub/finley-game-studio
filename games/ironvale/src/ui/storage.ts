import { serializeSave, deserializeSave } from "../sim/save";
import type { WorldState } from "../sim/types";
const key = "ironvale_save_v1";
export function load() {
  try {
    return deserializeSave(localStorage.getItem(key) ?? "");
  } catch {
    return null;
  }
}
export function save(w: WorldState) {
  try {
    localStorage.setItem(key, serializeSave(w));
    return true;
  } catch {
    return false;
  }
}
