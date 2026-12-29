import "./style.css";
import { classes, type Hero } from "./data/classes";
import { GAME_TITLE } from "./data/config";
import { items, type Item } from "./data/items";
import { area, distance, map, zones } from "./data/worldMap";
import { quests } from "./data/quests";
import { Renderer } from "./render/renderer";
import { terrainColors } from "./render/tiles";
import { portrait } from "./render/sprites";
import { stats } from "./sim/progress";
import {
  createWorld,
  applyIntent,
  stepWorld,
  interactables,
} from "./sim/world";
import type { PlayerIntent, SimEvent } from "./sim/types";
import { load, save } from "./ui/storage";
import { creation } from "./ui/creation";
import { escapeText, panel, tracker } from "./ui/panels";
import { icon } from "./ui/icons";
import * as audio from "./ui/audio";
document.title = GAME_TITLE;
const el = (id: string) => document.getElementById(id)!;
const initial = load();
let w = initial ?? createWorld(),
  creating = !initial,
  dialog = "",
  bannerTime = 0;
const keys = new Set<string>();
el("app").innerHTML = `<canvas id="game"></canvas>
<div id="unit" class="hud"><div id="badge"><canvas></canvas><small></small></div><div id="info"></div></div>
<div id="target" class="hud"></div>
<div id="right"><div class="hud"><b id="zone"></b><canvas width="192" height="192" id="map" title="Click to travel"></canvas>
<div class="tools"><button id="mute">Mute</button><button id="save">Save</button><button id="new">New Char</button></div></div>
<div id="tracker" class="hud"></div></div>
<div id="banner"></div>
<details open id="log" class="hud"><summary>Combat &amp; System</summary><div></div></details>
<div id="dock"><div id="hint"></div><div id="bar" class="hud"></div></div>
<div id="xp"></div><div id="pad">${["↑", "←", "↓", "→"].map((a, i) => '<button data-dir="' + "wasd"[i] + '">' + a + "</button>").join("")}</div>
<button id="auto">Attack</button><div id="overlay" hidden></div>`;
const canvas = el("game") as HTMLCanvasElement,
  renderer = new Renderer(canvas);
const mini = el("map") as HTMLCanvasElement,
  mc = mini.getContext("2d")!;
