import { describe, expect, it } from "vitest";
import { buildDailySchedule, LIQUOR_STORE, pickForecast } from "../src/data/venues";
import {
  advanceToNextDay,
  buyOfficeItem,
  buyTrait,
  chooseLunchOption,
  createNewGame,
  startMorningShift,
  stepSimulation,
  triggerHideInterrupt,
  triggerPinInterrupt,
} from "../src/engine/simulation";

function fastForwardToPhase(state: ReturnType<typeof createNewGame>, target: string, maxSteps = 400): void {
  state.speed = 4;
  for (let i = 0; i < maxSteps; i++) {
    if (state.phase === target || state.phase === "fired" || state.phase === "victory") break;
    stepSimulation(state, 0.05);
  }
}

describe("Culture Fit v4 Auto-Sim Loop", () => {
  it("upgrades owned traits Lv 1 -> Lv 2 -> Lv 3 when buying duplicates", () => {
    const state = createNewGame(42);
    state.cash = 300;
    state.shopTraits = ["beer_cooler_hideout", "paid_to_poop", "credit_thief"];
    expect(buyTrait(state, "beer_cooler_hideout")).toBe(true);
    expect(state.equipped.find((e) => e.id === "beer_cooler_hideout")?.level).toBe(2);

    state.shopTraits = ["beer_cooler_hideout"];
    expect(buyTrait(state, "beer_cooler_hideout")).toBe(true);
    expect(state.equipped.find((e) => e.id === "beer_cooler_hideout")?.level).toBe(3);
  });

  it("executes a real afternoon Lunch Payoff and completes Day 1 cleanly", () => {
    const state = createNewGame(7);
    expect(buyOfficeItem(state, "glitter_spreadsheet")).toBe(true);
    expect(state.dayOutput).toBe(30);

    startMorningShift(state);
    fastForwardToPhase(state, "lunch");
    expect(state.phase).toBe("lunch");
    expect(state.currentLunch).toBeDefined();

    const firstChoice = state.currentLunch!.choices[0];
    expect(chooseLunchOption(state, firstChoice.id)).toBe(true);
    expect(state.schedule[4].isLunchPayoff).toBe(true);
    expect(state.schedule[4].banner).toBe(firstChoice.payoff.banner);

    fastForwardToPhase(state, "eod");
    expect(state.phase).toBe("eod");
    expect(state.lastSummary?.ritualsSurvived.some((r) => r.triggerBadge === "LUNCH PAYOFF")).toBe(true);
    expect(state.lastSummary?.ritualsSurvived.length).toBeGreaterThanOrEqual(5);
  });

  it("enforces real Write-Up and Get Fired fail state on 2/2 Write-Ups", () => {
    const state = createNewGame(11);
    state.equipped = []; // No traits -> will miss Quota!
    state.writeUps = 1;
    startMorningShift(state);
    fastForwardToPhase(state, "lunch");
    chooseLunchOption(state, state.currentLunch!.choices[0].id);
    // Force low output so EOD misses Quota
    state.dayOutput = 10;
    state.dayQuota = 200;
    fastForwardToPhase(state, "eod");
    expect(state.phase).toBe("fired");
    expect(state.writeUps).toBe(2);
    expect(state.firedReason).toContain("Write-Up 2/2");
  });

  it("supports live Shift Interrupts (Hide / Pin It) that fire bonus Trigger-Chains", () => {
    const state = createNewGame(19);
    state.equipped = [
      { id: "paid_to_poop", level: 1 },
      { id: "fake_empathy", level: 1 },
    ];
    state.heat = 40;
    startMorningShift(state);

    expect(triggerHideInterrupt(state)).toBe(true);
    expect(state.interruptsLeft).toBe(1);
    expect(state.heat).toBe(28);
    expect(state.pendingChainSteps.length).toBeGreaterThanOrEqual(1);

    expect(triggerPinInterrupt(state)).toBe(true);
    expect(state.interruptsLeft).toBe(0);
    expect(state.pendingChainSteps.some((p) => p.step.traitId === "fake_empathy")).toBe(true);
  });

  it("varies daily schedules between consecutive days and stages Day 3 Rick Meltdown into Stage 2", () => {
    const f1 = pickForecast(LIQUOR_STORE, 1, 3);
    const d1 = buildDailySchedule(LIQUOR_STORE, 1, f1, [], 3);
    const f2 = pickForecast(LIQUOR_STORE, 2, 3);
    const d2 = buildDailySchedule(LIQUOR_STORE, 2, f2, d1.map((r) => r.id), 3);

    expect(d1.map((r) => r.id)).not.toEqual(d2.map((r) => r.id));
    expect(d1.some((r) => r.trigger === f1.boostedTrigger)).toBe(true);

    // Jump to Day 3 and verify live on-floor Boss Showdown + promotion to Stage 2
    const state = createNewGame(5);
    state.day = 3;
    state.dayQuota = 150;
    state.dayOutput = 130;
    state.equipped = [{ id: "bus_thrower", level: 2 }];
    startMorningShift(state);
    fastForwardToPhase(state, "lunch");
    chooseLunchOption(state, state.currentLunch!.choices[0].id);
    expect(state.schedule[5].isBossShowdown).toBe(true);
    fastForwardToPhase(state, "eod");
    expect(state.phase).toBe("eod");
    expect(state.lastSummary?.promotedToCorporate).toBe(true);

    advanceToNextDay(state);
    expect(state.day).toBe(4);
    expect(state.stage).toBe("corporate_office");
    expect(state.writeUps).toBe(0);
  });
});
