import { regions, upgrades, jobs, events, types, names } from "../data/regions";
import { clamp, holeMath, options } from "./holeMath";
export const key = "country-club-tycoon-v2";
export const day = 480;
export type Group = {
  id: number;
  type: number;
  h: number;
  p: number;
  wait: number;
  mood: number;
  thought: string;
};
type Petition = { task: number; h: number; until: number };
export type Club = {
  id: number;
  holes: number[][];
  staff: number[];
  built: boolean[];
  dues: number;
  fee: number;
  interval: number;
  turf: number;
  rep: number;
  mood: number;
  members: number;
  groups: Group[];
  next: number;
  serial: number;
  feed: { id: number; msg: string; time: number }[];
  requests: Petition[];
  event: number;
  end: number;
  hosted: boolean[];
  income: number;
};
export type Game = {
  version: number;
  time: number;
  cash: number;
  active: number;
  clubs: Club[];
  muted: boolean;
};
export const layout = (i: number) => [
  i % 4 === 1 ? 2 : 1,
  [1, 5, 7, 10, 13, 15].includes(i) ? 1 : i === 3 ? 2 : 0,
  i === 3 ? 2 : i % 3 === 2 ? 0 : 1,
  i === 3 ? 0 : 1,
  1,
];
function group(c: Club, h: number, p = 0): Group {
  const id = ++c.serial;
  return {
    id,
    type: c.id === 1 && id % 2 === 0 ? 2 : (id + Math.floor(id / 5)) % 4,
    h,
    p,
    wait: 0,
    mood: c.mood,
    thought: "Ready for a great round.",
  };
}
export function club(id: number, time = 0): Club {
  const holes = Array.from({ length: regions[id].holes }, (_, i) => layout(i));
  const c: Club = {
    id,
    holes,
    staff: [0, 1, 0, 0, 0],
    built: upgrades.map((_, i) => i < id || (i === 6 && holes.length === 18)),
    dues: 140 + id * 70,
    fee: 42 + id * 24,
    interval: 10,
    turf: 91,
    rep: 42 + id * 12,
    mood: 84,
    members: 128 + id * 110,
    groups: [],
    next: 6,
    serial: 0,
    feed: [],
    requests: [],
    event: -1,
    end: 0,
    hosted: events.map(() => false),
    income: 0,
  };
  for (let i = holes.length - 1; i >= 0; i--) {
    c.groups.push(group(c, i, i === 3 ? 0.08 : 0.18 + ((i * 7) % 9) * 0.086));
    if (i === 3)
      c.groups.push({ ...group(c, i), wait: 10 }, { ...group(c, i), wait: 3 });
  }
  c.requests = [petition(0, 3, time), petition(1, 3, time)];
  for (const i of [0, 2, 4, 5]) speak(c, c.groups[i], time);
  return c;
}
export const fresh = (): Game => ({
  version: 2,
  cash: 18500,
  time: 0,
  active: 0,
  clubs: [club(0)],
  muted: false,
});
export function acquire(g: Game, id: number) {
  if (!regions[id]) return false;
  if (!g.clubs.some((c) => c.id === id)) {
    if (g.cash < regions[id].price) return false;
    g.cash -= regions[id].price;
    g.clubs.push(club(id, g.time));
  }
  g.active = id;
  return true;
}
export function stars(c: Club) {
  return Math.min(
    5,
    Math.max(
      1,
      Math.floor(
        0.55 +
          c.rep / 36 +
          c.built.filter(Boolean).length * 0.26 +
          c.staff[4] * 0.16 +
          c.turf / 200,
      ),
    ),
  );
}
export function demand(c: Club) {
  const s = stars(c);
  return Math.round(
    clamp(
      (90 + s * 44 + c.staff[4] * 22 + c.id * 70) *
        (c.mood / 80) *
        (c.holes.length / 9) ** 0.6 *
        (1.6 - c.dues / (145 * s)),
      1200,
    ),
  );
}
export function pace(c: Club, h: number) {
  return Math.max(
    7,
    holeMath(c.holes[h]).paceMinutes -
      (c.built[5] ? 2 : 0) -
      Math.min(6, 2 * c.staff[0] + (h === 0 ? 2 * c.staff[2] : 0)),
  );
}
export function queue(c: Club, h: number) {
  const line = c.groups.filter((g) => g.h === h && g.wait > 0);
  const wait = Math.max(0, ...line.map((g) => g.wait));
  return {
    count: line.length,
    wait,
    status: wait >= 8 || line.length > 1 ? 2 : wait ? 1 : 0,
  };
}
export const statuses = ["On Pace", "Delayed", "Backed Up"];
export function guestDemand(c: Club) {
  return clamp(1.25 - c.fee / (stars(c) * 92) + (c.mood - 75) / 180, 1);
}
export function finances(c: Club) {
  const volume = (day / c.interval) * 4 * guestDemand(c);
  const sales =
    volume *
    (c.fee * (c.id === 1 ? 1.25 : 1) +
      Math.min(3, c.staff[3]) * 4 +
      c.built
        .slice(0, 4)
        .reduce(
          (v, b, i) =>
            v + (b ? [4, 6, 9, 10][i] + (i % 2 ? 0 : 3 * c.staff[4]) : 0),
          0,
        ));
  const payroll = jobs.reduce((v, j, i) => v + j[1] * c.staff[i], 0);
  const dues = (c.members * c.dues) / 30;
  const upkeep =
    2300 + c.holes.length * 90 + c.built.filter(Boolean).length * 180;
  return {
    sales,
    dues,
    payroll,
    upkeep,
    profit: Math.round(sales + dues - payroll - upkeep),
  };
}
function log(c: Club, id: number, msg: string, time: number) {
  c.feed.unshift({ id, msg, time });
  c.feed.length = Math.min(32, c.feed.length);
}
export function thought(c: Club, g: Group) {
  const h = g.h + 1;
  if (g.wait) {
    if (g.wait < 4)
      return (
        "Still on the tee at Hole " + h + ". Hope the group ahead picks up."
      );
    if (g.type === 2)
      return (
        "Our clients have waited " +
        g.wait +
        " min on Hole " +
        h +
        ". Space out the tee times!"
      );
    if (g.wait > 20)
      return (
        "Hole " +
        h +
        " needs a wider fairway. A " +
        g.wait +
        " min delay is rough."
      );
    return "Hole " + h + " is backed up " + g.wait + " min. We need a marshal!";
  }
  if (c.dues > stars(c) * 115)
    return "$" + c.dues + "/mo is steep for a " + stars(c) + "-star club.";
  if (c.turf < 70) return "The greens need a groundskeeper.";
  if (c.fee > stars(c) * 35) return "Guest fees are getting expensive.";
  if (c.holes[g.h][1] === 2)
    return "That island carry on Hole " + h + " is brutal but awesome!";
  if (holeMath(c.holes[g.h]).shotValue < 42)
    return "Hole " + h + " needs a better balance of risk and reward.";
  if (c.built[2] && g.id % 2) return "Love the Full Swing simulator bays!";
  if (c.staff[3] && g.id % 3 === 0) return "Cold drinks right on the fairway!";
  return [
    "Dues feel fair for greens this pure.",
    "The views from Hole " + h + " are spectacular.",
    "Our clients love this course.",
    "Great pace today. Time for another nine!",
  ][g.type];
}
function speak(c: Club, g: Group, time: number) {
  g.thought = thought(c, g);
  log(c, g.id, g.thought, time);
}
export function edit(g: Game, c: Club, h: number, k: number, value: number) {
  c.holes[h][k] = value;
  const msg =
    "Hole " +
    (h + 1) +
    " • " +
    options[k][value + 1] +
    (holeMath(c.holes[h]).shotValue > 70
      ? " is a brilliant change!"
      : " changes the whole approach.");
  const player = c.groups.find((p) => p.h === h);
  if (player) player.thought = msg;
  log(c, player?.id ?? 1, msg, g.time);
}
export function build(g: Game, c: Club, i: number) {
  if (c.built[i] || g.cash < upgrades[i][1]) return false;
  g.cash -= upgrades[i][1];
  c.built[i] = true;
  if (i === 6) while (c.holes.length < 18) c.holes.push(layout(c.holes.length));
  log(c, 2, "Love the new " + upgrades[i][0] + "!", g.time);
  return true;
}
export function staff(c: Club, i: number, d: number) {
  c.staff[i] = clamp(c.staff[i] + d, 5);
}
export function canHost(c: Club, i: number) {
  return c.event === -1 && c.built[7] && stars(c) >= events[i][1] &&
    (i !== 3 || c.holes.length === 18);
}
export function host(g: Game, c: Club, i: number) {
  if (!canHost(c, i)) return false;
  c.event = i;
  c.end = g.time + day;
  return true;
}
function petition(task: number, h: number, time: number) {
  return { task, h, until: time + day * (task < 2 ? 3 : 6) };
}
export function objective(c: Club, r: Petition) {
  const q = queue(c, r.h);
  return {
    title: [
      "Hire a Beverage Cart Driver",
      "Clear the queue on Hole " + (r.h + 1),
      "Build the Simulator Lounge",
      "Expand to 18 holes",
      "Host a Member-Guest Classic",
      "Restore turf to 95%",
      "Hire a PGA Teaching Pro",
    ][r.task],
    progress: [
      +!!c.staff[3],
      q.count ? 0 : 1,
      +c.built[2],
      c.holes.length / 18,
      +c.hosted[0],
      Math.min(1, c.turf / 95),
      +!!c.staff[4],
    ][r.task],
  };
}
export function resolve(c: Club, time: number) {
  const notices: string[] = [];
  c.requests = c.requests.filter((r) => {
    const { progress, title } = objective(c, r);
    if (progress === 1) {
      c.rep = clamp(c.rep + 5);
      c.mood = clamp(c.mood + 6);
      notices.push(title + " · +5 reputation, +6 mood");
      return false;
    }
    if (time >= r.until) {
      c.mood = clamp(c.mood - 10);
      notices.push(title + " expired · −10 mood");
      return false;
    }
    return true;
  });
  if (time % 120 === 0 && time && c.requests.length < 2) {
    const h = c.groups.find((p) => p.wait)?.h ?? 0;
    const next = [1, 0, 2, 5, 6, 3, 4]
      .map((t) => petition(t, h, time))
      .find(
        (r) =>
          objective(c, r).progress < 1 &&
          !c.requests.some((p) => p.task === r.task),
      );
    if (next) c.requests.push(next);
  }
  return notices;
}
// Groups are ordered from the leading foursome to the newest arrival.
export function tick(g: Game) {
  g.time++;
  const notices: string[] = [];
  for (const c of g.clubs) {
    const profit = finances(c).profit / day;
    g.cash += profit;
    c.income += profit;
    if (--c.next <= 0) {
      if (c.groups.length < c.holes.length * 2 + 5) c.groups.push(group(c, 0));
      c.next = Math.round(c.interval / Math.max(0.03, guestDemand(c)));
    }
    const ahead = new Map<number, Group>();
    for (const p of c.groups) {
      const leader = ahead.get(p.h);
      const clearance =
        0.67 - (p.h === 0 ? Math.min(0.22, c.staff[2] * 0.08) : 0);
      if (p.p === 0 && leader && leader.p < clearance) {
        p.wait++;
        p.mood = clamp(p.mood - (p.type === 2 ? 3 : 1.5));
        if (p.wait === 1 || p.wait % 8 === 0) speak(c, p, g.time);
      } else {
        if (p.wait) {
          p.thought = "Finally teeing off on Hole " + (p.h + 1) + ".";
        }
        p.wait = 0;
        p.mood = clamp(p.mood + (c.mood - p.mood) * 0.025 + c.staff[3] * 0.15);
        p.p += 1 / pace(c, p.h);
        if (p.p >= 0.99999) {
          p.p = 0;
          p.h++;
          if (p.h < c.holes.length) speak(c, p, g.time);
        }
      }
      ahead.set(p.h, p);
    }
    c.groups = c.groups.filter((p) => p.h < c.holes.length);
    if (g.time % 12 === 0 && c.groups.length) {
      const visitor = c.groups[(g.time / 12) % c.groups.length];
      speak(c, visitor, g.time);
    }
    if (g.time % 30 === 0) {
      const quality =
        c.holes.reduce((s, h) => s + holeMath(h).shotValue, 0) / c.holes.length;
      c.turf = clamp(
        c.turf +
          (c.staff[1] * 10 + Number(c.built[4]) * 12 - (10 * 10) / c.interval) /
            16,
      );
      const target =
        40 +
        c.turf * 0.27 +
        quality * 0.29 +
        Math.min(10, c.staff[3] * 5) +
        Number(c.built[3]) * 5 -
        c.groups.filter((p) => p.wait).length * 6 -
        Math.max(0, c.dues / stars(c) - 95) * 0.35 -
        Math.max(0, c.fee / stars(c) - 30);
      c.mood = clamp(c.mood + (target - c.mood) * 0.12);
      c.members += Math.round((demand(c) - c.members) * 0.04);
      c.rep = clamp(c.rep + (c.mood - 70) / 100);
    }
    if (c.event >= 0 && g.time >= c.end) {
      const [title, , prize] = events[c.event];
      g.cash += prize;
      c.hosted[c.event] = true;
      c.event = -1;
      c.rep = clamp(c.rep + 4);
      notices.push(regions[c.id].name + " · " + title + " +$" + prize);
    }
    for (const msg of resolve(c, g.time))
      notices.push(regions[c.id].name + " · " + msg);
  }
  return notices;
}
export const identity = (p: Group) =>
  names[p.id % names.length] + " group · " + types[p.type];
