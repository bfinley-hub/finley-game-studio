import "./ui/style.css";
import { DISC_META, PROP_META } from "./data/disc";
import { LEVELS } from "./data/levels";
import {
  activateLaptopWalk,
  addToast,
  allObjectivesDone,
  answerBluffCheck,
  closeBluffModal,
  createGameState,
  dropGossipDecoy,
  performContextAction,
  setTapTarget,
  stepGame,
} from "./engine/game";
import type { GameState, PropKind } from "./types";
import { sound } from "./ui/audio";
import { StealthRenderer, type ThumbstickVisual } from "./ui/renderer";

const hudEl = document.getElementById("hud") as HTMLElement;
const canvasEl = document.getElementById("game-canvas") as HTMLCanvasElement;
const toastStackEl = document.getElementById("toast-stack") as HTMLElement;
const objDrawerEl = document.getElementById("obj-drawer") as HTMLElement;
const overlayEl = document.getElementById("overlay") as HTMLElement;
const controlsBarEl = document.getElementById("controls-bar") as HTMLElement;

let state: GameState = createGameState(0, "title");
const renderer = new StealthRenderer(canvasEl);

let showObjDrawer = false;
let showHelpModal = false;
let lastHudKey = "";
let lastCtrlKey = "";
let lastOverlayKey = "";

const keys = new Set<string>();

const thumbstick: ThumbstickVisual = {
  active: false,
  originX: 0,
  originY: 0,
  currX: 0,
  currY: 0,
};
let activePointerId: number | null = null;
let pointerDownClient = { x: 0, y: 0 };
let pointerDragged = false;

function startLevel(levelIndex: number): void {
  const muted = state.soundMuted;
  state = createGameState(levelIndex, "playing");
  state.soundMuted = muted;
  sound.muted = muted;
  showObjDrawer = false;
  showHelpModal = false;
  renderer.resetCamera(state);
  addToast(state, `${state.level.name} — Complete 3 objectives & escape!`, "info", 3.6);
  forceSyncUi();
}

function forceSyncUi(): void {
  lastHudKey = "";
  lastCtrlKey = "";
  lastOverlayKey = "";
  syncUi();
}

// Keyboard input (Desktop)
window.addEventListener("keydown", (e) => {
  const code = e.code;
  if (
    code === "ArrowUp" ||
    code === "ArrowDown" ||
    code === "ArrowLeft" ||
    code === "ArrowRight" ||
    code === "Space"
  ) {
    e.preventDefault();
  }
  keys.add(code);

  if (state.phase === "playing" && !showHelpModal) {
    if (code === "KeyE" || code === "Space") {
      handleInteract();
    } else if (code === "KeyQ") {
      handleLaptopWalk();
    } else if (code === "KeyF") {
      handleDecoy();
    }
  } else if (state.phase === "bluff" && state.bluff?.resolution && (code === "Space" || code === "Enter")) {
    closeBluffModal(state);
    forceSyncUi();
  }
});

window.addEventListener("keyup", (e) => {
  keys.delete(e.code);
});

window.addEventListener("resize", () => {
  renderer.resize();
});

// Pointer / Touch input on Canvas (Tap-to-walk + Floating Virtual Thumbstick!)
canvasEl.addEventListener("pointerdown", (e) => {
  if (state.phase !== "playing" || showHelpModal) return;
  if (activePointerId !== null) return;
  activePointerId = e.pointerId;
  canvasEl.setPointerCapture(e.pointerId);
  pointerDownClient = { x: e.clientX, y: e.clientY };
  pointerDragged = false;

  const rect = canvasEl.getBoundingClientRect();
  thumbstick.originX = e.clientX - rect.left;
  thumbstick.originY = e.clientY - rect.top;
  thumbstick.currX = thumbstick.originX;
  thumbstick.currY = thumbstick.originY;
});

canvasEl.addEventListener("pointermove", (e) => {
  if (e.pointerId !== activePointerId) return;
  const dx = e.clientX - pointerDownClient.x;
  const dy = e.clientY - pointerDownClient.y;
  if (!pointerDragged && Math.hypot(dx, dy) > 14) {
    pointerDragged = true;
    thumbstick.active = true;
  }
  if (pointerDragged) {
    const rect = canvasEl.getBoundingClientRect();
    thumbstick.currX = e.clientX - rect.left;
    thumbstick.currY = e.clientY - rect.top;
  }
});

