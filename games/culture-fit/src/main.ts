import "./ui/style.css";
import { DISC_META, getCounterType, getTypeEffectiveness } from "./data/disc.ts";
import {
  ELITE_FOUR,
  F500_RIVALS,
  GYMS,
  ITEMS,
  MOVES,
  SPECIES,
  STARTER_IDS,
} from "./data/roster.ts";
import {
  BUILDINGS,
  getBuildingAtDoor,
  getGrassZoneAt,
  getSignAt,
  isWalkable,
  type BuildingDef,
} from "./data/worldMap.ts";
import {
  attemptRecruit,
  awardXpAndLevelUp,
  buyItem,
  calculateDamage,
  calculateRecruitChance,
  canChallengeEliteFour,
  createInitialSave,
  createTrainerBattle,
  firstAliveIndex,
  foundCompany,
  getNextF500Rival,
  healParty,
  pickEnemyMove,
  recordEliteFourVictory,
  recordF500Victory,
  recordGymVictory,
  spawnWildEncounter,
  unitDisplayName,
  useEndorsementItem,
  useHealingItem,
} from "./engine/battle.ts";
import type {
  BattleContext,
  Direction,
  GameScreen,
  GymDef,
  ItemId,
  SaveState,
  UnitInstance,
} from "./types.ts";
import { sfx } from "./ui/audio.ts";
import { renderOverworld, screenToTile } from "./ui/overworldRenderer.ts";
import { BattleVfxEngine } from "./ui/battleVfx.ts";
import { battleBackdropUrl, portraitStyle, speciesPortraitStyle, speciesSpriteUrl } from "./ui/sprites.ts";

const SAVE_KEY = "culture_fit_rpg_v5";

type OverworldModal =
  | { kind: "none" }
  | { kind: "team" }
  | { kind: "bag" }
  | { kind: "mart" }
  | { kind: "map" }
  | { kind: "f500" }
  | { kind: "gym"; gymId: GymDef["id"] }
  | { kind: "e4" }
  | { kind: "dialogue"; title: string; speaker: string; text: string; onClose?: () => void };

type BattleSubMenu = "root" | "fight" | "team" | "bag" | "forced_switch" | "busy";

const MOM_LINES = [
  "You're 28, you live in my basement, and you haven't updated your resume since 2021!",
  "Grab ONE personality trait off the kitchen table, go grind the local jobs, and earn all 4 Job Badges!",
  "If you work hard enough, maybe one day you'll make it to Luminary Global — #1 Best Place to Work 10 Years Running, the greatest company in the world!",
];

const TWIST_LINES = [
  {
    speaker: "CEO Sterling",
    text: "Hahaha! 'Greatest Company in the World'? That's just our PR campaign! Luminary Global secretly rigs the Fortune 500, crushes small businesses, and hoards everyone's data!",
  },
  {
    speaker: "CEO Sterling",
    text: "You're ruthless enough to fit right in. Forget those little town jobs — take a corner office and join us on the inside.",
  },
  {
    speaker: "You",
    text: "Forget your corner office! I'm walking out, building my own 6-employee team, and taking Luminary Global down from #500 to #1!",
  },
  {
    speaker: "KEY ITEM OBTAINED!",
    text: "✨ You snatched Luminary's BUSINESS INTELLIGENCE Core on the way out! It unlocks your own Company HQ and powers your F500 Scouting Radar to expose every rival's DiSC weak spots!",
  },
];

class CultureFitRPG {
  private root: HTMLElement;
  private screen: GameScreen = "title";
  private state: SaveState | null = null;
  private modal: OverworldModal = { kind: "none" };
  private momStep = 0;
  private twistStep = 0;

  // Overworld movement & animation
  private canvas: HTMLCanvasElement | null = null;
  private walkPhase = 0;
  private lastMoveAt = 0;
  private keysHeld = new Set<string>();
  private targetTile: { x: number; y: number } | null = null;
  private stepsSinceEncounter = 0;

  // Battle state
  private battle: BattleContext | null = null;
  private battleMenu: BattleSubMenu = "root";
  private animTarget: "none" | "enemy_hit" | "player_hit" | "wobble" = "none";
  private lungeSide: "none" | "player" | "enemy" = "none";
  private arenaShake = false;
  private battleVfx = new BattleVfxEngine();
  private pendingVfx: Array<() => void> = [];
  private evolutionNotice: { from: string; to: string; speciesId: string } | null = null;

  constructor(root: HTMLElement) {
    this.root = root;
    this.bindGlobalKeys();
    this.render();
    this.loop(performance.now());
  }

  private loadSave(): SaveState | null {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as SaveState;
      if (parsed && parsed.version === 5 && Array.isArray(parsed.party) && parsed.party.length > 0) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }

  private persist(): void {
    if (!this.state) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch {
      // ignore storage quota errors
    }
  }

