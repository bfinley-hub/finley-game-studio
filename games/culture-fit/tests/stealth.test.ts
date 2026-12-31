import { describe, expect, it } from "vitest";
import { buildBluffChoices, resolveBluffChoice } from "../src/data/disc";
import { LEVELS } from "../src/data/levels";
import {
  activateLaptopWalk,
  allObjectivesDone,
  answerBluffCheck,
  closeBluffModal,
  createGameState,
  dropGossipDecoy,
  performContextAction,
  stepGame,
  triggerBluffCheck,
} from "../src/engine/game";
import {
  computeVisionPolygon,
  findPath,
  hasLineOfSight,
  isPointInVisionCone,
} from "../src/engine/geometry";

describe("DiSC Bluff Check Matrix", () => {
  it("resolves D, I, S verbal counters and fails wrong reads", () => {
    expect(
      resolveBluffChoice("D", { id: "b", label: "", tag: "D", kind: "disc", disc: "D" }).success,
    ).toBe(true);
    expect(
      resolveBluffChoice("D", { id: "b", label: "", tag: "S", kind: "disc", disc: "S" }),
    ).toMatchObject({ success: false, exposedDelta: 35 });

    expect(
      resolveBluffChoice("I", { id: "b", label: "", tag: "I", kind: "disc", disc: "I" }).success,
    ).toBe(true);
    expect(
      resolveBluffChoice("I", { id: "b", label: "", tag: "C", kind: "disc", disc: "C" }).success,
    ).toBe(false);

    expect(
      resolveBluffChoice("S", { id: "b", label: "", tag: "S", kind: "disc", disc: "S" }).success,
    ).toBe(true);
    expect(
      resolveBluffChoice("S", { id: "b", label: "", tag: "D", kind: "disc", disc: "D" }).success,
    ).toBe(false);
  });

  it("rejects verbal bluffs on C but passes with Forged Form 4B or Accomplice Vouch", () => {
    for (const disc of ["D", "I", "S", "C"] as const) {
      const res = resolveBluffChoice("C", { id: "b", label: "", tag: disc, kind: "disc", disc });
      expect(res.success).toBe(false);
      expect(res.exposedDelta).toBeGreaterThanOrEqual(30);
    }

    const formRes = resolveBluffChoice("C", {
      id: "prop_forged_form",
      label: "Flash Forged Form 4B",
      tag: "PROP ✓",
      kind: "prop",
      prop: "forged_form",
    });
    expect(formRes.success).toBe(true);
    expect(formRes.exposedDelta).toBe(-10);

    const vouchRes = resolveBluffChoice("C", {
      id: "ally_vouch",
      label: "Darnell Vouches",
      tag: "ALLY ★",
      kind: "vouch",
      vouchNpcName: "Darnell",
    });
    expect(vouchRes.success).toBe(true);
  });

  it("offers Forged Form and Accomplice Vouch in buildBluffChoices when available", () => {
    const state = createGameState(0, "playing");
    const tammy = state.npcs.find((n) => n.def.id === "tammy")!;
    const darnell = state.npcs.find((n) => n.def.id === "darnell")!;
    darnell.alertState = "accomplice";
    darnell.x = state.player.x + 80;
    darnell.y = state.player.y;
    state.player.props.forged_form = 1;

    const choices = buildBluffChoices(tammy, state.player, state.npcs);
    expect(choices.some((c) => c.kind === "prop" && c.prop === "forged_form")).toBe(true);
    expect(choices.some((c) => c.kind === "vouch")).toBe(true);
  });
});

describe("Vision Cone & Wall Occlusion Math", () => {
  it("detects targets inside cone and blocks line of sight behind walls", () => {
    const wall = [{ x: 200, y: 80, w: 30, h: 140 }];
    expect(hasLineOfSight(100, 150, 180, 150, wall)).toBe(true);
    expect(hasLineOfSight(100, 150, 260, 150, wall)).toBe(false);

    const npc = {
      x: 100,
      y: 150,
      facing: 0,
      def: {
        ...LEVELS[0].npcs[0],
        visionRange: 250,
        visionHalfAngle: 0.5,
      },
    };
    expect(isPointInVisionCone(npc, 170, 150, wall)).toBe(true);
    expect(isPointInVisionCone(npc, 260, 150, wall)).toBe(false); // occluded by wall
    expect(isPointInVisionCone(npc, 50, 150, wall)).toBe(false); // behind NPC
    expect(isPointInVisionCone(npc, 400, 150, [])).toBe(false); // out of range

    const poly = computeVisionPolygon(npc, wall, 12);
    expect(poly.length).toBe(14);
    // Center ray should be clipped at wall x=200
    const centerPt = poly[7];
    expect(centerPt.x).toBeLessThanOrEqual(200.5);
  });

  it("finds a walkable A* path around walls for mobile tap-to-walk", () => {
    const level = LEVELS[0];
    const path = findPath({ x: 120, y: 520 }, { x: 120, y: 120 }, level);
    expect(path.length).toBeGreaterThan(2);
    const last = path[path.length - 1];
    expect(Math.hypot(last.x - 120, last.y - 120)).toBeLessThan(35);
  });
});

