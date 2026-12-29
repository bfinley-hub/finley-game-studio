import "./style.css";
import { SoundBoard } from "./audio/sound";
import { Speaker } from "./audio/speech";
import { animalSvg, friendSvg, hiderSvg, shapeSvg, starIcon } from "./art/art";
import { shapeLabel } from "./data/shapes";
import { makeColorRound, tapColor, type ColorRound } from "./engine/colors";
import {
  friendPositions,
  makeCountRound,
  tapFriend,
  type CountRange,
  type CountRound,
} from "./engine/count";
import { doorCountForViewport, makePeekRound, tapDoor, type PeekRound } from "./engine/peekaboo";
import { mulberry32 } from "./engine/rng";
import { browserStorage, loadSave, writeSave } from "./engine/save";
import { addStickers, isStickerMilestone } from "./engine/stickers";

const SAVE_KEY = "little_stars_save_v1";

type Screen = "home" | "colors" | "count" | "peek";

const sound = new SoundBoard();
const speaker = new Speaker();
const storage = browserStorage();
let save = loadSave(SAVE_KEY, storage);
sound.enabled = save.sound;
speaker.enabled = save.sound;

let screen: Screen = "home";
let rng = mulberry32(Date.now() % 1_000_000);
let colorRoundIndex = 0;
let colorRound: ColorRound = makeColorRound(rng, 0);
let countRange: CountRange = "1-5";
let countRoundIndex = 0;
let countRound: CountRound = makeCountRound(countRange, 0, rng);
let peekRound: PeekRound = makePeekRound(rng, 6);
let caption = "";
let locked = false;

const app = document.querySelector<HTMLDivElement>("#app")!;
const fx = document.querySelector<HTMLCanvasElement>("#fx")!;
const fxCtx = fx.getContext("2d");

function persist(): void {
  writeSave(SAVE_KEY, save, storage);
}

function award(amount = 1): void {
  save = { ...save, stickers: addStickers(save.stickers, amount) };
  persist();
}

function speak(text: string): void {
  caption = text;
  speaker.say(text);
}

const SPEAKER_SVG = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 12h6l8-7v22l-8-7H4z" fill="#5c3d6e"/><path d="M22 11c3 3 3 7 0 10M25 8c5 5 5 11 0 16" fill="none" stroke="#5c3d6e" stroke-width="2.4" stroke-linecap="round"/></svg>`;
const SOUND_ON = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 12h6l8-7v22l-8-7H4z" fill="#2f9e44"/><path d="M22 11c3 3 3 7 0 10" fill="none" stroke="#2f9e44" stroke-width="2.4" stroke-linecap="round"/></svg>`;
const SOUND_OFF = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 12h6l8-7v22l-8-7H4z" fill="#868e96"/><path d="M22 12l8 8M30 12l-8 8" stroke="#e03131" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const HOME_SVG = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 15 L16 4 L29 15 H25 V28 H19 V20 H13 V28 H7 V15 Z"/></svg>`;

function topbar(): string {
  const home = screen === "home"
    ? ""
    : `<button class="icon-btn home-btn" data-testid="home-button" aria-label="Home">${HOME_SVG}</button>`;
  return `<header class="topbar">
    ${home}
    <div class="brand">${screen === "home" ? "Little Stars" : screenTitle()}</div>
    <div class="sticker" data-testid="sticker-counter" aria-label="${save.stickers} sticker stars">${starIcon()}<span data-testid="sticker-count">${save.stickers}</span></div>
    <button class="icon-btn" data-testid="sound-toggle" aria-label="Sound" aria-pressed="${save.sound}">${save.sound ? SOUND_ON : SOUND_OFF}</button>
  </header>`;
}

function screenTitle(): string {
  if (screen === "colors") return "Colors & Shapes";
  if (screen === "count") return "Count the Friends";
  if (screen === "peek") return "Peek-a-Boo";
  return "Little Stars";
}

