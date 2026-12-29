import { describe, expect, it } from "vitest";
import { CORPORATE_OFFICE, LIQUOR_STORE, type VenueDef } from "../src/data/venues";
import { buildNavGrid, findPath } from "../src/engine/pathfinding";

function verifyVenueConnectivity(venue: VenueDef): void {
  const grid = buildNavGrid(venue);
  expect(grid.cols).toBeGreaterThan(20);
  expect(grid.rows).toBeGreaterThan(20);

  for (let i = 0; i < venue.rooms.length; i++) {
    for (let j = 0; j < venue.rooms.length; j++) {
      if (i === j) continue;
      const from = venue.rooms[i].anchors[0];
      const to = venue.rooms[j].anchors[0];
      const path = findPath(venue, from.x, from.y, to.x, to.y);
      expect(path.length).toBeGreaterThan(0);
      const last = path[path.length - 1];
      expect(Math.hypot(last.x - to.x, last.y - to.y)).toBeLessThan(35);
    }
  }
}

describe("2D Top-Down Venue Pathfinding (BFS)", () => {
  it("connects all 5 rooms in Stage 1: Slick Rick's Liquor Store through doorways", () => {
    expect(LIQUOR_STORE.rooms.length).toBe(5);
    verifyVenueConnectivity(LIQUOR_STORE);
  });

  it("connects all 6 rooms in Stage 2: Apex Synergy Corp through doorways", () => {
    expect(CORPORATE_OFFICE.rooms.length).toBe(6);
    verifyVenueConnectivity(CORPORATE_OFFICE);
  });

  it("has valid 9-to-5 ritual schedules for both venues", () => {
    for (const venue of [LIQUOR_STORE, CORPORATE_OFFICE]) {
      expect(venue.rituals.length).toBe(8);
      expect(venue.rituals[0].startMin).toBe(540); // 9:00 AM
      expect(venue.rituals[venue.rituals.length - 1].endMin).toBe(1020); // 5:00 PM
      const roomIds = new Set(venue.rooms.map((r) => r.id));
      for (const beat of venue.rituals) {
        expect(roomIds.has(beat.playerRoom)).toBe(true);
        for (const rId of Object.values(beat.assignments)) {
          expect(roomIds.has(rId)).toBe(true);
        }
      }
    }
  });
});
