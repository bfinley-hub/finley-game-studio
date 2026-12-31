import {
  buildBluffChoices,
  GOSSIP_LINES,
  PROP_META,
  resolveBluffChoice,
} from "../data/disc";
import { LEVELS } from "../data/levels";
import type {
  BluffChoice,
  ContextAction,
  GameState,
  NpcState,
  PlayerState,
  Vec2,
} from "../types";
import {
  clamp,
  findPath,
  getSightBlockers,
  getSolidColliders,
  isPointInVisionCone,
  normalizeAngle,
  pointInRect,
  resolveCircleRects,
} from "./geometry";

export const PLAYER_SPEED = 168;
export const LAPTOP_WALK_DURATION = 5.0;
export const LAPTOP_WALK_COOLDOWN = 11.0;
export const DECOY_DURATION = 8.0;
export const DECOY_COOLDOWN = 10.0;
export const DECOY_LURE_RADIUS = 320;
export const INTERACT_RANGE = 66;

export interface StepEvents {
  pickedUp?: string;
  objectiveDone?: string;
  bluffTriggered?: string;
  decoyDropped?: boolean;
  laptopWalkStarted?: boolean;
  accompliceRecruited?: string;
  levelCleared?: boolean;
  fired?: boolean;
  suspicionTick?: boolean;
}

function createNpcState(def: GameState["level"]["npcs"][number]): NpcState {
  const start = def.waypoints[0] ?? { x: 200, y: 200 };
  const next = def.waypoints[1] ?? start;
  const facing =
    next.x === start.x && next.y === start.y
      ? 0
      : Math.atan2(next.y - start.y, next.x - start.x);
  return {
    def,
    x: start.x,
    y: start.y,
    facing,
    radius: 15,
    waypointIndex: def.waypoints.length > 1 ? 1 : 0,
    pauseTimer: 0.4,
    suspicion: 0,
    alertState: "patrol",
    graceTimer: 0,
    lureTarget: null,
    lureTimer: 0,
    speech: null,
    walkPhase: 0,
  };
}

export function createGameState(levelIndex = 0, startPhase: GameState["phase"] = "title"): GameState {
  const clampedIndex = clamp(levelIndex, 0, LEVELS.length - 1);
  const level = LEVELS[clampedIndex];
  const player: PlayerState = {
    x: level.playerStart.x,
    y: level.playerStart.y,
    vx: 0,
    vy: 0,
    facing: 0,
    radius: 14,
    hidingSpotId: null,
    laptopWalkTimer: 0,
    laptopWalkCooldown: 0,
    decoyCooldown: 0,
    props: { coffee: 0, forged_form: 0, exec_memo: 0 },
    path: [],
    walkPhase: 0,
  };

  return {
    phase: startPhase,
    levelIndex: clampedIndex,
    level,
    player,
    npcs: level.npcs.map(createNpcState),
    completedObjectives: new Set<string>(),
    collectedPickups: new Set<string>(),
    exposed: 0,
    decoy: null,
    bluff: null,
    toasts: [],
    nextToastId: 1,
    nearestAction: null,
    stats: {
      elapsedSec: 0,
      bluffsPassed: 0,
      bluffsFailed: 0,
      accomplicesMade: 0,
      decoysUsed: 0,
    },
    firedReason: "",
    soundMuted: false,
  };
}

export function addToast(
  state: GameState,
  text: string,
  tone: "info" | "good" | "warn" | "bad" = "info",
  duration = 3.2,
): void {
  state.toasts.push({
    id: state.nextToastId++,
    text,
    tone,
    timer: duration,
  });
  if (state.toasts.length > 3) {
    state.toasts.shift();
  }
}

export function allObjectivesDone(state: GameState): boolean {
  return state.completedObjectives.size >= state.level.objectives.length;
}

export function setTapTarget(state: GameState, worldPt: Vec2): void {
  if (state.phase !== "playing") return;
  if (state.player.hidingSpotId) {
    state.player.hidingSpotId = null;
  }
  const path = findPath(
    { x: state.player.x, y: state.player.y },
    worldPt,
    state.level,
    state.player.radius,
  );
  state.player.path = path;
}

