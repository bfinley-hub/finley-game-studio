import type { PersonalityFamily } from "./traits";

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
  basePower: number;
  startRel: number; // -100 to +100
  shirtColor: string;
  hairColor: string;
  skinColor: string;
  accentColor: string;
  homeRoom: string;
  homePos: { x: number; y: number };
  signatureQuips: string[];
}

export interface RitualBeat {
  startMin: number; // minutes since midnight (e.g., 540 = 9:00 AM, 720 = 12:00 PM, 1020 = 5:00 PM)
  endMin: number;
  banner: string;
  subtitle: string;
  playerRoom: string;
  assignments: Record<string, string>; // coworkerId -> roomId
  ambientLines: { speakerId: string; text: string }[];
  clashCandidates: string[]; // coworkerIds player can clash with here
  carryLaptop?: boolean;
}

export interface LunchChoice {
  id: string;
  label: string;
  familyHint?: PersonalityFamily;
  preview: string;
  cashDelta: number;
  credDelta: number;
  heatDelta: number;
  undermineDelta: number;
  relChanges: Record<string, number>;
  outcomeText: string;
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
  winHeadline: string;
  loseHeadline: string;
  rewardCash: number;
}

export interface VenueDef {
  id: StageId;
  name: string;
  tagline: string;
  startDay: number;
  endDay: number;
  heatLabel: string;
  worldWidth: number;
  worldHeight: number;
  rooms: RoomDef[];
  doors: DoorDef[];
  solids: Rect[];
  coworkers: CoworkerDef[];
  playerStart: { x: number; y: number };
  rituals: RitualBeat[];
  forecasts: string[];
  lunchEvents: LunchEvent[];
  milestones: MilestoneDef[];
}

export const WORLD_W = 1200;
export const WORLD_H = 760;

