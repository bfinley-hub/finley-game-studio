import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/plus-jakarta-sans";
import "./ui/style.css";

import {
  activeSynergies,
  FAMILIES,
  OFFICE_ITEMS,
  SYNERGIES,
  TRAIT_MAP,
  type OfficeItemDef,
} from "./data/traits";
import {
  advanceToNextDay,
  buyOfficeItem,
  buyTrait,
  chooseLunchOption,
  clearSave,
  createNewGame,
  currentVenue,
  formatClock,
  loadState,
  milestoneForDay,
  rerollShop,
  saveState,
  sellTrait,
  startMorningShift,
  stepSimulation,
  triggerHideInterrupt,
  triggerPinInterrupt,
  type GameState,
} from "./engine/simulation";
import { playChainChime, playSound, unlockAudio } from "./ui/audio";
import { renderVenueCanvas } from "./ui/venueRenderer";

const hudEl = document.getElementById("hud") as HTMLElement;
const canvasEl = document.getElementById("venue-canvas") as HTMLCanvasElement;
const overlayEl = document.getElementById("overlay") as HTMLElement;
const tickerEl = document.getElementById("ticker") as HTMLElement;

let state: GameState = loadState();
let lastRenderedPhase = "";
let lastLogCount = -1;
let logDrawerOpen = false;

// Build stable HUD DOM once (zero innerHTML thrashing so speed/interrupt clicks NEVER drop!)
interface HudRefs {
  venuePill: HTMLSpanElement;
  clockSpan: HTMLSpanElement;
  bannerSpan: HTMLSpanElement;
  quotaWrap: HTMLDivElement;
  quotaText: HTMLSpanElement;
  quotaFill: HTMLDivElement;
  heatPill: HTMLSpanElement;
  writeUpPill: HTMLSpanElement;
  cashPill: HTMLSpanElement;
  hideBtn: HTMLButtonElement;
  pinBtn: HTMLButtonElement;
  speedBtns: Record<1 | 2 | 4, HTMLButtonElement>;
  pauseBtn: HTMLButtonElement;
  muteBtn: HTMLButtonElement;
}

interface TickerRefs {
  tag: HTMLSpanElement;
  text: HTMLSpanElement;
  toggleBtn: HTMLButtonElement;
  drawer: HTMLDivElement;
}

function initHud(): HudRefs {
  hudEl.innerHTML = `
    <div class="hud-group">
      <span class="hud-pill venue" id="h-venue"></span>
      <div class="ritual-banner">
        <span class="ritual-clock" id="h-clock">9:00 AM</span>
        <span id="h-banner">MORNING BRIEFING</span>
      </div>
    </div>
    <div class="hud-group">
      <div class="quota-wrap" id="h-quota-wrap">
        <span id="h-quota-text">OUT 0/90</span>
        <div class="quota-bar"><div class="quota-fill" id="h-quota-fill"></div></div>
      </div>
      <span class="hud-pill heat-low" id="h-heat">HEAT 10%</span>
      <span class="hud-pill writeups" id="h-writeups">📋 0/2</span>
      <span class="hud-pill cash" id="h-cash">$75</span>
    </div>
    <div class="hud-controls">
      <button class="ctrl-btn int-hide" id="btn-int-hide" title="Duck to Cooler/Breakroom (-12 Heat + Breakroom trigger)">🧊 Hide (2)</button>
      <button class="ctrl-btn int-pin" id="btn-int-pin" title="Deflect Heat onto rival (-14 Heat + Written Up chain)">👉 Pin It (2)</button>
      <button class="ctrl-btn active" id="btn-spd-1">1x</button>
      <button class="ctrl-btn" id="btn-spd-2">2x</button>
      <button class="ctrl-btn" id="btn-spd-4">4x</button>
      <button class="ctrl-btn" id="btn-pause">⏸</button>
      <button class="ctrl-btn" id="btn-mute">🔊</button>
    </div>
  `;

  const refs: HudRefs = {
    venuePill: hudEl.querySelector("#h-venue")!,
    clockSpan: hudEl.querySelector("#h-clock")!,
    bannerSpan: hudEl.querySelector("#h-banner")!,
    quotaWrap: hudEl.querySelector("#h-quota-wrap")!,
    quotaText: hudEl.querySelector("#h-quota-text")!,
    quotaFill: hudEl.querySelector("#h-quota-fill")!,
    heatPill: hudEl.querySelector("#h-heat")!,
    writeUpPill: hudEl.querySelector("#h-writeups")!,
    cashPill: hudEl.querySelector("#h-cash")!,
    hideBtn: hudEl.querySelector("#btn-int-hide")!,
    pinBtn: hudEl.querySelector("#btn-int-pin")!,
    speedBtns: {
      1: hudEl.querySelector("#btn-spd-1")!,
      2: hudEl.querySelector("#btn-spd-2")!,
      4: hudEl.querySelector("#btn-spd-4")!,
    },
    pauseBtn: hudEl.querySelector("#btn-pause")!,
    muteBtn: hudEl.querySelector("#btn-mute")!,
  };

  refs.hideBtn.addEventListener("click", () => {
    unlockAudio();
    if (triggerHideInterrupt(state)) {
      saveState(state);
      updateHud();
    }
  });

  refs.pinBtn.addEventListener("click", () => {
    unlockAudio();
    if (triggerPinInterrupt(state)) {
      saveState(state);
      updateHud();
    }
  });

  ([1, 2, 4] as const).forEach((spd) => {
    refs.speedBtns[spd].addEventListener("click", () => {
      unlockAudio();
      state.speed = spd;
      state.paused = false;
      updateHud();
    });
  });

  refs.pauseBtn.addEventListener("click", () => {
    unlockAudio();
    state.paused = !state.paused;
    updateHud();
  });

  refs.muteBtn.addEventListener("click", () => {
    unlockAudio();
    state.muted = !state.muted;
    updateHud();
  });

  return refs;
}