export function activateLaptopWalk(state: GameState): boolean {
  if (state.phase !== "playing") return false;
  if (state.player.laptopWalkTimer > 0 || state.player.laptopWalkCooldown > 0) return false;
  state.player.hidingSpotId = null;
  state.player.laptopWalkTimer = LAPTOP_WALK_DURATION;
  state.player.laptopWalkCooldown = LAPTOP_WALK_COOLDOWN;
  addToast(state, "Open Laptop Power-Walk! [D] & [I] ignore you for 5s.", "good", 2.8);
  return true;
}

export function dropGossipDecoy(state: GameState): boolean {
  if (state.phase !== "playing") return false;
  if (state.player.decoyCooldown > 0) return false;
  const line = GOSSIP_LINES[state.stats.decoysUsed % GOSSIP_LINES.length];
  state.decoy = {
    x: state.player.x,
    y: state.player.y,
    timer: DECOY_DURATION,
    maxTimer: DECOY_DURATION,
    radius: DECOY_LURE_RADIUS,
    line,
  };
  state.player.decoyCooldown = DECOY_COOLDOWN;
  state.stats.decoysUsed += 1;

  let luredCount = 0;
  for (const npc of state.npcs) {
    if (npc.def.disc === "I" && npc.alertState !== "accomplice") {
      const dist = Math.hypot(npc.x - state.decoy.x, npc.y - state.decoy.y);
      if (dist <= DECOY_LURE_RADIUS) {
        npc.alertState = "lured";
        npc.lureTarget = { x: state.decoy.x, y: state.decoy.y };
        npc.lureTimer = DECOY_DURATION;
        npc.suspicion = Math.max(0, npc.suspicion - 35);
        npc.speech = { text: "\"WAIT — tell me everything!!\"", timer: 3.0 };
        luredCount += 1;
      }
    }
  }

  addToast(
    state,
    luredCount > 0
      ? `Gossip Decoy lured ${luredCount} [I] coworker!`
      : "Gossip Decoy dropped! (Lures nearby [I] coworkers)",
    luredCount > 0 ? "good" : "info",
    2.8,
  );
  return true;
}

export function computeNearestAction(state: GameState): ContextAction | null {
  const p = state.player;
  if (p.hidingSpotId) {
    const spot = state.level.hidingSpots.find((h) => h.id === p.hidingSpotId);
    return {
      kind: "unhide",
      targetId: p.hidingSpotId,
      label: spot ? `Step Out (${spot.label})` : "Step Out",
      x: p.x,
      y: p.y,
    };
  }

  let best: ContextAction | null = null;
  let bestDist = INTERACT_RANGE;

  // 1. Exit if unlocked
  if (allObjectivesDone(state)) {
    const ex = state.level.exit;
    const ecx = ex.x + ex.w / 2;
    const ecy = ex.y + ex.h / 2;
    const d = Math.hypot(p.x - ecx, p.y - ecy);
    if (d <= INTERACT_RANGE + 22) {
      return {
        kind: "exit",
        targetId: "exit",
        label: `Escape · ${ex.label}`,
        x: ecx,
        y: ecy,
      };
    }
  }

  // 2. Give Coffee to nearby S coworker
  if (p.props.coffee > 0) {
    for (const npc of state.npcs) {
      if (npc.def.disc === "S" && npc.alertState !== "accomplice") {
        const d = Math.hypot(p.x - npc.x, p.y - npc.y);
        if (d <= INTERACT_RANGE + 14 && d < bestDist + 14) {
          bestDist = d;
          best = {
            kind: "befriend",
            targetId: npc.def.id,
            label: `Give Coffee to ${npc.def.name} [S]`,
            x: npc.x,
            y: npc.y,
          };
        }
      }
    }
  }

  // 3. Objectives
  for (const obj of state.level.objectives) {
    if (state.completedObjectives.has(obj.id)) continue;
    const d = Math.hypot(p.x - obj.x, p.y - obj.y);
    if (d <= INTERACT_RANGE && d < bestDist) {
      bestDist = d;
      best = {
        kind: "objective",
        targetId: obj.id,
        label: obj.actionVerb,
        x: obj.x,
        y: obj.y,
      };
    }
  }

  // 4. Pickups
  for (const pk of state.level.pickups) {
    if (!pk.replenishable && state.collectedPickups.has(pk.id)) continue;
    if (pk.replenishable && p.props[pk.kind] >= 2) continue;
    const d = Math.hypot(p.x - pk.x, p.y - pk.y);
    if (d <= INTERACT_RANGE && d < bestDist) {
      bestDist = d;
      best = {
        kind: "pickup",
        targetId: pk.id,
        label: `Grab ${pk.label}`,
        x: pk.x,
        y: pk.y,
      };
    }
  }

  // 5. Hiding spots
  for (const spot of state.level.hidingSpots) {
    const d = Math.hypot(p.x - spot.x, p.y - spot.y);
    if (d <= spot.radius + 26 && d < bestDist + 10) {
      bestDist = d;
      best = {
        kind: "hide",
        targetId: spot.id,
        label: `Hide: ${spot.label}`,
        x: spot.x,
        y: spot.y,
      };
    }
  }

  return best;
}

