import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/plus-jakarta-sans";
import "./ui/style.css";
import { FAMILIES, TRAIT_BY_ID } from "./data/traits";
import {
  AGENDAS,
  activeSynergies,
  advanceAfterEod,
  buyTrait,
  clearSave,
  clockInMorning,
  continueEndlessWallStreet,
  createNewGame,
  currentVenue,
  formatClock,
  getNextMilestone,
  getShiftForecast,
  getTodayMilestone,
  loadSavedGame,
  pickLunchChoice,
  relTier,
  removeTrait,
  reorderTrait,
  rerollShop,
  returnFromLunch,
  saveGame,
  startStage,
  stepShift,
  type DailyAgenda,
  type GameState,
} from "./engine/simulation";
import { playSound, unlockAudio } from "./ui/audio";
import { renderVenueCanvas } from "./ui/venueRenderer";

const hudEl = document.getElementById("hud")!;
const canvasEl = document.getElementById("venue-canvas") as HTMLCanvasElement;
const overlayEl = document.getElementById("overlay")!;
const tickerEl = document.getElementById("ticker")!;

const existingSave = loadSavedGame();
let state: GameState = createNewGame("liquor_store", Date.now() >>> 0);
let showLunchTweak = false;
let lastRenderedOverlayKey = "";

function esc(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderHud(): void {
  const venue = currentVenue(state);
  const heatClass =
    state.heat >= 70 ? "heat-high" : state.heat >= 40 ? "heat-mid" : "heat-low";
  const clockLabel = formatClock(state.clockMin);

  hudEl.innerHTML =
    '<div class="hud-group">' +
      '<span class="hud-pill venue">' + esc(venue.name) + " · Day " + state.day + (state.endless ? " (Endless)" : "") + "</span>" +
      '<span class="hud-pill cash">$' + state.cash + "</span>" +
      '<span class="hud-pill cred">Cred ' + state.credibility + "</span>" +
      '<span class="hud-pill ' + heatClass + '">' + esc(venue.heatLabel) + ": " + state.heat + "%</span>" +
    "</div>" +
    '<div class="ritual-banner" title="' + esc(state.currentRitualSubtitle) + '">' +
      '<span class="ritual-clock">' + clockLabel + "</span>" +
      "<span>·</span>" +
      "<span>" + esc(state.currentRitualBanner) + "</span>" +
    "</div>" +
    '<div class="hud-controls">' +
      ([1, 2, 4] as const)
        .map(
          (sp) =>
            '<button class="ctrl-btn ' +
            (state.speed === sp ? "active" : "") +
            '" data-speed="' +
            sp +
            '">' +
            sp +
            "x</button>",
        )
        .join("") +
      '<button class="ctrl-btn ' + (state.paused ? "active" : "") + '" data-action="pause">' + (state.paused ? "Resume" : "Pause") + "</button>" +
      '<button class="ctrl-btn" data-action="mute">' + (state.muted ? "Muted" : "SFX") + "</button>" +
    "</div>";
}

function renderTicker(): void {
  const top = state.ticker[0];
  if (!top) return;
  tickerEl.innerHTML =
    '<span class="ticker-tag">' + esc(top.timeLabel) + "</span>" +
    '<span class="ticker-text ticker-' + top.tone + '">' + esc(top.text) + "</span>";
}

function traitLoadoutHtml(): string {
  const syns = activeSynergies(state);
  const slots = state.equipped
    .map((id, i) => {
      const t = TRAIT_BY_ID[id];
      if (!t) return "";
      const fam = FAMILIES[t.family];
      return (
        '<div class="trait-row">' +
          '<div class="trait-info">' +
            '<div class="trait-title">' +
              '<span class="fam-dot" style="background:' + fam.color + '"></span>' +
              "<span>" + esc(t.name) + "</span>" +
              '<span class="fam-tag" style="background:' + fam.bg + ";color:" + fam.color + '">' + fam.name + "</span>" +
            "</div>" +
            '<div class="trait-sub">Pwr ' + t.power + " · +$" + t.cashBonus + " · " + esc(t.blurb) + "</div>" +
          "</div>" +
          '<div class="trait-actions">' +
            '<button class="mini-btn" data-move-up="' + i + '" ' + (i === 0 ? "disabled" : "") + ">↑</button>" +
            '<button class="mini-btn" data-move-down="' + i + '" ' + (i === state.equipped.length - 1 ? "disabled" : "") + ">↓</button>" +
            '<button class="mini-btn" data-sell-slot="' + i + '" ' + (state.equipped.length <= 1 ? "disabled" : "") + ">Sell</button>" +
          "</div>" +
        "</div>"
      );
    })
    .join("");

  const synHtml = syns.length
    ? '<div class="synergy-row">' +
      syns
        .map(
          (s) =>
            '<span class="synergy-badge" style="background:' +
            s.badgeColor +
            '" title="' +
            esc(s.description) +
            '">★ ' +
            esc(s.name) +
            ": " +
            esc(s.description) +
            "</span>",
        )
        .join("") +
      "</div>"
    : '<div class="trait-sub" style="margin-top:6px">Stack families for Synergy Combos (e.g. Bulldozer + Manipulator = Corporate Sociopath)</div>';

  return '<div class="slot-list">' + slots + "</div>" + synHtml;
}

function agendaPickerHtml(): string {
  const venue = currentVenue(state);
  const agendaBtns = (Object.keys(AGENDAS) as DailyAgenda[])
    .map((key) => {
      const a = AGENDAS[key];
      const sel = state.agenda === key ? "selected" : "";
      return (
        '<button class="agenda-btn ' + sel + '" data-agenda="' + key + '">' +
          '<span class="agenda-name" style="color:' + a.color + '">' + esc(a.name) + "</span>" +
          '<span class="agenda-desc">' + esc(a.shortDesc) + "</span>" +
        "</button>"
      );
    })
    .join("");

  const focusChips =
    '<button class="focus-chip ' + (state.focusTargetId === null ? "selected" : "") + '" data-focus="">Auto Focus</button>' +
    venue.coworkers
      .map((c) => {
        const act = state.actors[c.id];
        const tier = act ? relTier(act.rel) : "Neutral";
        const sel = state.focusTargetId === c.id ? "selected" : "";
        return (
          '<button class="focus-chip ' + sel + '" data-focus="' + c.id + '">' +
            esc(c.name) + " (" + tier + ")" +
          "</button>"
        );
      })
      .join("");

  return (
    '<div class="agenda-grid">' + agendaBtns + "</div>" +
    '<div style="margin-top:10px;font-size:0.74rem;color:#94a3b8;font-weight:700">Focus Target (gravitate toward during downtime):</div>' +
    '<div class="focus-row">' + focusChips + "</div>"
  );
}

function renderOverlay(): void {
  if (state.phase === "morning_auto" || state.phase === "afternoon_auto") {
    overlayEl.classList.add("hidden");
    overlayEl.innerHTML = "";
    lastRenderedOverlayKey = "";
    return;
  }

  const key =
    state.phase +
    "|" + state.stage +
    "|" + state.day +
    "|" + state.cash +
    "|" + state.agenda +
    "|" + (state.focusTargetId ?? "") +
    "|" + state.equipped.join(",") +
    "|" + state.shopOffers.join(",") +
    "|" + (state.lunchResolvedText ?? "") +
    "|" + String(showLunchTweak);
  if (key === lastRenderedOverlayKey) return;
  lastRenderedOverlayKey = key;
  overlayEl.classList.remove("hidden");

  const venue = currentVenue(state);

  if (state.phase === "title") {
    overlayEl.innerHTML =
      '<div class="card compact">' +
        '<div class="eyebrow">Finley Game Studio · Workplace Ritual Auto-Sim</div>' +
        "<h1>Culture Fit</h1>" +
        '<p style="color:#cbd5e1;font-size:0.9rem;line-height:1.5;margin:10px 0 14px">' +
          "Survive the absurd daily rituals of work. Prep your <strong>Morning Briefing</strong>, watch the 9-to-5 shift auto-play live on the 2D floor, pivot at <strong>Lunch Break</strong>, and collect your <strong>EOD Report</strong>." +
        "</p>" +
        '<div class="counter-legend">' +
          '<span class="fam-tag" style="background:rgba(239,68,68,0.2);color:#ef4444">Bulldozer &gt; Try-Hard</span>' +
          '<span class="fam-tag" style="background:rgba(245,158,11,0.2);color:#f59e0b">Try-Hard &gt; Ghost</span>' +
          '<span class="fam-tag" style="background:rgba(20,184,166,0.2);color:#14b8a6">Ghost &gt; Manipulator</span>' +
          '<span class="fam-tag" style="background:rgba(168,85,247,0.2);color:#a855f7">Manipulator &gt; Bulldozer</span>' +
        "</div>" +
        '<div class="cta-bar" style="justify-content:flex-start;margin-top:18px">' +
          '<button class="primary-btn" data-start-stage="liquor_store">Start Stage 1: Slick Rick\'s Liquors</button>' +
          '<button class="secondary-btn" data-start-stage="corporate_office">Jump to Stage 2: Corporate Office</button>' +
          (existingSave
            ? '<button class="secondary-btn" data-action="continue-save">Continue Saved Run (Day ' + existingSave.day + ")</button>"
            : "") +
        "</div>" +
      "</div>";
    return;
  }

  if (state.phase === "morning_briefing") {
    const milestone = getTodayMilestone(state);
    const nextM = getNextMilestone(state);
    const shopHtml = state.shopOffers
      .map((id) => {
        const t = TRAIT_BY_ID[id];
        if (!t) return "";
        const fam = FAMILIES[t.family];
        const afford = state.cash >= t.cost;
        return (
          '<div class="trait-row">' +
            '<div class="trait-info">' +
              '<div class="trait-title">' +
                '<span class="fam-dot" style="background:' + fam.color + '"></span>' +
                "<span>" + esc(t.name) + "</span>" +
                '<span class="fam-tag" style="background:' + fam.bg + ";color:" + fam.color + '">' + fam.short + "</span>" +
              "</div>" +
              '<div class="trait-sub">Pwr ' + t.power + " · +$" + t.cashBonus + " · " + esc(t.blurb) + "</div>" +
            "</div>" +
            '<button class="mini-btn buy" data-buy="' + t.id + '" ' + (afford ? "" : "disabled") + ">$" + t.cost + "</button>" +
          "</div>"
        );
      })
      .join("");

    overlayEl.innerHTML =
      '<div class="card">' +
        '<div class="card-header">' +
          "<div>" +
            '<div class="eyebrow">Morning Briefing · ' + esc(venue.name) + " · Day " + state.day + "</div>" +
            "<h2>Prep Before 9:00 AM Clock-In</h2>" +
          "</div>" +
          '<div style="text-align:right;font-size:0.78rem;color:#94a3b8">' +
            (milestone
              ? '<strong style="color:#facc15">TODAY: ' + esc(milestone.title) + "</strong>"
              : nextM
                ? "Next Showdown: Day " + nextM.day + " (" + esc(nextM.title) + ")"
                : "Endless Wall Street Climb") +
            "<br>Boss Undermine Stacks: <strong style=\"color:#c084fc\">" + state.undermineStacks + "</strong>" +
          "</div>" +
        "</div>" +
        '<div class="forecast-box"><strong>Shift Forecast:</strong> ' + esc(getShiftForecast(state)) + "</div>" +
        '<div class="grid-2">' +
          '<div class="section-box">' +
            "<h3>Equipped Personality Traits (" + state.equipped.length + "/4)</h3>" +
            traitLoadoutHtml() +
            '<div style="display:flex;align-items:center;justify-content:space-between;margin:12px 0 6px">' +
              '<h3 style="margin:0">Trait Shop</h3>' +
              '<button class="mini-btn" data-action="reroll" ' + (state.cash < state.rerollCost ? "disabled" : "") + ">Reroll ($" + state.rerollCost + ")</button>" +
            "</div>" +
            '<div class="shop-list">' + (shopHtml || '<div class="trait-sub">Shop cleared! Reroll for fresh traits.</div>') + "</div>" +
          "</div>" +
          '<div class="section-box">' +
            "<h3>Daily Agenda</h3>" +
            agendaPickerHtml() +
            '<div class="counter-legend" style="margin-top:12px">' +
              '<span class="fam-tag" style="background:rgba(239,68,68,0.18);color:#ef4444">Bulldozer &gt; Try-Hard</span>' +
              '<span class="fam-tag" style="background:rgba(245,158,11,0.18);color:#f59e0b">Try-Hard &gt; Ghost</span>' +
              '<span class="fam-tag" style="background:rgba(20,184,166,0.18);color:#14b8a6">Ghost &gt; Manipulator</span>' +
              '<span class="fam-tag" style="background:rgba(168,85,247,0.18);color:#a855f7">Manipulator &gt; Bulldozer</span>' +
            "</div>" +
          "</div>" +
        "</div>" +
        '<div class="cta-bar">' +
          '<button class="primary-btn" data-action="clock-in">Clock In (9:00 AM) →</button>' +
        "</div>" +
      "</div>";
    return;
  }

  if (state.phase === "lunch_break" && state.activeLunchEvent) {
    const ev = state.activeLunchEvent;
    const choicesHtml = state.lunchResolvedText
      ? '<div class="forecast-box" style="border-left-color:#22c55e"><strong>Result:</strong> ' + esc(state.lunchResolvedText) + "</div>"
      : '<div class="choice-list">' +
        ev.choices
          .map(
            (ch) =>
              '<button class="choice-btn" data-lunch-choice="' + ch.id + '">' +
                '<div class="choice-title">' + esc(ch.label) + "</div>" +
                '<div class="choice-preview">' + esc(ch.preview) + "</div>" +
              "</button>",
          )
          .join("") +
        "</div>";

    overlayEl.innerHTML =
      '<div class="card compact">' +
        '<div class="eyebrow">12:00 PM · Lunch Break Sitcom Pivot</div>' +
        "<h2>" + esc(ev.title) + "</h2>" +
        '<p style="color:#cbd5e1;font-size:0.88rem;line-height:1.5;margin:8px 0">' + esc(ev.prompt) + "</p>" +
        choicesHtml +
        (showLunchTweak
          ? '<div class="section-box" style="margin-top:10px"><h3>Afternoon Agenda &amp; Loadout</h3>' + agendaPickerHtml() + "</div>"
          : "") +
        '<div class="cta-bar">' +
          '<button class="secondary-btn" data-action="toggle-lunch-tweak">' + (showLunchTweak ? "Hide Agenda Tweak" : "Tweak Afternoon Agenda") + "</button>" +
          '<button class="primary-btn" data-action="back-from-lunch" ' + (state.lunchResolvedText ? "" : "disabled") + ">Back From Lunch (1:00 PM) →</button>" +
        "</div>" +
      "</div>";
    return;
  }

  if (state.phase === "eod_report") {
    const sum = state.daySummary;
    const sd = sum.showdown;
    const showdownHtml = sd
      ? '<div class="showdown-box ' + (sd.won ? "" : "lost") + '">' +
          '<div class="eyebrow">Milestone Showdown · ' + esc(sd.title) + "</div>" +
          "<strong>" + esc(sd.headline) + "</strong>" +
          '<div class="trait-sub" style="margin-top:4px">Your Score: ' + sd.playerScore + " vs " + esc(sd.bossName) + ": " + sd.bossScore + " · Payout: +$" + sd.rewardCash + "</div>" +
          (sd.votes
            ? '<div class="vote-grid">' +
              sd.votes
                .map(
                  (v) =>
                    '<span class="vote-pill ' + (v.vote === "KEEP" ? "keep" : "fire") + '">' +
                    esc(v.name) + ": " + v.vote + (v.weight > 1 ? " (x" + v.weight + ")" : "") +
                    "</span>",
                )
                .join("") +
              "</div>"
            : "") +
        "</div>"
      : "";

    const flipsHtml = sum.relFlips.length
      ? sum.relFlips
          .map((f) => "<span><strong>" + esc(f.name) + "</strong>: " + f.from + " → " + f.to + "</span>")
          .join(" · ")
      : "No relationship tier flips today.";

    overlayEl.innerHTML =
      '<div class="card compact">' +
        '<div class="eyebrow">5:00 PM · End-of-Day Report · Day ' + sum.day + "</div>" +
        "<h2>Shift Complete!</h2>" +
        showdownHtml +
        '<div class="stats-grid">' +
          '<div class="stat-box"><div class="stat-val" style="color:#4ade80">+$' + sum.cashEarned + '</div><div class="stat-lbl">Cash Earned</div></div>' +
          '<div class="stat-box"><div class="stat-val" style="color:#fde047">+' + sum.credEarned + '</div><div class="stat-lbl">Credibility</div></div>' +
          '<div class="stat-box"><div class="stat-val" style="color:#93c5fd">' + sum.clashesWon + "/" + sum.clashesTotal + '</div><div class="stat-lbl">Clashes Won</div></div>' +
          '<div class="stat-box"><div class="stat-val" style="color:#fb923c">' + (sum.heatDelta >= 0 ? "+" : "") + sum.heatDelta + '%</div><div class="stat-lbl">Heat Shift</div></div>' +
        "</div>" +
        '<div class="section-box" style="font-size:0.8rem">' +
          "<div><strong>Relationship Flips:</strong> " + flipsHtml + "</div>" +
          '<div style="margin-top:6px;color:#cbd5e1"><strong>Rituals Survived:</strong> ' + esc(sum.ritualsSurvived.slice(0, 5).join(" · ")) + "</div>" +
        "</div>" +
        '<div class="cta-bar">' +
          '<button class="primary-btn" data-action="next-day">Next Day →</button>' +
        "</div>" +
      "</div>";
    return;
  }

  if (state.phase === "stage_transition") {
    overlayEl.innerHTML =
      '<div class="card compact">' +
        '<div class="eyebrow">Stage 1 Cleared! · Promotion Unlocked</div>' +
        "<h1>You Survived Slick Rick\'s!</h1>" +
        '<p style="color:#cbd5e1;font-size:0.92rem;line-height:1.55;margin:10px 0">' +
          "You exposed Rick\'s shady ice-machine boat scheme, pocketed your severance payout, and landed a glossy badge at <strong>Stage 2: Apex Synergy Corp</strong>! Bring your equipped traits and Cash with you into the 9-to-5 corporate circus." +
        "</p>" +
        '<div class="cta-bar">' +
          '<button class="primary-btn" data-action="enter-stage-2">Enter Apex Synergy Corp (Stage 2) →</button>' +
        "</div>" +
      "</div>";
    return;
  }

  if (state.phase === "victory") {
    overlayEl.innerHTML =
      '<div class="card compact">' +
        '<div class="eyebrow">Stage 3 Unlocked · Wall Street Partner!</div>' +
        "<h1>Boardroom Coup Complete!</h1>" +
        '<p style="color:#cbd5e1;font-size:0.92rem;line-height:1.55;margin:10px 0">' +
          "You flipped the floor, survived HR Tribal Council, and took VP Vance\'s chair. Wall Street just offered you Partner—keep climbing in Endless Mode or start a fresh run!" +
        "</p>" +
        '<div class="cta-bar">' +
          '<button class="primary-btn" data-action="endless">Continue Endless Climb →</button>' +
          '<button class="secondary-btn" data-start-stage="liquor_store">New Run (Stage 1)</button>' +
        "</div>" +
      "</div>";
    return;
  }

  if (state.phase === "fired") {
    overlayEl.innerHTML =
      '<div class="card compact">' +
        '<div class="eyebrow" style="color:#f87171">100% Heat · Cardboard Box Time</div>' +
        "<h1>You\'ve Been Escorted Out!</h1>" +
        '<p style="color:#cbd5e1;font-size:0.92rem;line-height:1.55;margin:10px 0">' +
          "Security disabled your keycard before 5:00 PM. Pack your novelty mug and try a fresh personality build!" +
        "</p>" +
        '<div class="cta-bar">' +
          '<button class="primary-btn" data-start-stage="liquor_store">Retry Stage 1: Liquor Store</button>' +
          '<button class="secondary-btn" data-start-stage="corporate_office">Retry Stage 2: Corporate Office</button>' +
        "</div>" +
      "</div>";
  }
}

document.addEventListener("click", (e) => {
  const target = (e.target as HTMLElement | null)?.closest("button");
  if (!target) return;
  unlockAudio();

  const speedAttr = target.getAttribute("data-speed");
  if (speedAttr) {
    state.speed = Number(speedAttr) as 1 | 2 | 4;
    renderHud();
    return;
  }

  const startAttr = target.getAttribute("data-start-stage");
  if (startAttr === "liquor_store" || startAttr === "corporate_office") {
    clearSave();
    state = createNewGame(startAttr, Date.now() >>> 0);
    startStage(state, startAttr, false);
    saveGame(state);
    renderHud();
    renderOverlay();
    return;
  }

  const buyAttr = target.getAttribute("data-buy");
  if (buyAttr) {
    if (buyTrait(state, buyAttr)) {
      saveGame(state);
      renderHud();
      renderOverlay();
    }
    return;
  }

  const upAttr = target.getAttribute("data-move-up");
  if (upAttr !== null) {
    reorderTrait(state, Number(upAttr), -1);
    renderOverlay();
    return;
  }

  const downAttr = target.getAttribute("data-move-down");
  if (downAttr !== null) {
    reorderTrait(state, Number(downAttr), 1);
    renderOverlay();
    return;
  }

  const sellAttr = target.getAttribute("data-sell-slot");
  if (sellAttr !== null) {
    removeTrait(state, Number(sellAttr));
    renderHud();
    renderOverlay();
    return;
  }

  const agendaAttr = target.getAttribute("data-agenda");
  if (agendaAttr) {
    state.agenda = agendaAttr as DailyAgenda;
    renderOverlay();
    return;
  }

  const focusAttr = target.getAttribute("data-focus");
  if (focusAttr !== null) {
    state.focusTargetId = focusAttr === "" ? null : focusAttr;
    renderOverlay();
    return;
  }

  const lunchAttr = target.getAttribute("data-lunch-choice");
  if (lunchAttr) {
    if (pickLunchChoice(state, lunchAttr)) {
      saveGame(state);
      renderHud();
      renderOverlay();
    }
    return;
  }

  const action = target.getAttribute("data-action");
  if (action === "pause") {
    state.paused = !state.paused;
    renderHud();
  } else if (action === "mute") {
    state.muted = !state.muted;
    renderHud();
  } else if (action === "continue-save" && existingSave) {
    state = existingSave;
    renderHud();
    renderOverlay();
  } else if (action === "reroll") {
    if (rerollShop(state)) {
      renderHud();
      renderOverlay();
    }
  } else if (action === "clock-in") {
    showLunchTweak = false;
    clockInMorning(state);
    saveGame(state);
    renderHud();
    renderOverlay();
  } else if (action === "toggle-lunch-tweak") {
    showLunchTweak = !showLunchTweak;
    renderOverlay();
  } else if (action === "back-from-lunch") {
    showLunchTweak = false;
    returnFromLunch(state);
    saveGame(state);
    renderHud();
    renderOverlay();
  } else if (action === "next-day") {
    advanceAfterEod(state);
    saveGame(state);
    renderHud();
    renderOverlay();
  } else if (action === "enter-stage-2") {
    startStage(state, "corporate_office", true);
    saveGame(state);
    renderHud();
    renderOverlay();
  } else if (action === "endless") {
    continueEndlessWallStreet(state);
    saveGame(state);
    renderHud();
    renderOverlay();
  }
});

window.addEventListener("keydown", (e) => {
  if (e.key === " ") {
    if (state.phase === "morning_auto" || state.phase === "afternoon_auto") {
      e.preventDefault();
      state.paused = !state.paused;
      renderHud();
    }
  } else if (e.key === "1") {
    state.speed = 1;
    renderHud();
  } else if (e.key === "2") {
    state.speed = 2;
    renderHud();
  } else if (e.key === "3" || e.key === "4") {
    state.speed = 4;
    renderHud();
  } else if (e.key.toLowerCase() === "m") {
    state.muted = !state.muted;
    renderHud();
  }
});

let lastTime = performance.now();
let hudAcc = 0;

function frame(now: number): void {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  const prevPhase = state.phase;
  stepShift(state, dt);

  while (state.soundQueue.length > 0) {
    const s = state.soundQueue.shift()!;
    playSound(s, state.muted);
  }

  renderVenueCanvas(canvasEl, state, now / 1000);

  hudAcc += dt;
  if (hudAcc >= 0.12 || prevPhase !== state.phase) {
    hudAcc = 0;
    renderHud();
    renderTicker();
    if (prevPhase !== state.phase) {
      saveGame(state);
      renderOverlay();
    }
  }

  requestAnimationFrame(frame);
}

renderHud();
renderTicker();
renderOverlay();
requestAnimationFrame(frame);
