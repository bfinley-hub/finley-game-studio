export type ColorName = "Red" | "Blue" | "Yellow" | "Green" | "Purple" | "Orange";
export type ShapeName = "Circle" | "Star" | "Triangle" | "Square" | "Heart" | "Diamond";

export interface ShapeItem {
  id: string;
  color: ColorName;
  shape: ShapeName;
  fill: string;
  shade: string;
}

/** Each toddler item is one friendly color + shape pair. */
export const SHAPE_ITEMS: readonly ShapeItem[] = [
  { id: "red-circle", color: "Red", shape: "Circle", fill: "#ff6b6b", shade: "#e03131" },
  { id: "blue-star", color: "Blue", shape: "Star", fill: "#4dabf7", shade: "#1c7ed6" },
  { id: "yellow-triangle", color: "Yellow", shape: "Triangle", fill: "#ffd43b", shade: "#f08c00" },
  { id: "green-square", color: "Green", shape: "Square", fill: "#69db7c", shade: "#2f9e44" },
  { id: "purple-heart", color: "Purple", shape: "Heart", fill: "#b197fc", shade: "#7048e8" },
  { id: "orange-diamond", color: "Orange", shape: "Diamond", fill: "#ffa94d", shade: "#e8590c" },
];

export function shapeLabel(item: ShapeItem): string {
  return `${item.color} ${item.shape}`;
}

export function shapeById(id: string): ShapeItem | undefined {
  return SHAPE_ITEMS.find((s) => s.id === id);
}