export function performContextAction(state: GameState): StepEvents {
  const events: StepEvents = {};
  if (state.phase !== "playing") return events;
  const action = computeNearestAction(state);
  if (!action) return events;

  if (action.kind === "unhide") {
    state.player.hidingSpotId = null;
    addToast(state, "Stepped back onto the floor.", "info", 1.8);
    return events;
  }

  if (action.kind === "hide") {
    const spot = state.level.hidingSpots.find((h) => h.id === action.targetId);
    if (spot) {
      state.player.hidingSpotId = spot.id;
      state.player.x = spot.x;
      state.player.y = spot.y;
      state.player.path = [];
      addToast(state, `Hidden in ${spot.label} — invisible to patrols!`, "good", 2.2);
    }
    return events;
  }

  if (action.kind === "pickup") {
    const pk = state.level.pickups.find((p) => p.id === action.targetId);
    if (pk) {
      if (!pk.replenishable) state.collectedPickups.add(pk.id);
      const gain = pk.kind === "forged_form" ? 2 : 1;
      state.player.props[pk.kind] = Math.min(2, state.player.props[pk.kind] + gain);
      events.pickedUp = pk.label;
      addToast(
        state,
        `Picked up ${PROP_META[pk.kind].icon} ${pk.label}!`,
        "good",
        2.6,
      );
    }
    return events;
  }

  if (action.kind === "befriend") {
    const npc = state.npcs.find((n) => n.def.id === action.targetId);
    if (npc && state.player.props.coffee > 0) {
      state.player.props.coffee -= 1;
      npc.alertState = "accomplice";
      npc.suspicion = 0;
      npc.speech = { text: "\"Coffee?! You're my hero. I got your back ★\"", timer: 4.0 };
      state.stats.accomplicesMade += 1;
      events.accompliceRecruited = npc.def.name;
      addToast(
        state,
        `${npc.def.name} [S] is now your Accomplice ★ (vouches for you nearby!)`,
        "good",
        3.6,
      );
    }
    return events;
  }

  if (action.kind === "objective") {
    const obj = state.level.objectives.find((o) => o.id === action.targetId);
    if (obj && !state.completedObjectives.has(obj.id)) {
      state.completedObjectives.add(obj.id);
      events.objectiveDone = obj.title;
      addToast(state, obj.doneToast, "good", 3.5);
      if (allObjectivesDone(state)) {
        addToast(state, `ALL 3 DONE! Slip out via ${state.level.exit.label}!`, "good", 4.5);
      }
    }
    return events;
  }

  if (action.kind === "exit" && allObjectivesDone(state)) {
    state.phase = state.levelIndex >= LEVELS.length - 1 ? "victory" : "level_clear";
    events.levelCleared = true;
    return events;
  }

  return events;
}

export function triggerBluffCheck(state: GameState, npc: NpcState): void {
  const accList = npc.def.accusations;
  const accusation =
    accList[
      (state.stats.bluffsPassed + state.stats.bluffsFailed + npc.def.name.length) %
        accList.length
    ];
  state.bluff = {
    npcId: npc.def.id,
    npcName: npc.def.name,
    npcRole: npc.def.role,
    npcDisc: npc.def.disc,
    accusation,
    choices: buildBluffChoices(npc, state.player, state.npcs),
    resolution: null,
  };
  state.phase = "bluff";
  state.player.path = [];
}

