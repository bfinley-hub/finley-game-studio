import { roasts } from "../data/events";
import {
  GAME_TITLE,
  names,
  types,
  starters,
  perks,
  upgrades,
  type Disc,
} from "../data/config";
import { tier, traits, type Item } from "../data/traits";
import { opponent, companies, wages } from "../data/ladder";
import { multiplier } from "../engine/battle";
import {
  officeEvent,
  active,
  capacity,
  twin,
  refund,
  price,
  reroll,
  perkCost,
  fight,
  type Game,
} from "../engine/game";
import { icon, bag, face, wheel } from "./art";
export const btn = (a: string, label: string, disabled = false, cls = "") =>
  `<button class="${cls}" data-action="${a}" ${disabled ? "disabled" : ""}>${label}</button>`;
const next = icon("M4 12h16m-7-7 7 7-7 7");
export function header(g: Game) {
  return `<nav><strong>${bag}${GAME_TITLE.replace(/ (\S+)$/, " <em>$1</em>")}</strong><a href="../">← Studio</a>${btn("mute", icon("M3 9h4l5-4v14l-5-4H3z" + (g.muted ? "M16 10l5 5m0-5-5 5" : "M16 9q3 3 0 6m3-9q6 6 0 12")) + `<span class="sr">${g.muted ? "Unmute" : "Mute"} (M)</span>`)}${btn("settings", icon("M12 9a3 3 0 1 0 .01 0M10 3h4l.7 2.3 1.8 1 2.4-.5 2 3.5-1.7 1.8v2l1.7 1.7-2 3.5-2.4-.6-1.8 1L14 21h-4l-.7-2.3-1.8-1-2.4.6-2-3.5 1.7-1.7v-2L3 9.3l2-3.5 2.4.5 1.8-1z") + '<span class="sr">Settings</span>')}</nav>`;
}
const badge = (d: Disc) => `<b class="disc ${d}" title="${names[d]}">${d}</b>`;
const intro = `<section class="story"><div class="scene"><div class="location">${icon("M12 22s8-8 8-13a8 8 0 0 0-16 0c0 5 8 13 8 13M12 6a3 3 0 1 0 .01 0", 17)} Mom’s Basement</div></div>
<div class="dialogue"><div class="speaker"><svg width="19" height="16" viewBox="0 0 19 16"><path fill="currentColor" fill-rule="evenodd" d="M0 1h18v11H8l-4 4v-4H0zM4 5v2h2V5zm4 0v2h2V5zm4 0v2h2V5z"/></svg> MOM</div>
<h1>“FORTY-SEVEN DOLLARS?!”</h1>
<p>Mom yells down the stairs. “A <b>$47 DoorDash taco order</b>? That’s it. Your three-year ‘entrepreneurial sabbatical’ ends today.”</p><p>She tosses you a stained clearance polo and a <b>BuzzFeed-grade DiSC quiz</b> printout. “Circle a personality. Pub-Mart needs one by four.”</p>
<div class="row"><div class="steps"><i></i><i></i> 1 / 2</div>${btn("choose", "Choose your starter " + next, false, "primary")}</div></div></section>`;
function choose(g: Game) {
  return `<section><small>ONBOARDING　02 / 02</small><h1>Which coworker are you?</h1>
 <p>Mom circled “employed.” Pick a better answer. Your traits fire left to right. Win 15 meetings to become Wall Street CEO.</p>
 ${g.rank[5] ? '<label><input type="checkbox" id="fast"> Use referral to start at Tier 2</label>' : ""}
 <div class="grid">${types
   .map((d) => {
     const s = starters[d];
     return btn(
       "start:" + d,
       `${face(d)}<span>${badge(d)} ${names[d]}</span><h2>${s.name}</h2><b>${s.hp + 15 * g.rank[0]} Credibility</b><p>${s.passive}</p><div>${s.ids.map((id) => tier({ id, level: 1 }).name).join(" + ")}</div>`,
       false,
       "starter " + d,
     );
   })
   .join("")}</div></section>`;
}
function home(g: Game) {
  const won = g.message.startsWith("Golden");
  return `<section><small>${g.prestige ? "Penthouse Prestige " + g.prestige : "Run summary"}</small><h1>Mom’s Basement</h1>
 <b>${g.message}</b><p>Mom　“${won ? "A golden parachute? Hang it up. I just folded the laundry." : roasts[(g.seed + g.wins + types.indexOf(g.type)) % roasts.length]}”</p>
 <div class="row"><h2>$${g.cash} Severance · ${g.clout} LinkedIn Clout</h2>${btn("again", "Try employment again " + next, false, "primary")}</div>
 <h2>Things Mom can sew into your next polo</h2><div class="grid three">${upgrades
   .map(([name, info, max], i) => {
     const p = price(g, i);
     return `<article><b>${name} · ${g.rank[i]}/${max}</b><p>${info}</p>${btn("upgrade:" + i, g.rank[i] === max ? "Max rank" : "$" + p.cash + " + " + p.clout + " Clout", g.rank[i] === max || g.cash < p.cash || g.clout < p.clout)}</article>`;
   })
   .join("")}</div></section>`;
}
function trait(item: Item, target?: Disc, resistance = 0, power = 1) {
  const t = traits[item.id],
    l = tier(item),
    m = target ? multiplier(item, target) : 1;
  return `<div class="trait">${badge(t.discType)} <b>${l.name}</b> · Lv. ${item.level}<div>${t.effect} ${t.effect === "amplify" ? l.power : Math.round(l.power * power)}${t.effect === "amplify" ? "% next" : ""} ${m === 1 ? "" : `<em class="${m < 1 ? "bad" : ""}">${m}× ${m === 1.5 ? "Super effective" : m === 0.7 ? "Resisted" : "Flip"}</em>`}${t.hrHeat && resistance !== 1 ? ` <span class="bad">Shadow +${Math.round(t.hrHeat * (1 - resistance))}% HR</span>` : ""}</div></div>`;
}
function inventory(g: Game, selected: number) {
  const n = capacity(g),
    shop = g.phase === "shop",
    enemy = opponent(g.index, g.heat === 100);
  function slot(item: Item | null, i: number) {
    const merge = twin(g, i) !== -1;
    return `<article data-slot="${i}" draggable="${!!item}" class="slot ${selected === i ? "selected" : ""} ${merge ? "merge" : ""}">
 ${item ? '<span class="grip" aria-hidden="true">⠿</span>' : ""}
 ${btn("select:" + i, `<small>${i < n ? "Slot " + (i + 1) : "Bench " + (i - n + 1)}</small>${item ? trait(item, enemy.type, 0.15 * g.rank[4]) : "<div>+ Empty</div>"}`, false, "plain")}
 ${item ? `<div class="tools">${btn("left:" + i, "←", i === 0 || i === n)}${btn("right:" + i, "→", i === n - 1 || i === n + 5)}${merge ? btn("merge:" + i, "↑ Merge") : ""}${shop ? btn("sell:" + i, "Sell $" + refund(item), g.slots.filter(Boolean).length === 1) : ""}</div>` : ""}</article>`;
  }
  return `<section><h2>Loadout · ${active(g).length}/${n}</h2><p>${selected < 0 ? "Drag or tap two slots to swap. Each trait attacks or supports, then defends with its type. Empty slots are skipped." : "Select another slot to swap or tap again to cancel."}</p>
 <div class="slots">${g.slots.slice(0, n).map(slot).join("")}</div><h2>Bench</h2><div class="slots">${g.slots
   .slice(n)
   .map((item, i) => slot(item, n + i))
   .join("")}</div>
 <p>${starters[g.type].passive} ${[...new Set(g.owned)].map((i) => " · " + perks[i].join(" ") + (g.owned.filter((k) => k === i).length > 1 ? " ×" + g.owned.filter((k) => k === i).length : "")).join("")}</p></section>`;
}
function shop(g: Game) {
  return `<section><div class="outcome">${g.message}</div><div class="row"><h1>Buy a personality</h1>${btn("scout", "Read the room " + next, false, "primary")}</div>
 <div class="tools">${btn("roll", "Reroll $" + reroll(g), g.salary < reroll(g))}${btn("coffee", "Cry in the car · Full HP $18", g.hp === g.max || g.salary < 18)}${btn("spin", "Bribe HR with muffins · −30% $15", !g.heat || g.heat === 100 || g.salary < 15)}</div>
 <div class="grid">${g.offers
   .map((id, i) => {
     if (!id) return "<article>Sold</article>";
     const t = traits[id],
       merge = g.slots.some((s) => s?.id === id && s.level === 1);
     return `<article class="${merge ? "merge" : ""}"><small>${t.rarity}${merge ? " · Merge pair" : ""}</small>${trait({ id, level: 1 }, opponent(g.index, g.heat === 100).type, 0.15 * g.rank[4])}<p>${t.tiers[0].flavor}</p>${btn("buy:" + i, g.slots.includes(null) ? "Buy $" + t.cost : "Slots full", g.salary < t.cost || !g.slots.includes(null))}</article>`;
   })
   .join(
     "",
   )}</div><h2>Stolen from the supply closet</h2><div class="grid two">${g.deals.map((k, i) => (k === -1 ? "<article>Sold</article>" : `<article><b>${perks[k][0]}${g.owned.includes(k) ? " · Stack" : ""}</b><p>${perks[k][1]}</p>${btn("perk:" + i, "Buy $" + perkCost, g.salary < perkCost)}</article>`)).join("") || "All perks acquired."}</div></section>`;
}
const bar = (x: number, max: number) =>
  `<div class="bar"><div style="width:${(100 * x) / max}%"></div></div>`;
