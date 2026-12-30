import type { PersonalityFamily, TriggerEventType } from "./traits";

export type StageId = "liquor_store" | "corporate_office";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RoomDef extends Rect {
  id: string;
  name: string;
  shortName: string;
  floorTheme: string;
  anchors: { x: number; y: number }[];
}

export interface DoorDef extends Rect {
  rooms: [string, string];
}

export interface CoworkerDef {
  id: string;
  name: string;
  role: string;
  family: PersonalityFamily;
  isBoss?: boolean;
  isHr?: boolean;
  startRel: number; // -100 to +100
  shirtColor: string;
  hairColor: string;
  skinColor: string;
  accentColor: string;
  homeRoom: string;
  homePos: { x: number; y: number };
  signatureQuips: string[];
}

export interface RitualTemplate {
  id: string;
  banner: string;
  subtitle: string;
  trigger: TriggerEventType;
  triggerBadge: string;
  gatherRoom: string; // Everyone participating physically walks here before firing!
  participants: string[]; // coworker IDs who gather with player
  ambientLines: { speakerId: string; text: string }[];
  baseOutput: number;
  baseHeat: number;
  carryLaptop?: boolean;
}

export interface ScheduledRitual extends RitualTemplate {
  startMin: number;
  endMin: number;
  isLunchPayoff?: boolean;
  isBossShowdown?: boolean;
  payoffCashDelta?: number;
  payoffRelChanges?: Record<string, number>;
}

export interface DailyForecast {
  id: string;
  headline: string;
  hint: string;
  boostedTrigger: TriggerEventType;
}

export interface LunchPayoffDef {
  banner: string;
  subtitle: string;
  roomId: string;
  participants: string[];
  trigger: TriggerEventType;
  outputDelta: number;
  cashDelta: number;
  heatDelta: number;
  relChanges: Record<string, number>;
  lines: { speakerId: string; text: string }[];
  summary: string;
}

export interface LunchChoice {
  id: string;
  label: string;
  familyHint?: PersonalityFamily;
  immediatePreview: string;
  payoffPreview: string;
  cashDelta: number;
  outputDelta: number;
  heatDelta: number;
  relChanges: Record<string, number>;
  payoff: LunchPayoffDef;
}

export interface LunchEvent {
  id: string;
  title: string;
  prompt: string;
  choices: LunchChoice[];
}

export interface MilestoneDef {
  day: number;
  title: string;
  roomId: string;
  bossId: string | "dynamic_vendetta";
  isTribalCouncil?: boolean;
  description: string;
  openingLine: string;
  winHeadline: string;
  loseHeadline: string;
  bonusOutputTarget: number;
  rewardCash: number;
}

export interface VenueDef {
  id: StageId;
  name: string;
  tagline: string;
  startDay: number;
  endDay: number;
  heatLabel: string;
  hideRoomId: string;
  worldWidth: number;
  worldHeight: number;
  rooms: RoomDef[];
  doors: DoorDef[];
  solids: Rect[];
  coworkers: CoworkerDef[];
  playerStart: { x: number; y: number };
  ritualPool: RitualTemplate[];
  forecasts: DailyForecast[];
  lunchEvents: LunchEvent[];
  milestones: MilestoneDef[];
}

export const WORLD_W = 1200;
export const WORLD_H = 760;

export function dailyQuota(day: number): number {
  const table: Record<number, number> = {
    1: 90,
    2: 120,
    3: 150,
    4: 170,
    5: 195,
    6: 220,
    7: 245,
    8: 270,
    9: 295,
    10: 325,
    11: 355,
    12: 390,
  };
  return table[day] ?? 150 + day * 22;
}