function endPointer(e: PointerEvent): void {
  if (e.pointerId !== activePointerId) return;
  if (!pointerDragged && state.phase === "playing" && !showHelpModal) {
    const worldPt = renderer.screenToWorld(e.clientX, e.clientY);
    // If tapping right on the nearest interactable, trigger it immediately!
    const act = state.nearestAction;
    if (act && Math.hypot(worldPt.x - act.x, worldPt.y - act.y) < 38) {
      handleInteract();
    } else {
      setTapTarget(state, worldPt);
    }
  }
  activePointerId = null;
  pointerDragged = false;
  thumbstick.active = false;
}

canvasEl.addEventListener("pointerup", endPointer);
canvasEl.addEventListener("pointercancel", endPointer);

function handleInteract(): void {
  const ev = performContextAction(state);
  if (ev.pickedUp) sound.pickup();
  if (ev.objectiveDone) sound.objective();
  if (ev.accompliceRecruited) sound.bluffPass();
  if (ev.levelCleared) sound.victory();
  forceSyncUi();
}

function handleLaptopWalk(): void {
  if (activateLaptopWalk(state)) {
    sound.pickup();
    forceSyncUi();
  }
}

function handleDecoy(): void {
  if (dropGossipDecoy(state)) {
    sound.decoy();
    forceSyncUi();
  }
}

function getMoveVector(): { x: number; y: number } {
  let x = 0;
  let y = 0;
  if (keys.has("KeyW") || keys.has("ArrowUp")) y -= 1;
  if (keys.has("KeyS") || keys.has("ArrowDown")) y += 1;
  if (keys.has("KeyA") || keys.has("ArrowLeft")) x -= 1;
  if (keys.has("KeyD") || keys.has("ArrowRight")) x += 1;

  if (x === 0 && y === 0 && thumbstick.active) {
    const dx = thumbstick.currX - thumbstick.originX;
    const dy = thumbstick.currY - thumbstick.originY;
    const d = Math.hypot(dx, dy);
    if (d > 6) {
      const mag = Math.min(1, d / 34);
      x = (dx / d) * mag;
      y = (dy / d) * mag;
    }
  }
  return { x, y };
}

function renderHud(): void {
  const done = state.completedObjectives.size;
  const total = state.level.objectives.length;
  const exp = Math.round(state.exposed);
  const propsKey = `${state.player.props.coffee}-${state.player.props.forged_form}-${state.player.props.exec_memo}`;
  const key = `${state.levelIndex}|${done}/${total}|${exp}|${propsKey}|${state.soundMuted}|${showObjDrawer}`;
  if (key === lastHudKey) return;
  lastHudKey = key;

  const expColor = exp >= 70 ? "#ef4444" : exp >= 35 ? "#f59e0b" : "#22c55e";
  const propChips = (["coffee", "forged_form", "exec_memo"] as PropKind[])
    .filter((k) => state.player.props[k] > 0)
    .map(
      (k) =>
        `<span class="prop-chip" title="${PROP_META[k].label}">${PROP_META[k].icon} ×${state.player.props[k]}</span>`,
    )
    .join("");

  hudEl.innerHTML = `
    <div class="hud-left">
      <div class="hud-level" title="${state.level.name}">${state.level.name}</div>
      <button id="btn-objs" class="hud-pill ${done >= total ? "done" : ""}" type="button">
        ${done >= total ? "✓ EXIT OPEN" : `★ ${done}/${total}`}
      </button>
    </div>
    <div class="hud-center">
      <div class="exposed-wrap">
        <div class="exposed-top">
          <span>Exposed</span>
          <span style="color:${expColor}">${exp}%</span>
        </div>
        <div class="exposed-track">
          <div class="exposed-fill" style="width:${exp}%;background:${expColor}"></div>
        </div>
      </div>
    </div>
    <div class="hud-right">
      ${propChips}
      <button id="btn-help" class="icon-btn" type="button" title="DiSC Guide">?</button>
      <button id="btn-mute" class="icon-btn" type="button" title="Toggle Sound">${state.soundMuted ? "🔇" : "🔊"}</button>
    </div>
  `;

  hudEl.querySelector("#btn-objs")?.addEventListener("click", () => {
    showObjDrawer = !showObjDrawer;
    forceSyncUi();
  });
  hudEl.querySelector("#btn-help")?.addEventListener("click", () => {
    showHelpModal = !showHelpModal;
    forceSyncUi();
  });
  hudEl.querySelector("#btn-mute")?.addEventListener("click", () => {
    state.soundMuted = !state.soundMuted;
    sound.muted = state.soundMuted;
    forceSyncUi();
  });

  // Objective checklist drawer
  objDrawerEl.classList.toggle("hidden", !showObjDrawer);
  if (showObjDrawer) {
    const exitUnlocked = allObjectivesDone(state);
    objDrawerEl.innerHTML = `
      <h3>Shift Objectives</h3>
      <ul class="obj-list">
        ${state.level.objectives
          .map((o) => {
            const isDone = state.completedObjectives.has(o.id);
            return `<li class="${isDone ? "done" : ""}"><span>${isDone ? "✓" : "○"}</span><span>${o.title}</span></li>`;
          })
          .join("")}
        <li class="${exitUnlocked ? "" : ""}" style="color:${exitUnlocked ? "#86efac" : "#94a3b8"}">
          <span>${exitUnlocked ? "★" : "🔒"}</span>
          <span>Escape via ${state.level.exit.label}</span>
        </li>
      </ul>
    `;
  }
}

