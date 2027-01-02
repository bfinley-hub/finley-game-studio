import "./style.css";
import { icon } from "./icons";
import { regions, jobs, upgrades, events, names, types } from "./data/regions";
import {
  acquire,
  build,
  canHost,
  club,
  day,
  demand,
  edit,
  finances,
  fresh,
  host,
  key,
  load,
  objective,
  pace,
  queue,
  resolve,
  staff,
  stars,
  statuses,
  tick,
  type Club,
} from "./engine/game";
import { holeMath, options, scorecard } from "./engine/holeMath";
import { Course } from "./render/courseCanvas";
import { unlock, play } from "./audio/sound";

const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
const canvas = document.querySelector("canvas")!,
  course = new Course(canvas),
  modal = document.querySelector("dialog")!;
const money = (n: number) =>
  Math.round(n).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
const pct = (n: number) => Math.round(n) + "%";
const escape = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const btn = (a: string, label: string, cls = "", title = "", disabled = false) =>
  `<button data-a="${a}" class="${cls}" ${disabled ? "disabled" : ""} ${title ? 'title="' + title + '" aria-label="' + title + '"' : ""}>${label}</button>`;
function put(s: string, html: string) {
  const el = $(s);
  if (el.dataset.last !== html) {
    el.innerHTML = html;
    el.dataset.last = html;
  }
}
let game = fresh(),
  speed = 1,
  tab = "Club",
  hole = 3,
  top = false,
  region = false,
  pinned = -1,
  hover = -1,
  elapsed = 0;
let timer = 0;
function toast(text: string) {
  const el = $("#toast");
  el.hidden = false;
  el.textContent = text;
  clearTimeout(timer);
  timer = window.setTimeout(() => (el.hidden = true), 3600);
}
try {
  const raw = localStorage.getItem(key);
  if (raw) game = load(raw);
} catch {
  toast("Save unavailable. Playing a new game.");
}
function save(manual = false) {
  try {
    localStorage.setItem(key, JSON.stringify(game));
    if (manual) toast("Game saved on this device.");
  } catch {
    if (manual) toast("Storage unavailable. Export a copy instead.");
  }
}
const current = () => game.clubs.find((c) => c.id === game.active)!;
const tabs = ["Club", "Design", "Staff", "Pricing", "Build", "Events"];
const rating = (c: Club) =>
  `<span class="stars" title="${stars(c)} stars">${"★".repeat(stars(c))}<span>${"★".repeat(5 - stars(c))}</span></span>`;
const card = (html: string) => '<div class="card pad">' + html + "</div>";
const title = (i: string, t: string, extra = "") =>
  `<h2>${icon(i)}${t}${extra}</h2>`;
const row = (a: string, b: string, extra: string) =>
  `<div class="row"><div><b>${a}</b><small>${b}</small></div>${extra}</div>`;