export const LIQUOR_STORE: VenueDef = {
  id: "liquor_store",
  name: "Slick Rick's Discount Liquors",
  tagline: "Stage 1 Tutorial · Strip-Mall Survival",
  startDay: 1,
  endDay: 3,
  heatLabel: "Rick's Suspicion",
  hideRoomId: "cooler",
  worldWidth: WORLD_W,
  worldHeight: WORLD_H,
  playerStart: { x: 240, y: 520 },
  rooms: [
    {
      id: "register",
      name: "Front Register",
      shortName: "REGISTER",
      floorTheme: "linoleum",
      x: 40,
      y: 390,
      w: 380,
      h: 330,
      anchors: [
        { x: 175, y: 495 },
        { x: 295, y: 505 },
        { x: 215, y: 635 },
        { x: 335, y: 635 },
        { x: 345, y: 455 },
      ],
    },
    {
      id: "aisles",
      name: "Wine & Spirits Aisles",
      shortName: "SPIRITS AISLES",
      floorTheme: "aisle_tile",
      x: 420,
      y: 390,
      w: 440,
      h: 330,
      anchors: [
        { x: 485, y: 465 },
        { x: 645, y: 535 },
        { x: 805, y: 470 },
        { x: 545, y: 650 },
        { x: 745, y: 650 },
      ],
    },
    {
      id: "cooler",
      name: "Walk-In Beer Cooler",
      shortName: "BEER COOLER",
      floorTheme: "frost",
      x: 40,
      y: 40,
      w: 380,
      h: 350,
      anchors: [
        { x: 145, y: 185 },
        { x: 295, y: 185 },
        { x: 170, y: 300 },
        { x: 315, y: 300 },
        { x: 230, y: 245 },
      ],
    },
    {
      id: "stockroom",
      name: "Back Stockroom",
      shortName: "STOCKROOM",
      floorTheme: "concrete",
      x: 420,
      y: 40,
      w: 440,
      h: 350,
      anchors: [
        { x: 505, y: 185 },
        { x: 645, y: 210 },
        { x: 775, y: 185 },
        { x: 590, y: 315 },
        { x: 730, y: 315 },
      ],
    },
    {
      id: "back_office",
      name: "Rick's Cramped Office",
      shortName: "RICK'S OFFICE",
      floorTheme: "stained_carpet",
      x: 860,
      y: 40,
      w: 300,
      h: 680,
      anchors: [
        { x: 965, y: 235 },
        { x: 1060, y: 280 },
        { x: 965, y: 375 },
        { x: 1055, y: 465 },
        { x: 965, y: 555 },
      ],
    },
  ],
  doors: [
    { x: 408, y: 510, w: 24, h: 90, rooms: ["register", "aisles"] },
    { x: 190, y: 378, w: 96, h: 24, rooms: ["cooler", "register"] },
    { x: 408, y: 180, w: 24, h: 90, rooms: ["cooler", "stockroom"] },
    { x: 590, y: 378, w: 100, h: 24, rooms: ["stockroom", "aisles"] },
    { x: 848, y: 200, w: 24, h: 90, rooms: ["stockroom", "back_office"] },
    { x: 848, y: 500, w: 24, h: 90, rooms: ["aisles", "back_office"] },
  ],
  solids: [
    { x: 70, y: 560, w: 190, h: 42 },
    { x: 525, y: 470, w: 80, h: 120 },
    { x: 695, y: 470, w: 80, h: 120 },
    { x: 65, y: 75, w: 120, h: 55 },
    { x: 255, y: 75, w: 120, h: 55 },
    { x: 455, y: 75, w: 110, h: 65 },
    { x: 720, y: 75, w: 100, h: 65 },
    { x: 990, y: 130, w: 130, h: 60 },
  ],
  coworkers: [
    {
      id: "rick",
      name: "Rick",
      role: "Bad Owner",
      family: "sociopath",
      isBoss: true,
      startRel: -18,
      shirtColor: "#b91c1c",
      hairColor: "#52525b",
      skinColor: "#f1c27d",
      accentColor: "#facc15",
      homeRoom: "back_office",
      homePos: { x: 1030, y: 240 },
      signatureQuips: [
        "We're a family here. Also, no overtime.",
        "Who touched the thermostat?!",
        "The ice machine is 'recalibrating'!",
      ],
    },
    {
      id: "darnell",
      name: "Darnell",
      role: "Chill Cashier",
      family: "ghost",
      startRel: 22,
      shirtColor: "#0f766e",
      hairColor: "#1f2937",
      skinColor: "#8d5524",
      accentColor: "#5eead4",
      homeRoom: "register",
      homePos: { x: 165, y: 505 },
      signatureQuips: [
        "If I move slower, time stops.",
        "Cooler Wi-Fi hits different.",
        "Don't narc and we're solid.",
      ],
    },
    {
      id: "tammy",
      name: "Tammy",
      role: "Shift Lead",
      family: "narc",
      startRel: -5,
      shirtColor: "#d97706",
      hairColor: "#92400e",
      skinColor: "#ffdbac",
      accentColor: "#fde68a",
      homeRoom: "aisles",
      homePos: { x: 645, y: 535 },
      signatureQuips: [
        "Those peach schnapps labels aren't faced!",
        "I counted the lotto drawer twice!",
        "Handbook says 2-minute bathroom breaks!",
      ],
    },
    {
      id: "vinnie",
      name: "Vinnie",
      role: "Stockroom Hustler",
      family: "chaos",
      startRel: 8,
      shirtColor: "#7e22ce",
      hairColor: "#18181b",
      skinColor: "#e0ac69",
      accentColor: "#d8b4fe",
      homeRoom: "stockroom",
      homePos: { x: 610, y: 230 },
      signatureQuips: [
        "Rick writes off his boat as 'ice repair'.",
        "Keep Tammy busy, I'll split the tips.",
        "You didn't hear this from me...",
      ],
    },
  ],
  forecasts: [
    {
      id: "rick_cam_watch",
      headline: "Rick is glued to CAM 1–4 today → 2x Boss Checks!",
      hint: "Ghost hideouts & Heat deflection crush Boss Check days.",
      boostedTrigger: "RITUAL_BOSS_CHECK",
    },
    {
      id: "tammy_clipboard",
      headline: "Tammy brought a fresh clipboard → 2x Audits & Work Dumps!",
      hint: "Weaponized Incompetence, Reply-All, or Bus Thrower shine here.",
      boostedTrigger: "RITUAL_AUDIT",
    },
    {
      id: "regional_praise",
      headline: "Rick is handing out 'Employee of the Hour' → 2x Coworker Praised!",
      hint: "Credit Thief → Gaslighter → Fake Empathy can chain x3!",
      boostedTrigger: "RITUAL_COWORKER_PRAISED",
    },
    {
      id: "cooler_hangout",
      headline: "AC broke again → Everyone hides in the Beer Cooler (2x Breakroom)!",
      hint: "Paid to Poop, Water Cooler Rumor & Policy Narc go wild today.",
      boostedTrigger: "RITUAL_BREAKROOM",
    },
  ],
  ritualPool: [
    {
      id: "ls_huddle",
      banner: "MANDATORY 3-PERSON PRE-SHIFT HUDDLE",
      subtitle: "Rick gives a 'we're a family' speech while refusing overtime",
      trigger: "RITUAL_HUDDLE",
      triggerBadge: "HUDDLE",
      gatherRoom: "register",
      participants: ["rick", "darnell", "tammy", "vinnie"],
      ambientLines: [
        { speakerId: "rick", text: "We're a family! Also, no overtime." },
        { speakerId: "darnell", text: "Families don't dock 15 mins for 2 mins late..." },
      ],
      baseOutput: 10,
      baseHeat: 8,
    },
    {
      id: "ls_schnapps",
      banner: "FAKE-DUSTING 2019 PEACH SCHNAPPS",
      subtitle: "Tammy dumps 4 crates of sticky bottles on you to face labels forward",
      trigger: "RITUAL_WORK_DUMP",
      triggerBadge: "WORK DUMP",
      gatherRoom: "aisles",
      participants: ["tammy", "vinnie"],
      ambientLines: [
        { speakerId: "tammy", text: "Labels forward! The 2019 schnapps must gleam!" },
        { speakerId: "vinnie", text: "Nobody's bought peach schnapps since flip phones." },
      ],
      baseOutput: 12,
      baseHeat: 6,
    },
    {
      id: "ls_cooler_wifi",
      banner: "BEER COOLER PHONE-SCROLL",
      subtitle: "38°F · Best Wi-Fi in the strip mall behind the light beer kegs",
      trigger: "RITUAL_BREAKROOM",
      triggerBadge: "BREAKROOM",
      gatherRoom: "cooler",
      participants: ["darnell", "vinnie"],
      ambientLines: [
        { speakerId: "darnell", text: "Five bars right behind the light beer kegs." },
        { speakerId: "vinnie", text: "If Rick asks, we're rotating the IPA stock." },
      ],
      baseOutput: 10,
      baseHeat: 5,
    },
    {
      id: "ls_cam_check",
      banner: "SECURITY CAM #2 SURVEILLANCE",
      subtitle: "Rick storms out squinting at 240p footage with no audio",
      trigger: "RITUAL_BOSS_CHECK",
      triggerBadge: "BOSS CHECK",
      gatherRoom: "aisles",
      participants: ["rick", "tammy"],
      ambientLines: [
        { speakerId: "rick", text: "Why was nobody smiling on Cam #2?!" },
        { speakerId: "tammy", text: "I was smiling! Look at my timestamp log!" },
      ],
      baseOutput: 8,
      baseHeat: 16,
    },
    {
      id: "ls_ice_machine",
      banner: 'ICE MACHINE "RECALIBRATING"',
      subtitle: "Rick insists the screaming freezer is totally normal while checking labor",
      trigger: "RITUAL_BOSS_CHECK",
      triggerBadge: "BOSS CHECK",
      gatherRoom: "stockroom",
      participants: ["rick", "vinnie"],
      ambientLines: [
        { speakerId: "rick", text: "It's not broken, it's RECALIBRATING!" },
        { speakerId: "vinnie", text: "Sounds like a 747 taking off in here, Rick." },
      ],
      baseOutput: 9,
      baseHeat: 15,
    },
    {
      id: "ls_lotto_audit",
      banner: "SCRATCH-OFF LOTTO DRAWER AUDIT",
      subtitle: "Tammy recounts $14 in quarters three times with a ruler",
      trigger: "RITUAL_AUDIT",
      triggerBadge: "AUDIT",
      gatherRoom: "register",
      participants: ["tammy", "rick", "darnell"],
      ambientLines: [
        { speakerId: "tammy", text: "We're off by 75 cents! Nobody leaves!" },
        { speakerId: "darnell", text: "That's the quarter you dropped under the mat." },
      ],
      baseOutput: 11,
      baseHeat: 14,
    },
    {
      id: "ls_tammy_praised",
      banner: "EMPLOYEE OF THE HOUR PIN",
      subtitle: "Rick hands Tammy a laminated star for alphabetizing mini-bottles",
      trigger: "RITUAL_COWORKER_PRAISED",
      triggerBadge: "PRAISED",
      gatherRoom: "register",
      participants: ["rick", "tammy"],
      ambientLines: [
        { speakerId: "rick", text: "Tammy alphabetized the Fireball! Give it up!" },
        { speakerId: "tammy", text: "I'd like to thank my label-maker!" },
      ],
      baseOutput: 8,
      baseHeat: 6,
    },
    {
      id: "ls_darnell_slacking",
      banner: "DARNELL'S 22-MINUTE 'MOP BREAK'",
      subtitle: "Darnell leans on a dry mop in the stockroom watching golf highlights",
      trigger: "RITUAL_COWORKER_SLACKING",
      triggerBadge: "SLACKING",
      gatherRoom: "stockroom",
      participants: ["darnell", "vinnie"],
      ambientLines: [
        { speakerId: "darnell", text: "Look busy—lean forward 15 degrees on the mop." },
        { speakerId: "vinnie", text: "Tammy's footsteps are getting louder..." },
      ],
      baseOutput: 9,
      baseHeat: 7,
    },
    {
      id: "ls_pallet_dump",
      banner: "UNANNOUNCED KEGS DELIVERY",
      subtitle: "Rick vanishes into his office and dumps 18 heavy cases on the floor",
      trigger: "RITUAL_WORK_DUMP",
      triggerBadge: "WORK DUMP",
      gatherRoom: "stockroom",
      participants: ["vinnie", "darnell"],
      ambientLines: [
        { speakerId: "vinnie", text: "Rick said 'teamwork makes the dream work' and locked his door." },
        { speakerId: "darnell", text: "My back just filed a grievance." },
      ],
      baseOutput: 12,
      baseHeat: 8,
    },
    {
      id: "ls_cooler_rumor",
      banner: "COOLER GOSSIP SUMMIT",
      subtitle: "Vinnie leaks Rick's 'boat repair' receipts behind the seltzer pallets",
      trigger: "RITUAL_BREAKROOM",
      triggerBadge: "BREAKROOM",
      gatherRoom: "cooler",
      participants: ["vinnie", "darnell", "tammy"],
      ambientLines: [
        { speakerId: "vinnie", text: "Rick expensed a jet ski under 'cooler coolant'." },
        { speakerId: "tammy", text: "Wait... that's why we didn't get holiday bonuses?!" },
      ],
      baseOutput: 10,
      baseHeat: 6,
    },
  ],
  lunchEvents: [
    {
      id: "ls_lunch_cooler",
      title: "12:00 PM · Beer Cooler Break",
      prompt:
        "Tammy catches Darnell eating nachos on a keg inside the cooler and asks if YOU saw him slacking.",
      choices: [
        {
          id: "cover_darnell",
          label: "Ghost: Cover for Darnell ('He was checking the thermostat!')",
          familyHint: "ghost",
          immediatePreview: "+15 Darnell · +10 Out · +6 Heat",
          payoffPreview: "2:15 PM Payoff: Darnell slips you VIP cooler intel (+26 Out, -$0 Heat)",
          cashDelta: 0,
          outputDelta: 10,
          heatDelta: 6,
          relChanges: { darnell: 15, tammy: -10 },
          payoff: {
            banner: "DARNELL'S COOLER FAVOR PAYS OFF!",
            subtitle: "Darnell distracts Rick at the register while you rack up easy Output",
            roomId: "cooler",
            participants: ["darnell", "vinnie"],
            trigger: "RITUAL_BREAKROOM",
            outputDelta: 26,
            cashDelta: 15,
            heatDelta: -8,
            relChanges: { darnell: 8 },
            lines: [
              { speakerId: "darnell", text: "I jammed Cam #2 with a Coors poster. You're golden." },
              { speakerId: "vinnie", text: "Cleanest cover-up I've seen all week." },
            ],
            summary: "Darnell jammed Cam #2 for you (+26 Out, +$15, -8 Heat)!",
          },
        },
        {
          id: "narc_tammy",
          label: "Narc: Side with Tammy ('Handbook says zero cooler nachos!')",
          familyHint: "narc",
          immediatePreview: "+$25 Cash · +14 Tammy · -16 Darnell",
          payoffPreview: "2:15 PM Payoff: Cooler Crew freezes you out (+16 Heat, triggers Slacking!)",
          cashDelta: 25,
          outputDelta: 8,
          heatDelta: -4,
          relChanges: { tammy: 14, darnell: -16, vinnie: -10 },
          payoff: {
            banner: "COOLER CREW FREEZES YOU OUT!",
            subtitle: "Darnell & Vinnie lock the stockroom dolly and leave you holding the bag",
            roomId: "stockroom",
            participants: ["darnell", "vinnie", "tammy"],
            trigger: "RITUAL_COWORKER_SLACKING",
            outputDelta: 10,
            cashDelta: 0,
            heatDelta: 16,
            relChanges: { darnell: -8 },
            lines: [
              { speakerId: "darnell", text: "Oh look, the Handbook Police need help lifting kegs. Weird." },
              { speakerId: "vinnie", text: "Good luck with Rick's afternoon audit, snitch." },
            ],
            summary: "Cooler Crew froze you out (+16 Heat, triggered Slacking)!",
          },
        },
        {
          id: "blame_rick",
          label: "Chaos: Whisper that Rick left the nachos there",
          familyHint: "chaos",
          immediatePreview: "+12 Out · +12 Vinnie · +8 Heat",
          payoffPreview: "2:15 PM Payoff: Tammy audits Rick's office (+20 Out, triggers Audit!)",
          cashDelta: 0,
          outputDelta: 12,
          heatDelta: 8,
          relChanges: { vinnie: 12, rick: -8 },
          payoff: {
            banner: "TAMMY AUDITS RICK'S OFFICE!",
            subtitle: "Tammy marches straight into Rick's office with a glowing clipboard",
            roomId: "back_office",
            participants: ["tammy", "rick"],
            trigger: "RITUAL_AUDIT",
            outputDelta: 22,
            cashDelta: 15,
            heatDelta: -6,
            relChanges: { rick: -10, vinnie: 10 },
            lines: [
              { speakerId: "tammy", text: "Rick, why are there nacho crumbs on the health log?!" },
              { speakerId: "rick", text: "GET OUT OF MY OFFICE, TAMMY!" },
            ],
            summary: "Tammy audited Rick instead of you (+22 Out, +$15, -6 Heat)!",
          },
        },
      ],
    },
    {
      id: "ls_lunch_schnapps",
      title: "12:00 PM · The 2019 Peach Schnapps Scheme",
      prompt:
        "Rick wants you to relabel expired 2019 peach schnapps as 'Small-Batch Vintage Reserve' for $24 a bottle.",
      choices: [
        {
          id: "sell_vintage",
          label: "Sociopath: Sell 3 bottles as 'Artisanal Reserve' & pocket the tip",
          familyHint: "sociopath",
          immediatePreview: "+$35 Cash · +12 Out · +10 Heat",
          payoffPreview: "2:15 PM Payoff: Angry customer returns → Rick blames someone (triggers Heat Spike!)",
          cashDelta: 35,
          outputDelta: 12,
          heatDelta: 10,
          relChanges: { rick: 8 },
          payoff: {
            banner: "VINTAGE SCHNAPPS BLOWS UP AT REGISTER!",
            subtitle: "A furious tourist brings back syrupy 2019 schnapps demanding a manager",
            roomId: "register",
            participants: ["rick", "tammy"],
            trigger: "HEAT_SPIKE",
            outputDelta: 14,
            cashDelta: 0,
            heatDelta: 18,
            relChanges: { rick: -10 },
            lines: [
              { speakerId: "rick", text: "WHO TOLD THAT GUY THIS WAS SMALL-BATCH?!" },
              { speakerId: "tammy", text: "Checking Cam #1 right now, Rick!" },
            ],
            summary: "The Vintage Schnapps blew up (+18 Heat — perfect for Gaslighter chains)!",
          },
        },
        {
          id: "photo_evidence",
          label: "Chaos: Snap a photo of the fake labels with Vinnie",
          familyHint: "chaos",
          immediatePreview: "+14 Out · +14 Vinnie · -4 Heat",
          payoffPreview: "2:15 PM Payoff: Vinnie leaks the photo → Rick panics (+24 Out, triggers Praised!)",
          cashDelta: 0,
          outputDelta: 14,
          heatDelta: -4,
          relChanges: { vinnie: 14, rick: -8 },
          payoff: {
            banner: "VINNIE'S RECEIPTS SHAKE RICK UP!",
            subtitle: "Rick suddenly praises the floor staff so nobody calls the liquor board",
            roomId: "aisles",
            participants: ["rick", "vinnie", "tammy"],
            trigger: "RITUAL_COWORKER_PRAISED",
            outputDelta: 24,
            cashDelta: 18,
            heatDelta: -6,
            relChanges: { vinnie: 8 },
            lines: [
              { speakerId: "rick", text: "Uh—great hustle today, team! Totally legal store!" },
              { speakerId: "vinnie", text: "Funny how polite he gets when we have photos." },
            ],
            summary: "Rick panic-praised the floor (+24 Out, +$18, triggered Praised)!",
          },
        },
        {
          id: "hide_bottles",
          label: "Ghost: Stash the whole crate behind the broken ice machine",
          familyHint: "ghost",
          immediatePreview: "+12 Out · -10 Heat · +10 Darnell",
          payoffPreview: "2:15 PM Payoff: Zero drama — peaceful afternoon cooler cruise (+18 Out, -8 Heat)",
          cashDelta: 0,
          outputDelta: 12,
          heatDelta: -10,
          relChanges: { darnell: 10 },
          payoff: {
            banner: "CRATE VANISHES WITHOUT A TRACE",
            subtitle: "Nobody finds the schnapps, and you coast through the afternoon",
            roomId: "cooler",
            participants: ["darnell"],
            trigger: "RITUAL_BREAKROOM",
            outputDelta: 18,
            cashDelta: 12,
            heatDelta: -8,
            relChanges: { darnell: 6 },
            lines: [
              { speakerId: "darnell", text: "Out of sight, out of mind. Textbook ghost work." },
            ],
            summary: "Hidden crate kept the afternoon chill (+18 Out, +$12, -8 Heat)!",
          },
        },
      ],
    },
  ],
  milestones: [
    {
      day: 3,
      title: "Rick's Back-Office Meltdown",
      roomId: "back_office",
      bossId: "rick",
      description:
        "Rick locks everyone in his cramped office to pin the broken ice machine & missing lottery cash on YOU!",
      openingLine: "Nobody leaves this room until somebody pays for my ice machine!",
      winHeadline: "RICK EXPOSED! You walk out with severance cash & land a job at Apex Synergy Corp!",
      loseHeadline: "Rick pinned the ice machine on you and wrote you up!",
      bonusOutputTarget: 150,
      rewardCash: 95,
    },
  ],
};