export function answerBluffCheck(state: GameState, choiceId: string): StepEvents {
  const events: StepEvents = {};
  if (state.phase !== "bluff" || !state.bluff || state.bluff.resolution) return events;
  const choice: BluffChoice | undefined = state.bluff.choices.find((c) => c.id === choiceId);
  if (!choice) return events;

  const npc = state.npcs.find((n) => n.def.id === state.bluff!.npcId);
  const res = resolveBluffChoice(state.bluff.npcDisc, choice);

  // Consume prop if used
  if (choice.kind === "prop" && choice.prop && state.player.props[choice.prop] > 0) {
    state.player.props[choice.prop] -= 1;
  }

  state.exposed = clamp(state.exposed + res.exposedDelta, 0, 100);
  state.bluff.resolution = res;

  if (res.success) {
    state.stats.bluffsPassed += 1;
    if (npc) {
      npc.suspicion = 0;
      if (res.recruitedAccomplice) {
        npc.alertState = "accomplice";
        state.stats.accomplicesMade += 1;
        events.accompliceRecruited = npc.def.name;
      } else {
        npc.alertState = "grace";
        npc.graceTimer = choice.kind === "prop" ? 6.0 : 5.2;
        npc.facing = normalizeAngle(npc.facing + Math.PI); // turns away!
      }
      npc.speech = { text: res.npcReply, timer: 3.5 };
    }
  } else {
    state.stats.bluffsFailed += 1;
    if (npc) {
      npc.suspicion = 35;
      npc.alertState = "grace";
      npc.graceTimer = 2.4; // brief window to run so player isn't soft-locked
      npc.speech = { text: res.npcReply, timer: 3.5 };
    }
    if (state.exposed >= 100) {
      state.firedReason = `${state.bluff.npcName} [${state.bluff.npcDisc}] blew your cover!`;
      events.fired = true;
    }
  }

  return events;
}

export function closeBluffModal(state: GameState): void {
  if (!state.bluff) return;
  state.bluff = null;
  if (state.exposed >= 100) {
    state.phase = "fired";
  } else {
    state.phase = "playing";
  }
}