function renderControls(): void {
  const act = state.nearestAction;
  const lapActive = Math.ceil(state.player.laptopWalkTimer);
  const lapCd = Math.ceil(state.player.laptopWalkCooldown);
  const decCd = Math.ceil(state.player.decoyCooldown);
  const key = `${state.phase}|${act?.label ?? ""}|${lapActive}|${lapCd}|${decCd}`;
  if (key === lastCtrlKey) return;
  lastCtrlKey = key;

  const actLabel = act ? act.label : "Interact / Hide";
  const lapLabel = lapActive > 0 ? `Laptop (${lapActive}s)` : lapCd > 0 ? `Laptop (${lapCd}s)` : "Laptop Walk";
  const decLabel = decCd > 0 ? `Gossip (${decCd}s)` : "Gossip Decoy";

  controlsBarEl.innerHTML = `
    <div class="ctrl-buttons">
      <button id="ctrl-act" class="ctrl-btn primary ${act ? "ready" : ""}" type="button" ${!act ? "disabled" : ""}>
        <span>${actLabel}</span>
        <span class="ctrl-sub">E / Space / Tap</span>
      </button>
      <button id="ctrl-laptop" class="ctrl-btn ${lapActive > 0 ? "active" : ""}" type="button" ${lapCd > 0 || lapActive > 0 ? "disabled" : ""}>
        <span>💻 ${lapLabel}</span>
        <span class="ctrl-sub">Ignores [D] &amp; [I]</span>
      </button>
      <button id="ctrl-decoy" class="ctrl-btn" type="button" ${decCd > 0 ? "disabled" : ""}>
        <span>🗣️ ${decLabel}</span>
        <span class="ctrl-sub">Lures [I] 8s</span>
      </button>
    </div>
    <div class="desktop-hint">WASD / Arrows · Tap or Drag Floor · E Act · Q Laptop · F Decoy</div>
  `;

  controlsBarEl.querySelector("#ctrl-act")?.addEventListener("click", handleInteract);
  controlsBarEl.querySelector("#ctrl-laptop")?.addEventListener("click", handleLaptopWalk);
  controlsBarEl.querySelector("#ctrl-decoy")?.addEventListener("click", handleDecoy);
}

function renderToasts(): void {
  toastStackEl.innerHTML = state.toasts
    .map((t) => `<div class="toast ${t.tone}">${t.text}</div>`)
    .join("");
}