export const CORPORATE_OFFICE: VenueDef = {
  id: "corporate_office",
  name: "Apex Synergy Corp",
  tagline: "Stage 2 · The 9-to-5 Corporate Circus",
  startDay: 4,
  endDay: 12,
  heatLabel: "HR Heat",
  hideRoomId: "breakroom",
  worldWidth: WORLD_W,
  worldHeight: WORLD_H,
  playerStart: { x: 240, y: 540 },
  rooms: [
    {
      id: "cubicles",
      name: "Cubicle Farm",
      shortName: "CUBICLES",
      floorTheme: "carpet_blue",
      x: 40,
      y: 380,
      w: 440,
      h: 340,
      anchors: [
        { x: 130, y: 470 },
        { x: 270, y: 470 },
        { x: 405, y: 470 },
        { x: 150, y: 635 },
        { x: 315, y: 635 },
        { x: 425, y: 630 },
      ],
    },
    {
      id: "breakroom",
      name: "Breakroom",
      shortName: "BREAKROOM",
      floorTheme: "checker_mint",
      x: 40,
      y: 40,
      w: 440,
      h: 340,
      anchors: [
        { x: 145, y: 175 },
        { x: 280, y: 175 },
        { x: 395, y: 190 },
        { x: 185, y: 295 },
        { x: 340, y: 295 },
      ],
    },
    {
      id: "hall",
      name: "Central Hall",
      shortName: "CENTRAL HALL",
      floorTheme: "beige_tile",
      x: 480,
      y: 260,
      w: 300,
      h: 460,
      anchors: [
        { x: 555, y: 355 },
        { x: 695, y: 355 },
        { x: 625, y: 475 },
        { x: 555, y: 595 },
        { x: 700, y: 595 },
        { x: 625, y: 665 },
      ],
    },
    {
      id: "dale_office",
      name: "Dale's Corner Office",
      shortName: "DALE'S OFFICE",
      floorTheme: "wood",
      x: 480,
      y: 40,
      w: 300,
      h: 220,
      anchors: [
        { x: 555, y: 160 },
        { x: 695, y: 165 },
        { x: 625, y: 215 },
        { x: 525, y: 215 },
      ],
    },
    {
      id: "hr_office",
      name: "HR Office",
      shortName: "HR OFFICE",
      floorTheme: "hr_mint",
      x: 780,
      y: 40,
      w: 380,
      h: 260,
      anchors: [
        { x: 865, y: 170 },
        { x: 1010, y: 170 },
        { x: 940, y: 245 },
        { x: 1085, y: 240 },
      ],
    },
    {
      id: "boardroom",
      name: "Boardroom",
      shortName: "BOARDROOM",
      floorTheme: "wood",
      x: 780,
      y: 300,
      w: 380,
      h: 420,
      anchors: [
        { x: 855, y: 405 },
        { x: 970, y: 385 },
        { x: 1090, y: 405 },
        { x: 850, y: 520 },
        { x: 1095, y: 520 },
        { x: 970, y: 625 },
        { x: 855, y: 635 },
        { x: 1085, y: 635 },
      ],
    },
  ],
  doors: [
    { x: 220, y: 368, w: 96, h: 24, rooms: ["breakroom", "cubicles"] },
    { x: 468, y: 495, w: 24, h: 96, rooms: ["cubicles", "hall"] },
    { x: 468, y: 280, w: 24, h: 80, rooms: ["breakroom", "hall"] },
    { x: 590, y: 248, w: 92, h: 24, rooms: ["dale_office", "hall"] },
    { x: 768, y: 140, w: 24, h: 80, rooms: ["dale_office", "hr_office"] },
    { x: 768, y: 265, w: 24, h: 30, rooms: ["hall", "hr_office"] },
    { x: 768, y: 455, w: 24, h: 96, rooms: ["hall", "boardroom"] },
    { x: 930, y: 288, w: 88, h: 24, rooms: ["hr_office", "boardroom"] },
  ],
  solids: [
    { x: 75, y: 520, w: 120, h: 48 },
    { x: 265, y: 520, w: 120, h: 48 },
    { x: 70, y: 72, w: 210, h: 44 },
    { x: 560, y: 75, w: 140, h: 52 },
    { x: 920, y: 75, w: 140, h: 52 },
    { x: 905, y: 445, w: 130, h: 130 },
  ],
  coworkers: [
    {
      id: "benny",
      name: "Benny",
      role: "Senior Slacker",
      family: "ghost",
      startRel: 18,
      shirtColor: "#0d9488",
      hairColor: "#451a03",
      skinColor: "#ffdbac",
      accentColor: "#5eead4",
      homeRoom: "cubicles",
      homePos: { x: 130, y: 470 },
      signatureQuips: [
        "Walk fast with an open laptop. Works every time.",
        "I've been 'aligning stakeholders' since 2022.",
        "My mouse jiggler deserves a promotion.",
      ],
    },
    {
      id: "tina",
      name: "Tina",
      role: "Reply-All Queen",
      family: "narc",
      startRel: -4,
      shirtColor: "#d97706",
      hairColor: "#78350f",
      skinColor: "#f1c27d",
      accentColor: "#fde68a",
      homeRoom: "cubicles",
      homePos: { x: 270, y: 470 },
      signatureQuips: [
        "Per my last email at 6:04 AM...",
        "Looping in Dale & Brenda for visibility!",
        "Did everyone read the 40-page pre-read?",
      ],
    },
    {
      id: "trevor",
      name: "Trevor",
      role: "Credit Vulture",
      family: "sociopath",
      startRel: -10,
      shirtColor: "#9333ea",
      hairColor: "#1f2937",
      skinColor: "#e0ac69",
      accentColor: "#e9d5ff",
      homeRoom: "breakroom",
      homePos: { x: 280, y: 175 },
      signatureQuips: [
        "Love your idea—I'll pitch it to Dale!",
        "Let's circle back offline, champ.",
        "Just bubbling this up! 😊",
      ],
    },
    {
      id: "dale",
      name: "Dale",
      role: "Middle Manager",
      family: "sociopath",
      isBoss: true,
      startRel: -14,
      shirtColor: "#dc2626",
      hairColor: "#71717a",
      skinColor: "#ffdbac",
      accentColor: "#fca5a5",
      homeRoom: "dale_office",
      homePos: { x: 625, y: 175 },
      signatureQuips: [
        "Got a quick sec? (It's 4:48 PM)",
        "Let's double-click on that synergy.",
        "We need to move the needle by EOD.",
      ],
    },
    {
      id: "priya",
      name: "Priya",
      role: "Ops Perfectionist",
      family: "narc",
      startRel: 8,
      shirtColor: "#ca8a04",
      hairColor: "#111827",
      skinColor: "#c68642",
      accentColor: "#fde047",
      homeRoom: "cubicles",
      homePos: { x: 405, y: 470 },
      signatureQuips: [
        "My Gantt chart has a Gantt chart.",
        "Who booked the Boardroom without an agenda?",
        "I sent the pre-read at 5:30 AM.",
      ],
    },
    {
      id: "marcus",
      name: "Marcus",
      role: "Breakroom Charmer",
      family: "chaos",
      startRel: 12,
      shirtColor: "#7c3aed",
      hairColor: "#18181b",
      skinColor: "#8d5524",
      accentColor: "#c4b5fd",
      homeRoom: "breakroom",
      homePos: { x: 145, y: 295 },
      signatureQuips: [
        "Who microwaved tilapia again?!",
        "Dale's sweating—VP Vance is watching.",
        "Stick with me, I run the rumor mill.",
      ],
    },
    {
      id: "vance",
      name: "VP Vance",
      role: "Executive Shark",
      family: "sociopath",
      isBoss: true,
      startRel: -20,
      shirtColor: "#991b1b",
      hairColor: "#e4e4e7",
      skinColor: "#f1c27d",
      accentColor: "#fbbf24",
      homeRoom: "boardroom",
      homePos: { x: 970, y: 385 },
      signatureQuips: [
        "I want 110% disruption by Q4.",
        "Trim the fat. Keep the sharks.",
        "You're either at the table or on the menu.",
      ],
    },
    {
      id: "brenda",
      name: "HR Brenda",
      role: "Culture Enforcer",
      family: "narc",
      isHr: true,
      startRel: 0,
      shirtColor: "#be185d",
      hairColor: "#4c1d95",
      skinColor: "#ffdbac",
      accentColor: "#fbcfe8",
      homeRoom: "hr_office",
      homePos: { x: 940, y: 185 },
      signatureQuips: [
        "Mandatory Fun starts in 3 minutes!",
        "Please sign this 'Culture Alignment' form.",
        "The tribe will speak at Tribal Council.",
      ],
    },
  ],
  forecasts: [
    {
      id: "meeting_marathon",
      headline: "Calendar Apocalypse: Back-to-back 'Quick Syncs' → 2x Meetings!",
      hint: "Fake Calendar Block, Beer Cooler Hideout & Reply-All Warrior feast today.",
      boostedTrigger: "RITUAL_MEETING",
    },
    {
      id: "hr_audit_day",
      headline: "HR Brenda's Culture Compliance Sweep → 2x Audits!",
      hint: "Bus Thrower & Reply-All Warrior turn Audits into huge Output spikes.",
      boostedTrigger: "RITUAL_AUDIT",
    },
    {
      id: "exec_shoutout",
      headline: "VP Vance is handing out Q4 Shoutouts → 2x Coworker Praised!",
      hint: "Credit Thief → Gaslighter → Fake Empathy can chain x3+!",
      boostedTrigger: "RITUAL_COWORKER_PRAISED",
    },
    {
      id: "fish_breakroom",
      headline: "Someone microwaved tilapia + Mandatory Cake → 2x Breakroom!",
      hint: "Paid to Poop, Water Cooler Rumor & Policy Narc pop off.",
      boostedTrigger: "RITUAL_BREAKROOM",
    },
    {
      id: "dale_prowl",
      headline: "Dale is prowling the cubicles at 4:45 PM → 2x Boss Checks!",
      hint: "Hideout or Fake Doctor's Note will save your Heat meter.",
      boostedTrigger: "RITUAL_BOSS_CHECK",
    },
  ],
  ritualPool: [
    {
      id: "co_standup",
      banner: 'MANDATORY "5-MIN" STANDUP',
      subtitle: "Minute 26 while Dale reads his own 19-slide deck word-for-word",
      trigger: "RITUAL_HUDDLE",
      triggerBadge: "HUDDLE",
      gatherRoom: "hall",
      participants: ["dale", "benny", "tina", "trevor", "priya"],
      ambientLines: [
        { speakerId: "dale", text: "Quick 5-min standup! Slide 1 of 19..." },
        { speakerId: "benny", text: "My knees are locking up." },
      ],
      baseOutput: 14,
      baseHeat: 9,
    },
    {
      id: "co_laptop_walk",
      banner: "BRISK LAPTOP POWER-WALK",
      subtitle: "Walking fast with an open spreadsheet so nobody assigns you work",
      trigger: "RITUAL_WORK_DUMP",
      triggerBadge: "WORK DUMP",
      gatherRoom: "hall",
      participants: ["benny", "priya", "trevor"],
      ambientLines: [
        { speakerId: "benny", text: "Carry an open laptop + furrowed brow = untouchable." },
        { speakerId: "priya", text: "Quick favor—can you own Q4 reconciliation by 2?" },
      ],
      baseOutput: 15,
      baseHeat: 8,
      carryLaptop: true,
    },
    {
      id: "co_fish_micro",
      banner: "BREAKROOM TILAPIA INCIDENT",
      subtitle: "Someone hit '+3:00' on leftover fish next to HR's Mandatory Fun cake",
      trigger: "RITUAL_BREAKROOM",
      triggerBadge: "BREAKROOM",
      gatherRoom: "breakroom",
      participants: ["marcus", "benny", "brenda"],
      ambientLines: [
        { speakerId: "marcus", text: "Who microwaved tilapia?! My eyes are watering!" },
        { speakerId: "brenda", text: "Don't forget Mandatory Birthday Cake at 11:30!" },
      ],
      baseOutput: 13,
      baseHeat: 7,
    },
    {
      id: "co_email_meeting",
      banner: "MEETING THAT COULD'VE BEEN AN EMAIL",
      subtitle: "60 minutes in the Boardroom to schedule a follow-up sync",
      trigger: "RITUAL_MEETING",
      triggerBadge: "MEETING",
      gatherRoom: "boardroom",
      participants: ["dale", "trevor", "priya", "tina"],
      ambientLines: [
        { speakerId: "dale", text: "Let's circle back to align on our alignment." },
        { speakerId: "trevor", text: "Love that! Let's book a pre-sync for the sync." },
      ],
      baseOutput: 14,
      baseHeat: 12,
    },
    {
      id: "co_trevor_praise",
      banner: "VP VANCE'S SPOTLIGHT SHOUTOUT",
      subtitle: "VP Vance praises Trevor for 'disrupting the Q4 pipeline' in front of everyone",
      trigger: "RITUAL_COWORKER_PRAISED",
      triggerBadge: "PRAISED",
      gatherRoom: "boardroom",
      participants: ["vance", "trevor", "dale"],
      ambientLines: [
        { speakerId: "vance", text: "Trevor! That synergy slide was pure shark energy!" },
        { speakerId: "trevor", text: "All in a day's hustle, VP Vance! 😊" },
      ],
      baseOutput: 12,
      baseHeat: 7,
    },
    {
      id: "co_hr_audit",
      banner: "HR BRENDA'S BADGE-SWIPE AUDIT",
      subtitle: "Brenda cross-checks everyone's 9:01 AM arrivals with a neon highlighter",
      trigger: "RITUAL_AUDIT",
      triggerBadge: "AUDIT",
      gatherRoom: "hr_office",
      participants: ["brenda", "tina", "benny"],
      ambientLines: [
        { speakerId: "brenda", text: "Just a friendly Culture Alignment badge check!" },
        { speakerId: "tina", text: "I logged in at 7:42 AM, Brenda, check my spreadsheet!" },
      ],
      baseOutput: 14,
      baseHeat: 15,
    },
    {
      id: "co_quick_sec",
      banner: '4:45 PM "GOT A QUICK SEC?" AMBUSH',
      subtitle: "Dale lurks behind your monitor holding a sticky note right before 5:00",
      trigger: "RITUAL_BOSS_CHECK",
      triggerBadge: "BOSS CHECK",
      gatherRoom: "cubicles",
      participants: ["dale", "priya"],
      ambientLines: [
        { speakerId: "dale", text: "Hey champ—got a quick sec? Need a deck by 5:00." },
        { speakerId: "priya", text: "I already color-coded my backup deck, Dale!" },
      ],
      baseOutput: 13,
      baseHeat: 17,
    },
    {
      id: "co_mouse_jiggler",
      banner: "BENNY'S GREEN-DOT SLACKING",
      subtitle: "Benny's Teams status has been 'Presenting' for 4 hours while he naps",
      trigger: "RITUAL_COWORKER_SLACKING",
      triggerBadge: "SLACKING",
      gatherRoom: "cubicles",
      participants: ["benny", "tina", "marcus"],
      ambientLines: [
        { speakerId: "benny", text: "Pro tip: set status to 'In a Call' and take a nap." },
        { speakerId: "tina", text: "He's been 'Presenting' to nobody since 10 AM!" },
      ],
      baseOutput: 12,
      baseHeat: 8,
    },
    {
      id: "co_water_cooler",
      banner: "CENTRAL HALL RUMOR MILL",
      subtitle: "Marcus spills who's actually on VP Vance's chop list by the water cooler",
      trigger: "RITUAL_BREAKROOM",
      triggerBadge: "BREAKROOM",
      gatherRoom: "breakroom",
      participants: ["marcus", "trevor", "benny"],
      ambientLines: [
        { speakerId: "marcus", text: "Word is Dale's budget is 40% over. Grab popcorn." },
        { speakerId: "trevor", text: "Fascinating... totally unrelated, I'm updating my résumé." },
      ],
      baseOutput: 14,
      baseHeat: 6,
    },
    {
      id: "co_reorg_deck",
      banner: "EMERGENCY Q4 SYNERGY DECK DUMP",
      subtitle: "Dale forwards an email with 11 attachments saying 'Pls fix thx'",
      trigger: "RITUAL_WORK_DUMP",
      triggerBadge: "WORK DUMP",
      gatherRoom: "cubicles",
      participants: ["dale", "tina", "priya"],
      ambientLines: [
        { speakerId: "dale", text: "Pls fix thx — sent from my iPhone on the golf course." },
        { speakerId: "tina", text: "I'm replying-all so everyone sees I opened it first!" },
      ],
      baseOutput: 15,
      baseHeat: 11,
    },
  ],
  lunchEvents: [
    {
      id: "co_lunch_deck",
      title: "12:00 PM · Breakroom Sabotage",
      prompt:
        "Trevor offers to 'present your Q4 deck to VP Vance for you' — but you know Slide 4 has a giant typo.",
      choices: [
        {
          id: "let_trevor_burn",
          label: "Sociopath: Smile and hand him the broken deck",
          familyHint: "sociopath",
          immediatePreview: "+16 Out · +10 Marcus · -12 Trevor",
          payoffPreview: "2:15 PM Payoff: Trevor's stolen deck EXPLODES in the Boardroom (+32 Out, triggers Written Up!)",
          cashDelta: 0,
          outputDelta: 16,
          heatDelta: 4,
          relChanges: { trevor: -12, marcus: 10 },
          payoff: {
            banner: "TREVOR'S STOLEN DECK EXPLODES IN BOARDROOM!",
            subtitle: "Slide 4 reads 'SYNERGY IS A SCAM' in 72pt Comic Sans on the projector",
            roomId: "boardroom",
            participants: ["trevor", "vance", "dale"],
            trigger: "COWORKER_WRITTEN_UP",
            outputDelta: 32,
            cashDelta: 25,
            heatDelta: -8,
            relChanges: { trevor: -15, vance: 8 },
            lines: [
              { speakerId: "vance", text: "TREVOR! Why does Slide 4 say 'SYNERGY IS A SCAM'?!" },
              { speakerId: "trevor", text: "I—uh—that wasn't—I'll circle back offline!!" },
            ],
            summary: "Trevor got roasted in front of VP Vance (+32 Out, +$25, triggered Written Up)!",
          },
        },
        {
          id: "cc_everyone",
          label: "Narc: Fix Slide 4 and Reply-All the whole company before Trevor can",
          familyHint: "narc",
          immediatePreview: "+$25 Cash · +18 Out · +8 Heat",
          payoffPreview: "2:15 PM Payoff: Tina & Priya praise your hustle (triggers Coworker Praised!)",
          cashDelta: 25,
          outputDelta: 18,
          heatDelta: 8,
          relChanges: { priya: 12, tina: 10, trevor: -14 },
          payoff: {
            banner: "YOUR REPLY-ALL STEALS THE SPOTLIGHT!",
            subtitle: "Dale applauds your 'proactive transparency' while Trevor seethes",
            roomId: "hall",
            participants: ["dale", "priya", "trevor"],
            trigger: "RITUAL_COWORKER_PRAISED",
            outputDelta: 26,
            cashDelta: 15,
            heatDelta: 4,
            relChanges: { dale: 8 },
            lines: [
              { speakerId: "dale", text: "Now THAT'S proactive visibility! Great deck!" },
              { speakerId: "trevor", text: "Cool. Super cool. Definitely not mad." },
            ],
            summary: "Your Reply-All hijacked the praise (+26 Out, +$15, triggered Praised)!",
          },
        },
        {
          id: "lunch_nap",
          label: "Ghost: Ignore the deck and eat tacos in your car with Benny",
          familyHint: "ghost",
          immediatePreview: "-14 Heat · +14 Benny · +10 Out",
          payoffPreview: "2:15 PM Payoff: Benny covers your afternoon standup (+22 Out, -10 Heat)",
          cashDelta: 0,
          outputDelta: 10,
          heatDelta: -14,
          relChanges: { benny: 14 },
          payoff: {
            banner: "BENNY COVERS YOUR AFTERNOON SYNC!",
            subtitle: "Benny shares his 'Looks Like You're Typing' script and cools HR off",
            roomId: "breakroom",
            participants: ["benny", "marcus"],
            trigger: "RITUAL_BREAKROOM",
            outputDelta: 22,
            cashDelta: 15,
            heatDelta: -10,
            relChanges: { benny: 6 },
            lines: [
              { speakerId: "benny", text: "Told Dale you were 'deep in a client war room'. Nailed it." },
            ],
            summary: "Car-taco truce with Benny paid off (+22 Out, +$15, -10 Heat)!",
          },
        },
      ],
    },
    {
      id: "co_lunch_cake",
      title: "12:00 PM · HR Brenda's Mandatory Fun",
      prompt:
        "Brenda announces a surprise 'Trust Fall & Icebreaker Circle' during your only 30 minutes of peace.",
      choices: [
        {
          id: "drop_dale",
          label: "Chaos: 'Accidentally' let Dale fall onto the donut table",
          familyHint: "chaos",
          immediatePreview: "+20 Out · +14 Heat · +12 Marcus",
          payoffPreview: "2:15 PM Payoff: HR Emergency Review → Heat Spike fuels Sociopath/Chaos chains!",
          cashDelta: 0,
          outputDelta: 20,
          heatDelta: 14,
          relChanges: { marcus: 12, benny: 12, dale: -18 },
          payoff: {
            banner: "DALE'S DONUT-TABLE FALL TRIGGERS HR PROBE!",
            subtitle: "Brenda bursts in with an incident form — huge Heat Spike chain fuel!",
            roomId: "hr_office",
            participants: ["brenda", "dale", "marcus"],
            trigger: "HEAT_SPIKE",
            outputDelta: 18,
            cashDelta: 20,
            heatDelta: 18,
            relChanges: { marcus: 8 },
            lines: [
              { speakerId: "dale", text: "There is Boston creme in my Bluetooth earpiece!!" },
              { speakerId: "brenda", text: "Everyone to HR! Someone is getting written up!" },
            ],
            summary: "Trust-fall chaos triggered an HR Heat Spike (+18 Out, +$20, +18 Heat)!",
          },
        },
        {
          id: "fake_client_call",
          label: "Ghost: Hold phone to ear and whisper 'Huge Q4 deal' while backing out",
          familyHint: "ghost",
          immediatePreview: "-12 Heat · +14 Out · +$15",
          payoffPreview: "2:15 PM Payoff: Everyone assumes you're closing a whale (+24 Out, triggers Meeting!)",
          cashDelta: 15,
          outputDelta: 14,
          heatDelta: -12,
          relChanges: { benny: 10 },
          payoff: {
            banner: "FAKE CLIENT CALL BUYS YOU RESPECT!",
            subtitle: "Dale cancels your afternoon busywork so you can 'close the whale'",
            roomId: "cubicles",
            participants: ["dale", "benny"],
            trigger: "RITUAL_MEETING",
            outputDelta: 24,
            cashDelta: 15,
            heatDelta: -8,
            relChanges: { dale: 8 },
            lines: [
              { speakerId: "dale", text: "Don't bother them—they're closing Q4!" },
              { speakerId: "benny", text: "Legend. You were literally calling voicemail." },
            ],
            summary: "Fake client call dodged busywork (+24 Out, +$15, -8 Heat)!",
          },
        },
        {
          id: "lead_icebreaker",
          label: "Narc: Volunteer to run Brenda's spreadsheet icebreaker",
          familyHint: "narc",
          immediatePreview: "+$30 Cash · -10 Heat · +14 Brenda",
          payoffPreview: "2:15 PM Payoff: Brenda rewards you during her afternoon Audit (+26 Out, triggers Audit!)",
          cashDelta: 30,
          outputDelta: 12,
          heatDelta: -10,
          relChanges: { brenda: 14, tina: 8, benny: -10 },
          payoff: {
            banner: "BRENDA'S AUDIT GOLD STAR!",
            subtitle: "Brenda cites you as a 'Culture Champion' during the afternoon audit",
            roomId: "hr_office",
            participants: ["brenda", "tina"],
            trigger: "RITUAL_AUDIT",
            outputDelta: 26,
            cashDelta: 20,
            heatDelta: -6,
            relChanges: { brenda: 8 },
            lines: [
              { speakerId: "brenda", text: "Gold star for leading Trust Falls! Auditing everyone else!" },
            ],
            summary: "Brenda gave you Audit immunity (+26 Out, +$20, -6 Heat)!",
          },
        },
      ],
    },
  ],
  milestones: [
    {
      day: 6,
      title: "The Backstabbed Coworker",
      roomId: "hall",
      bossId: "dynamic_vendetta",
      description:
        "Whoever hates you most corners you in Central Hall in front of the entire floor!",
      openingLine: "Everyone stop! I have receipts on what they've been doing all week!",
      winHeadline: "You flipped the room and turned their meltdown into a promotion!",
      loseHeadline: "Their callout landed — HR slapped a Write-Up on your desk!",
      bonusOutputTarget: 220,
      rewardCash: 90,
    },
    {
      day: 8,
      title: "Dale's Surprise Performance Review",
      roomId: "dale_office",
      bossId: "dale",
      description:
        "Dale pulls the floor into his corner office with a red marker and a PIP form!",
      openingLine: "Let's double-click on why your synergy metrics look suspicious!",
      winHeadline: "You hijacked Dale's review so hard HE got put on a PIP!",
      loseHeadline: "Dale's buzzword barrage stuck — +1 Write-Up!",
      bonusOutputTarget: 270,
      rewardCash: 105,
    },
    {
      day: 10,
      title: "HR Tribal Council",
      roomId: "boardroom",
      bossId: "brenda",
      isTribalCouncil: true,
      description:
        "HR Brenda gathers all 8 coworkers around the Boardroom table to vote KEEP or FIRE!",
      openingLine: "The tribe will now cast their Culture Fit ballots. KEEP or FIRE!",
      winHeadline: "THE TRIBE HAS SPOKEN: KEEP! You survived HR Tribal Council!",
      loseHeadline: "The floor voted FIRE! HR hit you with an emergency Write-Up!",
      bonusOutputTarget: 325,
      rewardCash: 120,
    },
    {
      day: 12,
      title: "The Boardroom Coup",
      roomId: "boardroom",
      bossId: "vance",
      description:
        "Final Showdown! VP Vance calls an all-hands restructuring. Hit Quota & trigger your ultimate combo to take the corner office!",
      openingLine: "One chair left at the executive table. Show me your final numbers!",
      winHeadline: "BOARDROOM COUP COMPLETE! You own Apex Synergy Corp!",
      loseHeadline: "VP Vance out-synergized you at the finish line!",
      bonusOutputTarget: 390,
      rewardCash: 250,
    },
  ],
};

