import { describe, expect, it } from "vitest";
import {
  advanceAfterEod,
  buyTrait,
  clockInMorning,
  continueEndlessWallStreet,
  createNewGame,
  formatClock,
  pickLunchChoice,
  relTier,
  removeTrait,
  reorderTrait,
  rerollShop,
  returnFromLunch,
  startStage,
  stepShift,
} from "../src/engine/simulation";

function runAutoPhase(state: ReturnType<typeof createNewGame>, maxSteps = 500): void {
  const startPhase = state.phase;
  for (let i = 0; i < maxSteps && state.phase === startPhase; i++) {
    stepShift(state, 0.1);
  }
}

describe("3-Touchpoint Auto-Workday Simulation", () => {
  it("formats 9:00 AM to 5:00 PM clock labels accurately", () => {
    expect(formatClock(540)).toBe("9:00 AM");
    expect(formatClock(720)).toBe("12:00 PM");
    expect(formatClock(780)).toBe("1:00 PM");
    expect(formatClock(1020)).toBe("5:00 PM");
  });

  it("plays a complete Stage 1 Liquor Store workday through all 3 touchpoints", () => {
    const state = createNewGame("liquor_store", 42);
    startStage(state, "liquor_store", false);
    expect(state.phase).toBe("morning_briefing");
    expect(state.day).toBe(1);

    // Morning prep: buy a trait if affordable & set agenda
    const offer = state.shopOffers[0];
    state.cash = 200;
    expect(buyTrait(state, offer)).toBe(true);
    expect(state.equipped).toContain(offer);
    reorderTrait(state, 0, 1);
    expect(rerollShop(state)).toBe(true);

    // Touchpoint 1 -> Auto Morning Shift
    state.agenda = "alliances";
    clockInMorning(state);
    expect(state.phase).toBe("morning_auto");
    expect(state.currentRitualBanner).toContain("PRE-SHIFT HUDDLE");

    runAutoPhase(state);
    // Automatically pauses at 12:00 PM Lunch Break!
    expect(state.phase).toBe("lunch_break");
    expect(state.clockMin).toBe(720);
    expect(state.activeLunchEvent).not.toBeNull();
    expect(state.daySummary.clashesTotal).toBeGreaterThan(0);

    // Touchpoint 2 -> Pick Lunch choice & return for Afternoon Shift
    const firstChoice = state.activeLunchEvent!.choices[0];
    expect(pickLunchChoice(state, firstChoice.id)).toBe(true);
    expect(state.lunchResolvedText).toBe(firstChoice.outcomeText);

    returnFromLunch(state);
    expect(state.phase).toBe("afternoon_auto");
    expect(state.clockMin).toBe(780);

    runAutoPhase(state);
    // Automatically finishes at 5:00 PM EOD Report!
    expect(state.phase).toBe("eod_report");
    expect(state.clockMin).toBe(1020);
    expect(state.daySummary.cashEarned).toBeGreaterThan(0);
    expect(state.daySummary.ritualsSurvived.length).toBeGreaterThanOrEqual(4);

    // Touchpoint 3 -> Advance to Day 2 Morning Briefing
    advanceAfterEod(state);
    expect(state.phase).toBe("morning_briefing");
    expect(state.day).toBe(2);
  });

  it("triggers Day 3 Rick's Back-Office Meltdown and transitions to Stage 2 Corporate Office", () => {
    const state = createNewGame("liquor_store", 77);
    startStage(state, "liquor_store", false);
    state.day = 3;
    state.equipped = ["hostile_takeover", "passive_cc", "color_spreadsheet", "credit_thief"];
    state.credibility = 120;
    state.undermineStacks = 8;
    state.actors.darnell.rel = 60;
    state.actors.vinnie.rel = 55;

    clockInMorning(state);
    runAutoPhase(state);
    expect(state.phase).toBe("lunch_break");
    pickLunchChoice(state, state.activeLunchEvent!.choices[0].id);
    returnFromLunch(state);
    runAutoPhase(state);

    expect(state.phase).toBe("eod_report");
    expect(state.daySummary.showdown).toBeDefined();
    expect(state.daySummary.showdown!.title).toBe("Rick's Back-Office Meltdown");
    expect(state.daySummary.showdown!.won).toBe(true);

    advanceAfterEod(state);
    expect(state.phase).toBe("stage_transition");

    startStage(state, "corporate_office", true);
    expect(state.stage).toBe("corporate_office");
    expect(state.day).toBe(4);
    expect(state.phase).toBe("morning_briefing");
    expect(state.equipped.length).toBe(4);
  });

  it("runs Stage 2 Day 10 HR Tribal Council with live KEEP/FIRE votes and Day 12 Boardroom Coup Victory", () => {
    const state = createNewGame("corporate_office", 99);
    startStage(state, "corporate_office", false);
    state.day = 10;
    state.equipped = ["fake_empathy", "color_spreadsheet", "hostile_takeover", "passive_cc"];
    state.credibility = 160;
    state.undermineStacks = 10;
    state.actors.benny.rel = 55;
    state.actors.marcus.rel = 50;
    state.actors.priya.rel = 45;
    state.actors.tina.rel = 40;

    clockInMorning(state);
    runAutoPhase(state);
    pickLunchChoice(state, state.activeLunchEvent!.choices[0].id);
    returnFromLunch(state);
    runAutoPhase(state);

    expect(state.phase).toBe("eod_report");
    expect(state.daySummary.showdown?.title).toBe("HR Tribal Council");
    expect(state.daySummary.showdown?.votes?.length).toBeGreaterThanOrEqual(6);
    expect(state.daySummary.showdown?.won).toBe(true);
    expect(state.actors.benny.voteBadge).toBe("KEEP");

    // Day 12 Boardroom Coup -> Victory -> Endless Climb
    state.day = 12;
    state.phase = "morning_briefing";
    clockInMorning(state);
    runAutoPhase(state);
    pickLunchChoice(state, state.activeLunchEvent!.choices[0].id);
    returnFromLunch(state);
    runAutoPhase(state);

    expect(state.daySummary.showdown?.title).toBe("The Boardroom Coup");
    expect(state.daySummary.showdown?.won).toBe(true);

    advanceAfterEod(state);
    expect(state.phase).toBe("victory");

    continueEndlessWallStreet(state);
    expect(state.endless).toBe(true);
    expect(state.day).toBe(13);
    expect(state.phase).toBe("morning_briefing");
  });

  it("handles selling traits and firing at 100% heat safely", () => {
    const state = createNewGame("liquor_store", 11);
    startStage(state, "liquor_store", false);
    const startCash = state.cash;
    removeTrait(state, 1);
    expect(state.equipped.length).toBe(1);
    expect(state.cash).toBeGreaterThan(startCash);
    // Cannot sell last trait
    removeTrait(state, 0);
    expect(state.equipped.length).toBe(1);

    expect(relTier(40)).toBe("Ally");
    expect(relTier(0)).toBe("Neutral");
    expect(relTier(-20)).toBe("Suspicious");
    expect(relTier(-50)).toBe("Vendetta");

    state.phase = "eod_report";
    state.heat = 100;
    advanceAfterEod(state);
    expect(state.phase).toBe("fired");
  });
});