function initTicker(): TickerRefs {
  tickerEl.innerHTML = `
    <div class="ticker-bar">
      <div class="ticker-latest">
        <span class="ticker-tag" id="t-tag">SHIFT</span>
        <span id="t-text">Prep your Trigger-Chain build in the Morning Briefing.</span>
      </div>
      <button class="ctrl-btn" id="btn-log-toggle">Log (0) ▲</button>
    </div>
    <div class="log-drawer hidden" id="t-drawer"></div>
  `;

  const refs: TickerRefs = {
    tag: tickerEl.querySelector("#t-tag")!,
    text: tickerEl.querySelector("#t-text")!,
    toggleBtn: tickerEl.querySelector("#btn-log-toggle")!,
    drawer: tickerEl.querySelector("#t-drawer")!,
  };

  refs.toggleBtn.addEventListener("click", () => {
    logDrawerOpen = !logDrawerOpen;
    refs.drawer.classList.toggle("hidden", !logDrawerOpen);
    refs.toggleBtn.textContent = `Log (${state.shiftLog.length}) ${logDrawerOpen ? "▼" : "▲"}`;
  });

  return refs;
}

const hud = initHud();
const ticker = initTicker();

function updateHud(): void {
  const venue = currentVenue(state);
  const stageDay = state.day - venue.startDay + 1;
  const stageTotal = venue.endDay - venue.startDay + 1;
  hud.venuePill.textContent = `${venue.id === "liquor_store" ? "Slick Rick's" : "Apex Synergy"} · Day ${state.day} (${stageDay}/${stageTotal})`;
  hud.clockSpan.textContent = formatClock(state.clockMin);
  hud.bannerSpan.textContent = state.activeBanner;

  const pct = Math.min(100, Math.round((state.dayOutput / Math.max(1, state.dayQuota)) * 100));
  hud.quotaText.textContent = `OUT ${state.dayOutput}/${state.dayQuota}`;
  hud.quotaFill.style.width = `${pct}%`;
  hud.quotaWrap.classList.toggle("met", state.dayOutput >= state.dayQuota);

  hud.heatPill.textContent = `${venue.id === "liquor_store" ? "SUSPICION" : "HR HEAT"} ${Math.round(state.heat)}%`;
  hud.heatPill.className =
    "hud-pill " + (state.heat >= 70 ? "heat-high" : state.heat >= 40 ? "heat-mid" : "heat-low");

  hud.writeUpPill.textContent = `📋 ${state.writeUps}/2`;
  hud.writeUpPill.className = "hud-pill writeups" + (state.writeUps >= 1 ? " danger" : "");
  hud.cashPill.textContent = `$${state.cash}`;

  const liveShift = state.phase === "auto_morning" || state.phase === "auto_afternoon";
  const canInt = liveShift && state.interruptsLeft > 0;
  hud.hideBtn.textContent = `🧊 Hide (${state.interruptsLeft})`;
  hud.pinBtn.textContent = `👉 Pin It (${state.interruptsLeft})`;
  hud.hideBtn.disabled = !canInt;
  hud.pinBtn.disabled = !canInt;

  ([1, 2, 4] as const).forEach((spd) => {
    hud.speedBtns[spd].classList.toggle("active", !state.paused && state.speed === spd);
  });
  hud.pauseBtn.classList.toggle("active", state.paused);
  hud.pauseBtn.textContent = state.paused ? "▶" : "⏸";
  hud.muteBtn.textContent = state.muted ? "🔇" : "🔊";

  // Update Shift Log strip & drawer only when log count changes
  if (state.shiftLog.length !== lastLogCount) {
    lastLogCount = state.shiftLog.length;
    const latest = state.shiftLog[state.shiftLog.length - 1];
    if (latest) {
      ticker.tag.textContent = latest.tag;
      ticker.tag.className = `ticker-tag ${latest.tone}`;
      ticker.text.textContent = `[${latest.time}] ${latest.text}`;
    }
    ticker.toggleBtn.textContent = `Log (${state.shiftLog.length}) ${logDrawerOpen ? "▼" : "▲"}`;
    ticker.drawer.innerHTML = [...state.shiftLog]
      .reverse()
      .map(
        (entry) => `
        <div class="log-row">
          <span class="log-time">${entry.time}</span>
          <span class="ticker-tag ${entry.tone}">${entry.tag}</span>
          <span>${entry.text}</span>
        </div>
      `,
      )
      .join("");
  }
}