export function venueForDay(day: number): VenueDef {
  return day <= LIQUOR_STORE.endDay ? LIQUOR_STORE : CORPORATE_OFFICE;
}

export function pickForecast(venue: VenueDef, day: number, runSeed: number): DailyForecast {
  const idx = (day - venue.startDay + runSeed) % venue.forecasts.length;
  return venue.forecasts[idx];
}

// Build a varied 6-ritual schedule (3 Morning + 3 Afternoon) shaped by today's Forecast,
// avoiding verbatim repeats from the previous day's ritual IDs.
export function buildDailySchedule(
  venue: VenueDef,
  day: number,
  forecast: DailyForecast,
  prevDayRitualIds: string[] = [],
  runSeed = 0,
): ScheduledRitual[] {
  const pool = [...venue.ritualPool];
  const prevSet = new Set(prevDayRitualIds);

  // Deterministic shuffle using day + runSeed
  const seededScore = (id: string, salt: number): number => {
    let h = (day * 37 + runSeed * 13 + salt * 19) >>> 0;
    for (let i = 0; i < id.length; i++) {
      h = ((h << 5) - h + id.charCodeAt(i)) >>> 0;
    }
    return h;
  };

  // Prefer rituals matching today's forecast trigger (up to 2)
  const boosted = pool
    .filter((r) => r.trigger === forecast.boostedTrigger)
    .sort((a, b) => seededScore(a.id, 1) - seededScore(b.id, 1));

  // Remaining rituals prioritized by NOT appearing yesterday
  const fresh = pool
    .filter((r) => r.trigger !== forecast.boostedTrigger && !prevSet.has(r.id))
    .sort((a, b) => seededScore(a.id, 2) - seededScore(b.id, 2));
  const repeats = pool
    .filter((r) => r.trigger !== forecast.boostedTrigger && prevSet.has(r.id))
    .sort((a, b) => seededScore(a.id, 3) - seededScore(b.id, 3));

  const picked: RitualTemplate[] = [];
  const usedIds = new Set<string>();

  const pushUnique = (r: RitualTemplate | undefined): void => {
    if (!r || usedIds.has(r.id)) return;
    usedIds.add(r.id);
    picked.push(r);
  };

  // Guarantee at least 1-2 boosted forecast rituals so prep genuinely pays off!
  if (boosted.length > 0) pushUnique(boosted[0]);
  if (boosted.length > 1) {
    pushUnique(boosted[1]);
  } else if (boosted.length === 1) {
    // Clone with a fresh afternoon twist if pool only had 1 of that trigger
    picked.push({
      ...boosted[0],
      id: `${boosted[0].id}_encore`,
      banner: `${boosted[0].banner} (PART 2)`,
      subtitle: "Forecast hit twice today — time to cash in your build!",
    });
  }

  for (const r of [...fresh, ...repeats]) {
    if (picked.length >= 6) break;
    pushUnique(r);
  }

  // Spread the 2 boosted rituals: 1 in Morning (slot 1), 1 in Afternoon (slot 4)
  const arranged = [...picked];
  if (arranged.length >= 5) {
    const secondBoosted = arranged.splice(1, 1)[0];
    arranged.splice(3, 0, secondBoosted);
  }

  // Morning: 9:00-10:00, 10:00-11:00, 11:00-12:00
  // Afternoon: 1:00-2:00, 2:00-3:15 (Lunch Payoff takes 2:15 slot!), 3:15-4:30 (or Boss Showdown at 4:00!)
  const timeSlots: [number, number][] = [
    [540, 600],
    [600, 660],
    [660, 720],
    [780, 845],
    [845, 920],
    [920, 1015],
  ];

  return arranged.slice(0, 6).map((tpl, i) => ({
    ...tpl,
    startMin: timeSlots[i][0],
    endMin: timeSlots[i][1],
  }));
}