const terrain = document.createElement("canvas");
terrain.width = terrain.height = 96;
const tc = terrain.getContext("2d")!;
map.forEach((row, y) =>
  row.forEach((tile, x) => {
    tc.fillStyle = terrainColors[tile];
    tc.fillRect(x, y, 1, 1);
  }),
);
const hotkeys = "1234qeik";
function setup() {
  const p = w.player;
  el("badge").querySelector("small")!.textContent = p.hero;
  portrait(el("unit").querySelector("canvas")!, p.hero);
  const skills = classes[p.hero].skills;
  const icons = {
    Warrior: ["sword", "shield", "spin", "heal"],
    Ranger: ["arrow", "ice", "volley", "roll"],
    Mage: ["fire", "ice", "bolt", "shield"],
  }[p.hero];
  el("bar").innerHTML = [...icons, "potion", "hand", "bag", "forge"]
    .map((key, i) => {
      const a = skills[i],
        name = a ? a.name : ["Potion", "Interact", "Bag", "Forge"][i - 4];
      return `<button data-key="${hotkeys[i]}" aria-label="${name}" style="color:${["#ffc46e", "#79dfff", "#c1a4ff", "#82eeac", "#ff756a", "#ffda94", "#dca576", "#dbe3fa"][i]}">${icon(key)}<span></span><kbd>${hotkeys[i].toUpperCase()}</kbd><small>${name}</small><aside>${a ? a.name + " · " + a.cost + " " + classes[p.hero].resource + " · " + a.cd + "s<br>" + a.description : name}</aside></button>`;
    })
    .join("");
  el("log").querySelector("div")!.replaceChildren();
  write("Welcome to " + GAME_TITLE + ", " + p.name + "!");
  write("WASD or click to move · Space to attack");
  write("Click the map to travel · E to interact");
  if (innerWidth < 850) (el("log") as HTMLDetailsElement).open = false;
  show(p.hp ? "" : "death");
  hud();
}
function create(replace = false) {
  creating = true;
  keys.clear();
  creation(
    (hero: Hero, name: string) => {
      w = createWorld(hero, name);
      renderer.effects = [];
      creating = false;
      setup();
      persist();
    },
    replace
      ? () => {
          creating = false;
        }
      : undefined,
  );
}
function write(message: string) {
  const log = el("log").querySelector("div")!,
    line = document.createElement("div");
  line.textContent = message;
  log.append(line);
  if (log.childElementCount > 30) log.firstChild!.remove();
  log.scrollTop = log.scrollHeight;
  if (dialog && el("feedback")) el("feedback").textContent = message;
}
function banner(message: string) {
  el("banner").textContent = message;
  bannerTime = 2;
}
function show(id: string) {
  dialog = id;
  keys.clear();
  if (id) applyIntent(w, { type: "move", x: 0, y: 0 });
  el("overlay").hidden = !id;
  el("overlay").innerHTML = id ? panel(w, id) : "";
}
function processEvents(events: SimEvent[]) {
  for (const e of events)
    switch (e.type) {
      case "panel":
        show(e.value);
        break;
      case "effect":
        renderer.effects.push({ ...e, time: 0 });
        break;
      case "sound":
        audio.play(e.value);
        break;
      case "log":
        write(e.value);
        break;
      case "banner":
        banner(e.value);
        break;
    }
}
function send(i: PlayerIntent) {
  processEvents(applyIntent(w, i));
  hud();
}
function persist() {
  if (!creating) return save(w);
  return false;
}
function movement() {
  const held = (a: string, b: string) => Number(keys.has(a) || keys.has(b));
  send({
    type: "move",
    x: held("d", "arrowright") - held("a", "arrowleft"),
    y: held("s", "arrowdown") - held("w", "arrowup"),
  });
}
function action(key: string) {
  if (key === "m") {
    audio.toggle();
    el("mute").textContent = audio.muted ? "Unmute" : "Mute";
    return;
  }
  if (dialog === "death") return;
  if (dialog) {
    if (["escape", "i", "k", "e"].includes(key)) show("");
    return;
  }
  if (key === "i" || key === "k") show(key === "i" ? "bag" : "anvil");
  else if (key === "e") send({ type: "interact" });
  else if (key === "q") send({ type: "useItem", item: "potion" });
  else if (key === " ") send({ type: "attack" });
  else if (/^[1-4]$/.test(key))
    send({ type: "castAbility", slot: Number(key) - 1 });
  else if (key === "escape") send({ type: "target", id: "" });
}
window.addEventListener("keydown", (e) => {
  if (creating || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (e.key === "Enter" && e.target instanceof HTMLButtonElement) return;
  if (k === " " || k.startsWith("arrow")) e.preventDefault();
  if (e.repeat) return;
  audio.unlock();
  if (
    !dialog &&
    [
      "w",
      "a",
      "s",
      "d",
      "arrowup",
      "arrowdown",
      "arrowleft",
      "arrowright",
    ].includes(k)
  ) {
    keys.add(k);
    movement();
  } else action(k);
});
window.addEventListener("keyup", (e) => {
  if (keys.delete(e.key.toLowerCase())) movement();
});
window.addEventListener("blur", () => {
  keys.clear();
  movement();
  persist();
});
window.addEventListener("pagehide", persist);
window.addEventListener("pointerdown", audio.unlock);
el("overlay").onclick = (e) => {
  const a = (e.target as HTMLElement).closest("button")?.dataset.action;
  if (!a) {
    if (e.target === el("overlay") && dialog !== "death") show("");
    return;
  }
  if (["close", "bag", "anvil"].includes(a)) {
    show(a === "close" ? "" : a);
    return;
  }
  const [type, item] = a.split(":");
  const events = applyIntent(w, { type, item, recipe: item } as PlayerIntent);
  show(["respawn", "acceptQuest", "turnInQuest"].includes(type) ? "" : dialog);
  processEvents(events);
  hud();
  persist();
};
el("bar").onclick = (e) => {
  const k = (e.target as HTMLElement).closest("button")?.dataset.key;
  if (k) action(k);
};
el("auto").onclick = () => action(" ");
el("mute").onclick = () => action("m");
el("new").onclick = () => create(true);
el("save").onclick = () =>
  banner(persist() ? "Progress saved" : "Storage unavailable");
el("pad")
  .querySelectorAll("button")
  .forEach((b) => {
    const key = b.dataset.dir!;
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      keys.add(key);
      movement();
    };
    b.onlostpointercapture = () => {
      keys.delete(key);
      movement();
    };
  });