  private bindGlobalKeys(): void {
    window.addEventListener("keydown", (e) => {
      if (this.screen !== "overworld") return;
      if (this.modal.kind !== "none") {
        if (e.key === "Escape") {
          this.closeModal();
        }
        return;
      }
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(k)) {
        e.preventDefault();
        this.keysHeld.add(k);
        this.targetTile = null;
        this.tickMovement(performance.now());
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        this.interactAhead();
      }
    });
    window.addEventListener("keyup", (e) => {
      this.keysHeld.delete(e.key.toLowerCase());
    });
  }

  private loop = (now: number): void => {
    if (this.screen === "overworld" && this.state && this.canvas) {
      if (this.modal.kind === "none") {
        this.tickMovement(now);
      }
      this.resizeCanvasIfNeeded();
      renderOverworld({
        canvas: this.canvas,
        state: this.state,
        timeMs: now,
        walkPhase: this.walkPhase,
        targetTile: this.targetTile,
      });
    }
    requestAnimationFrame(this.loop);
  };

  private resizeCanvasIfNeeded(): void {
    if (!this.canvas) return;
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.floor(parent.clientWidth * dpr));
    const h = Math.max(240, Math.floor(parent.clientHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  private tickMovement(now: number): void {
    if (!this.state || now - this.lastMoveAt < 145) return;

    let dx = 0;
    let dy = 0;
    let dir: Direction | null = null;

    if (this.keysHeld.has("arrowup") || this.keysHeld.has("w")) {
      dy = -1;
      dir = "up";
    } else if (this.keysHeld.has("arrowdown") || this.keysHeld.has("s")) {
      dy = 1;
      dir = "down";
    } else if (this.keysHeld.has("arrowleft") || this.keysHeld.has("a")) {
      dx = -1;
      dir = "left";
    } else if (this.keysHeld.has("arrowright") || this.keysHeld.has("d")) {
      dx = 1;
      dir = "right";
    } else if (this.targetTile) {
      const diffX = this.targetTile.x - this.state.playerX;
      const diffY = this.targetTile.y - this.state.playerY;
      if (diffX === 0 && diffY === 0) {
        this.targetTile = null;
        return;
      }
      if (Math.abs(diffX) >= Math.abs(diffY)) {
        dx = Math.sign(diffX);
        dir = dx > 0 ? "right" : "left";
      } else {
        dy = Math.sign(diffY);
        dir = dy > 0 ? "down" : "up";
      }
      // If primary axis blocked, try secondary axis
      if (!isWalkable(this.state.playerX + dx, this.state.playerY + dy)) {
        if (dx !== 0 && diffY !== 0 && isWalkable(this.state.playerX, this.state.playerY + Math.sign(diffY))) {
          dx = 0;
          dy = Math.sign(diffY);
          dir = dy > 0 ? "down" : "up";
        } else if (dy !== 0 && diffX !== 0 && isWalkable(this.state.playerX + Math.sign(diffX), this.state.playerY)) {
          dy = 0;
          dx = Math.sign(diffX);
          dir = dx > 0 ? "right" : "left";
        } else {
          this.targetTile = null;
          return;
        }
      }
    }

    if (dir) {
      this.stepDirection(dir, dx, dy, now);
    }
  }

  private stepDirection(dir: Direction, dx: number, dy: number, now: number): void {
    if (!this.state) return;
    this.state.facing = dir;
    const nx = this.state.playerX + dx;
    const ny = this.state.playerY + dy;

    if (!isWalkable(nx, ny)) {
      this.targetTile = null;
      return;
    }

    this.state.playerX = nx;
    this.state.playerY = ny;
    this.walkPhase += 0.5;
    this.lastMoveAt = now;
    sfx.step();

    // Check door entry
    const doorBldg = getBuildingAtDoor(nx, ny);
    if (doorBldg) {
      this.targetTile = null;
      this.keysHeld.clear();
      this.enterBuilding(doorBldg);
      return;
    }

    // Check wild tall grass encounter
    const zoneId = getGrassZoneAt(nx, ny);
    if (zoneId) {
      this.stepsSinceEncounter += 1;
      if (this.stepsSinceEncounter >= 3 && Math.random() < 0.28) {
        this.stepsSinceEncounter = 0;
        this.targetTile = null;
        this.keysHeld.clear();
        this.startWildBattle(zoneId);
        return;
      }
    }

    this.persist();
  }

  private interactAhead(): void {
    if (!this.state) return;
    const offsets: Record<Direction, [number, number]> = {
      up: [0, -1],
      down: [0, 1],
      left: [-1, 0],
      right: [1, 0],
    };
    const [ox, oy] = offsets[this.state.facing];
    const tx = this.state.playerX + ox;
    const ty = this.state.playerY + oy;

    const door = getBuildingAtDoor(tx, ty) ?? getBuildingAtDoor(this.state.playerX, this.state.playerY);
    if (door) {
      this.enterBuilding(door);
      return;
    }
    const sign = getSignAt(tx, ty) ?? getSignAt(this.state.playerX, this.state.playerY);
    if (sign) {
      sfx.blip();
      this.modal = { kind: "dialogue", title: sign.title, speaker: "Town Sign", text: sign.text };
      this.render();
      return;
    }
    // Check if standing in grass — let A trigger a quick scout encounter!
    const zone = getGrassZoneAt(this.state.playerX, this.state.playerY);
    if (zone) {
      this.startWildBattle(zone);
    }
  }

  private enterBuilding(b: BuildingDef): void {
    if (!this.state) return;
    sfx.blip();
    // Step player back outside the door so exiting is clean
    this.state.playerX = b.fastTravelX;
    this.state.playerY = b.fastTravelY;
    this.state.facing = "down";
    this.persist();

    if (b.kind === "mom") {
      healParty(this.state.party);
      sfx.heal();
      this.persist();
      const msg = this.state.companyName
        ? `Mom: "My baby owns ${this.state.companyName} (Fortune 500 #${this.state.f500Rank})! Have some leftovers — your whole team is rested up!"`
        : `Mom: "No moving back into the basement! Here's a quick pep talk though — your team's Morale is full. Go earn those badges for Luminary Global!"`;
      this.modal = { kind: "dialogue", title: "Mom's House", speaker: "Mom", text: msg };
      this.render();
      return;
    }

    if (b.kind === "coffee") {
      healParty(this.state.party);
      sfx.heal();
      this.persist();
      const msg = this.state.eliteFourCleared
        ? `Barista: "I can't believe Luminary Global was evil all along! Fresh espresso on the house — your whole 6-slot team is back to 100% Morale & PP!"`
        : `Barista: "Welcome to Bean & Heal! Did you know Luminary Global gives employees free oat milk lattes? Your whole team's Morale & PP are fully restored!"`;
      this.modal = { kind: "dialogue", title: "Bean & Heal Coffee Shop", speaker: "Barista", text: msg };
      this.render();
      return;
    }

    if (b.kind === "mart") {
      this.modal = { kind: "mart" };
      this.render();
      return;
    }

    if (b.kind === "gym" && b.gymId) {
      this.modal = { kind: "gym", gymId: b.gymId };
      this.render();
      return;
    }

    if (b.kind === "hq") {
      if (!canChallengeEliteFour(this.state)) {
        this.modal = {
          kind: "dialogue",
          title: "Luminary Global HQ Tower",
          speaker: "Front Desk Receptionist",
          text: `Welcome to Luminary Global — #1 Best Place to Work 10 Years Running! You need all 4 Job Badges to interview with our Elite Four Board (you have ${this.state.badges.length}/4).`,
        };
        this.render();
        return;
      }
      this.modal = { kind: "e4" };
      this.render();
      return;
    }

    if (b.kind === "player_hq") {
      if (!this.state.companyName) {
        this.modal = {
          kind: "dialogue",
          title: "Vacant Office Plaza",
          speaker: "For Lease Sign",
          text: "Prime startup HQ! Beat the Luminary Global Elite Four Board to unlock your own Company HQ and grind the Fortune 500!",
        };
        this.render();
        return;
      }
      this.modal = { kind: "f500" };
      this.render();
    }
  }

  private closeModal(): void {
    const prev = this.modal;
    this.modal = { kind: "none" };
    if (prev.kind === "dialogue" && prev.onClose) {
      prev.onClose();
    }
    this.render();
  }

  private getObjectiveText(): string {
    if (!this.state) return "";
    if (this.state.badges.length < 4) {
      const nextGym = GYMS.find((g) => !this.state!.badges.includes(g.id));
      return nextGym ? `Next: ${nextGym.shortName} (${nextGym.levelRange})` : "Earn 4 Badges";
    }
    if (!this.state.eliteFourCleared) {
      return "Next: Challenge Luminary Global HQ Tower (Elite Four)!";
    }
    if (!this.state.companyName) {
      return "Found Your Own Company!";
    }
    const nextRival = getNextF500Rival(this.state);
    if (nextRival) {
      return `F500 Goal: Beat #${nextRival.rank} ${nextRival.companyName}`;
    }
    return `🏆 ${this.state.companyName} is Fortune 500 #1!`;
  }

  // === BATTLE FLOW ===
  private startWildBattle(zoneId: string): void {
    if (!this.state) return;
    const aliveIdx = firstAliveIndex(this.state.party);
    if (aliveIdx < 0) {
      healParty(this.state.party);
    }
    sfx.encounter();
    this.battle = spawnWildEncounter(zoneId);
    this.battle.playerActiveIdx = Math.max(0, firstAliveIndex(this.state.party));
    this.battleMenu = "root";
    this.screen = "battle";
    this.render();
  }

  private startGymBattle(gym: GymDef, trainerIdx: number | "leader"): void {
    if (!this.state) return;
    const aliveIdx = firstAliveIndex(this.state.party);
    if (aliveIdx < 0) {
      healParty(this.state.party);
    }
    sfx.encounter();
    if (trainerIdx === "leader") {
      this.battle = createTrainerBattle("gym_leader", gym.leader, { gymId: gym.id });
    } else {
      this.battle = createTrainerBattle("gym_trainer", gym.trainers[trainerIdx], { gymId: gym.id });
    }
    this.battle.playerActiveIdx = Math.max(0, firstAliveIndex(this.state.party));
    this.battleMenu = "root";
    this.modal = { kind: "none" };
    this.screen = "battle";
    this.render();
  }

  private startE4Battle(index: number): void {
    if (!this.state) return;
    const aliveIdx = firstAliveIndex(this.state.party);
    if (aliveIdx < 0) healParty(this.state.party);
    sfx.encounter();
    const trainer = ELITE_FOUR[index];
    this.battle = createTrainerBattle("elite_four", trainer, { e4Index: index });
    this.battle.playerActiveIdx = Math.max(0, firstAliveIndex(this.state.party));
    this.battleMenu = "root";
    this.modal = { kind: "none" };
    this.screen = "battle";
    this.render();
  }

  private startF500Battle(rank: number): void {
    if (!this.state) return;
    const rival = F500_RIVALS.find((r) => r.rank === rank);
    if (!rival) return;
    const aliveIdx = firstAliveIndex(this.state.party);
    if (aliveIdx < 0) healParty(this.state.party);
    sfx.encounter();
    this.battle = createTrainerBattle(
      "f500",
      {
        id: `f500_${rival.rank}`,
        name: rival.ceoName,
        title: `Fortune 500 #${rival.rank} · ${rival.companyName}`,
        quoteBefore: rival.tagline,
        quoteAfter:
          rival.rank === 1
            ? "No! You dismantled Luminary Global and claimed Fortune 500 #1!"
            : `Unbelievable... ${this.state.companyName} just passed us on the Fortune 500!`,
        rewardCash: rival.rewardCash,
        team: rival.team,
        spriteSheet: rival.spriteSheet,
        spriteCol: rival.spriteCol,
        spriteRow: rival.spriteRow,
      },
      { f500Rank: rival.rank, titleOverride: `#${rival.rank} ${rival.companyName}` }
    );
    this.battle.playerActiveIdx = Math.max(0, firstAliveIndex(this.state.party));
    this.battleMenu = "root";
    this.modal = { kind: "none" };
    this.screen = "battle";
    this.render();
  }

  private executePlayerMove(moveSlotIdx: number): void {
    if (!this.state || !this.battle || this.battle.finished) return;
    const b = this.battle;
    const pUnit = this.state.party[b.playerActiveIdx];
    const eUnit = b.enemyTeam[b.enemyActiveIdx];
    const slot = pUnit.moves[moveSlotIdx];
    if (!slot || slot.pp <= 0) return;

    slot.pp -= 1;
    const pMove = MOVES[slot.moveId];
    const eMove = pickEnemyMove(eUnit, pUnit);

    const playerFirst = pUnit.spd >= eUnit.spd;
    this.battleMenu = "busy";

    const runAttack = (side: "player" | "enemy"): boolean => {
      const atk = side === "player" ? this.state!.party[b.playerActiveIdx] : b.enemyTeam[b.enemyActiveIdx];
      const def = side === "player" ? b.enemyTeam[b.enemyActiveIdx] : this.state!.party[b.playerActiveIdx];
      const move = side === "player" ? pMove : eMove;
      if (atk.hp <= 0 || def.hp <= 0) return false;

      b.log.push(`${unitDisplayName(atk)} used ${move.name} [${move.type}]!`);

      if (move.effect === "heal") {
        const amt = Math.max(10, Math.round(atk.maxHp * 0.45));
        atk.hp = Math.min(atk.maxHp, atk.hp + amt);
        sfx.heal();
        const healTarget = side === "player" ? "player" : "enemy";
        this.pendingVfx.push(() => {
          this.battleVfx.playDiscAttack("S", healTarget, 1);
          this.battleVfx.spawnFloatingText(healTarget, `+${amt} HP`, "#4ade80", false);
        });
        b.log.push(`${unitDisplayName(atk)} restored +${amt} Morale!`);
        return false;
      }
      if (move.effect === "atkUp") {
        if (side === "player") b.playerAtkStage = Math.min(3, b.playerAtkStage + 1);
        else b.enemyAtkStage = Math.min(3, b.enemyAtkStage + 1);
        sfx.blip();
        b.log.push(`${unitDisplayName(atk)}'s Attack rose sharply!`);
        return false;
      }

      const atkStage = side === "player" ? b.playerAtkStage : b.enemyAtkStage;
      const defStage = side === "player" ? b.enemyDefStage : b.playerDefStage;
      const res = calculateDamage(atk, def, move, atkStage, defStage);

      if (res.missed) {
        b.log.push(`${unitDisplayName(atk)}'s move missed!`);
        return false;
      }

      def.hp = Math.max(0, def.hp - res.damage);
      sfx.hit(res.effectiveness);
      const hitSide = side === "player" ? "enemy" : "player";
      this.animTarget = side === "player" ? "enemy_hit" : "player_hit";
      this.lungeSide = side;
      if (res.effectiveness >= 2) this.arenaShake = true;
      const dmgVal = res.damage;
      const effVal = res.effectiveness;
      const mType = move.type;
      const isCrit = res.crit;
      this.pendingVfx.push(() => {
        this.battleVfx.playDiscAttack(mType, hitSide, effVal);
        this.battleVfx.spawnFloatingText(hitSide, `-${dmgVal}`, effVal >= 2 ? "#fde047" : "#ffffff", effVal >= 2 || isCrit, 0);
        if (effVal >= 2) {
          this.battleVfx.spawnFloatingText(hitSide, "2× SUPER EFFECTIVE!", "#4ade80", true, 24);
        } else if (effVal <= 0.5) {
          this.battleVfx.spawnFloatingText(hitSide, "0.5× RESISTED", "#fca5a5", false, 22);
        }
      });

      let effMsg = "";
      if (res.effectiveness >= 2) effMsg = " It's SUPER EFFECTIVE (2×)!";
      else if (res.effectiveness <= 0.5) effMsg = " Not very effective (0.5×)...";
      const critMsg = res.crit ? " Critical hit!" : "";
      b.log.push(`Dealt ${res.damage} damage!${critMsg}${effMsg}`);

      if (move.effect === "drain" && res.damage > 0) {
        const healAmt = Math.max(4, Math.round(res.damage * 0.35));
        atk.hp = Math.min(atk.maxHp, atk.hp + healAmt);
        b.log.push(`${unitDisplayName(atk)} recovered +${healAmt} Morale!`);
      }
      if (move.effect === "defDown") {
        if (side === "player") b.enemyDefStage = Math.max(-3, b.enemyDefStage - 1);
        else b.playerDefStage = Math.max(-3, b.playerDefStage - 1);
        b.log.push(`${unitDisplayName(def)}'s Defense fell!`);
      }

      return def.hp <= 0;
    };

    if (playerFirst) {
      const enemyFainted = runAttack("player");
      if (enemyFainted) {
        this.handleEnemyFainted();
        return;
      }
      const playerFainted = runAttack("enemy");
      if (playerFainted) {
        this.handlePlayerFainted();
        return;
      }
    } else {
      const playerFainted = runAttack("enemy");
      if (playerFainted) {
        this.handlePlayerFainted();
        return;
      }
      const enemyFainted = runAttack("player");
      if (enemyFainted) {
        this.handleEnemyFainted();
        return;
      }
    }

    this.battleMenu = "root";
    this.persist();
    this.render();
    setTimeout(() => {
      this.animTarget = "none";
      this.lungeSide = "none";
      this.arenaShake = false;
      if (this.screen === "battle") this.render();
    }, 420);
  }

  private handleEnemyFainted(): void {
    if (!this.state || !this.battle) return;
    const b = this.battle;
    const defeated = b.enemyTeam[b.enemyActiveIdx];
    const pUnit = this.state.party[b.playerActiveIdx];

    b.log.push(`${unitDisplayName(defeated)} burned out!`);
    const xpGain = Math.round(20 + defeated.level * 13 * (b.kind === "wild" ? 1 : 1.35));
    const lv = awardXpAndLevelUp(pUnit, xpGain);
    b.log.push(`${unitDisplayName(pUnit)} gained +${xpGain} XP!`);

    if (lv.leveledUp) {
      sfx.levelUp();
      b.log.push(`🎉 ${unitDisplayName(pUnit)} reached Lv ${lv.newLevel}!`);
      if (lv.learnedMoves.length > 0) {
        b.log.push(`Learned: ${lv.learnedMoves.join(", ")}!`);
      }
      if (lv.evolvedFrom && lv.evolvedTo) {
        this.state.stats.evolutions += 1;
        this.evolutionNotice = { from: lv.evolvedFrom, to: lv.evolvedTo, speciesId: pUnit.speciesId };
        b.log.push(`✨ WHAT?! ${lv.evolvedFrom} evolved into ${lv.evolvedTo}!`);
      }
    }

    const nextEnemy = firstAliveIndex(b.enemyTeam);
    if (nextEnemy >= 0) {
      b.enemyActiveIdx = nextEnemy;
      b.enemyAtkStage = 0;
      b.enemyDefStage = 0;
      b.log.push(`${b.title} sent out ${unitDisplayName(b.enemyTeam[nextEnemy])}!`);
      this.battleMenu = "root";
      this.persist();
      this.render();
      return;
    }

    // Full battle victory!
    b.finished = true;
    b.outcome = "win";
    this.state.cash += b.rewardCash;
    this.state.stats.battlesWon += 1;
    if (b.trainerId && !this.state.defeatedTrainers.includes(b.trainerId)) {
      this.state.defeatedTrainers.push(b.trainerId);
    }
    b.log.push(`🏆 Victory! Earned $${b.rewardCash} Salary Cash!`);
    if (b.quoteAfter) {
      b.log.push(`"${b.quoteAfter}"`);
    }

    if (b.kind === "gym_leader" && b.gymId) {
      const isNew = recordGymVictory(this.state, b.gymId);
      const gym = GYMS.find((g) => g.id === b.gymId);
      if (isNew && gym) {
        sfx.badgeFanfare();
        b.log.push(`🏅 Obtained the ${gym.badgeName}!`);
      }
    }

    if (b.kind === "f500" && b.f500Rank) {
      recordF500Victory(this.state, b.f500Rank);
      sfx.badgeFanfare();
      b.log.push(`📈 ${this.state.companyName} climbed to Fortune 500 #${this.state.f500Rank}!`);
    }

    this.battleMenu = "root";
    this.persist();
    this.render();
  }

  private handlePlayerFainted(): void {
    if (!this.state || !this.battle) return;
    const b = this.battle;
    const pUnit = this.state.party[b.playerActiveIdx];
    b.log.push(`${unitDisplayName(pUnit)} burned out!`);

    const nextAlive = firstAliveIndex(this.state.party);
    if (nextAlive >= 0) {
      b.log.push("Choose your next Personality/Employee!");
      this.battleMenu = "forced_switch";
      this.persist();
      this.render();
      return;
    }

    b.finished = true;
    b.outcome = "lose";
    b.log.push("Your whole team burned out! Rushing back to Bean & Heal Coffee Shop...");
    healParty(this.state.party);
    this.state.playerX = 11;
    this.state.playerY = 15;
    this.battleMenu = "root";
    this.persist();
    this.render();
  }

  private switchBattleUnit(newIdx: number, isForced: boolean): void {
    if (!this.state || !this.battle) return;
    const b = this.battle;
    if (newIdx === b.playerActiveIdx || this.state.party[newIdx].hp <= 0) return;
    b.playerActiveIdx = newIdx;
    b.playerAtkStage = 0;
    b.playerDefStage = 0;
    sfx.blip();
    b.log.push(`Go, ${unitDisplayName(this.state.party[newIdx])}!`);

    if (!isForced) {
      // Enemy gets a free attack on voluntary switch
      const eUnit = b.enemyTeam[b.enemyActiveIdx];
      const pUnit = this.state.party[b.playerActiveIdx];
      const eMove = pickEnemyMove(eUnit, pUnit);
      b.log.push(`${unitDisplayName(eUnit)} used ${eMove.name} [${eMove.type}]!`);
      if (eMove.power > 0) {
        const res = calculateDamage(eUnit, pUnit, eMove, b.enemyAtkStage, b.playerDefStage);
        if (!res.missed) {
          pUnit.hp = Math.max(0, pUnit.hp - res.damage);
          sfx.hit(res.effectiveness);
          b.log.push(`Dealt ${res.damage} damage!`);
          if (pUnit.hp <= 0) {
            this.handlePlayerFainted();
            return;
          }
        }
      }
    }
    this.battleMenu = "root";
    this.persist();
    this.render();
  }

  private useBattleBagItem(itemId: ItemId): void {
    if (!this.state || !this.battle) return;
    const b = this.battle;
    const pUnit = this.state.party[b.playerActiveIdx];
    const eUnit = b.enemyTeam[b.enemyActiveIdx];

    if (itemId === "espresso" || itemId === "double_shot") {
      const res = useHealingItem(this.state, pUnit, itemId);
      if (!res.ok) {
        b.log.push("Morale is already full!");
        this.render();
        return;
      }
      sfx.heal();
      b.log.push(`Used ${ITEMS[itemId].name}! ${unitDisplayName(pUnit)} recovered +${res.healed} Morale!`);
      // Enemy takes turn
      const eMove = pickEnemyMove(eUnit, pUnit);
      if (eMove.power > 0) {
        const dmg = calculateDamage(eUnit, pUnit, eMove, b.enemyAtkStage, b.playerDefStage);
        if (!dmg.missed) {
          pUnit.hp = Math.max(0, pUnit.hp - dmg.damage);
          sfx.hit(dmg.effectiveness);
          b.log.push(`${unitDisplayName(eUnit)} used ${eMove.name} for ${dmg.damage} damage!`);
          if (pUnit.hp <= 0) {
            this.handlePlayerFainted();
            return;
          }
        }
      }
      this.battleMenu = "root";
      this.persist();
      this.render();
      return;
    }

    if (itemId === "offer_letter" || itemId === "headhunter") {
      if (b.kind !== "wild") {
        b.log.push("Can't poach another manager's employee mid-match! Use Offer Letters on wild Personalities.");
        this.render();
        return;
      }
      this.battleMenu = "busy";
      this.animTarget = "wobble";
      sfx.wobble();
      this.pendingVfx.push(() => this.battleVfx.playRecruitThrow(true));
      b.log.push(`You threw a ${ITEMS[itemId].name} at ${unitDisplayName(eUnit)}... wobble... wobble...`);
      this.render();

      setTimeout(() => {
        if (!this.state || !this.battle) return;
        this.animTarget = "none";
        const res = attemptRecruit(this.state, eUnit, itemId);
        if (res.success) {
          sfx.recruitSuccess();
          b.finished = true;
          b.outcome = "caught";
          b.log.push(
            `✨ CLICK! ${unitDisplayName(eUnit)} accepted your ${ITEMS[itemId].name}! Added to your ${
              res.destination === "party" ? "Active 6-Person Team" : "HR Bench Roster"
            }!`
          );
          this.battleMenu = "root";
          this.persist();
          this.render();
        } else {
          b.log.push(`Darn! ${unitDisplayName(eUnit)} ghosted your ${ITEMS[itemId].name}! (Try lowering their HP first!)`);
          const eMove = pickEnemyMove(eUnit, pUnit);
          if (eMove.power > 0) {
            const dmg = calculateDamage(eUnit, pUnit, eMove, b.enemyAtkStage, b.playerDefStage);
            if (!dmg.missed) {
              pUnit.hp = Math.max(0, pUnit.hp - dmg.damage);
              sfx.hit(dmg.effectiveness);
              b.log.push(`${unitDisplayName(eUnit)} countered with ${eMove.name} for ${dmg.damage} damage!`);
              if (pUnit.hp <= 0) {
                this.handlePlayerFainted();
                return;
              }
            }
          }
          this.battleMenu = "root";
          this.persist();
          this.render();
        }
      }, 650);
    }
  }

  private finishBattleAndExit(): void {
    if (!this.state || !this.battle) return;
    const b = this.battle;
    this.battle = null;
    this.evolutionNotice = null;

    // Check if we just beat CEO Sterling (Elite Four index 4) for the first time!
    if (b.kind === "elite_four" && b.e4Index === ELITE_FOUR.length - 1 && b.outcome === "win") {
      if (!this.state.eliteFourCleared) {
        recordEliteFourVictory(this.state);
        this.persist();
        this.twistStep = 0;
        this.screen = "twist_cutscene";
        this.render();
        return;
      }
    }

    // If beat an earlier Elite Four member, reopen E4 gauntlet modal so they can keep climbing!
    if (b.kind === "elite_four" && b.outcome === "win") {
      this.screen = "overworld";
      this.modal = { kind: "e4" };
      this.render();
      return;
    }

    if (b.kind === "f500" && b.outcome === "win") {
      this.screen = "overworld";
      this.modal = { kind: "f500" };
      this.render();
      return;
    }

    this.screen = "overworld";
    this.render();
  }

  // === RENDER ROUTER ===
  private render(): void {
    if (this.screen === "title") this.renderTitle();
    else if (this.screen === "intro_mom") this.renderMomIntro();
    else if (this.screen === "starter_pick") this.renderStarterPick();
    else if (this.screen === "overworld") this.renderOverworldScreen();
    else if (this.screen === "battle") this.renderBattleScreen();
    else if (this.screen === "twist_cutscene") this.renderTwistCutscene();
    else if (this.screen === "company_founding") this.renderCompanyFounding();
  }

  private renderTitle(): void {
    const existing = this.loadSave();
    this.root.innerHTML = `
      <div class="screen-full screen-title" style="background-image:linear-gradient(180deg, rgba(11,16,32,0.38) 0%, rgba(11,16,32,0.82) 100%), url('./bg/title-hero.jpg')">
        <div class="title-card">
          <div class="title-badge">CLASSIC CORPORATE DiSC RPG</div>
          <h1 class="title-logo">CULTURE FIT</h1>
          <p class="title-sub">
            Mom kicked you out of the basement. Build a 6-person squad of DiSC Personalities, grind 4 Job Gyms, conquer Luminary Global's Elite Four Board, uncover their dark secret, and climb the Fortune 500 to #1!
          </p>
          <div class="disc-loop-bar">
            <span class="disc-pill disc-D">D Bulldozer</span> ▶
            <span class="disc-pill disc-S">S Anchor</span> ▶
            <span class="disc-pill disc-C">C Auditor</span> ▶
            <span class="disc-pill disc-I">I Schmoozer</span> ▶
            <span class="disc-pill disc-D">D</span>
            <span style="color:#94a3b8;font-size:11px;margin-left:4px">(2× Super Effective!)</span>
          </div>
          <div class="btn-row">
            ${existing ? `<button class="btn-primary" id="btn-continue">Continue (${existing.companyName ? existing.companyName + " #" + existing.f500Rank : existing.badges.length + "/4 Badges"})</button>` : ""}
            <button class="${existing ? "btn-secondary" : "btn-primary"}" id="btn-new-game">New Career</button>
          </div>
        </div>
      </div>
    `;

    this.root.querySelector("#btn-continue")?.addEventListener("click", () => {
      sfx.blip();
      this.state = existing;
      if (this.state) sfx.muted = this.state.muted;
      this.screen = "overworld";
      this.render();
    });
    this.root.querySelector("#btn-new-game")?.addEventListener("click", () => {
      sfx.blip();
      this.momStep = 0;
      this.screen = "intro_mom";
      this.render();
    });
  }

  private renderMomIntro(): void {
    const line = MOM_LINES[this.momStep];
    const isLast = this.momStep >= MOM_LINES.length - 1;
    this.root.innerHTML = `
      <div class="screen-full">
        <div class="mom-card">
          <img class="mom-art" src="./mom.png" alt="Mom in the basement" />
          <div class="rpg-dialogue">
            <div class="rpg-speaker">MOM · BASEMENT INTERVENTION</div>
            <p class="rpg-text">"${line}"</p>
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span style="color:#94a3b8;font-size:12px">${this.momStep + 1} / ${MOM_LINES.length}</span>
              <button class="btn-primary" id="btn-mom-next">${isLast ? "Pick Starter Personality →" : "Next ▶"}</button>
            </div>
          </div>
        </div>
      </div>
    `;
    this.root.querySelector("#btn-mom-next")?.addEventListener("click", () => {
      sfx.blip();
      if (isLast) {
        this.screen = "starter_pick";
      } else {
        this.momStep += 1;
      }
      this.render();
    });
  }

  private renderStarterPick(): void {
    const cards = STARTER_IDS.map((id) => {
      const sp = SPECIES[id];
      const meta = DISC_META[sp.type];
      const evo1 = sp.evolvesTo ? SPECIES[sp.evolvesTo] : null;
      const evo2 = evo1?.evolvesTo ? SPECIES[evo1.evolvesTo] : null;
      return `
        <button class="starter-card" data-starter="${id}">
          <div class="portrait" style="${speciesPortraitStyle(id)}"></div>
          <div>
            <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">
              <strong class="font-display" style="font-size:16px">${sp.name}</strong>
              <span class="disc-pill disc-${sp.type}">${sp.type} · ${meta.short}</span>
            </div>
            <div style="font-size:12px;color:#cbd5e1;margin-bottom:4px">${sp.flavor}</div>
            <div style="font-size:11px;color:#94a3b8">
              2× vs <strong>[${meta.beats}]</strong> · Weak to <strong>[${meta.weakTo}]</strong>
              ${evo1 && evo2 ? `<br/>Evolves: ${sp.name} → ${evo1.name} → ${evo2.name}` : ""}
            </div>
          </div>
        </button>
      `;
    }).join("");

    this.root.innerHTML = `
      <div class="screen-full">
        <div style="text-align:center;max-width:740px">
          <div class="title-badge">MOM'S KITCHEN TABLE · CHOOSE YOUR STARTER</div>
          <h2 class="font-display" style="margin:4px 0 6px;font-size:24px">Pick Your First Personality Trait!</h2>
          <p style="margin:0;color:#94a3b8;font-size:13px">You can recruit all 4 DiSC types into your 6-slot squad out in the Networking Tall Grass.</p>
        </div>
        <div class="starter-grid">${cards}</div>
      </div>
    `;

    this.root.querySelectorAll<HTMLButtonElement>("[data-starter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sid = btn.dataset.starter!;
        sfx.badgeFanfare();
        this.state = createInitialSave(sid);
        this.persist();
        this.screen = "overworld";
        this.modal = {
          kind: "dialogue",
          title: "Welcome to Career Town!",
          speaker: "Mom",
          text: `You chose ${SPECIES[sid].name}! Walk into the green Job Fair grass to recruit more Personalities with Offer Letters, heal at Bean & Heal Coffee, and beat Gym 1: Slick Rick's Liquors!`,
        };
        this.render();
      });
    });
  }

  private renderTwistCutscene(): void {
    const beat = TWIST_LINES[this.twistStep];
    const isLast = this.twistStep >= TWIST_LINES.length - 1;
    this.root.innerHTML = `
      <div class="screen-full">
        <div class="mom-card">
          <div style="padding:24px;background:linear-gradient(135deg,#1e1b4b,#450a0a);display:flex;align-items:center;justify-content:center;gap:18px;border-bottom:2px solid #7c3aed">
            <div class="portrait portrait-lg" style="${portraitStyle("foes", 2, 3)}"></div>
            <div>
              <div class="title-badge" style="margin-bottom:6px">${isLast ? "💎 KEY ITEM ACQUIRED" : "⚡ LUMINARY PENTHOUSE REVEAL"}</div>
              <h2 class="font-display" style="margin:0;font-size:22px">${isLast ? "BUSINESS INTELLIGENCE" : "The Truth About Luminary Global"}</h2>
            </div>
          </div>
          <div class="rpg-dialogue">
            <div class="rpg-speaker">${beat.speaker}</div>
            <p class="rpg-text">${beat.text}</p>
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span style="color:#94a3b8;font-size:12px">${this.twistStep + 1} / ${TWIST_LINES.length}</span>
              <button class="btn-primary" id="btn-twist-next">${isLast ? "Launch Your Own Company →" : "Continue ▶"}</button>
            </div>
          </div>
        </div>
      </div>
    `;
    this.root.querySelector("#btn-twist-next")?.addEventListener("click", () => {
      sfx.blip();
      if (isLast) {
        sfx.badgeFanfare();
        this.screen = "company_founding";
      } else {
        this.twistStep += 1;
      }
      this.render();
    });
  }

  private renderCompanyFounding(): void {
    this.root.innerHTML = `
      <div class="screen-full">
        <div class="title-card">
          <div class="title-badge">ACT 2 UNLOCKED · FORTUNE 500 CLIMB</div>
          <h1 class="font-display" style="margin:6px 0 8px;font-size:30px">Found Your Own Company!</h1>
          <p class="title-sub">
            Armed with Luminary's stolen <strong>Business Intelligence</strong>, you're opening your own HQ on the Overworld. Assemble your 6-Employee DiSC squad and grind the Fortune 500 from <strong>#500 → #1</strong> to dethrone Luminary Global!
          </p>
          <input class="text-input" id="company-name-input" type="text" maxlength="24" value="Finley Ventures" placeholder="Enter your company name..." />
          <div class="btn-row">
            <button class="btn-primary" id="btn-launch-company">Launch Company &amp; Open F500 Ladder →</button>
          </div>
        </div>
      </div>
    `;
    this.root.querySelector("#btn-launch-company")?.addEventListener("click", () => {
      if (!this.state) return;
      const input = this.root.querySelector<HTMLInputElement>("#company-name-input");
      foundCompany(this.state, input?.value || "Finley Ventures");
      sfx.badgeFanfare();
      this.persist();
      this.screen = "overworld";
      this.modal = { kind: "f500" };
      this.render();
    });
  }

  private renderOverworldScreen(): void {
    if (!this.state) return;
    const s = this.state;

    this.root.innerHTML = `
      <div class="overworld-shell">
        <header class="hud-bar">
          <div class="hud-group">
            <span class="hud-pill gold">🏅 ${s.badges.length}/4 Badges</span>
            <span class="hud-pill">💵 $${s.cash}</span>
            <span class="hud-pill">👥 ${s.party.length}/6 Team</span>
            ${s.hasBusinessIntelligence ? `<span class="hud-pill bi">💎 BI Intel</span>` : ""}
            ${s.companyName ? `<span class="hud-pill gold">🏢 ${s.companyName} · F500 #${s.f500Rank}</span>` : ""}
          </div>
          <div class="gps-pill">🧭 ${this.getObjectiveText()}</div>
        </header>

        <main class="stage-wrap">
          <canvas id="overworld-canvas"></canvas>
          ${this.renderModalHtml()}
        </main>

        <footer class="bottom-bar">
          <div class="quick-actions">
            <button class="quick-btn" id="q-team">👥 Team</button>
            <button class="quick-btn" id="q-bag">🎒 Bag</button>
            <button class="quick-btn" id="q-map">🗺️ Fast-Travel</button>
            ${s.companyName ? `<button class="quick-btn highlight" id="q-f500">📈 F500 #${s.f500Rank}</button>` : ""}
            <button class="quick-btn" id="q-mute">${s.muted ? "🔇" : "🔊"}</button>
          </div>
          <div class="dpad-wrap">
            <div class="dpad">
              <div></div>
              <button class="dpad-btn" data-dir="up">▲</button>
              <div></div>
              <button class="dpad-btn" data-dir="left">◀</button>
              <button class="dpad-btn" data-dir="down">▼</button>
              <button class="dpad-btn" data-dir="right">▶</button>
              <div></div><div></div><div></div>
            </div>
            <button class="ab-btn" id="btn-interact">A</button>
          </div>
        </footer>
      </div>
    `;

    this.canvas = this.root.querySelector<HTMLCanvasElement>("#overworld-canvas");
    this.canvas?.addEventListener("pointerdown", (ev) => {
      if (!this.state || !this.canvas || this.modal.kind !== "none") return;
      const tile = screenToTile(this.canvas, this.state, ev.clientX, ev.clientY);
      this.targetTile = tile;
    });

    this.root.querySelector("#q-team")?.addEventListener("click", () => {
      sfx.blip();
      this.modal = { kind: "team" };
      this.render();
    });
    this.root.querySelector("#q-bag")?.addEventListener("click", () => {
      sfx.blip();
      this.modal = { kind: "bag" };
      this.render();
    });
    this.root.querySelector("#q-map")?.addEventListener("click", () => {
      sfx.blip();
      this.modal = { kind: "map" };
      this.render();
    });
    this.root.querySelector("#q-f500")?.addEventListener("click", () => {
      sfx.blip();
      this.modal = { kind: "f500" };
      this.render();
    });
    this.root.querySelector("#q-mute")?.addEventListener("click", () => {
      if (!this.state) return;
      this.state.muted = !this.state.muted;
      sfx.muted = this.state.muted;
      this.persist();
      this.render();
    });
    this.root.querySelector("#btn-interact")?.addEventListener("click", () => this.interactAhead());

    this.root.querySelectorAll<HTMLButtonElement>("[data-dir]").forEach((btn) => {
      const dir = btn.dataset.dir as Direction;
      const map: Record<Direction, [number, number]> = {
        up: [0, -1],
        down: [0, 1],
        left: [-1, 0],
        right: [1, 0],
      };
      const [dx, dy] = map[dir];
      const keyName = `arrow${dir}`;
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        this.targetTile = null;
        this.keysHeld.add(keyName);
        this.stepDirection(dir, dx, dy, performance.now());
      });
      const release = () => this.keysHeld.delete(keyName);
      btn.addEventListener("pointerup", release);
      btn.addEventListener("pointerleave", release);
      btn.addEventListener("pointercancel", release);
    });

    this.bindModalEvents();
  }

  private renderModalHtml(): string {
    if (!this.state || this.modal.kind === "none") return "";
    const s = this.state;

    if (this.modal.kind === "dialogue") {
      return `
        <div class="modal-backdrop">
          <div class="modal-box">
            <div class="modal-head">
              <h2>${this.modal.title}</h2>
              <button class="btn-secondary" data-close-modal>Close</button>
            </div>
            <div class="rpg-speaker">${this.modal.speaker}</div>
            <p style="font-size:15px;line-height:1.55;margin:6px 0 14px">${this.modal.text}</p>
            <button class="btn-primary" data-close-modal>OK</button>
          </div>
        </div>
      `;
    }

    if (this.modal.kind === "team") {
      const partyRows = s.party
        .map((u, idx) => {
          const sp = SPECIES[u.speciesId];
          return `
            <div class="row-card">
              <div style="display:flex;align-items:center;gap:10px">
                <div class="portrait portrait-sm" style="${speciesPortraitStyle(u.speciesId)}"></div>
                <div>
                  <div style="display:flex;align-items:center;gap:6px">
                    <strong>${unitDisplayName(u)}</strong>
                    <span class="disc-pill disc-${sp.type}">${sp.type}</span>
                    <span style="color:#94a3b8;font-size:12px">Lv ${u.level}</span>
                  </div>
                  <div style="font-size:12px;color:#cbd5e1">HP ${u.hp}/${u.maxHp} · XP ${u.xp}/${u.xpToNext}</div>
                </div>
              </div>
              <div style="display:flex;gap:6px">
                ${idx > 0 ? `<button class="btn-secondary" data-lead="${idx}">Set Lead</button>` : `<span class="hud-pill gold">Lead</span>`}
                ${s.party.length > 1 ? `<button class="btn-secondary" data-bench-out="${idx}">Bench</button>` : ""}
              </div>
            </div>
          `;
        })
        .join("");

      const benchRows =
        s.bench.length === 0
          ? `<p style="color:#94a3b8;font-size:12px">No benched employees yet. Recruit more than 6 in Networking Tall Grass!</p>`
          : s.bench
              .map((u, idx) => {
                const sp = SPECIES[u.speciesId];
                return `
                  <div class="row-card">
                    <div style="display:flex;align-items:center;gap:10px">
                      <div class="portrait portrait-sm" style="${speciesPortraitStyle(u.speciesId)}"></div>
                      <div>
                        <strong>${unitDisplayName(u)}</strong>
                        <span class="disc-pill disc-${sp.type}">${sp.type}</span>
                        <span style="color:#94a3b8;font-size:12px">Lv ${u.level}</span>
                      </div>
                    </div>
                    ${s.party.length < 6 ? `<button class="btn-gold" data-bench-in="${idx}">Add to Squad</button>` : `<span style="font-size:11px;color:#94a3b8">Squad Full (6/6)</span>`}
                  </div>
                `;
              })
              .join("");

      return `
        <div class="modal-backdrop">
          <div class="modal-box">
            <div class="modal-head">
              <h2>👥 Your 6-Employee Squad (${s.party.length}/6)</h2>
              <button class="btn-secondary" data-close-modal>Close</button>
            </div>
            <div class="list-stack">${partyRows}</div>
            <h3 style="margin:14px 0 8px;font-size:14px;color:#cbd5e1">HR Bench Roster (${s.bench.length})</h3>
            <div class="list-stack">${benchRows}</div>
          </div>
        </div>
      `;
    }

    if (this.modal.kind === "bag") {
      const itemRows = (Object.keys(ITEMS) as ItemId[])
        .map((id) => {
          const item = ITEMS[id];
          const count = s.bag[id] ?? 0;
          const canUseOverworld = count > 0 && (item.category === "heal" || item.category === "xp");
          return `
            <div class="row-card">
              <div>
                <strong>${item.icon} ${item.name}</strong> <span class="hud-pill">x${count}</span>
                <div style="font-size:12px;color:#94a3b8;margin-top:2px">${item.desc}</div>
              </div>
              ${canUseOverworld ? `<button class="btn-gold" data-use-item="${id}">Use on Lead</button>` : ""}
            </div>
          `;
        })
        .join("");

      const keySection = s.hasBusinessIntelligence
        ? `
          <div class="bi-intel-box" style="margin-bottom:12px">
            <strong>💎 KEY ITEM: BUSINESS INTELLIGENCE</strong><br/>
            Stolen from Luminary Global's Penthouse! Unlocks your Company HQ and powers your F500 Scouting Radar to reveal every rival's DiSC lineup &amp; counters.
          </div>
        `
        : "";

      return `
        <div class="modal-backdrop">
          <div class="modal-box">
            <div class="modal-head">
              <h2>🎒 Briefcase / Bag</h2>
              <button class="btn-secondary" data-close-modal>Close</button>
            </div>
            ${keySection}
            <div class="list-stack">${itemRows}</div>
          </div>
        </div>
      `;
    }

    if (this.modal.kind === "mart") {
      const rows = (Object.keys(ITEMS) as ItemId[])
        .map((id) => {
          const item = ITEMS[id];
          const count = s.bag[id] ?? 0;
          return `
            <div class="row-card">
              <div>
                <strong>${item.icon} ${item.name}</strong> — <strong style="color:#fde047">$${item.price}</strong>
                <span style="color:#94a3b8;font-size:12px">(Own: ${count})</span>
                <div style="font-size:12px;color:#94a3b8">${item.desc}</div>
              </div>
              <button class="btn-gold" data-buy-item="${id}" ${s.cash < item.price ? "disabled" : ""}>Buy</button>
            </div>
          `;
        })
        .join("");
      return `
        <div class="modal-backdrop">
          <div class="modal-box">
            <div class="modal-head">
              <h2>🏪 Office Mart · Cash: $${s.cash}</h2>
              <button class="btn-secondary" data-close-modal>Close</button>
            </div>
            <p style="font-size:12px;color:#94a3b8;margin:0 0 10px">Clerk: "Stock up on Offer Letters before hitting the Networking Tall Grass!"</p>
            <div class="list-stack">${rows}</div>
          </div>
        </div>
      `;
    }

    if (this.modal.kind === "map") {
      const bRows = BUILDINGS.map((b) => {
        const badgeDone = b.gymId && s.badges.includes(b.gymId) ? " ✓" : "";
        return `
          <div class="row-card">
            <div>
              <strong>${b.name}${badgeDone}</strong>
              <div style="font-size:11px;color:#94a3b8">${b.shortLabel}</div>
            </div>
            <button class="btn-secondary" data-travel-x="${b.fastTravelX}" data-travel-y="${b.fastTravelY}">Fast-Travel</button>
          </div>
        `;
      }).join("");
      return `
        <div class="modal-backdrop">
          <div class="modal-box">
            <div class="modal-head">
              <h2>🗺️ Fast-Travel Map</h2>
              <button class="btn-secondary" data-close-modal>Close</button>
            </div>
            <div class="list-stack">${bRows}</div>
          </div>
        </div>
      `;
    }

    if (this.modal.kind === "gym") {
      const targetGymId = this.modal.gymId;
      const gym = GYMS.find((g) => g.id === targetGymId)!;
      const beatenBadge = s.badges.includes(gym.id);
      const trainersDone = gym.trainers.every((t) => s.defeatedTrainers.includes(t.id));

      const tRows = gym.trainers
        .map((t, idx) => {
          const done = s.defeatedTrainers.includes(t.id);
          return `
            <div class="row-card">
              <div style="display:flex;align-items:center;gap:10px">
                <div class="portrait portrait-sm" style="${portraitStyle(t.spriteSheet, t.spriteCol, t.spriteRow)}"></div>
                <div>
                  <strong>${t.name}</strong> (${t.title})
                  <div style="font-size:12px;color:#94a3b8">${done ? "Defeated ✓" : "Floor Trainer"}</div>
                </div>
              </div>
              <button class="${done ? "btn-secondary" : "btn-gold"}" data-gym-trainer="${idx}">${done ? "Rematch" : "Battle"}</button>
            </div>
          `;
        })
        .join("");

      return `
        <div class="modal-backdrop">
          <div class="modal-box">
            <div class="modal-head">
              <h2>${gym.badgeIcon} ${gym.name} (${gym.levelRange})</h2>
              <button class="btn-secondary" data-close-modal>Leave</button>
            </div>
            <p style="font-size:13px;color:#cbd5e1;margin:0 0 10px">
              ${gym.loreBlurb}<br/>
              Specialty: <span class="disc-pill disc-${gym.specialty}">${gym.specialty}</span> · Counter with: <span class="disc-pill disc-${getCounterType(gym.specialty)}">${getCounterType(gym.specialty)}</span>
            </p>
            <div class="list-stack">
              ${tRows}
              <div class="row-card" style="border-color:#f59e0b">
                <div style="display:flex;align-items:center;gap:10px">
                  <div class="portrait portrait-sm" style="${portraitStyle(gym.leader.spriteSheet, gym.leader.spriteCol, gym.leader.spriteRow)}"></div>
                  <div>
                    <strong>${gym.leader.name}</strong> · ${gym.badgeName}
                    <div style="font-size:12px;color:#fde047">${beatenBadge ? "Badge Earned ✓" : trainersDone ? "Ready to Challenge!" : "Defeat floor trainer first"}</div>
                  </div>
                </div>
                <button class="btn-primary" data-gym-leader ${trainersDone || beatenBadge ? "" : "disabled"}>Challenge</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    if (this.modal.kind === "e4") {
      const rows = ELITE_FOUR.map((t, idx) => {
        const done = s.defeatedTrainers.includes(t.id);
        const prevDone = idx === 0 || s.defeatedTrainers.includes(ELITE_FOUR[idx - 1].id);
        return `
          <div class="row-card" style="${idx === 4 ? "border-color:#facc15" : ""}">
            <div style="display:flex;align-items:center;gap:10px">
              <div class="portrait portrait-sm" style="${portraitStyle(t.spriteSheet, t.spriteCol, t.spriteRow)}"></div>
              <div>
                <strong>${t.name}</strong>
                <div style="font-size:12px;color:#94a3b8">${t.title} ${done ? "✓" : ""}</div>
              </div>
            </div>
            <button class="${prevDone ? "btn-primary" : "btn-secondary"}" data-e4-idx="${idx}" ${prevDone ? "" : "disabled"}>${done ? "Rematch" : "Battle"}</button>
          </div>
        `;
      }).join("");

      return `
        <div class="modal-backdrop">
          <div class="modal-box">
            <div class="modal-head">
              <h2>🏛️ Luminary Global HQ — Elite Four Board</h2>
              <button class="btn-secondary" data-close-modal>Exit</button>
            </div>
            <p style="font-size:13px;color:#cbd5e1;margin:0 0 10px">
              ${s.eliteFourCleared ? "Luminary Global's dark secret is exposed! Rematch the Board anytime for huge XP & Cash." : "Welcome to the greatest company in the world! Defeat all 4 Board Members and CEO Sterling to reach the Penthouse."}
            </p>
            <div class="list-stack">${rows}</div>
          </div>
        </div>
      `;
    }

    if (this.modal.kind === "f500") {
      const rows = F500_RIVALS.map((r, idx) => {
        const beaten = s.f500DefeatedRanks.includes(r.rank);
        const prevBeaten = idx === 0 || s.f500DefeatedRanks.includes(F500_RIVALS[idx - 1].rank);
        const lineupPills = r.team
          .map((m) => {
            const sp = SPECIES[m.speciesId];
            return `<span class="disc-pill disc-${sp.type}">${sp.type} Lv${m.level}</span>`;
          })
          .join(" ");

        return `
          <div class="row-card" style="flex-direction:column;align-items:stretch;${r.rank === 1 ? "border-color:#ef4444" : ""}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
              <div style="display:flex;align-items:center;gap:10px">
                <div class="portrait portrait-sm" style="${portraitStyle(r.spriteSheet, r.spriteCol, r.spriteRow)}"></div>
                <div>
                  <strong>#${r.rank} ${r.companyName}</strong> ${beaten ? "✓" : ""}
                  <div style="font-size:12px;color:#94a3b8">${r.ceoName} · Reward $${r.rewardCash}</div>
                </div>
              </div>
              <button class="${prevBeaten ? "btn-primary" : "btn-secondary"}" data-f500-rank="${r.rank}" ${prevBeaten ? "" : "disabled"}>${beaten ? "Rematch" : "Challenge"}</button>
            </div>
            <div class="bi-intel-box">
              <strong>💎 BI Radar Intel:</strong> ${r.biWeaknessNote}
              <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:5px">${lineupPills}</div>
            </div>
          </div>
        `;
      }).join("");

      return `
        <div class="modal-backdrop">
          <div class="modal-box">
            <div class="modal-head">
              <h2>📈 ${s.companyName ?? "Your Company"} · Fortune 500 (#${s.f500Rank})</h2>
              <button class="btn-secondary" data-close-modal>Close</button>
            </div>
            ${
              s.f500Rank === 1
                ? `<div class="bi-intel-box" style="margin-bottom:10px;border-color:#facc15;color:#fde047">🏆 CONGRATULATIONS! ${s.companyName} dethroned Luminary Global and is the #1 Company on the Fortune 500!</div>`
                : `<p style="font-size:12px;color:#cbd5e1;margin:0 0 10px">Your stolen <strong>Business Intelligence</strong> reveals each rival's DiSC roster. Bring a balanced 6-employee squad to climb from #500 → #1!</p>`
            }
            <div class="list-stack">${rows}</div>
          </div>
        </div>
      `;
    }

    return "";
  }

  private bindModalEvents(): void {
    if (!this.state) return;
    const s = this.state;

    this.root.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", () => {
        sfx.blip();
        this.closeModal();
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>("[data-lead]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.lead);
        const [picked] = s.party.splice(idx, 1);
        s.party.unshift(picked);
        sfx.blip();
        this.persist();
        this.render();
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>("[data-bench-out]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.benchOut);
        if (s.party.length <= 1) return;
        const [moved] = s.party.splice(idx, 1);
        s.bench.push(moved);
        sfx.blip();
        this.persist();
        this.render();
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>("[data-bench-in]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.benchIn);
        if (s.party.length >= 6) return;
        const [moved] = s.bench.splice(idx, 1);
        s.party.push(moved);
        sfx.blip();
        this.persist();
        this.render();
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>("[data-buy-item]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.buyItem as ItemId;
        if (buyItem(s, id, 1)) {
          sfx.blip();
          this.persist();
          this.render();
        }
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>("[data-use-item]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.useItem as ItemId;
        const lead = s.party[0];
        if (!lead) return;
        if (id === "espresso" || id === "double_shot") {
          const res = useHealingItem(s, lead, id);
          if (res.ok) sfx.heal();
        } else if (id === "endorsement") {
          const lv = useEndorsementItem(s, lead);
          if (lv) sfx.levelUp();
        }
        this.persist();
        this.render();
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>("[data-travel-x]").forEach((btn) => {
      btn.addEventListener("click", () => {
        s.playerX = Number(btn.dataset.travelX);
        s.playerY = Number(btn.dataset.travelY);
        s.facing = "down";
        this.targetTile = null;
        sfx.blip();
        this.modal = { kind: "none" };
        this.persist();
        this.render();
      });
    });

    if (this.modal.kind === "gym") {
      const targetGymId = this.modal.gymId;
      const gym = GYMS.find((g) => g.id === targetGymId)!;
      this.root.querySelectorAll<HTMLButtonElement>("[data-gym-trainer]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.startGymBattle(gym, Number(btn.dataset.gymTrainer));
        });
      });
      this.root.querySelector("[data-gym-leader]")?.addEventListener("click", () => {
        this.startGymBattle(gym, "leader");
      });
    }

    this.root.querySelectorAll<HTMLButtonElement>("[data-e4-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.startE4Battle(Number(btn.dataset.e4Idx));
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>("[data-f500-rank]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.startF500Battle(Number(btn.dataset.f500Rank));
      });
    });
  }

  // === BATTLE SCREEN ===
  private renderBattleScreen(): void {
    if (!this.state || !this.battle) return;
    const s = this.state;
    const b = this.battle;
    const pUnit = s.party[b.playerActiveIdx];
    const eUnit = b.enemyTeam[b.enemyActiveIdx];
    const pSp = SPECIES[pUnit.speciesId];
    const eSp = SPECIES[eUnit.speciesId];

    const hpBar = (u: UnitInstance) => {
      const pct = Math.max(0, Math.min(100, Math.round((u.hp / Math.max(1, u.maxHp)) * 100)));
      const cls = pct <= 25 ? "low" : pct <= 55 ? "mid" : "";
      return `<div class="hp-track"><div class="hp-fill ${cls}" style="width:${pct}%"></div></div>`;
    };

    const dots = (team: UnitInstance[]) =>
      `<div class="team-dots">${team.map((u) => `<span class="dot ${u.hp <= 0 ? "fainted" : ""}"></span>`).join("")}</div>`;

    const xpPct = Math.max(0, Math.min(100, Math.round((pUnit.xp / Math.max(1, pUnit.xpToNext)) * 100)));

    let rightPanel = "";
    if (b.finished) {
      rightPanel = `
        <div style="display:flex;flex-direction:column;justify-content:center;gap:8px">
          <button class="btn-primary" id="btn-battle-exit">${
            b.outcome === "win" || b.outcome === "caught" ? "Continue →" : "Back to Coffee Shop →"
          }</button>
        </div>
      `;
    } else if (this.battleMenu === "root") {
      rightPanel = `
        <div class="battle-menu">
          <button class="menu-btn menu-fight" id="bm-fight">⚔️ FIGHT</button>
          <button class="menu-btn menu-team" id="bm-team">👥 TEAM (${s.party.filter((u) => u.hp > 0).length}/${s.party.length})</button>
          <button class="menu-btn menu-bag" id="bm-bag">🎒 BAG</button>
          <button class="menu-btn menu-run" id="bm-run">🏃 RUN</button>
        </div>
      `;
    } else if (this.battleMenu === "fight") {
      const moveBtns = pUnit.moves
        .map((slot, idx) => {
          const m = MOVES[slot.moveId];
          const eff = m.power > 0 ? getTypeEffectiveness(m.type, eSp.type) : 1;
          const effTag =
            m.power <= 0
              ? `<span class="eff-tag eff-neutral">STATUS</span>`
              : eff >= 2
                ? `<span class="eff-tag eff-super">2× SUPER!</span>`
                : eff <= 0.5
                  ? `<span class="eff-tag eff-weak">0.5× WEAK</span>`
                  : `<span class="eff-tag eff-neutral">1×</span>`;
          return `
            <button class="move-btn" data-move-idx="${idx}" ${slot.pp <= 0 ? "disabled" : ""}>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px">
                <strong style="font-size:12px">${m.name}</strong>
                ${effTag}
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#94a3b8">
                <span class="disc-pill disc-${m.type}">${m.type}</span>
                <span>Pwr ${m.power || "—"} · PP ${slot.pp}/${slot.maxPp}</span>
              </div>
            </button>
          `;
        })
        .join("");
      rightPanel = `
        <div>
          <div class="battle-menu" style="margin-bottom:6px">${moveBtns}</div>
          <button class="btn-secondary" style="width:100%;padding:6px" id="bm-back">← Back</button>
        </div>
      `;
    } else if (this.battleMenu === "team" || this.battleMenu === "forced_switch") {
      const isForced = this.battleMenu === "forced_switch";
      const rows = s.party
        .map((u, idx) => {
          const sp = SPECIES[u.speciesId];
          const disabled = u.hp <= 0 || idx === b.playerActiveIdx;
          return `
            <button class="move-btn" data-switch-idx="${idx}" ${disabled ? "disabled" : ""}>
              <div style="display:flex;justify-content:space-between">
                <strong style="font-size:12px">${unitDisplayName(u)}</strong>
                <span class="disc-pill disc-${sp.type}">${sp.type}</span>
              </div>
              <span style="font-size:11px;color:#94a3b8">Lv ${u.level} · HP ${u.hp}/${u.maxHp}</span>
            </button>
          `;
        })
        .join("");
      rightPanel = `
        <div>
          <div class="battle-menu" style="margin-bottom:6px">${rows}</div>
          ${isForced ? "" : `<button class="btn-secondary" style="width:100%;padding:6px" id="bm-back">← Back</button>`}
        </div>
      `;
    } else if (this.battleMenu === "bag") {
      const offerPct = Math.round(calculateRecruitChance(eUnit, "offer_letter") * 100);
      const hhPct = Math.round(calculateRecruitChance(eUnit, "headhunter") * 100);
      const bagItems: { id: ItemId; extra: string }[] = [
        { id: "espresso", extra: "+45 HP" },
        { id: "double_shot", extra: "Full HP" },
        { id: "offer_letter", extra: b.kind === "wild" ? `${offerPct}% Recruit` : "Wild Only" },
        { id: "headhunter", extra: b.kind === "wild" ? `${hhPct}% Recruit` : "Wild Only" },
      ];
      const btns = bagItems
        .map(({ id, extra }) => {
          const def = ITEMS[id];
          const cnt = s.bag[id] ?? 0;
          const disabled = cnt <= 0 || (def.category === "recruit" && b.kind !== "wild");
          return `
            <button class="move-btn" data-bag-item="${id}" ${disabled ? "disabled" : ""}>
              <strong style="font-size:12px">${def.icon} ${def.name} (x${cnt})</strong>
              <span style="font-size:11px;color:#fde047">${extra}</span>
            </button>
          `;
        })
        .join("");
      rightPanel = `
        <div>
          <div class="battle-menu" style="margin-bottom:6px">${btns}</div>
          <button class="btn-secondary" style="width:100%;padding:6px" id="bm-back">← Back</button>
        </div>
      `;
    } else {
      rightPanel = `<div style="display:flex;align-items:center;justify-content:center;color:#94a3b8;font-weight:700">Resolving turn...</div>`;
    }

    const evoModal = this.evolutionNotice
      ? `
        <div class="modal-backdrop">
          <div class="modal-box" style="text-align:center">
            <div class="title-badge">✨ EVOLUTION!</div>
            <h2 class="font-display" style="margin:6px 0">What?! ${this.evolutionNotice.from} evolved into ${this.evolutionNotice.to}!</h2>
            <div style="display:flex;justify-content:center;margin:14px 0">
              <div class="portrait portrait-lg" style="${speciesPortraitStyle(this.evolutionNotice.speciesId)}"></div>
            </div>
            <button class="btn-primary" id="btn-evo-ok">Awesome!</button>
          </div>
        </div>
      `
      : "";

    this.root.innerHTML = `
      <div class="battle-shell">
        <header class="battle-top-bar">
          <div><strong>${b.title}</strong> · <span style="color:#94a3b8">${b.subtitle}</span></div>
          <div style="display:flex;align-items:center;gap:4px;font-weight:800;font-size:11px">
            <span class="disc-pill disc-D">D</span>▶<span class="disc-pill disc-S">S</span>▶<span class="disc-pill disc-C">C</span>▶<span class="disc-pill disc-I">I</span>▶<span class="disc-pill disc-D">D</span>
            <span style="color:#86efac">(2×)</span>
          </div>
        </header>

        <main class="battle-arena ${this.arenaShake ? "anim-shake" : ""}" style="background-image:url('${battleBackdropUrl(b)}')">
          <canvas class="battle-vfx-canvas" id="battle-vfx-canvas"></canvas>
          <div class="combatant-row enemy">
            <div class="stat-plate">
              <div class="plate-head">
                <span>${unitDisplayName(eUnit)}</span>
                <span style="display:flex;align-items:center;gap:6px">
                  <span class="disc-pill disc-${eSp.type}">${eSp.type}</span>
                  <span>Lv ${eUnit.level}</span>
                </span>
              </div>
              ${hpBar(eUnit)}
              <div style="display:flex;justify-content:space-between;font-size:11px;color:#cbd5e1;margin-top:4px">
                <span>HP ${eUnit.hp}/${eUnit.maxHp}</span>
                <span>Weak to [${DISC_META[eSp.type].weakTo}]</span>
              </div>
              ${dots(b.enemyTeam)}
            </div>
            <div class="sprite-stage">
              <img class="battle-sprite enemy-sprite ${this.animTarget === "enemy_hit" ? "anim-hit" : this.animTarget === "wobble" ? "anim-wobble" : this.lungeSide === "enemy" ? "anim-lunge-enemy" : ""}" src="${speciesSpriteUrl(eUnit.speciesId)}" alt="${unitDisplayName(eUnit)}" />
              <div class="sprite-pad"></div>
            </div>
          </div>

          <div class="combatant-row player">
            <div class="stat-plate">
              <div class="plate-head">
                <span>${unitDisplayName(pUnit)}</span>
                <span style="display:flex;align-items:center;gap:6px">
                  <span class="disc-pill disc-${pSp.type}">${pSp.type}</span>
                  <span>Lv ${pUnit.level}</span>
                </span>
              </div>
              ${hpBar(pUnit)}
              <div style="display:flex;justify-content:space-between;font-size:11px;color:#cbd5e1;margin-top:4px">
                <span>HP ${pUnit.hp}/${pUnit.maxHp}</span>
                <span>XP ${pUnit.xp}/${pUnit.xpToNext}</span>
              </div>
              <div class="xp-track"><div class="xp-fill" style="width:${xpPct}%"></div></div>
              ${dots(s.party)}
            </div>
            <div class="sprite-stage">
              <img class="battle-sprite player-sprite ${this.animTarget === "player_hit" ? "anim-hit" : this.lungeSide === "player" ? "anim-lunge-player" : ""}" src="${speciesSpriteUrl(pUnit.speciesId)}" alt="${unitDisplayName(pUnit)}" />
              <div class="sprite-pad"></div>
            </div>
          </div>
          ${evoModal}
        </main>

        <footer class="battle-console">
          <div class="battle-log" id="battle-log">
            ${b.log.slice(-5).map((line) => `<div>${line}</div>`).join("")}
          </div>
          ${rightPanel}
        </footer>
      </div>
    `;

    const logEl = this.root.querySelector("#battle-log");
    if (logEl) logEl.scrollTop = logEl.scrollHeight;

    const vfxCanvas = this.root.querySelector<HTMLCanvasElement>("#battle-vfx-canvas");
    this.battleVfx.attach(vfxCanvas);
    if (this.pendingVfx.length > 0) {
      const queue = this.pendingVfx.splice(0);
      for (const fn of queue) fn();
    }

    this.root.querySelector("#btn-evo-ok")?.addEventListener("click", () => {
      sfx.blip();
      this.evolutionNotice = null;
      this.render();
    });

    this.root.querySelector("#btn-battle-exit")?.addEventListener("click", () => {
      sfx.blip();
      this.finishBattleAndExit();
    });

    this.root.querySelector("#bm-fight")?.addEventListener("click", () => {
      sfx.blip();
      this.battleMenu = "fight";
      this.render();
    });
    this.root.querySelector("#bm-team")?.addEventListener("click", () => {
      sfx.blip();
      this.battleMenu = "team";
      this.render();
    });
    this.root.querySelector("#bm-bag")?.addEventListener("click", () => {
      sfx.blip();
      this.battleMenu = "bag";
      this.render();
    });
    this.root.querySelector("#bm-run")?.addEventListener("click", () => {
      if (b.kind !== "wild") {
        b.log.push("Can't run from a career match!");
        this.render();
        return;
      }
      sfx.blip();
      b.finished = true;
      b.outcome = "run";
      this.finishBattleAndExit();
    });
    this.root.querySelector("#bm-back")?.addEventListener("click", () => {
      sfx.blip();
      this.battleMenu = "root";
      this.render();
    });

    this.root.querySelectorAll<HTMLButtonElement>("[data-move-idx]").forEach((btn) => {
      btn.addEventListener("click", () => this.executePlayerMove(Number(btn.dataset.moveIdx)));
    });
    this.root.querySelectorAll<HTMLButtonElement>("[data-switch-idx]").forEach((btn) => {
      btn.addEventListener("click", () =>
        this.switchBattleUnit(Number(btn.dataset.switchIdx), this.battleMenu === "forced_switch")
      );
    });
    this.root.querySelectorAll<HTMLButtonElement>("[data-bag-item]").forEach((btn) => {
      btn.addEventListener("click", () => this.useBattleBagItem(btn.dataset.bagItem as ItemId));
    });
  }
}

const appRoot = document.getElementById("app");
if (appRoot) {
  new CultureFitRPG(appRoot);
}