describe("Stealth Mechanics, Gadgets & Level Progression", () => {
  it("hiding spot grants immunity from NPC vision cones", () => {
    const state = createGameState(0, "playing");
    const spot = state.level.hidingSpots[0];
    state.player.x = spot.x;
    state.player.y = spot.y;
    performContextAction(state);
    expect(state.player.hidingSpotId).toBe(spot.id);

    const rick = state.npcs.find((n) => n.def.id === "rick")!;
    rick.x = spot.x + 50;
    rick.y = spot.y;
    rick.facing = Math.PI;
    stepGame(state, 0.05, { x: 0, y: 0 });
    expect(rick.suspicion).toBe(0);
    expect(state.phase).toBe("playing");
  });

  it("Open Laptop Power-Walk hides you from [D] & [I] but NOT [C]", () => {
    const state = createGameState(0, "playing");
    expect(activateLaptopWalk(state)).toBe(true);

    const rick = state.npcs.find((n) => n.def.id === "rick")!; // D
    const tammy = state.npcs.find((n) => n.def.id === "tammy")!; // C
    state.player.x = 500;
    state.player.y = 260;

    rick.x = 440;
    rick.y = 260;
    rick.facing = 0;

    tammy.x = 560;
    tammy.y = 260;
    tammy.facing = Math.PI;

    stepGame(state, 0.05, { x: 0, y: 0 });
    expect(rick.suspicion).toBe(0);
    expect(tammy.suspicion).toBeGreaterThan(0);
  });

  it("Gossip Decoy lures nearby [I] coworkers", () => {
    const state = createGameState(0, "playing");
    const vinnie = state.npcs.find((n) => n.def.id === "vinnie")!;
    state.player.x = vinnie.x + 80;
    state.player.y = vinnie.y;

    expect(dropGossipDecoy(state)).toBe(true);
    expect(vinnie.alertState).toBe("lured");
    expect(vinnie.lureTarget).not.toBeNull();
  });

  it("recruits [S] coworker as Accomplice with Coffee", () => {
    const state = createGameState(0, "playing");
    const darnell = state.npcs.find((n) => n.def.id === "darnell")!;
    state.player.props.coffee = 1;
    state.player.x = darnell.x + 25;
    state.player.y = darnell.y;

    const ev = performContextAction(state);
    expect(ev.accompliceRecruited).toBe("Darnell");
    expect(darnell.alertState).toBe("accomplice");
    expect(state.player.props.coffee).toBe(0);
  });

  it("triggers FIRED state when Exposed reaches 100%", () => {
    const state = createGameState(0, "playing");
    const tammy = state.npcs.find((n) => n.def.id === "tammy")!;
    state.exposed = 75;
    triggerBluffCheck(state, tammy);
    expect(state.phase).toBe("bluff");

    const wrongChoice = state.bluff!.choices.find((c) => c.kind === "disc")!;
    const ev = answerBluffCheck(state, wrongChoice.id);
    expect(ev.fired).toBe(true);
    expect(state.exposed).toBe(100);

    closeBluffModal(state);
    expect(state.phase).toBe("fired");
  });

  it("progresses cleanly across Levels 1, 2, and 3 to Victory", () => {
    for (let idx = 0; idx < LEVELS.length; idx++) {
      const state = createGameState(idx, "playing");
      for (const obj of state.level.objectives) {
        state.player.x = obj.x;
        state.player.y = obj.y;
        performContextAction(state);
      }
      expect(allObjectivesDone(state)).toBe(true);

      // Step into Exit
      state.player.x = state.level.exit.x + state.level.exit.w / 2;
      state.player.y = state.level.exit.y + state.level.exit.h / 2;
      const ev = stepGame(state, 0.05, { x: 0, y: 0 });
      expect(ev.levelCleared).toBe(true);
      expect(state.phase).toBe(idx === LEVELS.length - 1 ? "victory" : "level_clear");
    }
  });
});
