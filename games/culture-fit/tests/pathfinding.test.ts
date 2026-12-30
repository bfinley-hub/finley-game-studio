import { describe, expect, it } from "vitest";
import { CORPORATE_OFFICE, LIQUOR_STORE } from "../src/data/venues";
import { clearNavCache, findPath } from "../src/engine/pathfinding";

describe("Venue Pathfinding", () => {
  it("finds walkable paths between rooms in Slick Rick's Liquor Store", () => {
    clearNavCache();
    const path = findPath(LIQUOR_STORE, 240, 520, 965, 235);
    expect(path.length).toBeGreaterThan(1);
  });

  it("finds walkable paths between rooms in Apex Synergy Corp", () => {
    clearNavCache();
    const path = findPath(CORPORATE_OFFICE, 240, 540, 970, 385);
    expect(path.length).toBeGreaterThan(1);
  });
});
