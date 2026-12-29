import "./style.css";
import { get, previews, logo } from "./ui/menu";
import { BiomeSky } from "./render/biomes";
import { biomeAt } from "./engine/biomes";
import { GameArt } from "./render/game";
import { styles } from "./data/config";
import { Sound } from "./audio/sound";
import { load, save } from "./engine/save";
import { start, tick, STEP, total, nextWish } from "./engine/simulation";
import { jump, dash } from "./engine/physics";
import type { Run } from "./engine/types";
import { formatMultiplier } from "./engine/boost";
const canvas = get("scene") as HTMLCanvasElement,
  c = canvas.getContext("2d")!;
const sky = new BiomeSky(),
  sound = new Sound(),
  prefs = load();
let run: Run | undefined,
  art = new GameArt();
function resize() {
  const d = Math.min(devicePixelRatio, 2);
  canvas.width = innerWidth * d;
  canvas.height = innerHeight * d;
  c.scale(d, d);
}
resize();
window.onresize = resize;
document.fonts.load("700 100px Fredoka").then(logo);
const preview = previews((id) => {
  prefs.style = id;
  sync();
  sound.effect("jump");
});
function sync() {
  for (const id of Object.keys(styles))
    get(id).ariaPressed = String(prefs.style === id);
  get("kid").ariaPressed = String(prefs.mode === "little-kid");
  get("classic").ariaPressed = String(prefs.mode === "classic");
  save(prefs);
}
sync();
get("kid").onclick = () => {
  prefs.mode = "little-kid";
  sync();
  sound.effect("fairy");
};
get("classic").onclick = () => {
  prefs.mode = "classic";
  sync();
  sound.effect("star");
};
function muteLabel() {
  const b = get("mute");
  b.ariaLabel = (sound.muted ? "Unmute" : "Mute") + " music and sound (M)";
  b.title = b.ariaLabel;
  b.ariaPressed = String(sound.muted);
  get("waves").setAttribute(
    "d",
    sound.muted
      ? "M21 12L29 20M29 12L21 20"
      : "M21 11Q25 16 21 21M25 7Q33 16 25 25",
  );
}
muteLabel();
function mute() {
  sound.toggle();
  muteLabel();
}
get("mute").onclick = mute;
const fmt = (n: number) => n.toLocaleString("en-US");
let shownMultiplier = 1;
function hud(r: Run) {
  const set = (id: string, value: string) => {
    if (get(id).textContent !== value) get(id).textContent = value;
  };
  set("score", fmt(total(r)));
  set("counts", "⭐ " + r.stars + "　🧚 " + r.fairies);
  set(
    "badge",
    r.mode === "classic"
      ? "Wish " + (r.wishes.length + 1) + " " + "★".repeat(3 - r.wishes.length)
      : "🌈 ☁️",
  );
  const m = r.speedMultiplier;
  const meter = get("speed-multiplier");
  const tier = m >= 5 ? 5 : m >= 4 ? 4 : m >= 3 ? 3 : m >= 2 ? 2 : 1;
  set("speed-multiplier", (m >= 4 ? "🚀 " : "⚡ ") + formatMultiplier(m) + (m >= 4 ? " WARP!" : m >= 2 ? " ZOOM!" : ""));
  meter.dataset.tier = String(tier);
  if (m !== shownMultiplier) {
    if (m > shownMultiplier && typeof meter.animate === "function") {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      meter.getAnimations?.().forEach((a) => a.cancel());
      if (!reduced) {
        const anchor = window.matchMedia("(max-aspect-ratio: 4/5)").matches ? "" : "translateX(-50%) ";
        meter.animate(
          [
            { transform: anchor + "scale(1)" },
            { transform: anchor + "scale(1.22)", offset: 0.35 },
            { transform: anchor + "scale(1)" },
          ],
          { duration: 360, easing: "ease-out" },
        );
      }
    }
    shownMultiplier = m;
  }
  sound.setSpeed(m);
  get("dash").classList.toggle("cool", r.cooldown > 0);
}
function screens() {
  get("menu").hidden = !!run;
  get("home").hidden = !run;
  get("hud").hidden = run?.phase !== "playing";
  get("result").hidden = !run || run.phase === "playing";
  if (run?.phase === "playing") hud(run);
}
function play() {
  art = new GameArt();
  shownMultiplier = 1;
  if (run?.phase === "between") nextWish(run);
  else run = start(prefs.mode, Math.floor(Math.random() * 4294967296));
  screens();
  sound.effect("wings");
}
get("play").onclick = play;
get("home").onclick = () => {
  run = undefined;
  sound.setSpeed(1);
  screens();
};
function celebrate(r: Run) {
  sound.setSpeed(1);
  const end = r.phase === "summary";
  if (end && total(r) > prefs.bestScore) {
    prefs.bestScore = total(r);
    prefs.bestWishScores = [...r.wishes];
    save(prefs);
  }
  const panel = get("result");
  panel.innerHTML = end
    ? "<strong>★ Run Summary ★</strong>" +
      r.wishes
        .map((n, i) => "<div>Wish " + (i + 1) + "　" + fmt(n) + "</div>")
        .join("") +
      "<strong>Total Score　" +
      fmt(total(r)) +
      "</strong><div>Best Score　" +
      fmt(prefs.bestScore) +
      "</div><div>⭐ Stars Smashed　" +
      r.stars +
      "</div><div>🧚 Fairies Caught　" +
      r.fairies +
      "</div>"
    : "<strong>Wish " +
      r.wishes.length +
      " Complete!</strong><div>⭐ " +
      fmt(r.wishes.at(-1)!) +
      "</div>";
  const b = document.createElement("button");
  b.className = "play";
  b.textContent = end ? "Play Again" : "Wish " + (r.wishes.length + 1);
  b.onclick = play;
  panel.append(b);
  screens();
}
const jumps = ["Space", "ArrowUp", "KeyW", "KeyZ"],
  dashes = ["ArrowRight", "ShiftLeft", "ShiftRight", "KeyX"];