function portrait(id: number) {
  const k = id % 4,
    s = ["#9b593e", "#edac79", "#cc8853", "#ffc89d"][k],
    hat = ["#264e44", "#ba5435", "#35557b", "#ebac39"][k];
  return `<svg width="40" height="40" viewBox="0 0 40 40" class="face" aria-hidden="true"><rect width="40" height="40" fill="${["#d9e6cb", "#f0dfc2", "#d9e5ea", "#f4dfcf"][k]}"/><ellipse cx="19" cy="20" rx="${k % 2 ? 12 : 10}" ry="${k % 2 ? 15 : 10}" fill="#56341f"/><ellipse cx="20" cy="41" rx="15" ry="12" fill="${hat}"/><path d="M14 29l6 8 6-8" fill="white"/><rect x="11" y="9" width="18" height="22" rx="9" fill="${s}"/><path d="M9 15Q10 1 22 5Q29 6 30 14l5 3-16-2Z" fill="${hat}"/><path d="M16 19v2m8-2v2" stroke="#412b21" stroke-width="2"/><path d="M16 24q4 6 8 0" fill="white"/></svg>`;
}
function overview(c: Club) {
  const requests = c.requests
    .map((r, i) => {
      const o = objective(c, r);
      return `<button class="request" data-a="request-${i}"><span class="tile">${icon(["Staff", "Design", "Build", "Design", "Events", "leaf", "Staff"][r.task])}</span><span>${o.title}<small><em>+5 Rep</em> · ${Math.ceil((r.until - game.time) / day)}d left · ${r.task === 1 ? queue(c, r.h).count + " waiting" : Math.round(o.progress * 100) + "%"}</small></span>${icon("arrow")}</button>`;
    })
    .join("");
  const topic = (msg: string) => msg.replace(/\d+ min/g, "a while");
  const thoughts = c.feed.map((f) => ({
    ...f,
    count: c.feed.filter((x) => topic(x.msg) === topic(f.msg)).length,
  }));
  const feed = top
    ? thoughts
        .filter(
          (f, i) =>
            thoughts.findIndex((x) => topic(x.msg) === topic(f.msg)) === i,
        )
        .sort((a, b) => b.count - a.count)
    : thoughts;
  return (
    card(
      title(
        "requests",
        "Member Requests",
        '<span class="count">' + c.requests.length + "</span>",
      ) +
        (requests ||
          "<p>All caught up. Members review the club every two hours.</p>"),
    ) +
    card(
      title("chat", "Club Chatter", '<span class="live">● LIVE</span>') +
        '<div class="toggle">' +
        btn("feed", "Live Feed", top ? "" : "on") +
        btn("top", "Top Thoughts", top ? "on" : "") +
        '</div><div class="feed">' +
        feed
          .slice(0, top ? 8 : 5)
          .map(
            (f) =>
              `<div class="quote">${portrait(f.id)}<div><b>${names[f.id % names.length]} group</b><small>${top ? f.count + " mentions" : game.time - f.time + "m ago"}</small><p>“${escape(f.msg)}”</p></div></div>`,
          )
          .join("") +
        "</div>",
    )
  );
}
const shortLabel: Record<string, string> = {
  "Fairway Pond": "Pond",
  "Island Carry": "Island",
  "Wide & Forgiving": "Wide",
  "Classic Parkland": "Classic",
  "Tight & Tree-Lined": "Tight",
  "Walking Trail": "Trail",
  "Paved Cart Path": "Cart Path",
  "Club Pace": "Club",
  "Tournament Fast": "Tour",
};
const meter = (value: number, max = 100) =>
  `<span class="meter" aria-hidden="true"><i style="width:${pct(Math.min(100, value * 100 / max))}"></i></span>`;
