import { actions, milestones, type Action } from "./data/officeFloor";
import { mountArena } from "./ui/arena";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/plus-jakarta-sans";
import "./ui/style.css";
import { GAME_TITLE, SAVE_KEY, type Disc } from "./data/config";
import {
  resolveEvent,
  climb,
  fight,
  finish,
  fresh,
  merge,
  restore,
  shop,
  start,
  swap,
  upgrade,
} from "./engine/game";
import { simulateBattle } from "./engine/battle";
import { header, screen, btn } from "./ui/screens";
import { skyline } from "./ui/art";
import { sound, unlock } from "./ui/audio";

document.title = GAME_TITLE;
document.querySelector("#sky")!.innerHTML = skyline();
const topbar = document.querySelector("header")!,
  main = document.querySelector("main")!,
  settings = document.querySelector("dialog")!;
let g = fresh(),
  selected = -1,
  stopArena: (() => void) | undefined,
  drag = -1;
try {
  g = restore(localStorage.getItem(SAVE_KEY));
} catch {
  /* Storage disabled */
}
function play(kind: Parameters<typeof sound>[0]) {
  if (!g.muted) sound(kind);
}
function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(g));
  } catch {
    document.body.classList.add("offline");
  }
}
function render() {
  save();
  topbar.innerHTML = header(g);
  if (g.phase === "battle" && stopArena) {
    main
      .querySelectorAll("button[data-action^='speed:']")
      .forEach((b) =>
        b.classList.toggle(
          "selected",
          b.getAttribute("data-action") === "speed:" + g.speed,
        ),
      );
    return;
  }
  stopArena?.();
  stopArena = undefined;
  main.innerHTML = screen(g, selected);
  if (g.phase !== "battle") return;
  const events = simulateBattle(fight(g));
  stopArena = mountArena(
    main,
    g,
    events,
    () => settings.open,
    (ev) => {
      play(
        ev.hrHeatDelta && ev.heat === 100
          ? "alarm"
          : ev.multiplier === 1.5
            ? "super"
            : ev.multiplier < 1
              ? "resist"
              : "hit",
      );
    },
    (step) => {
      g.step = step;
      save();
    },
    () => {
      finish(g, events.at(-1)!);
      play(
        g.phase === "home"
          ? "fired"
          : g.message.includes("failed")
            ? "alarm"
            : "win",
      );
      window.scrollTo(0, 0);
      render();
    },
  );
}
function act(action: string) {
  unlock();
  const [a, arg] = action.split(":"),
    i = Number(arg),
    prev = g.phase;
  if (a !== "mute" && g.phase !== "battle") play("tap");
  switch (a) {
    case "choice":
      resolveEvent(g, i);
      break;
    case "mute":
      g.muted = !g.muted;
      play("tap");
      break;
    case "settings":
      settings.innerHTML = `<h2>Settings</h2><p>M toggles sound. Your progress saves automatically on this device.</p><p>Traits fire left to right. Amplify powers up the next slot. Drain steals HP. Flip raises weak or neutral hits to 1.35×. Shadow traits draw HR attention. Heat strengthens Brenda in Week 9. Allies start at +40. At −20 coworkers vote FIRE, and at −60 they sabotage every milestone. Meetings time out after 40 rounds.</p><div class="tools">${btn("reset", "Reset Save")}${btn("resume", "Close", false, "primary")}</div>`;
      settings.showModal();
      break;
    case "resume":
      settings.close();
      break;
    case "reset":
      if (confirm("Erase your active run and all permanent upgrades?")) {
        g = fresh();
        settings.close();
      }
      break;
    case "again":
      g.phase = "intro";
      break;
    case "choose":
      g.phase = "choose";
      break;
    case "start":
      start(
        g,
        arg as Disc,
        Date.now() >>> 0,
        document.querySelector<HTMLInputElement>("#fast")?.checked,
      );
      break;
    case "speed":
      g.speed = i;
      break;
    case "skip":
      finish(g, simulateBattle(fight(g)).at(-1)!);
      play(
        g.phase === "home"
          ? "fired"
          : g.message.includes("failed")
            ? "alarm"
            : "win",
      );
      break;
    case "battle":
      g.phase = "battle";
      if (g.heat === 100) play("alarm");
      break;
    case "desk":
      if (!milestones[g.week] && g.coworkers[i]) {
        g.target = i;
        g.action = "charm";
      }
      break;
    case "plan":
      if (Object.hasOwn(actions, arg)) g.action = arg as Action;
      break;
    case "floor":
      g.phase = "floor";
      break;
    case "shop":
      g.phase = "shop";
      break;
    case "climb":
      climb(g);
      break;
    case "exit":
      g.phase = "home";
      break;
    case "upgrade":
      upgrade(g, i);
      break;
    case "merge":
      merge(g, i);
      break;
    case "left":
    case "right":
      swap(g, i, i + (a === "left" ? -1 : 1));
      break;
    case "select":
      if (selected < 0) {
        selected = i;
        render();
        return;
      }
      swap(g, i, selected);
      break;
    default:
      shop(g, a, i);
  }
  selected = -1;
  if (prev !== g.phase) window.scrollTo(0, 0);
  render();
  if (a === "desk" && window.innerWidth <= 850)
    document.querySelector(".brief")?.scrollIntoView({ block: "start" });
}
settings.onclose = render;
document.addEventListener("click", (e) => {
  const action = (e.target as Element).closest("button")?.dataset.action;
  if (action) act(action);
});
document.addEventListener("keydown", (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key.toLowerCase() === "m") act("mute");
  if (
    e.key === "Enter" &&
    !settings.open &&
    g.phase === "intro" &&
    !(e.target as Element).closest("button,a")
  )
    act("choose");
});
const slot = (e: DragEvent) =>
  Number(
    (e.target as Element).closest<HTMLElement>("[data-slot]")?.dataset.slot,
  );
main.ondragstart = (e) => {
  drag = slot(e);
  e.dataTransfer?.setData("text/plain", String(drag));
};
main.ondragover = (e) => {
  if (drag >= 0) e.preventDefault();
};
main.ondragend = () => (drag = -1);
main.ondrop = (e) => {
  e.preventDefault();
  swap(g, drag, slot(e));
  drag = selected = -1;
  render();
};
render();

// Only the grip captures touch movement, so swiping a card still scrolls.
main.addEventListener("pointerdown", (event) => {
  const grip = (event.target as Element).closest<HTMLElement>(".grip");
  if (!grip || !event.isPrimary) return;
  const source = grip.closest<HTMLElement>("[data-slot]")!;
  grip.setPointerCapture(event.pointerId);
  source.classList.add("selected");
  let target: HTMLElement | null = null;
  grip.onpointermove = (e) => {
    target?.classList.remove("target");
    target =
      document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest<HTMLElement>("[data-slot]") ?? null;
    target?.classList.add("target");
  };
  grip.onpointerup = () => {
    if (target)
      swap(g, Number(source.dataset.slot), Number(target.dataset.slot));
    selected = -1;
    render();
  };
  grip.onpointercancel = render;
});