export function load(raw: string): Game {
  const g: Game = JSON.parse(raw);
  const validIndex = (n: number, len: number) =>
    Number.isInteger(n) && n >= 0 && n < len;
  const numeric = (v: unknown) => typeof v === "number" && Number.isFinite(v);
  if (
    g.version !== 2 ||
    !numeric(g.cash) ||
    !Number.isSafeInteger(g.time) ||
    g.time < 0 ||
    typeof g.muted !== "boolean" ||
    !Array.isArray(g.clubs) ||
    !g.clubs.some((c) => c.id === g.active) ||
    new Set(g.clubs.map((c) => c.id)).size !== g.clubs.length
  )
    throw Error();
  for (const c of g.clubs) {
    if (
      ![
        c.holes,
        c.groups,
        c.staff,
        c.built,
        c.hosted,
        c.feed,
        c.requests,
      ].every(Array.isArray) ||
      !validIndex(c.id, 4) ||
      ![9, 18].includes(c.holes.length) ||
      !c.holes.every(
        (h) =>
          h.length === 5 &&
          h.every((v, i) => validIndex(v, options[i].length - 1)),
      ) ||
      !Object.keys(club(c.id)).every((k) => Object.hasOwn(c, k)) ||
      ![
        c.turf,
        c.mood,
        c.dues,
        c.fee,
        c.interval,
        c.members,
        c.next,
        c.serial,
        c.rep,
        c.end,
        c.income,
      ].every(numeric) ||
      c.interval < 7 ||
      c.interval > 14 ||
      c.fee < 15 ||
      c.fee > 200 ||
      c.dues < 50 ||
      c.dues > 650 ||
      c.staff.length !== 5 ||
      !c.staff.every((n) => validIndex(n, 6)) ||
      c.built.length !== 8 ||
      c.hosted.length !== 4 ||
      ![...c.built, ...c.hosted].every((b) => typeof b === "boolean") ||
      !c.groups.every(
        (p) =>
          validIndex(p.h, c.holes.length) &&
          validIndex(p.type, 4) &&
          [p.id, p.p, p.wait, p.mood].every(numeric) &&
          typeof p.thought === "string",
      ) ||
      !c.feed.every(
        (f) => numeric(f.id) && numeric(f.time) && typeof f.msg === "string",
      ) ||
      !c.requests.every(
        (r) =>
          validIndex(r.task, 7) &&
          validIndex(r.h, c.holes.length) &&
          numeric(r.until),
      ) ||
      !validIndex(c.event + 1, 5)
    )
      throw Error();
  }
  return g;
}