const holds = new Set<number | string>();
function control(key: number | string, left: boolean) {
  if (run?.phase !== "playing") return;
  if (left) {
    holds.add(key);
    jump(run);
  } else dash(run);
}
function release(key: number | string) {
  holds.delete(key);
  if (run && !holds.size) run.held = false;
}
window.addEventListener("pointerdown", (e) => {
  sound.unlock();
  const target = e.target as HTMLElement;
  if (target === canvas || target.id === "jump" || target.id === "dash") {
    e.preventDefault();
    control(
      e.pointerId,
      target.id === "jump" || (target === canvas && e.clientX < innerWidth / 2),
    );
  }
});
window.onpointerup = window.onpointercancel = (e) => release(e.pointerId);
window.onkeydown = (e) => {
  if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
  sound.unlock();
  if (e.code === "KeyM") {
    mute();
    return;
  }
  if (!jumps.includes(e.code) && !dashes.includes(e.code)) return;
  e.preventDefault();
  if (e.code === "Space" && run?.phase !== "playing") play();
  else control(e.code, jumps.includes(e.code));
};
window.onkeyup = (e) => release(e.code);
window.onblur = () => {
  holds.clear();
  if (run) run.held = false;
};
document.addEventListener("contextmenu", (e) => e.preventDefault());
document.addEventListener("gesturestart", (e) => e.preventDefault());
document.addEventListener("visibilitychange", () => {
  if (document.hidden) save(prefs);
});
let previous = performance.now(),
  time = 0,
  dolphinTime = 0,
  accumulator = 0;
function frame(now: number) {
  const dt = Math.min(0.1, (now - previous) / 1000);
  previous = now;
  const dolphinStep = dt * (run?.phase === "playing" ? run.speedMultiplier : 1);
  if (Math.floor((dolphinTime + dolphinStep) / 5 + 0.37) > Math.floor(dolphinTime / 5 + 0.37))
    if (!run || biomeAt(run.x, run.mode).weights[1] > .5)
      sound.effect("dolphin");
  dolphinTime += dolphinStep;
  time += dt;
  const r = run;
  sky.render(c, innerWidth, innerHeight, time, r?.x ?? time * 42, !r, r?.mode ?? prefs.mode, r?.speedMultiplier ?? 1);
  if (!r) preview(time);
  else {
    if (r.phase === "playing") {
      accumulator += dt;
      while (accumulator >= STEP) {
        tick(r);
        accumulator -= STEP;
      }
      for (const e of r.events) {
        sound.effect(e.kind);
        art.burst(e);
        if (e.kind === "star" || e.kind === "fairy") {
          if (e.kind === "star") prefs.totalStarsSmashed++;
          else prefs.totalFairiesCaught++;
          save(prefs);
        }
      }
      r.events.length = 0;
      if (r.phase !== "playing") celebrate(r);
      else hud(r);
    }
    art.draw(c, innerWidth, innerHeight, r, styles[prefs.style], time, dt);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