export const LIQUOR_STORE: VenueDef = {
  id: "liquor_store",
  name: "Slick Rick's Discount Liquors",
  tagline: "Stage 1 Tutorial · Strip-Mall Survival",
  startDay: 1,
  endDay: 3,
  heatLabel: "Rick's Suspicion",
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
        { x: 180, y: 500 },
        { x: 290, y: 520 },
        { x: 210, y: 615 },
        { x: 330, y: 625 },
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
        { x: 495, y: 470 },
        { x: 640, y: 560 },
        { x: 775, y: 470 },
        { x: 560, y: 650 },
        { x: 740, y: 650 },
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
        { x: 150, y: 170 },
        { x: 290, y: 170 },
        { x: 180, y: 290 },
        { x: 310, y: 290 },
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
        { x: 510, y: 170 },
        { x: 650, y: 210 },
        { x: 760, y: 170 },
        { x: 610, y: 310 },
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
        { x: 965, y: 220 },
        { x: 1050, y: 290 },
        { x: 970, y: 380 },
        { x: 1045, y: 490 },
        { x: 965, y: 560 },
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
    // Register counter
    { x: 70, y: 560, w: 190, h: 42 },
    // Spirits aisle shelves
    { x: 525, y: 470, w: 80, h: 120 },
    { x: 695, y: 470, w: 80, h: 120 },
    // Cooler keg pallets
    { x: 65, y: 75, w: 120, h: 55 },
    { x: 255, y: 75, w: 120, h: 55 },
    // Stockroom ice machine & pallet
    { x: 455, y: 75, w: 110, h: 65 },
    { x: 720, y: 75, w: 100, h: 65 },
    // Rick's desk
    { x: 990, y: 130, w: 130, h: 60 },
  ],
  coworkers: [
    {
      id: "rick",
      name: "Rick",
      role: "Bad Owner",
      family: "bulldozer",
      isBoss: true,
      basePower: 18,
      startRel: -18,
      shirtColor: "#b91c1c",
      hairColor: "#52525b",
      skinColor: "#f1c27d",
      accentColor: "#facc15",
      homeRoom: "back_office",
      homePos: { x: 1030, y: 240 },
      signatureQuips: [
        "We're a family here. No overtime.",
        "Who touched the thermostat?!",
        "The ice machine is 'recalibrating'!",
      ],
    },
    {
      id: "darnell",
      name: "Darnell",
      role: "Chill Cashier",
      family: "ghost",
      basePower: 11,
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
      family: "tryhard",
      basePower: 14,
      startRel: -5,
      shirtColor: "#d97706",
      hairColor: "#92400e",
      skinColor: "#ffdbac",
      accentColor: "#fde68a",
      homeRoom: "aisles",
      homePos: { x: 640, y: 540 },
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
      family: "manipulator",
      basePower: 13,
      startRel: 6,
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
  rituals: [
    {
      startMin: 540,
      endMin: 600,
      banner: "MANDATORY 3-PERSON PRE-SHIFT HUDDLE",
      subtitle: "Rick gives a 'we're a family' speech while refusing overtime",
      playerRoom: "register",
      assignments: {
        rick: "register",
        darnell: "register",
        tammy: "register",
        vinnie: "register",
      },
      ambientLines: [
        { speakerId: "rick", text: "We're a family here! Also, no overtime." },
        { speakerId: "darnell", text: "Families don't dock 15 mins for being 2 mins late..." },
      ],
      clashCandidates: ["rick", "tammy"],
    },
    {
      startMin: 600,
      endMin: 650,
      banner: "FAKE-DUSTING PEACH SCHNAPPS",
      subtitle: "Wiping the exact same dusty bottle from 2019 to look busy",
      playerRoom: "aisles",
      assignments: {
        rick: "back_office",
        darnell: "register",
        tammy: "aisles",
        vinnie: "stockroom",
      },
      ambientLines: [
        { speakerId: "tammy", text: "Labels forward! The schnapps must gleam!" },
        { speakerId: "vinnie", text: "Nobody's bought peach schnapps since Bush." },
      ],
      clashCandidates: ["tammy"],
    },
    {
      startMin: 650,
      endMin: 685,
      banner: 'ICE MACHINE "RECALIBRATING"',
      subtitle: "Pretending a broken freezer making jet noises is totally fine",
      playerRoom: "stockroom",
      assignments: {
        rick: "stockroom",
        darnell: "cooler",
        tammy: "aisles",
        vinnie: "stockroom",
      },
      ambientLines: [
        { speakerId: "rick", text: "It's not broken, it's RECALIBRATING." },
        { speakerId: "vinnie", text: "I've got receipts on Rick's 'repair' budget." },
      ],
      clashCandidates: ["vinnie", "rick"],
    },
    {
      startMin: 685,
      endMin: 720,
      banner: "BEER COOLER PHONE-SCROLL",
      subtitle: "Hiding behind the light beer kegs for 14 blessed minutes",
      playerRoom: "cooler",
      assignments: {
        rick: "back_office",
        darnell: "cooler",
        tammy: "register",
        vinnie: "stockroom",
      },
      ambientLines: [
        { speakerId: "darnell", text: "Best reception in the store is by the kegs." },
        { speakerId: "rick", text: "Why is nobody on camera #2?!" },
      ],
      clashCandidates: ["darnell"],
    },
    // Afternoon (1:00 PM - 5:00 PM)
    {
      startMin: 780,
      endMin: 855,
      banner: "SECURITY CAM SURVEILLANCE",
      subtitle: "Rick squinting at 240p monitors from his cramped back office",
      playerRoom: "aisles",
      assignments: {
        rick: "back_office",
        darnell: "register",
        tammy: "aisles",
        vinnie: "aisles",
      },
      ambientLines: [
        { speakerId: "rick", text: "I saw that lean! Time to lean, time to clean!" },
        { speakerId: "vinnie", text: "Smile for camera 3, he thinks it has audio." },
      ],
      clashCandidates: ["vinnie", "tammy"],
    },
    {
      startMin: 855,
      endMin: 930,
      banner: "LOTTERY TICKET AUDIT",
      subtitle: "Tammy counting every scratch-off roll twice with a highlighter",
      playerRoom: "register",
      assignments: {
        rick: "back_office",
        darnell: "register",
        tammy: "register",
        vinnie: "cooler",
      },
      ambientLines: [
        { speakerId: "tammy", text: "We are $0.50 short on Lucky 7s! WHO DID IT?" },
        { speakerId: "darnell", text: "Literally Rick grabbed a scratcher at noon." },
      ],
      clashCandidates: ["tammy", "darnell"],
    },
    {
      startMin: 930,
      endMin: 985,
      banner: "STOCKROOM GOSSIP CIRCUIT",
      subtitle: "Whispering behind cardboard boxes while Rick naps",
      playerRoom: "stockroom",
      assignments: {
        rick: "back_office",
        darnell: "cooler",
        tammy: "aisles",
        vinnie: "stockroom",
      },
      ambientLines: [
        { speakerId: "vinnie", text: "Word is Apex Synergy Corp is hiring next week." },
        { speakerId: "darnell", text: "Anywhere with a working AC sounds like heaven." },
      ],
      clashCandidates: ["vinnie", "darnell"],
    },
    {
      startMin: 985,
      endMin: 1020,
      banner: "CLOSING DRAWER COUNT",
      subtitle: "Rick eyeing the register and looking for someone to blame",
      playerRoom: "back_office",
      assignments: {
        rick: "back_office",
        darnell: "register",
        tammy: "back_office",
        vinnie: "stockroom",
      },
      ambientLines: [
        { speakerId: "rick", text: "Step into my office. Let's talk 'attitude'." },
        { speakerId: "tammy", text: "I brought my laminated incident binder!" },
      ],
      clashCandidates: ["rick"],
    },
  ],
  forecasts: [
    "Rick is hungover and micromanaging the register while bragging about his boat.",
    "Tammy brought a label-maker from home and is patrolling the Peach Schnapps aisle.",
    "SHOWDOWN DAY: Rick's missing $400 from the lotto drawer and needs a scapegoat by 5 PM.",
  ],
  lunchEvents: [
    {
      id: "rick_son_shift",
      title: "Rick's 'Family Favor'",
      prompt:
        "At the counter, Rick asks you to cover his son's Friday night shift unpaid 'because we're a tight-knit family here.'",
      choices: [
        {
          id: "fake_wifi",
          label: "Ghost: 'Got a doctor thing I can't explain'",
          familyHint: "ghost",
          preview: "Cool Suspicion -10 · Darnell +14 Ally",
          cashDelta: 15,
          credDelta: 6,
          heatDelta: -10,
          undermineDelta: 0,
          relChanges: { darnell: 14, rick: -2 },
          outcomeText: "Darnell nods in quiet respect. Rick forgets by 1:05 PM.",
        },
        {
          id: "expose_boat",
          label: "Manipulator: Ask if his son is on the 'ice machine' boat",
          familyHint: "manipulator",
          preview: "+3 Boss Undermine · Vinnie +16 Ally · +6 Suspicion",
          cashDelta: 25,
          credDelta: 12,
          heatDelta: 6,
          undermineDelta: 3,
          relChanges: { vinnie: 16, rick: -10 },
          outcomeText: "Rick sweats bullets. Vinnie nearly chokes on his sub sandwich.",
        },
        {
          id: "cash_demand",
          label: "Bulldozer: Demand $50 cash up front",
          familyHint: "bulldozer",
          preview: "+$50 Cash · +10 Suspicion · Tammy -8",
          cashDelta: 50,
          credDelta: 8,
          heatDelta: 10,
          undermineDelta: 1,
          relChanges: { tammy: -8, rick: -6 },
          outcomeText: "Rick reluctantly peels $50 off a suspiciously thick wad of ones.",
        },
      ],
    },
    {
      id: "cooler_nap",
      title: "The Walk-In Cooler Sit-In",
      prompt:
        "You catch Darnell and Vinnie eating lukewarm pizza behind the kegs while Tammy storms toward the cooler door with a clipboard.",
      choices: [
        {
          id: "cover_for_boys",
          label: "Cover for them ('Inventory check!')",
          familyHint: "manipulator",
          preview: "Darnell +15 · Vinnie +15 · Tammy -8",
          cashDelta: 20,
          credDelta: 10,
          heatDelta: 2,
          undermineDelta: 2,
          relChanges: { darnell: 15, vinnie: 15, tammy: -8 },
          outcomeText: "You earn two loyal allies and a slice of lukewarm pepperoni.",
        },
        {
          id: "narc_to_tammy",
          label: "Try-Hard: Side with Tammy's clipboard audit",
          familyHint: "tryhard",
          preview: "Tammy +18 · Suspicion -12 · Darnell -14",
          cashDelta: 30,
          credDelta: 6,
          heatDelta: -12,
          undermineDelta: 0,
          relChanges: { tammy: 18, darnell: -14, vinnie: -10 },
          outcomeText: "Tammy awards you a gold star sticker. The cooler crew freezes you out.",
        },
        {
          id: "join_pizza",
          label: "Ghost: Grab a slice and pretend you're stuck inside",
          familyHint: "ghost",
          preview: "Suspicion -8 · +$15 · Darnell +10",
          cashDelta: 15,
          credDelta: 8,
          heatDelta: -8,
          undermineDelta: 1,
          relChanges: { darnell: 10, vinnie: 6 },
          outcomeText: "Nobody can prove you weren't checking the compressor temperature.",
        },
      ],
    },
    {
      id: "peach_schnapps_heist",
      title: "The 2019 Peach Schnapps Incident",
      prompt:
        "Rick wants you to peel off an expired promo sticker from 2019 and mark the Peach Schnapps up by $6 as 'Vintage Reserve'.",
      choices: [
        {
          id: "photograph_evidence",
          label: "Snap a photo for your 'exit leverage' folder",
          familyHint: "manipulator",
          preview: "+4 Boss Undermine · Vinnie +12 · +4 Suspicion",
          cashDelta: 20,
          credDelta: 14,
          heatDelta: 4,
          undermineDelta: 4,
          relChanges: { vinnie: 12, rick: -6 },
          outcomeText: "Rick has no idea you just built the smoking gun for Day 3.",
        },
        {
          id: "upsell_it",
          label: "Bulldozer: Actually sell 3 bottles at $24 each",
          familyHint: "bulldozer",
          preview: "+$65 Cash · +10 Cred · Rick +6",
          cashDelta: 65,
          credDelta: 10,
          heatDelta: -4,
          undermineDelta: 0,
          relChanges: { rick: 6, tammy: 8 },
          outcomeText: "You convinced a confused tourist it's 'small-batch artisanal'.",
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
        "Rick locks the back-office door to pin the missing lottery cash on you. Your allies and undermine receipts decide who walks out smiling!",
      winHeadline: "RICK EXPOSED! You walk out with a fat payout and get hired at Apex Synergy Corp!",
      loseHeadline: "Rick pinned the broken ice machine on you and docked your check.",
      rewardCash: 160,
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
        { x: 400, y: 470 },
        { x: 150, y: 625 },
        { x: 310, y: 625 },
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
        { x: 145, y: 170 },
        { x: 280, y: 170 },
        { x: 390, y: 190 },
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
        { x: 560, y: 360 },
        { x: 690, y: 360 },
        { x: 625, y: 495 },
        { x: 565, y: 620 },
        { x: 700, y: 620 },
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
        { x: 565, y: 155 },
        { x: 690, y: 165 },
        { x: 625, y: 215 },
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
        { x: 870, y: 170 },
        { x: 1010, y: 170 },
        { x: 940, y: 240 },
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
        { x: 855, y: 410 },
        { x: 970, y: 390 },
        { x: 1090, y: 410 },
        { x: 855, y: 530 },
        { x: 1090, y: 530 },
        { x: 970, y: 620 },
        { x: 865, y: 625 },
        { x: 1075, y: 625 },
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
    // Cubicle desks
    { x: 75, y: 520, w: 120, h: 48 },
    { x: 265, y: 520, w: 120, h: 48 },
    // Breakroom counter
    { x: 70, y: 72, w: 210, h: 44 },
    // Dale's desk
    { x: 560, y: 75, w: 140, h: 52 },
    // HR desk
    { x: 920, y: 75, w: 140, h: 52 },
    // Boardroom conference table
    { x: 905, y: 445, w: 130, h: 130 },
  ],
  coworkers: [
    {
      id: "benny",
      name: "Benny",
      role: "Senior Slacker",
      family: "ghost",
      basePower: 14,
      startRel: 18,
      shirtColor: "#0d9488",
      hairColor: "#451a03",
      skinColor: "#ffdbac",
      accentColor: "#99f6e4",
      homeRoom: "cubicles",
      homePos: { x: 135, y: 470 },
      signatureQuips: [
        "My status says 'In a Meeting' since 2024.",
        "Never volunteer for the birthday card.",
        "I just walk fast holding a notebook.",
      ],
    },
    {
      id: "tina",
      name: "Tina",
      role: "Reply-All Queen",
      family: "tryhard",
      basePower: 16,
      startRel: 0,
      shirtColor: "#d97706",
      hairColor: "#78350f",
      skinColor: "#f1c27d",
      accentColor: "#fef08a",
      homeRoom: "cubicles",
      homePos: { x: 270, y: 470 },
      signatureQuips: [
        "Replying all to say: GREAT synergy!",
        "Did everyone read my 14-tab sheet?",
        "I color-coded the breakroom fridge!",
      ],
    },
    {
      id: "trevor",
      name: "Trevor",
      role: "Hallway Climber",
      family: "manipulator",
      basePower: 17,
      startRel: -10,
      shirtColor: "#9333ea",
      hairColor: "#1f2937",
      skinColor: "#e0ac69",
      accentColor: "#e9d5ff",
      homeRoom: "breakroom",
      homePos: { x: 280, y: 170 },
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
      family: "bulldozer",
      isBoss: true,
      basePower: 22,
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
      family: "tryhard",
      basePower: 18,
      startRel: 8,
      shirtColor: "#ca8a04",
      hairColor: "#111827",
      skinColor: "#c68642",
      accentColor: "#fde047",
      homeRoom: "cubicles",
      homePos: { x: 400, y: 470 },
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
      family: "manipulator",
      basePower: 17,
      startRel: 12,
      shirtColor: "#7c3aed",
      hairColor: "#18181b",
      skinColor: "#8d5524",
      accentColor: "#c4b5fd",
      homeRoom: "breakroom",
      homePos: { x: 155, y: 295 },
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
      family: "bulldozer",
      isBoss: true,
      basePower: 27,
      startRel: -20,
      shirtColor: "#991b1b",
      hairColor: "#e4e4e7",
      skinColor: "#f1c27d",
      accentColor: "#fbbf24",
      homeRoom: "boardroom",
      homePos: { x: 970, y: 390 },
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
      family: "tryhard",
      isHr: true,
      basePower: 21,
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
  rituals: [
    {
      startMin: 540,
      endMin: 595,
      banner: 'MANDATORY "5-MIN" STANDUP',
      subtitle: "Currently on minute 24 while Dale reads his own slides aloud",
      playerRoom: "hall",
      assignments: {
        benny: "hall",
        tina: "hall",
        trevor: "hall",
        dale: "hall",
        priya: "hall",
        marcus: "hall",
        vance: "boardroom",
        brenda: "hr_office",
      },
      ambientLines: [
        { speakerId: "dale", text: "Quick 5-min standup! Slide 1 of 19..." },
        { speakerId: "benny", text: "My knees are locking up." },
      ],
      clashCandidates: ["dale", "trevor", "tina"],
    },
    {
      startMin: 595,
      endMin: 645,
      banner: "BRISK LAPTOP POWER-WALK",
      subtitle: "Striding furiously with an open laptop so nobody assigns you work",
      playerRoom: "cubicles",
      carryLaptop: true,
      assignments: {
        benny: "hall",
        tina: "cubicles",
        trevor: "hall",
        dale: "dale_office",
        priya: "cubicles",
        marcus: "breakroom",
        vance: "boardroom",
        brenda: "hr_office",
      },
      ambientLines: [
        { speakerId: "benny", text: "Walk fast, furrow brow, dodge eye contact." },
        { speakerId: "priya", text: "Is your laptop even turned on?" },
      ],
      clashCandidates: ["priya", "tina", "benny"],
    },
    {
      startMin: 645,
      endMin: 685,
      banner: "BREAKROOM FISH MICROWAVE",
      subtitle: "Someone reheated salmon for 4 minutes and fled the scene",
      playerRoom: "breakroom",
      assignments: {
        benny: "breakroom",
        tina: "cubicles",
        trevor: "breakroom",
        dale: "dale_office",
        priya: "cubicles",
        marcus: "breakroom",
        vance: "boardroom",
        brenda: "hr_office",
      },
      ambientLines: [
        { speakerId: "marcus", text: "WHO MICROWAVED TILAPIA AT 10:50 AM?!" },
        { speakerId: "trevor", text: "Smells like... bold leadership to me." },
      ],
      clashCandidates: ["marcus", "trevor", "benny"],
    },
    {
      startMin: 685,
      endMin: 720,
      banner: "PRE-MEETING ALIGNMENT SYNC",
      subtitle: "A 35-minute meeting to plan the agenda for the 2:00 PM meeting",
      playerRoom: "dale_office",
      assignments: {
        benny: "cubicles",
        tina: "dale_office",
        trevor: "dale_office",
        dale: "dale_office",
        priya: "dale_office",
        marcus: "hall",
        vance: "boardroom",
        brenda: "hr_office",
      },
      ambientLines: [
        { speakerId: "dale", text: "Let's align on our alignment before the 2 PM." },
        { speakerId: "tina", text: "I made a pre-read for the pre-meeting!" },
      ],
      clashCandidates: ["dale", "priya", "tina"],
    },
    // Afternoon (1:00 PM - 5:00 PM)
    {
      startMin: 780,
      endMin: 840,
      banner: "CIRCLING BACK IN THE HALLWAY",
      subtitle: "'Let's put a pin in that and boil the ocean offline'",
      playerRoom: "hall",
      assignments: {
        benny: "cubicles",
        tina: "hall",
        trevor: "hall",
        dale: "dale_office",
        priya: "cubicles",
        marcus: "hall",
        vance: "boardroom",
        brenda: "hr_office",
      },
      ambientLines: [
        { speakerId: "trevor", text: "Let's circle back and socialize that deck." },
        { speakerId: "marcus", text: "Nobody here has done real work since Tuesday." },
      ],
      clashCandidates: ["trevor", "marcus", "tina"],
    },
    {
      startMin: 840,
      endMin: 915,
      banner: "MEETING THAT COULD'VE BEEN AN EMAIL",
      subtitle: "Everyone files into the Boardroom to watch VP Vance nod sternly",
      playerRoom: "boardroom",
      assignments: {
        benny: "boardroom",
        tina: "boardroom",
        trevor: "boardroom",
        dale: "boardroom",
        priya: "boardroom",
        marcus: "boardroom",
        vance: "boardroom",
        brenda: "boardroom",
      },
      ambientLines: [
        { speakerId: "vance", text: "Any questions before we schedule a follow-up?" },
        { speakerId: "benny", text: "This entire hour was 2 bullet points." },
      ],
      clashCandidates: ["vance", "dale", "priya"],
    },
    {
      startMin: 915,
      endMin: 975,
      banner: "MANDATORY FUN BIRTHDAY CAKE",
      subtitle: "Awkwardly singing Happy Birthday to an intern nobody knows",
      playerRoom: "breakroom",
      assignments: {
        benny: "breakroom",
        tina: "breakroom",
        trevor: "breakroom",
        dale: "dale_office",
        priya: "breakroom",
        marcus: "breakroom",
        vance: "boardroom",
        brenda: "breakroom",
      },
      ambientLines: [
        { speakerId: "brenda", text: "SMILE! Mandatory Fun is tracked on your review!" },
        { speakerId: "marcus", text: "Grocery store frosting tastes like corporate morale." },
      ],
      clashCandidates: ["brenda", "marcus", "benny"],
    },
    {
      startMin: 975,
      endMin: 1020,
      banner: '"GOT A QUICK SEC?" AMBUSH',
      subtitle: "Dale hovering by your cubicle at 4:45 PM with an 'urgent' ask",
      playerRoom: "cubicles",
      assignments: {
        benny: "cubicles",
        tina: "cubicles",
        trevor: "hall",
        dale: "cubicles",
        priya: "cubicles",
        marcus: "breakroom",
        vance: "boardroom",
        brenda: "hr_office",
      },
      ambientLines: [
        { speakerId: "dale", text: "Hey, got a quick sec? Need a 12-slide deck by 5." },
        { speakerId: "benny", text: "Already logged off. Peace." },
      ],
      clashCandidates: ["dale", "trevor"],
    },
  ],
  forecasts: [
    "Welcome to Apex Synergy Corp! Dale is scouting for someone to blame for Q3.",
    "Trevor is practicing stealing your slide deck in the breakroom mirror.",
    "SHOWDOWN DAY: A rival coworker is plotting a hallway ambush before 5 PM.",
    "HR Brenda launched 'Mandatory Fun Week'—smile or lose credibility.",
    "SHOWDOWN DAY: Dale's Performance Review! Stack allies & undermine him.",
    "VP Vance is touring the floor; everyone is walking briskly with open laptops.",
    "SHOWDOWN DAY: HR Tribal Council! Every coworker votes KEEP or FIRE in the Boardroom.",
    "Rumors of a C-suite shakeup—Executive Boardroom Coup is tomorrow!",
    "FINALE: The Boardroom Coup! Take VP Vance's seat and claim Wall Street Partner!",
  ],
  lunchEvents: [
    {
      id: "trevor_idea_theft",
      title: "Trevor Pitched Your Deck",
      prompt:
        "You overhear Trevor pitching YOUR exact cost-saving idea to Dale outside the breakroom—word for word, even keeping your typo.",
      choices: [
        {
          id: "passive_cc_strike",
          label: "Manipulator: Reply-All with the timestamped original file",
          familyHint: "manipulator",
          preview: "+3 Undermine · Priya +14 · Trevor -16 · +4 Heat",
          cashDelta: 45,
          credDelta: 16,
          heatDelta: 4,
          undermineDelta: 3,
          relChanges: { priya: 14, marcus: 10, trevor: -16 },
          outcomeText: "'Just sharing the v1 from last week for context! 😊' Trevor turns beet red.",
        },
        {
          id: "confront_loudly",
          label: "Bulldozer: Walk up and ask Trevor to explain slide 4",
          familyHint: "bulldozer",
          preview: "+$70 Cash · +12 Cred · +10 Heat · Trevor -20",
          cashDelta: 70,
          credDelta: 12,
          heatDelta: 10,
          undermineDelta: 2,
          relChanges: { trevor: -20, dale: 6 },
          outcomeText: "Trevor stammers through a blank stare. Dale respects the alpha move.",
        },
        {
          id: "let_it_burn",
          label: "Ghost: Let him own it—you know the math is broken",
          familyHint: "ghost",
          preview: "Heat -12 · Benny +14 · +2 Undermine",
          cashDelta: 25,
          credDelta: 8,
          heatDelta: -12,
          undermineDelta: 2,
          relChanges: { benny: 14, trevor: -6 },
          outcomeText: "Benny fist-bumps you silently. Trevor inherits a ticking time bomb.",
        },
      ],
    },
    {
      id: "mandatory_fun_committee",
      title: "Brenda's Mandatory Fun Draft",
      prompt:
        "HR Brenda corners you by the microwave and asks you to chair the 'Q4 Trust-Fall & Potluck Committee'.",
      choices: [
        {
          id: "volunteer_strategically",
          label: "Try-Hard: Accept & expense $90 of 'team donuts'",
          familyHint: "tryhard",
          preview: "Heat -15 · Brenda +18 · Tina +12 · +$35",
          cashDelta: 35,
          credDelta: 10,
          heatDelta: -15,
          undermineDelta: 0,
          relChanges: { brenda: 18, tina: 12, benny: -6 },
          outcomeText: "Brenda beams. Your HR file suddenly glows with golden synergy.",
        },
        {
          id: "calendar_block_dodge",
          label: "Ghost: Show her your fake 'Deep Focus Sync' calendar",
          familyHint: "ghost",
          preview: "Heat -8 · Benny +16 · +$25",
          cashDelta: 25,
          credDelta: 8,
          heatDelta: -8,
          undermineDelta: 1,
          relChanges: { benny: 16, marcus: 8 },
          outcomeText: "She backs away slowly. Nobody questions a color-coded Focus Block.",
        },
        {
          id: "nominate_dale",
          label: "Manipulator: Nominate Dale 'to boost his leadership optics'",
          familyHint: "manipulator",
          preview: "+4 Undermine · Marcus +14 · Dale -12",
          cashDelta: 40,
          credDelta: 14,
          heatDelta: 4,
          undermineDelta: 4,
          relChanges: { marcus: 14, brenda: 8, dale: -12 },
          outcomeText: "Dale now has to buy paper plates at Target after work.",
        },
      ],
    },
    {
      id: "reply_all_storm",
      title: "The 400-Person Reply-All Storm",
      prompt:
        "Someone accidentally emailed the entire company 'Please remove me from this list' and 47 people just replied-all to say 'STOP REPLYING ALL'.",
      choices: [
        {
          id: "reply_all_meme",
          label: "Bulldozer: Reply-All with 'UNSUBSCRIBE' in 24pt red font",
          familyHint: "bulldozer",
          preview: "+$60 Cash · +14 Cred · +9 Heat",
          cashDelta: 60,
          credDelta: 14,
          heatDelta: 9,
          undermineDelta: 2,
          relChanges: { vance: 8, benny: 12, tina: -12 },
          outcomeText: "VP Vance secretly respects the chaos. IT cries softly.",
        },
        {
          id: "bcc_fix",
          label: "Try-Hard: Calmly explain BCC etiquette in a color-coded memo",
          familyHint: "tryhard",
          preview: "Heat -12 · Priya +16 · Tina +14",
          cashDelta: 35,
          credDelta: 12,
          heatDelta: -12,
          undermineDelta: 0,
          relChanges: { priya: 16, tina: 14 },
          outcomeText: "Priya calls it 'a triumph of operational excellence'.",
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
        "Your biggest rival corners you in the Central Hall in front of the whole floor!",
      winHeadline: "Rival crushed in front of the water cooler! Your Credibility skyrockets.",
      loseHeadline: "Your rival won the hallway gossip war—HR Heat spikes!",
      rewardCash: 130,
    },
    {
      day: 8,
      title: "Dale's Performance Review",
      roomId: "dale_office",
      bossId: "dale",
      description:
        "Dale calls you into his Corner Office for a 'surprise alignment check'. Your Allies & Undermine stacks flip the script!",
      winHeadline: "You turned Dale's own KPIs against him! Dale is sweating bullets.",
      loseHeadline: "Dale put you on a '30-Day Synergy Improvement Plan'.",
      rewardCash: 180,
    },
    {
      day: 10,
      title: "HR Tribal Council",
      roomId: "boardroom",
      bossId: "brenda",
      isTribalCouncil: true,
      description:
        "Everyone files into the Boardroom! Each coworker casts a live KEEP or FIRE vote before Brenda's final ruling.",
      winHeadline: "THE TRIBE HAS SPOKEN: KEEP! Brenda tears up your write-up!",
      loseHeadline: "The floor voted FIRE—you barely survive on probation with massive HR Heat!",
      rewardCash: 220,
    },
    {
      day: 12,
      title: "The Boardroom Coup",
      roomId: "boardroom",
      bossId: "vance",
      description:
        "Final Showdown! Take VP Vance's chair in front of the entire company and punch your ticket to Wall Street Partner!",
      winHeadline: "BOARDROOM COUP COMPLETE! You own the floor and unlock Wall Street Partner!",
      loseHeadline: "VP Vance out-bulldozed your pitch—regroup and strike again!",
      rewardCash: 400,
    },
  ],
};

export const VENUES: Record<StageId, VenueDef> = {
  liquor_store: LIQUOR_STORE,
  corporate_office: CORPORATE_OFFICE,
};