const previews = regions.map((_, i) => club(i));
function panel(c: Club) {
  if (region)
    return card(
      title("map", "Midlands Golf District") +
        regions
          .map((r, i) => {
            const owned = game.clubs.find((x) => x.id === i),
              p = owned ?? previews[i],
              locked = !owned && game.cash < r.price;
            return `<div class="property">
              <b>${i + 1}. ${r.name}</b> ${rating(p)}
              <small>${r.kind} · ${p.holes.length} holes · ${owned ? "Owned" : money(r.price)}</small>
              <p>${money(finances(p).profit)}/day${owned ? "" : " est."} · ${p.members} members</p>
              ${btn("club-" + i, owned ? "Switch to Club" : locked ? "Need " + money(r.price) : "Acquire Club",
                owned ? "primary" : "primary gold", "", locked)}
            </div>`;
          })
          .join(""),
    );
  if (tab === "Club") return overview(c);
  if (tab === "Design") {
    const m = holeMath(c.holes[hole]);
    const [par, yards] = scorecard[hole];
    const n = c.holes.length;
    const metrics = [
      ["Difficulty", m.difficulty, 100],
      ["Beauty", m.beauty, 100],
      ["Shot Value", m.shotValue, 100],
      ["Pace", pace(c, hole), 21],
    ] as const;
    return card(
      `<div class="designer">
        <div class="row">
          <div>${title(tab, "Hole Designer")}
            <b>Hole ${hole + 1} · Par ${par} · ${yards} yds</b>
          </div>
          <div class="step">
            ${btn("hole-" + ((hole + n - 1) % n), "◀", "", "Previous hole")}
            ${btn("hole-" + ((hole + 1) % n), "▶", "", "Next hole")}
          </div>
        </div>
        <div class="metrics">${metrics.map(([label, value, max]) =>
          `<div><strong>${value}${label === "Pace" ? "m" : ""}</strong>${label}${meter(value, max)}</div>`
        ).join("")}</div>
        ${options.map(([label, ...values], i) =>
          `<div class="choice" role="group" aria-label="${label}">
            <b>${label}</b>
            <div>${values.map((v, j) =>
              `<button data-a="edit-${i}-${j}" title="${v}" aria-pressed="${c.holes[hole][i] === j}">${shortLabel[v] ?? v}</button>`
            ).join("")}</div>
          </div>`
        ).join("")}
        <p>Edits are free and live. A faster pace reduces waits.</p>
        ${btn("Club", "Done", "primary")}
      </div>`,
    );
  }
  if (tab === "Staff")
    return card(
      title(tab, "Hire Staff") +
        jobs
          .map(([name, cost, tip], i) =>
            row(
              name,
              money(cost) + "/day · " + tip,
              '<div class="step">' +
                btn("fire-" + i, "−", "", "Remove " + name, !c.staff[i]) +
                c.staff[i] +
                btn("hire-" + i, "+", "", "Hire " + name, c.staff[i] >= 5) +
                "</div>",
            ),
          )
          .join("") +
        "<p>Payroll · " +
        money(finances(c).payroll) +
        "/day</p><p>M marks marshals on the map. B marks beverage carts.</p>",
    );
  if (tab === "Pricing") {
    const f = finances(c);
    return card(
      title(tab, "Pricing & Operations") +
        (
          [
            ["dues", "Monthly Membership Dues", 50, 650, 10],
            ["fee", "Guest Greens Fees", 15, 200, 1],
            ["interval", "Tee-Time Interval", 7, 14, 1],
          ] as const
        )
          .map(
            ([k, t, min, max, step]) =>
              `<label>${t}<output>${k === "interval" ? c[k] + " min" : money(c[k])}</output><input type="range" data-key="${k}" value="${c[k]}" min="${min}" max="${max}" step="${step}"></label>`,
          )
          .join("") +
        '<p>Short intervals sell more rounds. Leave 12 minutes for a smoother day.</p><div id="ledger">' +
        ledger(c, f) +
        "</div>",
    );
  }
  if (tab === "Build")
    return card(
      title(tab, "Club Upgrades") +
        upgrades
          .map(([name, cost, tip], i) =>
            row(
              name,
              tip,
              c.built[i]
                ? "<em>✓ Built</em>"
                : btn("build-" + i, money(cost), "primary", "", game.cash < cost),
            ),
          )
          .join(""),
    );
  return card(
    title(tab, "Tournaments") +
      (c.built[7]
        ? "<p>Each tournament runs for one day. Earn prize income and +4 reputation.</p>"
        : btn("Build", "Build Championship Grandstands first", "primary")) +
      events
        .map(([name, req, prize], i) =>
          row(
            name,
            req +
              " stars" +
              (i === 3 ? " · 18 holes" : "") +
              " · +" +
              money(prize),
            c.event === i
              ? "<em>Live · " + (c.end - game.time) + "m left</em>"
              : btn("host-" + i, "Host", "primary", "", !canHost(c, i)),
          ),
        )
        .join(""),
  );
}
function ledger(c: Club, f: ReturnType<typeof finances>) {
  return [
    ["Member demand", demand(c)],
    ["Guest & amenity sales", money(f.sales)],
    ["Membership income", money(f.dues)],
    ["Payroll & upkeep", money(-f.payroll - f.upkeep)],
    ["Daily profit", money(f.profit)],
  ]
    .map(([k, v]) => row(String(k), "", "<b>" + v + "</b>"))
    .join("");
}
function render() {
  const c = current(),
    t = game.time % day,
    profit = game.clubs.reduce((a, x) => a + finances(x).profit, 0);
  put(
    "#clock",
    icon("sun") +
      " Day " +
      (1 + Math.floor(game.time / day)) +
      " <span>" +
      (((Math.floor(t / 60) + 7 - 1) % 12) + 1) +
      ":" +
      String(t % 60).padStart(2, "0") +
      (t >= 300 ? " PM" : " AM") +
      "</span>",
  );
  put(
    "#speeds",
    [0, 1, 2, 4]
      .map((n) =>
        btn(
          "speed-" + n,
          n ? n + "×" : icon("pause"),
          speed === n ? "active" : "",
          n ? n + "x" : "Pause",
        ),
      )
      .join(""),
  );
  put(
    "#tools",
    btn(
      "mute",
      icon(game.muted ? "mute" : "sound"),
      "",
      game.muted ? "Enable sound" : "Mute",
    ) + btn("save", icon("save") + "<span>Save</span>", "", "Save game"),
  );
  put(
    "#stats",
    '<div class="wrap">' +
      [
        ["cash", "Cash", money(game.cash)],
        ["profit", "Daily Profit", (profit > 0 ? "+" : "") + money(profit)],
        ["members", "Members", c.members],
        ["smile", "Satisfaction", pct(c.mood)],
        ["leaf", "Turf Condition", pct(c.turf)],
        ["star", "Reputation", Math.round(c.rep) + "/100"],
      ]
        .map(
          ([i, k, v]) =>
            `<div class="stat">${icon(String(i))}<div><small>${k}</small><strong>${v}</strong></div></div>`,
        )
        .join("") +
      "</div>",
  );
  put(
    "#heading",
    "<h1>" +
      (region ? "Midlands Golf District" : regions[c.id].name) +
      "</h1>" +
      (region ? "" : rating(c)) +
      btn(
        "region",
        icon("map") + (region ? "Course" : "Region Map"),
        "outline",
      ),
  );
  put(
    "#overlay",
    region
      ? regions
          .map(
            (r, i) =>
              `<button class="marker" data-a="locate-${i}" style="left:${[24, 66, 28, 73][i]}%;top:${[33, 23, 69, 65][i]}%">
                ${i + 1} · ${r.name}
                ${game.clubs.some(x => x.id === i) ? '<span class="owned">OWNED</span>' : `<span>$${r.price / 1000}K</span>`}
              </button>`,
          )
          .join("")
      : `<div class="badge"><i></i>${speed ? "Live" : "Paused"} · ${c.groups.length} groups</div>${btn("expand", icon("expand"), "expand", "Toggle large map")}`,
  );
  $("#radar").hidden = region;
  put(
    "#radar",
    title(
      "radar",
      "Live Hole Radar",
      '<div class="legend">' +
        statuses
          .map((s, i) => '<span class="s' + i + '">' + s + "</span>")
          .join("") +
        "</div>",
    ) +
      '<div class="holes">' +
      c.holes
        .map((_, i) => {
          const q = queue(c, i);
          return btn(
            "hole-" + i,
            "H" + (i + 1) + (q.count ? " <sup>" + q.count + "</sup>" : ""),
            "s" +
              q.status +
              (tab === "Design" && hole === i ? " selected" : ""),
            statuses[q.status] +
              " · Hole " +
              (i + 1) +
              " · " +
              q.count +
              " waiting",
          );
        })
        .join("") +
      "</div>",
  );
  $("nav").hidden = region;
  put(
    "nav",
    tabs.map((x) => btn(x, icon(x) + x, tab === x ? "chosen" : "")).join(""),
  );
  if (!dragging)
    put("#panel", panel(c));
}
let dragging = false;
document.oninput = (e) => {
  const el = e.target as HTMLInputElement,
    k = el.dataset.key as "fee" | "dues" | "interval";
  if (!k) return;
  dragging = true;
  const c = current();
  c[k] = +el.value;
  el.previousElementSibling!.textContent =
    k === "interval" ? el.value + " min" : money(c[k]);
  $("#ledger").innerHTML = ledger(c, finances(c));
};
document.onchange = () => {
  dragging = false;
  render();
};
function manage() {
  modal.innerHTML =
    title("save", "Save & Manage", btn("close", "×")) +
    "<p>Autosaves locally every 5 seconds. Import replaces the current game.</p>" +
    btn("manual", "Save now", "primary") +
    btn("export", "Export JSON", "outline") +
    '<label>Import save<input type="file" accept=".json"></label>' +
    btn("reset", "Reset game", "danger");
  modal.showModal();
  modal.querySelector("input")!.onchange = async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file)
      try {
        const data = load(await file.text());
        if (confirm("Replace your current game?")) replace(data);
      } catch {
        alert("Invalid Country Club Tycoon save.");
      }
  };
}
function replace(data: typeof game) {
  game = data;
  tab = "Club";
  hole = 3;
  region = false;
  pinned = hover = -1;
  elapsed = 0;
  modal.close();
  save();
  render();
}
document.addEventListener("pointerdown", unlock);
document.onclick = (e) => {
  const button = (e.target as Element).closest("button");
  if (!button) return;
  const [a, b, value] = button.dataset.a!.split("-"),
    i = Number(b),
    c = current();
  const sound = (s: Parameters<typeof play>[0]) => play(s, game.muted);
  if (tabs.includes(a)) {
    tab = a;
    region = false;
  }
  if (a === "region") {
    region = !region;
    pinned = hover = -1;
    $("#map").classList.remove("large");
  }
  if (a === "locate") {
    document.querySelectorAll(".property").forEach((el, n) => {
      el.classList.toggle("highlight", n === i);
      if (n === i) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  }
  if (a === "club") {
    if (!acquire(game, i))
      toast("You need " + money(regions[i].price - game.cash) + " more.");
    else {
      region = false;
      tab = "Club";
      hole = 0;
      sound("cash");
    }
  }
  if (a === "speed") speed = i;
  if (a === "mute") {
    game.muted = !game.muted;
    sound("cup");
  }
  if (a === "save") manage();
  if (a === "close") modal.close();
  if (a === "manual") {
    save(true);
    modal.close();
  }
  if (a === "reset" && confirm("Erase the current game and start over?"))
    replace(fresh());
  if (a === "export") {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(game)], { type: "application/json" }),
    );
    link.download = "country-club.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  if (a === "expand") $("#map").classList.toggle("large");
  if (a === "edit" && c.holes[hole][i] !== +value)
    edit(game, c, hole, i, +value);
  if (a === "hole") {
    pinned = hover = -1;
    hole = i;
    tab = "Design";
    $("#map").classList.remove("large");
  }
  if (a === "top" || a === "feed") top = a === "top";
  if (a === "request") {
    const r = c.requests[i];
    tab = ["Staff", "Design", "Build", "Build", "Events", "Staff", "Staff"][
      r.task
    ];
    hole = r.h;
  }
  if (a === "hire" || a === "fire") {
    staff(c, i, a === "hire" ? 1 : -1);
    sound("cup");
  }
  if (a === "build") {
    if (build(game, c, i)) sound("upgrade");
    else toast("You need " + money(upgrades[i][1] - game.cash) + " more.");
  }
  if (a === "host") {
    if (host(game, c, i)) sound("upgrade");
    else
      toast(
        c.event >= 0
          ? "A tournament is underway."
          : "Check the grandstands, stars and hole requirements.",
      );
  }
  if (a === "unpin") pinned = hover = -1;
  resolve(c, game.time).forEach((msg) => {
    toast(msg);
    sound("cash");
  });
  render();
  if (a === "edit" || button.closest(".designer .step"))
    document.querySelector<HTMLButtonElement>(a === "edit"
      ? `[data-a="${button.dataset.a}"]`
      : `[aria-label="${button.title}"]`)?.focus({ preventScroll: true });
  if ((a === "hole" || a === "request") && innerWidth < 901)
    $("aside").scrollIntoView({ behavior: "smooth" });
};
canvas.onpointermove = (e) => {
  if (!region && e.pointerType === "mouse")
    hover = course.hit(e.clientX, e.clientY).group?.g.id ?? -1;
};
canvas.onpointerleave = () => (hover = -1);
canvas.onclick = (e) => {
  if (region) return;
  const hit = course.hit(e.clientX, e.clientY);
  pinned = hit.group?.g.id ?? -1;
  if (!hit.group && hit.hole >= 0) $(`[data-a="hole-${hit.hole}"]`).click();
};
function inspector() {
  const el = $("#inspector"),
    p = course.players.find((v) => v.g.id === (pinned > 0 ? pinned : hover));
  el.hidden = !p;
  if (!p) {
    pinned = -1;
    return;
  }
  const { g, p: [x, y] } = p;
  const status = g.wait ? queue(current(), g.h).status : 0;
  // Keep pinned controls still as the group moves.
  if (el.dataset.pin !== String(pinned) || pinned < 0) {
    el.dataset.pin = String(pinned);
    el.classList.toggle("fixed", pinned > 0);
    el.classList.toggle("right", x < 500);
    el.classList.toggle("bottom", y < 280);
  }
  put(
    "#inspector",
    `<div class="group-head">${portrait(g.id)}
       <div><b>${names[g.id % names.length]} group #${g.id}</b>
       <small>${types[g.type]}</small></div>
       ${btn("unpin", "×", "", "Close inspector")}
     </div>
     <div id="group-details"></div>
     ${btn("hole-" + g.h, "Design Hole " + (g.h + 1), "primary")}`,
  );
  put(
    "#group-details",
    `<div class="status s${status}">Hole ${g.h + 1} · ${statuses[status]}${g.wait ? " · " + g.wait + " min wait" : ""}</div>
     <div class="mood">Mood ${pct(g.mood)} ${meter(g.mood)}</div>
     <p>“${escape(g.thought)}”</p>`,
  );
}
let last = performance.now();
function frame(now: number) {
  const c = current();
  if (!modal.open && speed) {
    elapsed += Math.min(1000, now - last) * speed * 0.003;
    if (elapsed >= 1) {
      while (elapsed >= 1) {
        const before = c.groups[0]?.h,
          shot = c.groups.some(
            (g) => g.p < 0.42 && g.p + 1 / pace(c, g.h) >= 0.42,
          );
        tick(game).forEach((msg) => {
          toast(msg);
          play("cash", game.muted);
        });
        if (before !== c.groups[0]?.h) play("cup", game.muted);
        else if (shot && speed === 1) play("strike", game.muted);
        elapsed--;
      }
      render();
    }
  }
  last = now;
  course.draw(c, game.time + elapsed, tab === "Design" ? hole : -1, region);
  inspector();
  requestAnimationFrame(frame);
}
document.onkeydown = (e) => {
  if (e.key === "Escape") {
    $("#map").classList.remove("large");
    pinned = hover = -1;
  }
};
setInterval(save, 5000);
window.addEventListener("pagehide", () => save());
render();
requestAnimationFrame(frame);
