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
import {
  actions,
  status,
  vote,
  officeName,
  perkText,
  milestones,
  type Action,
} from "../data/officeFloor";
import { matchup, multiplier } from "../engine/battle";
import {
  allies,
  council,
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
 <p>Mom circled “employed.” Pick a better answer. Your traits fire left to right. Win allies, survive HR and take over the office in 12 weeks.</p>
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
 <h2>Résumé upgrades · Things Mom can sew into your next polo</h2><div class="grid three">${upgrades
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
function inventory(g: Game, selected: number, target: Disc) {
  const n = capacity(g),
    shop = g.phase === "shop";
  function slot(item: Item | null, i: number) {
    const merge = twin(g, i) !== -1;
    return `<article data-slot="${i}" draggable="${!!item}" class="slot ${selected === i ? "selected" : ""} ${merge ? "merge" : ""}">
 ${item ? '<span class="grip" aria-hidden="true">⠿</span>' : ""}
 ${btn("select:" + i, `<small>${i < n ? "Slot " + (i + 1) : "Bench " + (i - n + 1)}</small>${item ? trait(item, target, 0.15 * g.rank[4]) : "<div>+ Empty</div>"}`, false, "plain")}
 ${item ? `<div class="tools">${btn("left:" + i, "←", i === 0 || i === n)}${btn("right:" + i, "→", i === n - 1 || i === n + 5)}${merge ? btn("merge:" + i, "↑ Merge") : ""}${shop ? btn("sell:" + i, "Sell $" + refund(item), g.slots.filter(Boolean).length === 1) : ""}</div>` : ""}</article>`;
  }
  return `<section><h2>Loadout · ${active(g).length}/${n}</h2><p>${selected < 0 ? "Drag or tap two slots to swap. Each trait attacks or supports, then defends with its type. Empty slots are skipped." : "Select another slot to swap or tap again to cancel."}</p>
 <div class="slots">${g.slots.slice(0, n).map(slot).join("")}</div><h2>Bench</h2><div class="slots">${g.slots
   .slice(n)
   .map((item, i) => slot(item, n + i))
   .join("")}</div>
 <p>${starters[g.type].passive} ${[...new Set(g.owned)].map((i) => " · " + perks[i].join(" ") + (g.owned.filter((k) => k === i).length > 1 ? " ×" + g.owned.filter((k) => k === i).length : "")).join("")}</p></section>`;
}
function shop(g: Game, target: Disc) {
  return `<section><div class="outcome">${g.message}</div><div class="row"><h1>Personality Shop</h1>${btn("floor", "Office floor " + next, false, "primary")}</div>
 <div class="tools">${btn("roll", "Reroll $" + reroll(g), g.salary < reroll(g))}${btn("coffee", "Cry in the car · Full HP $18", g.hp === g.max || g.salary < 18)}${btn("spin", "HR PR Spin · −30% $15", !g.heat || g.salary < 15)}</div>
 <div class="grid">${g.offers
   .map((id, i) => {
     if (!id) return "<article>Sold</article>";
     const t = traits[id],
       merge = g.slots.some((s) => s?.id === id && s.level === 1);
     return `<article class="${merge ? "merge" : ""}"><small>${t.rarity}${merge ? " · Merge pair" : ""}</small>${trait({ id, level: 1 }, target, 0.15 * g.rank[4])}<p>${t.tiers[0].flavor}</p>${btn("buy:" + i, g.slots.includes(null) ? "Buy $" + t.cost : "Slots full", g.salary < t.cost || !g.slots.includes(null))}</article>`;
   })
   .join(
     "",
   )}</div><h2>Corporate Perks</h2><div class="grid two">${g.deals.map((k, i) => (k === -1 ? "<article>Sold</article>" : `<article><b>${perks[k][0]}${g.owned.includes(k) ? " · Stack" : ""}</b><p>${perks[k][1]}</p>${btn("perk:" + i, "Buy $" + perkCost, g.salary < perkCost)}</article>`)).join("") || "All perks acquired."}</div></section>`;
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
    case "takeover":
      return `<section><small>Prestige ${g.prestige}</small><h1>You took over the office!</h1><b>${g.message}</b><p>Mom says your golden parachute is dry-clean only. Start fresh with your current starter and résumé, or spend your payout downstairs.</p><div class="tools">${btn("climb", "Climb to Tier " + g.officeTier + " · " + officeName(g.officeTier), false, "primary")}${btn("exit", "Mom’s Basement")}</div></section>`;
  }
  const input = fight(g),
    e = input.enemy,
    heat = g.heat;
  const callouts = input.cameos
    .map((c) => `<div class="${c.kind}">${c.name} · ${c.text}</div>`)
    .join("");
  const controls = `<div class="tools">${[1, 2, 4].map((n) => btn("speed:" + n, n + "×", false, g.speed === n ? "selected" : "")).join("")}${g.phase === "battle" ? btn("skip", "Skip") : btn("battle", (e.boss ? "Face " + e.name : "Go Talk to Them") + " " + next, !active(g).length, "primary")}</div>`;
  if (g.phase === "battle") {
    const meter = (side: string, name: string) =>
      `<div class="meter" id="${side}"><strong>${name}</strong><span></span><div class="bar"><div></div></div><div class="bar armor"><div></div></div></div>`;
    return `<section class="arena">
    <div class="meters">${meter("player", "You")}<div class="heat">HR Heat <b></b>${bar(heat, 100)}</div>${meter("enemy", e.name)}</div>
    <canvas aria-label="Live meeting at ${officeName(g.officeTier)}"></canvas>
    <div class="strip">${g.slots
      .slice(0, capacity(g))
      .map((item, i) =>
        item
          ? `<div class="move ${traits[item.id].discType} ${traits[item.id].isShadow ? "shadow" : ""}"><b>${traits[item.id].discType} · ${"★".repeat(item.level)}</b>${tier(item).name}</div>`
          : `<div class="move empty">+ ${i + 1}</div>`,
      )
      .join("")}</div>
    <div class="row"><strong>Week ${g.week} · <span id="turn"></span></strong>${controls}</div>
    <div class="shouts">${callouts}</div><details><summary>Meeting minutes · Battle log</summary><div class="log"></div></details></section>`;
  }
  const count = allies(g);
  const hud = `<section class="control"><div class="row"><div><small>Tier ${g.officeTier} · ${officeName(g.officeTier)}</small><h2>Week ${g.week} / 12</h2></div>
 <div><b>${count} / 5 Allies</b> · ${count >= 5 ? "Floor controlled" : "Floor control"}${bar(Math.min(5, count), 5)}</div>
 <div class="heat">HR Heat ${heat}%${bar(heat, 100)}</div>
 <div><b>$${g.salary}</b> Salary · ${g.earned} Clout<br>${g.hp}/${g.max} Credibility</div>
 ${g.phase === "shop" ? btn("floor", "← Office Floor") : btn("shop", "Personality Shop" + (g.freeRolls ? " · Free roll!" : ""))}</div>
 <div class="timeline">${Object.entries(milestones)
   .map(
     ([n, title]) =>
       `<div class="${+n < g.week ? "past" : +n === Math.ceil(g.week / 3) * 3 ? "due" : ""}">${+n < g.week ? "✓ " : ""}Wk ${n} · ${title}</div>`,
   )
   .join("")}</div></section>`;
  if (g.phase === "shop")
    return hud + shop(g, e.type) + inventory(g, selected, e.type);
  const ballots = council(g);
  const tally = e.council
    ? `<div class="ballots"><div class="row"><b class="KEEP">${ballots.keep} KEEP</b><b>${ballots.abstain} ABSTAIN</b><b class="FIRE">${ballots.fire} FIRE</b></div>
 ${ballots.ballots.map((c) => `<div class="ballot">${face(c.type, c.spriteIndex)}${badge(c.type)}<b>${c.name}</b><span class="${status(c.relationship)}">${c.relationship}</span><b class="${c.vote}">${c.vote === "UNDECIDED" ? "ABSTAIN" : c.vote}</b></div>`).join("")}</div>`
    : "";
  const board = e.boss
    ? ""
    : `<div class="desks">${g.coworkers
        .map((c, i) => {
          const r = c.relationship,
            k = status(r);
          return btn(
            "desk:" + i,
            `<div class="who">${face(c.type, c.spriteIndex)}<div><strong>${badge(c.type)} ${c.name}</strong>${c.role}</div></div>
 <div class="bond"><span style="left:${50 + Math.min(0, r / 2)}%;width:${Math.abs(r) / 2}%;background:${r < 0 ? "#ff8585" : "var(--mint)"}"></span></div>
 <div class="row"><span class="pill ${k}">${k === "vendetta" ? "☠ " : ""}${k} ${r > 0 ? "+" : ""}${r}</span><span class="${vote(r)}">${vote(r)}</span></div>`,
            false,
            "desk " + (i === g.target ? "selected" : ""),
          );
        })
        .join("")}
 <div class="desk guide">${wheel}<div>1.5× forward<br>0.7× reverse<br>Ally at +40</div></div></div>`;
  const plan = actions[g.action];
  const options = `<div class="plans">${(Object.keys(actions) as Action[])
    .map((key) => {
      const a = actions[key];
      return btn(
        "plan:" + key,
        `<b>${a.name}</b> ${a.label}<span>+${a.heat}% HR</span>`,
        false,
        key === g.action ? "selected" : "",
      );
    })
    .join("")}</div>
 <p><b>Win</b> · ${plan.win > 0 ? "+" : ""}${plan.win} relationship · ${g.action === "charm" ? "+10 recovery" : g.action === "backstab" ? "2.2× pay & clout, free roll and +15% power next week" : "1.3× pay & clout, −8% boss power (max −32%)"}<br><b>Lose</b> · ${plan.loss} relationship · −${plan.cost} Cred · +${plan.lossHeat}% HR</p>`;
  const counter = types.find((d) => matchup(d, e.type) === 1.5)!;
  const brief = `<aside class="brief"><div class="who">${face(e.type, e.art)}<div><h2>${badge(e.type)} ${e.name}</h2>“${e.quip}”</div></div>
 <p>${e.hp} Cred · ${Math.round(e.power * 100)}% Power · Weak to ${badge(counter)}<br>${e.items.map((t) => tier(t).name + " ★" + t.level).join(" / ")}</p>
 <div class="hint">Your loadout · ${
   active(g)
     .map(
       (t) =>
         traits[t.id].discType +
         " " +
         traits[t.id].effect +
         " " +
         multiplier(t, e.type) +
         "×",
     )
     .join(" · ") || "Equip a trait"
 }</div>
 ${e.boss ? `<p>Lose this meeting and you’re fired. Each ally brings +4 Shield, +3% Power and their perk. Five allies add 20 Shield.${e.council ? " Heat adds " + heat / 2 + "% HR Power." : ""}</p><div class="shouts">${callouts}</div>` : `<p class="ally">Ally perk · ${perkText[g.coworkers[g.target].allyPerk]}</p>${options}`}
 <p>You · ${input.player.shield} Shield · ${Math.round(input.player.power * 100)}% Power</p>${controls}</aside>`;
  return (
    hud +
    `<section class="floor">${g.message ? `<div class="outcome">${g.message}</div>` : ""}
 <div class="row"><h2>${e.boss ? milestones[g.week] : "Office Floor"}</h2><b>${e.council ? "Mandatory Culture Review" : e.boss ? "Mandatory meeting" : "Pick one coworker this week"} · ${g.undermine} receipts</b></div>
 <div class="layout ${e.boss && !e.council ? "boss" : ""}">${e.council ? tally : e.boss ? "" : board}${brief}</div></section>` +
    inventory(g, selected, e.type)
  );
}