function homeView(): string {
  const star = shapeSvg({ id: "blue-star", color: "Blue", shape: "Star", fill: "#4dabf7", shade: "#1c7ed6" });
  return `<section class="home" data-testid="home-screen">
    <button class="mode-card mode-shapes" data-testid="mode-colors" aria-label="Colors and Shapes">
      <span class="art">${star}</span>
      <span class="label">Colors &amp; Shapes</span>
    </button>
    <button class="mode-card mode-count" data-testid="mode-count" aria-label="Count the Friends">
      <span class="art">${friendSvg("bunny", false)}</span>
      <span class="label">Count the Friends</span>
    </button>
    <button class="mode-card mode-peek" data-testid="mode-peek" aria-label="Animal Peek-a-Boo">
      <span class="art">${animalSvg("cow")}</span>
      <span class="label">Peek-a-Boo</span>
    </button>
  </section>`;
}

function colorsView(): string {
  const n = colorRound.choices.length;
  const buttons = colorRound.choices
    .map(
      (item) => `<button class="shape-btn" data-testid="shape-choice" data-id="${item.id}" aria-label="${shapeLabel(item)}">${shapeSvg(item)}</button>`,
    )
    .join("");
  return `<section class="stage" data-testid="colors-screen">
    <div class="prompt">
      <div class="badge glow" data-testid="target-badge">
        <span class="mini">${shapeSvg(colorRound.target)}</span>
        <span class="words" data-testid="prompt-text">${colorRound.prompt}</span>
      </div>
      <button class="speaker" data-testid="speaker-button" aria-label="Repeat prompt">${SPEAKER_SVG}</button>
    </div>
    <div class="choices n${n}">${buttons}</div>
    <div class="caption" data-testid="caption">${caption}</div>
  </section>`;
}

function countView(): string {
  const spots = friendPositions(countRound.total);
  const friends = countRound.friends
    .map((f, i) => {
      const p = spots[i]!;
      const num = f.order ? `<span class="num">${f.order}</span>` : "";
      return `<button class="friend ${f.counted ? "lit" : ""}" data-testid="count-friend" data-id="${f.id}" style="left:${p.x}%;top:${p.y}%" aria-label="${f.kind}">${friendSvg(f.kind, f.counted)}${num}</button>`;
    })
    .join("");
  return `<section class="stage" data-testid="count-screen">
    <div class="prompt">
      <div class="badge glow">
        <span class="words" data-testid="prompt-text">Tap each friend to count!</span>
      </div>
      <button class="speaker" data-testid="speaker-button" aria-label="Repeat prompt">${SPEAKER_SVG}</button>
    </div>
    <div class="range-pills" role="group" aria-label="Counting range">
      <button class="pill" data-testid="range-1-5" data-range="1-5" aria-pressed="${countRange === "1-5"}">1–5</button>
      <button class="pill" data-testid="range-1-10" data-range="1-10" aria-pressed="${countRange === "1-10"}">1–10</button>
    </div>
    <div class="meadow" data-testid="meadow">${friends}</div>
    <div class="caption" data-testid="caption">${caption}</div>
  </section>`;
}

function peekView(): string {
  const four = peekRound.doors.length <= 4;
  const doors = peekRound.doors
    .map(
      (d) => `<button class="door ${d.open ? "open" : ""}" data-testid="peek-door" data-id="${d.id}" aria-label="${d.open ? d.animal.name : "Open"}">
        <span class="scene animal">${animalSvg(d.animal.id)}</span>
        <span class="cover">${hiderSvg(d.hider, d.open)}</span>
        <span class="name">${d.animal.name}</span>
      </button>`,
    )
    .join("");
  return `<section class="stage" data-testid="peek-screen">
    <div class="prompt">
      <div class="badge glow">
        <span class="words" data-testid="prompt-text">Tap to peek!</span>
      </div>
      <button class="speaker" data-testid="speaker-button" aria-label="Repeat prompt">${SPEAKER_SVG}</button>
    </div>
    <div class="doors ${four ? "four" : ""}">${doors}</div>
    <div class="caption" data-testid="caption">${caption}</div>
  </section>`;
}

function render(): void {
  const body = screen === "home" ? homeView() : screen === "colors" ? colorsView() : screen === "count" ? countView() : peekView();
  app.innerHTML = topbar() + body;
  bind();
}

