import { GAME_TITLE } from "../data/config";
import { items, colors, shop, type Item, type Slot } from "../data/items";
import { quests } from "../data/quests";
import { recipes } from "../data/recipes";
import { ready, stats } from "../sim/progress";
import type { WorldState } from "../sim/types";
import { atForge } from "../sim/world";
export const escapeText = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
export function itemLabel(id: Item) {
  const a = items[id];
  return `<strong style="color:${colors[a.rarity]}">${a.name}</strong> <small>${[a.attack ? "+" + a.attack + " ATK" : "", a.defense ? "+" + a.defense + " DEF" : "", a.hp ? "+" + a.hp + " HP" : "", id === "potion" ? "Heal 50%" : ""].join(" ")}</small>`;
}
export function panel(w: WorldState, id: string) {
  const p = w.player,
    s = stats(p),
    q = quests[p.quest];
  const button = (action: string, title: string, disabled = false) =>
    `<button data-action="${action}" ${disabled ? "disabled" : ""}>${title}</button>`;
  const row = (left: string, right: string) =>
    `<div class="row"><div>${left}</div>${right}</div>`;
  const bag =
    (Object.keys(p.bag) as Item[])
      .map((k) =>
        row(
          itemLabel(k) + " ×" + p.bag[k],
          id === "mira"
            ? button(
                "sellItem:" + k,
                "Sell · " + Math.floor(items[k].price / 2) + "g",
              )
            : items[k].slot
              ? button("equipItem:" + k, "Equip")
              : k === "potion"
                ? button(
                    "useItem:potion",
                    "Drink",
                    !!p.cooldowns[4] || p.hp === s.hp,
                  )
                : "",
        ),
      )
      .join("") || "Your bag is empty.";
  const n = w.npcs.find((a) => a.id === id);
  let title = n?.name ?? "",
    body = "";
  const purse = `<p class="gold">${p.gold} gold</p>`;
  if (id === "death") {
    title = "You have fallen";
    body =
      "<p>Your gear, quests and experience are safe.</p>" +
      button("respawn", "Respawn at " + GAME_TITLE + " Campfire");
  } else if (id === "bag") {
    title = escapeText(p.name) + " · " + p.hero;
    body =
      `<p>Lv. ${p.level} &nbsp; ${s.attack} Attack &nbsp; ${s.defense} Defense &nbsp; ${s.hp} Max HP</p>` +
      purse +
      "<h3>Equipment</h3>" +
      (["weapon", "offhand", "armor", "ring"] as Slot[])
        .map((slot) => {
          const item = p.gear[slot];
          return row(slot.toUpperCase(), item ? itemLabel(item) : "Empty");
        })
        .join("") +
      "<h3>Inventory</h3>" +
      bag;
  } else if (id === "anvil") {
    title = "Blacksmith’s Anvil";
    body =
      (atForge(w)
        ? "<p>Choose a piece to forge.</p>"
        : "<p>Visit Master Borin in the village to forge gear.</p>") +
      `<p>Copper ×${p.bag.copper ?? 0} &nbsp; Iron ×${p.bag.iron ?? 0}</p>` +
      (Object.keys(recipes) as (keyof typeof recipes)[])
        .map((k) => {
          const a = recipes[k];
          return row(
            itemLabel(k) +
              "<br>" +
              [
                a.copper ? a.copper + " Copper" : "",
                a.iron ? a.iron + " Iron" : "",
              ]
                .filter(Boolean)
                .join(" + "),
            button(
              "craftRecipe:" + k,
              "Forge",
              !atForge(w) ||
                (p.bag.copper ?? 0) < a.copper ||
                (p.bag.iron ?? 0) < a.iron,
            ),
          );
        })
        .join("") +
      button("bag", "Open bag");
  } else if (id === "mira") {
    body =
      purse +
      "<h3>Supplies</h3>" +
      shop
        .map((k) =>
          row(
            itemLabel(k),
            button(
              "buyItem:" + k,
              "Buy · " + items[k].price + "g",
              p.gold < items[k].price,
            ),
          ),
        )
        .join("") +
      "<h3>Sell from bag</h3>" +
      bag;
  } else {
    if (n?.chat) body = "<p>" + n.chat + "</p>";
    else if (q?.npc === id)
      body =
        `<h3>${q.name}</h3><p>${q.hint}</p><p>${objective(w)}</p><p>Reward · ${q.xp} XP · ${q.gold} gold<br>${itemLabel(q.reward)}</p>` +
        (!p.accepted
          ? button("acceptQuest", "Accept quest")
          : ready(p)
            ? button("turnInQuest", "Turn in quest")
            : "<p>Quest in progress</p>");
    else
      body =
        "<p>" +
        (q
          ? "Speak with " +
            w.npcs.find((a) => a.id === q.npc)?.name +
            " about " +
            q.name +
            "."
          : "The valley is safe again. Thank you, traveler.") +
        "</p>";
    if (id === "borin") body += " " + button("anvil", "Open forge");
  }
  return `<article class="frame">${id === "death" ? "" : button("close", "×")}<h2>${title}</h2>${body}<div id="feedback" role="status"></div></article>`;
}
function objective(w: WorldState) {
  const p = w.player,
    q = quests[p.quest];
  return (
    q.goal +
    " · " +
    p.credit +
    "/" +
    q.count +
    (p.quest === 1 ? "<br>Forge gear · " + Number(p.crafted) + "/1" : "")
  );
}
export function tracker(w: WorldState) {
  const p = w.player,
    q = quests[p.quest];
  if (!q) return "<b>Valley defended</b><br>All quests complete";
  const giver = w.npcs.find((n) => n.id === q.npc)!;
  return (
    "<b>" +
    q.name +
    "</b><br>" +
    (!p.accepted || ready(p)
      ? (ready(p) ? "Return to " : "Talk to ") + giver.name
      : objective(w) +
        '<div class="direction">' +
        ["North", "South", "Northeast", "South", "East"][p.quest] +
        " · " +
        ["Woods", "Quarry", "Woods", "Quarry", "Keep"][p.quest] +
        "</div><small>" +
        q.hint +
        "</small>")
  );
}