function renderOverlay(): void {
  const bluffKey = state.bluff
    ? `${state.bluff.npcId}|${state.bluff.resolution ? state.bluff.resolution.summary : "pending"}`
    : "none";
  const key = `${state.phase}|${state.levelIndex}|${bluffKey}|${showHelpModal}`;
  if (key === lastOverlayKey) return;
  lastOverlayKey = key;

  if (showHelpModal) {
    overlayEl.classList.remove("hidden");
    overlayEl.innerHTML = `
      <div class="modal-card">
        <h2 class="modal-title">DiSC Field Guide</h2>
        <p class="modal-sub">Every coworker's letter tells you how to beat their vision cone or bluff check:</p>
        <div class="disc-grid">
          ${(["D", "I", "S", "C"] as const)
            .map(
              (code) => `
            <div class="disc-card ${code}">
              <strong style="color:${DISC_META[code].color}">[${code}] ${DISC_META[code].name}</strong>
              <span>${DISC_META[code].shortRule}</span>
            </div>`,
            )
            .join("")}
        </div>
        <p class="modal-sub"><strong>Controls:</strong> Desktop: WASD / Arrows + E/Space. Mobile: Tap anywhere to walk, or drag floor as a thumbstick, plus bottom action buttons.</p>
        <button id="btn-close-help" class="btn-big" type="button">Back to the Floor</button>
      </div>
    `;
    overlayEl.querySelector("#btn-close-help")?.addEventListener("click", () => {
      showHelpModal = false;
      forceSyncUi();
    });
    return;
  }

  if (state.phase === "title") {
    overlayEl.classList.remove("hidden");
    overlayEl.innerHTML = `
      <div class="modal-card">
        <div>
          <h1 class="modal-title">Culture Fit: Imposter on the Floor</h1>
          <p class="modal-sub">A 2D DiSC Social Stealth &amp; Bluffing game. Sneak past vision cones, complete 3 workplace sabotage jobs, bluff your way out of trouble, and escape before hitting 100% Exposed!</p>
        </div>
        <div class="disc-grid">
          ${(["D", "I", "S", "C"] as const)
            .map(
              (code) => `
            <div class="disc-card ${code}">
              <strong style="color:${DISC_META[code].color}">[${code}] ${DISC_META[code].name}</strong>
              <span>${DISC_META[code].shortRule}</span>
            </div>`,
            )
            .join("")}
        </div>
        <div class="level-picks">
          <button id="btn-play-0" class="btn-big good" type="button">Play Level 1: Slick Rick's Liquor Store</button>
          <button id="btn-play-1" class="btn-ghost" type="button">Level 2: Apex Synergy Corp</button>
          <button id="btn-play-2" class="btn-ghost" type="button">Level 3: The Executive Boardroom</button>
        </div>
      </div>
    `;
    overlayEl.querySelector("#btn-play-0")?.addEventListener("click", () => startLevel(0));
    overlayEl.querySelector("#btn-play-1")?.addEventListener("click", () => startLevel(1));
    overlayEl.querySelector("#btn-play-2")?.addEventListener("click", () => startLevel(2));
    return;
  }

  if (state.phase === "bluff" && state.bluff) {
    const b = state.bluff;
    const meta = DISC_META[b.npcDisc];
    overlayEl.classList.remove("hidden");

    const resHtml = b.resolution
      ? `
        <div class="bluff-result ${b.resolution.success ? "pass" : "fail"}">
          <strong>${b.resolution.success ? "✓ BLUFF PASSED!" : "✕ BUSTED!"}</strong>
          <div>${b.resolution.npcReply}</div>
          <small style="color:#cbd5e1">${b.resolution.summary}</small>
        </div>
        <button id="btn-bluff-continue" class="btn-big ${b.resolution.success ? "good" : "danger"}" type="button">
          ${state.exposed >= 100 ? "See Pink Slip →" : "Slip Away →"}
        </button>
      `
      : `
        <div class="bluff-choices">
          ${b.choices
            .map(
              (c) => `
            <button class="bluff-btn ${c.kind !== "disc" ? "special" : ""}" data-choice="${c.id}" type="button">
              <span>${c.label}</span>
              <span class="bluff-tag">${c.tag}</span>
            </button>`,
            )
            .join("")}
        </div>
      `;

    overlayEl.innerHTML = `
      <div class="modal-card">
        <div class="bluff-header">
          <div class="bluff-badge" style="background:${meta.color}">${b.npcDisc}</div>
          <div>
            <h2 class="modal-title" style="font-size:1.2rem">${b.npcName} · ${b.npcRole}</h2>
            <p class="modal-sub" style="font-size:0.78rem">[${b.npcDisc}] ${meta.name} — ${meta.counterTip}</p>
          </div>
        </div>
        <p class="bluff-quote">${b.accusation}</p>
        ${resHtml}
      </div>
    `;

    overlayEl.querySelectorAll<HTMLButtonElement>("[data-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = btn.dataset.choice!;
        const ev = answerBluffCheck(state, cid);
        if (state.bluff?.resolution?.success) sound.bluffPass();
        else if (ev.fired) sound.fired();
        else sound.bluffFail();
        forceSyncUi();
      });
    });

    overlayEl.querySelector("#btn-bluff-continue")?.addEventListener("click", () => {
      closeBluffModal(state);
      forceSyncUi();
    });
    return;
  }

  if (state.phase === "fired") {
    overlayEl.classList.remove("hidden");
    overlayEl.innerHTML = `
      <div class="modal-card">
        <h2 class="modal-title" style="color:#f87171">PINK SLIP — FIRED!</h2>
        <p class="modal-sub">${state.firedReason || "Security escorted you out with a cardboard box."}</p>
        <div class="stats-row">
          <div class="stat-box"><strong>${state.completedObjectives.size}/3</strong><span>Objectives</span></div>
          <div class="stat-box"><strong>${state.stats.bluffsPassed}</strong><span>Bluffs Passed</span></div>
          <div class="stat-box"><strong>${Math.round(state.stats.elapsedSec)}s</strong><span>Survived</span></div>
        </div>
        <button id="btn-retry" class="btn-big danger" type="button">Retry ${state.level.name}</button>
        <button id="btn-menu" class="btn-ghost" type="button">Level Select</button>
      </div>
    `;
    overlayEl.querySelector("#btn-retry")?.addEventListener("click", () => startLevel(state.levelIndex));
    overlayEl.querySelector("#btn-menu")?.addEventListener("click", () => {
      state.phase = "title";
      forceSyncUi();
    });
    return;
  }

  if (state.phase === "level_clear") {
    const nextLvl = LEVELS[state.levelIndex + 1];
    overlayEl.classList.remove("hidden");
    overlayEl.innerHTML = `
      <div class="modal-card">
        <h2 class="modal-title" style="color:#4ade80">PROMOTED! SHIFT CLEARED</h2>
        <p class="modal-sub">You bluffed your way right out of <strong>${state.level.name}</strong> without getting fired.</p>
        <div class="stats-row">
          <div class="stat-box"><strong>${Math.round(state.exposed)}%</strong><span>Exposed</span></div>
          <div class="stat-box"><strong>${state.stats.bluffsPassed}</strong><span>Bluffs Passed</span></div>
          <div class="stat-box"><strong>${Math.round(state.stats.elapsedSec)}s</strong><span>Time</span></div>
        </div>
        <button id="btn-next" class="btn-big good" type="button">Next: ${nextLvl.name} →</button>
        <button id="btn-replay" class="btn-ghost" type="button">Replay Level</button>
      </div>
    `;
    overlayEl.querySelector("#btn-next")?.addEventListener("click", () => startLevel(state.levelIndex + 1));
    overlayEl.querySelector("#btn-replay")?.addEventListener("click", () => startLevel(state.levelIndex));
    return;
  }

  if (state.phase === "victory") {
    overlayEl.classList.remove("hidden");
    overlayEl.innerHTML = `
      <div class="modal-card">
        <h2 class="modal-title" style="color:#fde047">★ CHIEF IMPOSTER OFFICER!</h2>
        <p class="modal-sub">From Slick Rick's Liquor Store all the way to VP Vance's Corner Chair — nobody ever checked your references.</p>
        <div class="stats-row">
          <div class="stat-box"><strong>${Math.round(state.exposed)}%</strong><span>Final Exposed</span></div>
          <div class="stat-box"><strong>${state.stats.bluffsPassed}</strong><span>Bluffs Passed</span></div>
          <div class="stat-box"><strong>${state.stats.accomplicesMade}</strong><span>Allies Made</span></div>
        </div>
        <button id="btn-restart" class="btn-big good" type="button">Play Again from Level 1</button>
        <button id="btn-menu" class="btn-ghost" type="button">Level Select</button>
      </div>
    `;
    overlayEl.querySelector("#btn-restart")?.addEventListener("click", () => startLevel(0));
    overlayEl.querySelector("#btn-menu")?.addEventListener("click", () => {
      state.phase = "title";
      forceSyncUi();
    });
    return;
  }

  overlayEl.classList.add("hidden");
}

function syncUi(): void {
  renderHud();
  renderControls();
  renderOverlay();
  renderToasts();
}

// Expose tiny debug hook for automated Chrome verification
(window as unknown as { __cultureFit?: unknown }).__cultureFit = {
  getState: () => state,
  startLevel,
};

// Main loop
let lastTime = performance.now();
function frame(now: number): void {
  const dt = Math.min(0.08, (now - lastTime) / 1000);
  lastTime = now;

  if (!showHelpModal) {
    const ev = stepGame(state, dt, getMoveVector());
    if (ev.bluffTriggered) sound.alert();
    if (ev.levelCleared) sound.victory();
  }

  renderer.render(state, dt, thumbstick, now / 1000);
  syncUi();
  requestAnimationFrame(frame);
}

forceSyncUi();
requestAnimationFrame(frame);