function bind(): void {
  app.querySelector("[data-testid=home-button]")?.addEventListener("click", () => {
    unlockAudio();
    sound.tap();
    screen = "home";
    caption = "";
    locked = false;
    speaker.say("Little Stars! Pick a game!");
    render();
  });
  app.querySelector("[data-testid=sound-toggle]")?.addEventListener("click", () => {
    unlockAudio();
    save = { ...save, sound: !save.sound };
    sound.enabled = save.sound;
    speaker.enabled = save.sound;
    if (!save.sound) speaker.stop();
    persist();
    render();
  });
  app.querySelector("[data-testid=speaker-button]")?.addEventListener("click", () => {
    unlockAudio();
    sound.tap();
    const text = currentPrompt();
    speaker.say(text);
    caption = text;
    const cap = app.querySelector("[data-testid=caption]");
    if (cap) cap.textContent = text;
  });
  app.querySelector("[data-testid=mode-colors]")?.addEventListener("click", () => startColors());
  app.querySelector("[data-testid=mode-count]")?.addEventListener("click", () => startCount());
  app.querySelector("[data-testid=mode-peek]")?.addEventListener("click", () => startPeek());

  app.querySelectorAll<HTMLButtonElement>("[data-testid=shape-choice]").forEach((btn) => {
    btn.addEventListener("click", () => onShape(btn));
  });
  app.querySelectorAll<HTMLButtonElement>("[data-testid=count-friend]").forEach((btn) => {
    btn.addEventListener("click", () => onFriend(btn.dataset.id ?? ""));
  });
  app.querySelectorAll<HTMLButtonElement>("[data-range]").forEach((btn) => {
    btn.addEventListener("click", () => {
      unlockAudio();
      const range = btn.dataset.range === "1-10" ? "1-10" : "1-5";
      countRange = range;
      countRoundIndex = 0;
      countRound = makeCountRound(countRange, 0, rng);
      speak("Tap each friend to count!");
      sound.tap();
      render();
    });
  });
  app.querySelectorAll<HTMLButtonElement>("[data-testid=peek-door]").forEach((btn) => {
    btn.addEventListener("click", () => onDoor(btn.dataset.id ?? ""));
  });
}

function currentPrompt(): string {
  if (screen === "colors") return colorRound.prompt;
  if (screen === "count") return "Tap each friend to count!";
  if (screen === "peek") return "Tap to peek!";
  return "Little Stars! Pick a game!";
}

function unlockAudio(): void {
  sound.unlock();
}

function startColors(): void {
  unlockAudio();
  sound.pop();
  screen = "colors";
  locked = false;
  colorRound = makeColorRound(rng, colorRoundIndex, colorRound.target.id);
  speak(colorRound.prompt);
  render();
}

function startCount(): void {
  unlockAudio();
  sound.pop();
  screen = "count";
  locked = false;
  countRound = makeCountRound(countRange, countRoundIndex, rng);
  speak("Tap each friend to count!");
  render();
}

function startPeek(): void {
  unlockAudio();
  sound.pop();
  screen = "peek";
  peekRound = makePeekRound(rng, doorCountForViewport(window.innerWidth));
  speak("Tap to peek!");
  render();
}

function onShape(btn: HTMLButtonElement): void {
  if (locked) return;
  unlockAudio();
  const id = btn.dataset.id ?? "";
  const { round, result } = tapColor(colorRound, id);
  colorRound = round;
  if (result.kind === "correct") {
    locked = true;
    award(1);
    sound.chime();
    burst(btn, true);
    speak(result.speech);
    btn.classList.add("happy");
    render();
    const again = app.querySelector<HTMLButtonElement>(`[data-id="${id}"]`);
    again?.classList.add("happy");
    bumpSticker();
    window.setTimeout(() => {
      colorRoundIndex += 1;
      colorRound = makeColorRound(rng, colorRoundIndex, colorRound.target.id);
      locked = false;
      speak(colorRound.prompt);
      render();
    }, 1600);
    return;
  }
  if (result.kind === "gentle") {
    sound.gentle();
    speak(result.speech);
    btn.classList.remove("wiggle");
    void btn.offsetWidth;
    btn.classList.add("wiggle");
    const cap = app.querySelector("[data-testid=caption]");
    if (cap) cap.textContent = result.speech;
  }
}