function renderMorningModal(): void {
  const venue = currentVenue(state);
  const activeSyns = new Set(activeSynergies(state.equipped).map((s) => s.id));
  const milestone = milestoneForDay(state);

  const slotsHtml = [0, 1, 2, 3]
    .map((idx) => {
      const eq = state.equipped[idx];
      if (!eq) {
        return `<div class="trait-card empty">Slot ${idx + 1} · Empty</div>`;
      }
      const def = TRAIT_MAP[eq.id];
      const fam = FAMILIES[def.family];
      const refund = Math.round(def.cost * 0.5 * eq.level);
      return `
        <div class="trait-card" style="border-color: ${fam.color}66">
          <div class="trait-top">
            <span class="trait-name">${fam.icon} ${def.name}</span>
            <span class="lv-badge">Lv ${eq.level}</span>
          </div>
          <span class="trigger-pill">${def.triggerLabel}</span>
          <div class="trait-effect">${def.effectText}</div>
          <button class="btn btn-secondary btn-sm" data-sell="${eq.id}">Sell (+$${refund})</button>
        </div>
      `;
    })
    .join("");

  const shopHtml = state.shopTraits
    .map((tid) => {
      const def = TRAIT_MAP[tid];
      if (!def) return "";
      const fam = FAMILIES[def.family];
      const owned = state.equipped.find((e) => e.id === tid);
      const isUpgrade = Boolean(owned && owned.level < 3);
      const fullAndNew = !owned && state.equipped.length >= 4;
      const canBuy = state.cash >= def.cost && !fullAndNew;
      const btnLabel = isUpgrade
        ? `⬆ Upgrade Lv ${owned!.level + 1} ($${def.cost})`
        : fullAndNew
          ? "Slots Full (Sell 1)"
          : `Buy ($${def.cost})`;

      return `
        <div class="trait-card ${isUpgrade ? "upgrade-glow" : ""}">
          <div class="trait-top">
            <span class="trait-name">${fam.icon} ${def.name}</span>
            <span style="color:${fam.color};font-weight:800;font-size:0.72rem">${fam.shortName}</span>
          </div>
          <span class="trigger-pill">${def.triggerLabel}</span>
          <div class="trait-effect">${def.effectText}</div>
          <button class="btn ${isUpgrade ? "btn-primary" : "btn-secondary"} btn-sm" data-buy="${tid}" ${canBuy ? "" : "disabled"}>
            ${btnLabel}
          </button>
        </div>
      `;
    })
    .join("");

  const itemsHtml = OFFICE_ITEMS.map((it) => {
    const bought = state.itemsBoughtToday.includes(it.id);
    const canBuy = !bought && state.cash >= it.cost;
    return `
      <div class="trait-card">
        <div class="trait-top">
          <span class="trait-name">${it.icon} ${it.name}</span>
          <span style="color:#4ade80;font-weight:800">$${it.cost}</span>
        </div>
        <div class="trait-effect">${it.desc}</div>
        <button class="btn btn-secondary btn-sm" data-item="${it.id}" ${canBuy ? "" : "disabled"}>
          ${bought ? "✓ Used Today" : `Buy ($${it.cost})`}
        </button>
      </div>
    `;
  }).join("");

  const synHtml = SYNERGIES.map(
    (s) => `
      <span class="syn-pill ${activeSyns.has(s.id) ? "active" : ""}" title="${s.bonusText}">
        ${s.icon} ${s.name} (${s.requirement})
      </span>
    `,
  ).join("");

  overlayEl.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <div>
          <h2 class="modal-title">Day ${state.day} Morning Briefing · ${venue.name}</h2>
          <p class="modal-sub">
            Daily Quota: <strong style="color:#fde047">${state.dayQuota} Output</strong> ·
            Write-Ups: <strong style="color:${state.writeUps ? "#f87171" : "#4ade80"}">${state.writeUps}/2</strong> ·
            Cash: <strong style="color:#4ade80">$${state.cash}</strong>
            ${milestone ? ` · <strong style="color:#c084fc">⚡ 3:20 PM SHOWDOWN: ${milestone.title}</strong>` : ""}
          </p>
        </div>
        <button class="btn btn-secondary btn-sm" id="btn-reset-run">New Run</button>
      </div>

      <div class="forecast-box">
        <div class="forecast-head">📡 TODAY'S FORECAST: ${state.forecast.headline}</div>
        <div class="forecast-hint">${state.forecast.hint}</div>
      </div>

      <div class="section-label">
        <span>Equipped Personality Build (${state.equipped.length}/4 Slots · Buy duplicates to Upgrade Lv 1→3)</span>
      </div>
      <div class="slots-grid">${slotsHtml}</div>
      <div class="synergy-strip">${synHtml}</div>

      <div class="section-label">
        <span>Personality Trait Shop</span>
        <button class="btn btn-secondary btn-sm" id="btn-reroll" ${state.cash >= state.rerollCost ? "" : "disabled"}>
          🎲 Reroll ($${state.rerollCost})
        </button>
      </div>
      <div class="shop-grid">${shopHtml}</div>

      <div class="section-label"><span>1-Use Office Items (Today Only)</span></div>
      <div class="shop-grid">${itemsHtml}</div>

      <div class="modal-footer">
        <span style="font-size:0.78rem;color:#94a3b8">
          Tip: You get 2 Live Shift Interrupts (🧊 Hide / 👉 Pin It) during the 9–5 auto-shift!
        </span>
        <button class="btn btn-primary" id="btn-clock-in">Clock In (9:00 AM) →</button>
      </div>
    </div>
  `;

  overlayEl.querySelectorAll<HTMLButtonElement>("[data-buy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      unlockAudio();
      if (buyTrait(state, btn.dataset.buy!)) {
        saveState(state);
        renderMorningModal();
        updateHud();
      }
    });
  });

  overlayEl.querySelectorAll<HTMLButtonElement>("[data-sell]").forEach((btn) => {
    btn.addEventListener("click", () => {
      unlockAudio();
      if (sellTrait(state, btn.dataset.sell!)) {
        saveState(state);
        renderMorningModal();
        updateHud();
      }
    });
  });

  overlayEl.querySelectorAll<HTMLButtonElement>("[data-item]").forEach((btn) => {
    btn.addEventListener("click", () => {
      unlockAudio();
      if (buyOfficeItem(state, btn.dataset.item as OfficeItemDef["id"])) {
        saveState(state);
        renderMorningModal();
        updateHud();
      }
    });
  });

  overlayEl.querySelector("#btn-reroll")?.addEventListener("click", () => {
    unlockAudio();
    if (rerollShop(state)) {
      saveState(state);
      renderMorningModal();
      updateHud();
    }
  });

  overlayEl.querySelector("#btn-clock-in")?.addEventListener("click", () => {
    unlockAudio();
    startMorningShift(state);
    saveState(state);
    syncOverlay();
    updateHud();
  });

  overlayEl.querySelector("#btn-reset-run")?.addEventListener("click", () => {
    unlockAudio();
    clearSave();
    state = createNewGame();
    lastLogCount = -1;
    saveState(state);
    renderMorningModal();
    updateHud();
  });
}

function renderLunchModal(): void {
  const lunch = state.currentLunch;
  if (!lunch) return;

  const choicesHtml = lunch.choices
    .map(
      (c) => `
      <button class="lunch-choice" data-lunch="${c.id}">
        <span class="lunch-label">${c.label}</span>
        <span class="lunch-imm">Now: ${c.immediatePreview}</span>
        <span class="lunch-payoff">⚡ ${c.payoffPreview}</span>
      </button>
    `,
    )
    .join("");

  overlayEl.innerHTML = `
    <div class="modal" style="width:min(680px,100%)">
      <div class="modal-header">
        <div>
          <h2 class="modal-title">🥪 ${lunch.title}</h2>
          <p class="modal-sub">
            Mid-Day Check: <strong style="color:#fde047">${state.dayOutput} / ${state.dayQuota} Output</strong> ·
            Heat: <strong style="color:${state.heat >= 60 ? "#f87171" : "#93c5fd"}">${Math.round(state.heat)}%</strong>
          </p>
        </div>
      </div>
      <p style="font-size:0.9rem;line-height:1.45;color:#e2e8f0;margin:0 0 14px">${lunch.prompt}</p>
      ${choicesHtml}
    </div>
  `;

  overlayEl.querySelectorAll<HTMLButtonElement>("[data-lunch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      unlockAudio();
      if (chooseLunchOption(state, btn.dataset.lunch!)) {
        saveState(state);
        syncOverlay();
        updateHud();
      }
    });
  });
}

function renderEodModal(): void {
  const s = state.lastSummary;
  if (!s) return;

  const ritualsHtml = s.ritualsSurvived
    .map(
      (r) => `
      <div class="ritual-item">
        <span><strong style="color:#e2e8f0">${r.banner}</strong> <span style="color:#94a3b8">(${r.triggerBadge})</span></span>
        <span style="white-space:nowrap;font-weight:800;color:${r.chainCount >= 2 ? "#facc15" : "#4ade80"}">
          ${r.chainCount >= 2 ? `⚡ CHAIN x${r.chainCount} · ` : ""}+${r.outputGained} Out
        </span>
      </div>
    `,
    )
    .join("");

  const totalPay = s.basePay + s.overachieverBonus + s.milestoneBonus;

  overlayEl.innerHTML = `
    <div class="modal" style="width:min(740px,100%)">
      <div class="modal-header">
        <div>
          <h2 class="modal-title">
            ${s.quotaMet ? "✅" : "⚠️"} Day ${s.day} EOD Report · ${s.quotaMet ? "QUOTA MET!" : "QUOTA MISSED (+1 WRITE-UP)"}
          </h2>
          <p class="modal-sub">
            ${s.promotedToCorporate ? "🎉 PROMOTED TO STAGE 2: APEX SYNERGY CORP!" : "5:00 PM Clock-Out Summary"}
          </p>
        </div>
      </div>

      ${
        s.milestoneHeadline
          ? `<div class="forecast-box"><div class="forecast-head">🏆 SHOWDOWN: ${s.milestoneHeadline}</div></div>`
          : ""
      }

      <div class="eod-grid">
        <div class="stat-box">
          <div class="stat-k">Output vs Quota</div>
          <div class="stat-v" style="color:${s.quotaMet ? "#4ade80" : "#f87171"}">${s.output} / ${s.quota}</div>
        </div>
        <div class="stat-box">
          <div class="stat-k">Cash Earned</div>
          <div class="stat-v" style="color:#4ade80">+$${totalPay}</div>
        </div>
        <div class="stat-box">
          <div class="stat-k">Best Chain</div>
          <div class="stat-v" style="color:#fde047">${s.maxChain >= 2 ? `CHAIN x${s.maxChain}!` : `${s.maxChain}x`}</div>
        </div>
        <div class="stat-box">
          <div class="stat-k">Write-Ups</div>
          <div class="stat-v" style="color:${state.writeUps ? "#f87171" : "#93c5fd"}">${state.writeUps} / 2</div>
        </div>
      </div>

      ${
        s.lunchPayoffSummary
          ? `<p style="font-size:0.82rem;color:#fde047;margin:0 0 10px">🥪 Afternoon Payoff: ${s.lunchPayoffSummary}</p>`
          : ""
      }

      <div class="section-label"><span>All Rituals Survived Today (${s.ritualsSurvived.length})</span></div>
      <div class="ritual-list">${ritualsHtml}</div>

      <div class="modal-footer">
        <span style="font-size:0.78rem;color:#94a3b8">
          Base Pay: $${s.basePay} · Overachiever: +$${s.overachieverBonus}${s.milestoneBonus ? ` · Showdown: +$${s.milestoneBonus}` : ""}
        </span>
        <button class="btn btn-primary" id="btn-next-day">
          ${s.promotedToCorporate ? "Start Stage 2: Corporate Office →" : `Advance to Day ${state.day + 1} →`}
        </button>
      </div>
    </div>
  `;

  overlayEl.querySelector("#btn-next-day")?.addEventListener("click", () => {
    unlockAudio();
    advanceToNextDay(state);
    saveState(state);
    syncOverlay();
    updateHud();
  });
}

function renderEndModal(victory: boolean): void {
  overlayEl.innerHTML = `
    <div class="modal" style="width:min(580px,100%);text-align:center">
      <h2 class="modal-title" style="font-size:1.55rem;color:${victory ? "#4ade80" : "#f87171"}">
        ${victory ? "👑 BOARDROOM COUP COMPLETE!" : "📦 YOU'RE FIRED! (PINK SLIP)"}
      </h2>
      <p style="font-size:0.92rem;color:#e2e8f0;line-height:1.5;margin:10px 0 16px">
        ${
          victory
            ? "You survived Slick Rick's Liquor Store, hijacked every corporate ritual at Apex Synergy Corp, and took VP Vance's corner office!"
            : state.firedReason ?? "Two Write-Ups and HR deactivated your badge before 5:01 PM."
        }
      </p>
      <div class="forecast-box" style="text-align:left">
        <div class="forecast-head">📋 HR Exit File — Worst Workplace Sin</div>
        <div class="forecast-hint">"${state.worstSin}"</div>
      </div>
      <div class="eod-grid" style="grid-template-columns:repeat(3,1fr)">
        <div class="stat-box"><div class="stat-k">Days Reached</div><div class="stat-v">Day ${state.day}</div></div>
        <div class="stat-box"><div class="stat-k">Highest Chain</div><div class="stat-v" style="color:#fde047">x${state.maxChainEver}</div></div>
        <div class="stat-box"><div class="stat-k">Total Earned</div><div class="stat-v" style="color:#4ade80">$${state.totalCashEarned}</div></div>
      </div>
      <button class="btn btn-primary" id="btn-new-run" style="margin-top:8px">Start Fresh Run →</button>
    </div>
  `;

  overlayEl.querySelector("#btn-new-run")?.addEventListener("click", () => {
    unlockAudio();
    clearSave();
    state = createNewGame();
    lastLogCount = -1;
    saveState(state);
    syncOverlay();
    updateHud();
  });
}

function syncOverlay(): void {
  if (state.phase === lastRenderedPhase) return;
  lastRenderedPhase = state.phase;

  if (state.phase === "morning") {
    overlayEl.classList.remove("hidden");
    renderMorningModal();
  } else if (state.phase === "lunch") {
    overlayEl.classList.remove("hidden");
    renderLunchModal();
  } else if (state.phase === "eod") {
    overlayEl.classList.remove("hidden");
    renderEodModal();
  } else if (state.phase === "fired") {
    overlayEl.classList.remove("hidden");
    renderEndModal(false);
  } else if (state.phase === "victory") {
    overlayEl.classList.remove("hidden");
    renderEndModal(true);
  } else {
    overlayEl.classList.add("hidden");
    overlayEl.innerHTML = "";
  }
}

function flushAudio(): void {
  while (state.audioQueue.length > 0) {
    const sig = state.audioQueue.shift()!;
    if (sig.kind === "chain") {
      playChainChime(sig.chainCount ?? 1, state.muted);
    } else {
      playSound(sig.kind, state.muted);
    }
  }
}

let lastTime = performance.now();
function loop(now: number): void {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  stepSimulation(state, dt);
  flushAudio();
  syncOverlay();
  updateHud();
  renderVenueCanvas(canvasEl, state, now / 1000);

  requestAnimationFrame(loop);
}

// Initial paint
syncOverlay();
updateHud();
requestAnimationFrame(loop);