canvas.onpointerdown = (e) => {
  const a = renderer.point(e.clientX, e.clientY);
  function gap(o: { x: number; y: number }) {
    return distance({ x: o.x, y: o.y - 13 }, a);
  }
  const hit = [...interactables(w), ...w.enemies.filter((e) => e.hp)].sort(
    (a, b) => gap(a) - gap(b),
  )[0];
  if (hit && gap(hit) < 29)
    send({ type: "hp" in hit ? "target" : "interact", id: hit.id });
  else send({ type: "moveTo", ...a });
};
mini.onclick = (e) => {
  const box = mini.getBoundingClientRect();
  send({
    type: "moveTo",
    x: ((e.clientX - box.left) * 3072) / box.width,
    y: ((e.clientY - box.top) * 3072) / box.height,
  });
};
function minimap() {
  mc.imageSmoothingEnabled = false;
  mc.drawImage(terrain, 0, 0, 192, 192);
  const dot = (a: { x: number; y: number }, col: string, n = 2) => {
    mc.fillStyle = "#1c1a26";
    mc.fillRect(a.x / 16 - n - 1, a.y / 16 - n - 1, n * 2 + 2, n * 2 + 2);
    mc.fillStyle = col;
    mc.fillRect(a.x / 16 - n, a.y / 16 - n, n * 2, n * 2);
  };
  for (const a of w.nodes)
    if (a.respawn <= 0 && ["iron", "copper"].includes(a.item))
      dot(a, "#ffcd90");
  for (const a of w.npcs) if (!a.chat) dot(a, "#7dff86");
  const q = quests[w.player.quest];
  for (const e of w.enemies)
    if (e.hp && e.level) {
      if (e.level === 7) {
        mc.fillStyle = "white";
        mc.font = "bold 19px serif";
        mc.fillText("☠", e.x / 16 - 8, e.y / 16 + 7);
      } else dot(e, e.name === q?.goal ? "#ffdf23" : "#e04946", 1.6);
    }
  const giver = w.npcs.find((n) => n.id === q?.npc);
  if (giver) dot(giver, "#ffdc28", 3);
  dot(w.player, "#fff", 3);
}
function meter(n: number, max: number, col: string, name: string) {
  return `<div class="meter" style="background:linear-gradient(90deg,${col} ${(100 * n) / max}%,#0b101b 0)">${name} ${Math.ceil(n)} / ${max}</div>`;
}
function set(id: string, html: string) {
  const a = el(id);
  if (a.dataset.prev !== html) {
    a.innerHTML = html;
    a.dataset.prev = html;
  }
}
function hud() {
  const p = w.player,
    s = stats(p),
    cl = classes[p.hero];
  set(
    "info",
    `<b>${escapeText(p.name)}</b> · Lv. ${p.level} <span class="gold">${p.gold}g</span>` +
      meter(p.hp, s.hp, "#ad3940", "HP") +
      meter(p.resource, s.resource, "#256da1", cl.resource),
  );
  const target = [...w.enemies, ...interactables(w)].find(
    (a) => a.id === p.target,
  );
  el("target").hidden = !target;
  if (target)
    set(
      "target",
      ("name" in target
        ? escapeText(target.name)
        : items[target.item as Item].name) +
        ("hp" in target ? meter(target.hp, target.maxHp, "#a43b38", "HP") : ""),
    );
  set("zone", zones[area(p)]);
  set("tracker", tracker(w));
  set(
    "xp",
    meter(
      p.level === 10 ? s.xp : p.xp,
      s.xp,
      "#754ba8",
      p.level === 10 ? "MAX" : "XP",
    ),
  );
  set(
    "hint",
    p.mining
      ? `<div class="meter" style="background:linear-gradient(90deg,#ad773b ${100 - (100 * p.cast) / 1.8}%,#0b101b 0)">Mining · ${p.cast.toFixed(1)}s</div>`
      : p.auto
        ? "⚔ Auto-attack"
        : "",
  );
  el("bar")
    .querySelectorAll("span")
    .forEach((a, i) => {
      const cd = p.cooldowns[i] ?? 0;
      a.style.background = cd
        ? "conic-gradient(#090f21dd " +
          (cd / (cl.skills[i]?.cd ?? 6)) * 360 +
          "deg,transparent 0)"
        : "";
      a.textContent = cd
        ? Math.ceil(cd).toString()
        : i === 4
          ? String(p.bag.potion ?? 0)
          : "";
    });
  minimap();
}
if (initial) {
  // A held movement key cannot carry over into a different browser session.
  applyIntent(w, { type: "move", x: 0, y: 0 });
  setup();
} else create();
let last = performance.now(),
  remainder = 0,
  refresh = 0;
function frame(now: number) {
  const dt = Math.min(0.15, (now - last) / 1000);
  last = now;
  if (!creating) {
    if (!dialog) {
      remainder += dt;
      while (remainder >= 1 / 60) {
        processEvents(stepWorld(w, 1 / 60));
        remainder -= 1 / 60;
      }
    }
    bannerTime -= dt;
    el("banner").style.opacity = String(
      Math.max(0, Math.min(1, bannerTime * 2)),
    );
    renderer.draw(w, dt);
    refresh -= dt;
    if (refresh <= 0) {
      hud();
      refresh = 0.1;
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
setInterval(persist, 10000);