function onFriend(id: string): void {
  if (locked) return;
  unlockAudio();
  const { round, result } = tapFriend(countRound, id);
  countRound = round;
  if (result.kind === "ignored") return;
  sound.xylophone(result.order);
  if (result.kind === "counted") {
    award(1);
    speak(result.speech);
    if (result.complete) {
      locked = true;
      sound.celebrate();
      rainbowShower();
      award(2);
    }
  } else {
    speaker.say(result.speech);
    caption = result.speech;
  }
  render();
  bumpSticker();
  if (result.kind === "counted" && result.complete) {
    window.setTimeout(() => {
      countRoundIndex += 1;
      countRound = makeCountRound(countRange, countRoundIndex, rng);
      locked = false;
      speak("Tap each friend to count!");
      render();
    }, 2200);
  }
}

function onDoor(id: string): void {
  unlockAudio();
  const { round, result } = tapDoor(peekRound, id);
  peekRound = round;
  if (result.kind === "reveal") {
    sound.door();
    window.setTimeout(() => sound.animal(result.animal.id), 120);
    speak(result.speech);
    if (result.firstTime) award(1);
    render();
    bumpSticker();
    const btn = app.querySelector<HTMLButtonElement>(`[data-id="${id}"]`);
    if (btn) burst(btn, false);
    if (peekRound.doors.every((d) => d.revealedOnce) && result.firstTime) {
      sound.celebrate();
      rainbowShower();
    }
    return;
  }
  if (result.kind === "close") {
    sound.tap();
    render();
  }
}

function bumpSticker(): void {
  const el = app.querySelector(".sticker");
  el?.classList.add("bump");
  if (isStickerMilestone(save.stickers)) sound.sparkle();
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
  star: boolean;
}

let particles: Particle[] = [];
let fxRunning = false;

function resizeFx(): void {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  fx.width = Math.floor(window.innerWidth * dpr);
  fx.height = Math.floor(window.innerHeight * dpr);
  fxCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
}

const COLORS = ["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7", "#b197fc", "#ffa94d", "#ff8fab"];

function burst(el: Element, big: boolean): void {
  const r = el.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const n = big ? 36 : 16;
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.3;
    const sp = 2 + Math.random() * (big ? 7 : 4);
    particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 2,
      life: 1,
      color: COLORS[i % COLORS.length]!,
      size: 5 + Math.random() * 6,
      star: i % 2 === 0,
    });
  }
  runFx();
}

function rainbowShower(): void {
  for (let i = 0; i < 48; i++) {
    particles.push({
      x: Math.random() * window.innerWidth,
      y: -10 - Math.random() * 80,
      vx: (Math.random() - 0.5) * 2,
      vy: 2 + Math.random() * 3,
      life: 1.2,
      color: COLORS[i % COLORS.length]!,
      size: 6 + Math.random() * 7,
      star: true,
    });
  }
  runFx();
}

function runFx(): void {
  if (fxRunning) return;
  fxRunning = true;
  const step = () => {
    if (!fxCtx) return;
    fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles = particles.filter((p) => p.life > 0);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.life -= 0.016;
      fxCtx.globalAlpha = Math.max(0, Math.min(1, p.life));
      fxCtx.fillStyle = p.color;
      if (p.star) drawStar(fxCtx, p.x, p.y, p.size);
      else {
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
        fxCtx.fill();
      }
    }
    fxCtx.globalAlpha = 1;
    if (particles.length) requestAnimationFrame(step);
    else fxRunning = false;
  };
  requestAnimationFrame(step);
}

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    const b = a + Math.PI / 5;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    ctx.lineTo(x + Math.cos(b) * r * 0.45, y + Math.sin(b) * r * 0.45);
  }
  ctx.closePath();
  ctx.fill();
}

window.addEventListener("resize", () => {
  resizeFx();
  if (screen === "peek") {
    const want = doorCountForViewport(window.innerWidth);
    if (want !== peekRound.doors.length) {
      peekRound = makePeekRound(rng, want);
      render();
    }
  }
});

resizeFx();
render();

declare global {
  interface Window {
    __littleStars?: {
      screen: () => Screen;
      stickers: () => number;
      colorTarget: () => string;
      countTotal: () => number;
    };
  }
}

window.__littleStars = {
  screen: () => screen,
  stickers: () => save.stickers,
  colorTarget: () => colorRound.target.id,
  countTotal: () => countRound.total,
};