export function stepGame(
  state: GameState,
  dt: number,
  moveInput: Vec2,
): StepEvents {
  const events: StepEvents = {};
  const clampedDt = Math.min(dt, 0.08);

  // Update toasts regardless of phase
  for (let i = state.toasts.length - 1; i >= 0; i--) {
    state.toasts[i].timer -= clampedDt;
    if (state.toasts[i].timer <= 0) state.toasts.splice(i, 1);
  }

  if (state.phase !== "playing") return events;

  state.stats.elapsedSec += clampedDt;
  const p = state.player;

  // Cooldowns
  if (p.laptopWalkTimer > 0) p.laptopWalkTimer = Math.max(0, p.laptopWalkTimer - clampedDt);
  if (p.laptopWalkCooldown > 0) p.laptopWalkCooldown = Math.max(0, p.laptopWalkCooldown - clampedDt);
  if (p.decoyCooldown > 0) p.decoyCooldown = Math.max(0, p.decoyCooldown - clampedDt);

  if (state.decoy) {
    state.decoy.timer -= clampedDt;
    if (state.decoy.timer <= 0) {
      state.decoy = null;
    }
  }

  // Player movement: manual vector overrides tap path
  let ix = moveInput.x;
  let iy = moveInput.y;
  const mag = Math.hypot(ix, iy);
  if (mag > 0.05) {
    p.path = [];
    if (p.hidingSpotId) p.hidingSpotId = null;
    const scale = mag > 1 ? 1 / mag : 1;
    ix *= scale;
    iy *= scale;
  } else if (p.path.length > 0 && !p.hidingSpotId) {
    const target = p.path[0];
    const dx = target.x - p.x;
    const dy = target.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d < 8) {
      p.path.shift();
      ix = 0;
      iy = 0;
    } else {
      ix = dx / d;
      iy = dy / d;
    }
  }

  const speed = p.laptopWalkTimer > 0 ? PLAYER_SPEED * 1.18 : PLAYER_SPEED;
  p.vx = ix * speed;
  p.vy = iy * speed;

  const solids = getSolidColliders(state.level);
  if (!p.hidingSpotId && (Math.abs(p.vx) > 0.1 || Math.abs(p.vy) > 0.1)) {
    const nextPos = resolveCircleRects(
      p.x + p.vx * clampedDt,
      p.y + p.vy * clampedDt,
      p.radius,
      solids,
    );
    p.x = nextPos.x;
    p.y = nextPos.y;
    p.facing = Math.atan2(p.vy, p.vx);
    p.walkPhase += clampedDt * 11;
  }

  // Auto-exit when walking onto unlocked Exit zone
  if (allObjectivesDone(state) && pointInRect(p.x, p.y, state.level.exit)) {
    state.phase = state.levelIndex >= LEVELS.length - 1 ? "victory" : "level_clear";
    events.levelCleared = true;
    return events;
  }

  // Update NPCs
  const blockers = getSightBlockers(state.level);
  for (const npc of state.npcs) {
    if (npc.speech) {
      npc.speech.timer -= clampedDt;
      if (npc.speech.timer <= 0) npc.speech = null;
    }

    if (npc.alertState === "grace") {
      npc.graceTimer -= clampedDt;
      if (npc.graceTimer <= 0) {
        npc.alertState = "patrol";
      }
    }

    // Movement: lured vs patrol
    if (npc.alertState === "lured" && npc.lureTarget) {
      npc.lureTimer -= clampedDt;
      const dx = npc.lureTarget.x - npc.x;
      const dy = npc.lureTarget.y - npc.y;
      const d = Math.hypot(dx, dy);
      if (d > 26) {
        const step = Math.min(d, npc.def.speed * 1.1 * clampedDt);
        const pos = resolveCircleRects(
          npc.x + (dx / d) * step,
          npc.y + (dy / d) * step,
          npc.radius,
          solids,
        );
        npc.x = pos.x;
        npc.y = pos.y;
        npc.facing = Math.atan2(dy, dx);
        npc.walkPhase += clampedDt * 9;
      } else {
        npc.facing = Math.atan2(dy, dx);
      }
      if (npc.lureTimer <= 0) {
        npc.alertState = "patrol";
        npc.lureTarget = null;
      }
    } else if (npc.def.waypoints.length > 0 && npc.alertState !== "suspicious") {
      if (npc.pauseTimer > 0) {
        npc.pauseTimer -= clampedDt;
      } else {
        const wp = npc.def.waypoints[npc.waypointIndex];
        const dx = wp.x - npc.x;
        const dy = wp.y - npc.y;
        const d = Math.hypot(dx, dy);
        if (d < 8) {
          npc.waypointIndex = (npc.waypointIndex + 1) % npc.def.waypoints.length;
          npc.pauseTimer = 0.65;
        } else {
          const step = Math.min(d, npc.def.speed * clampedDt);
          const pos = resolveCircleRects(
            npc.x + (dx / d) * step,
            npc.y + (dy / d) * step,
            npc.radius,
            solids,
          );
          npc.x = pos.x;
          npc.y = pos.y;
          const targetAngle = Math.atan2(dy, dx);
          const diff = normalizeAngle(targetAngle - npc.facing);
          npc.facing = normalizeAngle(npc.facing + clamp(diff, -5 * clampedDt, 5 * clampedDt));
          npc.walkPhase += clampedDt * 8;
        }
      }
    }

    // Vision & Suspicion check
    const immuneByHide = p.hidingSpotId !== null;
    const immuneByAlly = npc.alertState === "accomplice";
    const immuneByGrace = npc.alertState === "grace";
    const immuneByLaptop =
      p.laptopWalkTimer > 0 && (npc.def.disc === "D" || npc.def.disc === "I");

    const distToPlayer = Math.hypot(p.x - npc.x, p.y - npc.y);
    const bumped = distToPlayer < p.radius + npc.radius + 4;
    const seen =
      !immuneByHide &&
      !immuneByAlly &&
      !immuneByGrace &&
      !immuneByLaptop &&
      (bumped || isPointInVisionCone(npc, p.x, p.y, blockers));

    if (seen) {
      // Closer = faster suspicion buildup; C & D spot quickest!
      const proximity = clamp(1 - distToPlayer / npc.def.visionRange, 0.25, 1);
      const discRate = npc.def.disc === "C" ? 135 : npc.def.disc === "D" ? 120 : 95;
      npc.suspicion = Math.min(100, npc.suspicion + discRate * (0.65 + proximity) * clampedDt);
      npc.facing = Math.atan2(p.y - npc.y, p.x - npc.x);
      if (npc.alertState !== "lured") {
        npc.alertState = "suspicious";
      }
      events.suspicionTick = true;

      if (npc.suspicion >= 100 || bumped) {
        npc.suspicion = 100;
        triggerBluffCheck(state, npc);
        events.bluffTriggered = npc.def.name;
        return events;
      }
    } else {
      if (npc.suspicion > 0) {
        npc.suspicion = Math.max(0, npc.suspicion - 42 * clampedDt);
        if (npc.suspicion === 0 && npc.alertState === "suspicious") {
          npc.alertState = "patrol";
        }
      }
    }
  }

  state.nearestAction = computeNearestAction(state);
  return events;
}