export function screen(g: Game, selected: number) {
  switch (g.phase) {
    case "intro":
      return intro;
    case "choose":
      return choose(g);
    case "home":
      return home(g);
    case "event": {
      const event = officeEvent(g);
      return `<section><small>${g.message}</small><h1>${event.title}</h1><p>${event.setup}</p><div class="grid two">${event.choices.map(([type, label, , key, value], i) => btn("choice:" + i, badge(type) + " " + label + "<br>+" + (key === "salary" ? "$" + value + " salary" : value + " clout"))).join("")}</div></section>`;
    }
    case "ceo":
      return `<section><small>${g.message}</small><h1>You’re CEO. Mom wants a word.</h1><p>“Look at you. All those years of telling your brother what to do finally paid off.” Take an extra $500 Severance and 250 Clout, or risk it for bigger boardroom payouts.</p><div class="tools">${btn("exit", "Exit with Golden Parachute", false, "primary")}${btn("endless", "Push Endless Prestige")}</div></section>`;
  }
  const e = opponent(g.index, g.heat === 100),
    heat = g.heat;
  const controls = `<div class="tools">${[1, 2, 4].map((n) => btn("speed:" + n, n + "×", false, g.speed === n ? "selected" : "")).join("")}${g.phase === "battle" ? btn("skip", "Skip") : btn("battle", "Take the Meeting " + next, !active(g).length, "primary")}</div>`;
  if (g.phase === "battle") {
    const meter = (side: string, name: string) =>
      `<div class="meter" id="${side}"><strong>${name}</strong><span></span><div class="bar"><div></div></div><div class="bar armor"><div></div></div></div>`;
    return `<section class="arena">
    <div class="meters">${meter("player", "You")}<div class="heat">HR Heat <b></b>${bar(heat, 100)}</div>${meter("enemy", e.name)}</div>
    <canvas aria-label="Live meeting at ${companies[e.group]}"></canvas>
    <div class="strip">${g.slots
      .slice(0, capacity(g))
      .map((item, i) =>
        item
          ? `<div class="move ${traits[item.id].discType} ${traits[item.id].isShadow ? "shadow" : ""}"><b>${traits[item.id].discType} · ${"★".repeat(item.level)}</b>${tier(item).name}</div>`
          : `<div class="move empty">+ ${i + 1}</div>`,
      )
      .join("")}</div>
    <div class="row"><strong>${e.pip ? "HR PIP" : companies[e.group].split(" ·")[0]} · <span id="turn"></span></strong>${controls}</div>
    <details><summary>Meeting minutes · Battle log</summary><div class="log"></div></details></section>`;
  }
  const input = fight(g);
  const hud = `<section class="hud"><div><small>${e.pip ? "HR PIP Investigation" : g.index >= 15 ? "Endless " + (g.index - 14) : "Tier " + (e.group + 1) + "-" + ((g.index % 3) + 1) + (e.boss ? " · Boss" : "")}</small><h2>${companies[e.group]}</h2>$${wages[e.group]}/hr · ${g.wins} wins</div><div>Salary <b>$${g.salary}</b><br>Clout <b>${g.earned}</b><br>Cred <b>${g.hp}/${g.max}</b></div><div class="heat">HR Heat ${heat}%${bar(heat, 100)}${heat === 100 ? "PIP pending" : ""}</div><div class="guide">${wheel}<div>DiSC<br>→ 1.5×<br>← 0.7×</div></div></section>`;
  if (g.phase === "shop") return hud + shop(g) + inventory(g, selected);
  function fighter(mine: boolean) {
    const type = mine ? g.type : e.type,
      items = mine ? active(g) : e.items;
    const hp = mine ? g.hp : e.hp,
      max = mine ? g.max : e.max;
    const shield = mine ? input.player.shield : 0;
    return `<article class="fighter"><div class="bio">${face(type, mine ? undefined : e.portrait)}<div><small>${mine ? "You" : e.role}</small><h2>${badge(type)} ${mine ? starters[type].name : e.name}</h2>Credibility ${hp}/${max} · Shield ${shield}${bar(hp, max)}</div></div>
 ${mine ? "" : `<p>“${e.taunt}”</p>`}${items.map((item, i) => trait(item, mine ? e.type : (traits[input.player.items[i % input.player.items.length]?.id]?.discType ?? g.type), mine ? input.resistance : 1, mine ? input.player.power : input.enemy.power)).join("")}</article>`;
  }
  return (
    hud +
    `<section><div class="row"><h2>${e.pip ? "HR PIP Investigation" : "Read the room"}</h2>${controls}</div>
  ${g.wins ? btn("return", "← Back to shop") : ""}
  <div class="grid two">${fighter(true)}${fighter(false)}</div>
  <p>Rival multipliers preview the first cycle. Power is shown before matchups. Win within 40 rounds or HR keeps the room.</p></section>` +
    inventory(g, selected)
  );
}
