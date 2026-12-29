import "./style.css";
import { SoundBoard } from "./audio/sound";
import { Speaker } from "./audio/speech";
import { iconSvg, starIcon } from "./art/icons";
import { makePopRound, tapPop, type PopRound } from "./engine/pop";
import { mulberry32 } from "./engine/rng";
import { browserStorage, loadSave, writeSave } from "./engine/save";
import { addStickers, isStickerMilestone } from "./engine/stickers";
import {
  checkTrace,
  glyphFor,
  nextKey,
  pointAlongGlyph,
  sampleGlyph,
  tracePraise,
  TRACE_KEYS,
  type Pt,
} from "./engine/trace";
import { makeWordRound, tapTile, type WordRound } from "./engine/words";

const SAVE_KEY = "sunny_abc_save_v1";
type Screen = "home" | "pop" | "trace" | "word";

const sound = new SoundBoard();
const speaker = new Speaker();
const storage = browserStorage();
let save = loadSave(SAVE_KEY, storage);
sound.enabled = save.sound;
speaker.enabled = save.sound;

let screen: Screen = "home";
let rng = mulberry32((Date.now() % 1_000_000) + 17);
let popIndex = 0;
let popRound: PopRound = makePopRound(rng);
let wordRound: WordRound = makeWordRound(rng);
let traceKey = "A";
let caption = "";
let locked = false;
let revealedIcon = "";

const app = document.querySelector<HTMLDivElement>("#app")!;
const fx = document.querySelector<HTMLCanvasElement>("#fx")!;
const fxCtx = fx.getContext("2d");

let drawn: Pt[][] = [];
let tracing = false;
let traceDone = false;
let guideT = 0;
let traceRaf = 0;

function persist(): void {
  writeSave(SAVE_KEY, save, storage);
}
function award(n = 1): void {
  save = { ...save, stickers: addStickers(save.stickers, n) };
  persist();
}
function speak(text: string): void {
  caption = text;
  speaker.say(text);
}
function unlockAudio(): void {
  sound.unlock();
}

const SPEAKER_SVG = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 12h6l8-7v22l-8-7H4z" fill="#e67700"/><path d="M22 11c3 3 3 7 0 10M25 8c5 5 5 11 0 16" fill="none" stroke="#e67700" stroke-width="2.4" stroke-linecap="round"/></svg>`;
const SOUND_ON = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 12h6l8-7v22l-8-7H4z" fill="#2f9e44"/><path d="M22 11c3 3 3 7 0 10" fill="none" stroke="#2f9e44" stroke-width="2.4" stroke-linecap="round"/></svg>`;
const SOUND_OFF = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 12h6l8-7v22l-8-7H4z" fill="#868e96"/><path d="M22 12l8 8M30 12l-8 8" stroke="#e03131" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const HOME_SVG = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 15 L16 4 L29 15 H25 V28 H19 V20 H13 V28 H7 V15 Z"/></svg>`;

function title(): string {
  if (screen === "pop") return "Letter Pop";
  if (screen === "trace") return "Rainbow Trace";
  if (screen === "word") return "Build-a-Word";
  return "Sunny ABC";
}

function topbar(): string {
  const home =
    screen === "home"
      ? ""
      : `<button class="icon-btn home-btn" data-testid="home-button" aria-label="Home">${HOME_SVG}</button>`;
  return `<header class="topbar">
    ${home}
    <div class="brand">${title()}</div>
    <div class="sticker" data-testid="sticker-counter" aria-label="${save.stickers} stars">${starIcon()}<span data-testid="sticker-count">${save.stickers}</span></div>
    <button class="icon-btn" data-testid="sound-toggle" aria-label="Sound" aria-pressed="${save.sound}">${save.sound ? SOUND_ON : SOUND_OFF}</button>
  </header>`;
}

function homeView(): string {
  return `<section class="home" data-testid="home-screen">
    <button class="mode-card mode-pop" data-testid="mode-pop" aria-label="ABC Letter Pop">
      <span class="big">B</span><span class="label">ABC Letter Pop</span>
    </button>
    <button class="mode-card mode-trace" data-testid="mode-trace" aria-label="Rainbow Trace">
      <span class="big rainbow-text">A</span><span class="label">Rainbow Trace</span>
    </button>
    <button class="mode-card mode-word" data-testid="mode-word" aria-label="Build a Word">
      <span class="big">CAT</span><span class="label">Build-a-Word</span>
    </button>
  </section>`;
}

function popView(): string {
  const bubbles = popRound.choices
    .map(
      (c) =>
        `<button class="bubble" data-testid="letter-bubble" data-letter="${c.letter}" aria-label="Letter ${c.letter}">${c.letter}</button>`,
    )
    .join("");
  const pic = revealedIcon
    ? `<div class="reveal" data-testid="letter-reveal"><span class="pic">${iconSvg(revealedIcon)}</span><span class="caption">${caption}</span></div>`
    : `<div class="caption" data-testid="caption">${caption}</div>`;
  return `<section class="stage" data-testid="pop-screen">
    <div class="prompt">
      <div class="badge" data-testid="prompt-text">${popRound.prompt}</div>
      <button class="speaker" data-testid="speaker-button" aria-label="Repeat prompt">${SPEAKER_SVG}</button>
    </div>
    <div class="bubbles">${bubbles}</div>
    ${pic}
  </section>`;
}

function traceView(): string {
  const picks = TRACE_KEYS.map(
    (k) =>
      `<button class="pick" data-testid="trace-pick" data-key="${k}" aria-pressed="${k === traceKey}" aria-label="Trace ${k}">${k}</button>`,
  ).join("");
  return `<section class="stage trace-wrap" data-testid="trace-screen">
    <div class="prompt">
      <div class="badge" data-testid="prompt-text">Trace ${traceKey}!</div>
      <button class="speaker" data-testid="speaker-button" aria-label="Repeat prompt">${SPEAKER_SVG}</button>
    </div>
    <div class="trace-row">
      <button class="nav-btn" data-testid="trace-prev" aria-label="Previous">‹</button>
      <canvas id="trace" data-testid="trace-canvas"></canvas>
      <button class="nav-btn" data-testid="trace-next" aria-label="Next">›</button>
    </div>
    <div class="picker" data-testid="trace-picker">${picks}</div>
    <div class="caption" data-testid="caption">${caption}</div>
  </section>`;
}

function wordView(): string {
  const slots = wordRound.slots
    .map(
      (s, i) =>
        `<div class="slot ${s ? "filled" : ""}" data-testid="word-slot" data-index="${i}">${s ?? ""}</div>`,
    )
    .join("");
  const tiles = wordRound.tiles
    .map(
      (t) =>
        `<button class="tile ${t.used ? "used" : ""}" data-testid="letter-tile" data-id="${t.id}" data-letter="${t.letter}" aria-label="Letter ${t.letter}" ${t.used ? "disabled" : ""}>${t.letter}</button>`,
    )
    .join("");
  return `<section class="stage" data-testid="word-screen">
    <div class="prompt">
      <div class="badge" data-testid="prompt-text">Build the word!</div>
      <button class="speaker" data-testid="speaker-button" aria-label="Repeat prompt">${SPEAKER_SVG}</button>
    </div>
    <div class="word-stage">
      <div class="word-pic ${wordRound.complete ? "dance" : ""}" data-testid="word-picture" data-word="${wordRound.info.word}">${iconSvg(wordRound.info.icon)}</div>
      <div class="slots">${slots}</div>
      <div class="tiles">${tiles}</div>
      <div class="caption" data-testid="caption">${caption}</div>
    </div>
  </section>`;
}

function render(): void {
  stopTraceLoop();
  const body =
    screen === "home" ? homeView() : screen === "pop" ? popView() : screen === "trace" ? traceView() : wordView();
  app.innerHTML = topbar() + body;
  bind();
  if (screen === "trace") startTraceLoop();
}

function currentPrompt(): string {
  if (screen === "pop") return popRound.prompt;
  if (screen === "trace") return `Trace ${traceKey}!`;
  if (screen === "word") return `Can you build ${wordRound.info.word}?`;
  return "Sunny ABC! Pick a game!";
}

function bind(): void {
  app.querySelector("[data-testid=home-button]")?.addEventListener("click", () => {
    unlockAudio();
    sound.tap();
    screen = "home";
    locked = false;
    revealedIcon = "";
    speak("Sunny ABC! Pick a game!");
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
    if (cap && !revealedIcon) cap.textContent = text;
  });
  app.querySelector("[data-testid=mode-pop]")?.addEventListener("click", () => {
    unlockAudio();
    sound.pop();
    screen = "pop";
    locked = false;
    revealedIcon = "";
    popRound = makePopRound(rng);
    speak(popRound.prompt);
    render();
  });
  app.querySelector("[data-testid=mode-trace]")?.addEventListener("click", () => {
    unlockAudio();
    sound.pop();
    screen = "trace";
    resetTrace();
    speak(`Trace ${traceKey}!`);
    render();
  });
  app.querySelector("[data-testid=mode-word]")?.addEventListener("click", () => {
    unlockAudio();
    sound.pop();
    screen = "word";
    locked = false;
    wordRound = makeWordRound(rng);
    speak(`Can you build ${wordRound.info.word}?`);
    render();
  });

  app.querySelectorAll<HTMLButtonElement>("[data-testid=letter-bubble]").forEach((btn) => {
    btn.addEventListener("click", () => onBubble(btn));
  });
  app.querySelectorAll<HTMLButtonElement>("[data-testid=letter-tile]").forEach((btn) => {
    btn.addEventListener("click", () => onTile(btn));
  });
  app.querySelector("[data-testid=trace-prev]")?.addEventListener("click", () => changeTrace(-1));
  app.querySelector("[data-testid=trace-next]")?.addEventListener("click", () => changeTrace(1));
  app.querySelectorAll<HTMLButtonElement>("[data-testid=trace-pick]").forEach((btn) => {
    btn.addEventListener("click", () => {
      unlockAudio();
      traceKey = btn.dataset.key ?? "A";
      resetTrace();
      sound.tap();
      speak(`Trace ${traceKey}!`);
      render();
    });
  });
}

function onBubble(btn: HTMLButtonElement): void {
  if (locked) return;
  unlockAudio();
  const letter = btn.dataset.letter ?? "";
  const { round, result } = tapPop(popRound, letter);
  popRound = round;
  if (result.kind === "correct") {
    locked = true;
    award(1);
    sound.chime();
    revealedIcon = result.letter.icon;
    speak(result.speech);
    burst();
    render();
    bumpSticker();
    window.setTimeout(() => {
      popIndex += 1;
      popRound = makePopRound(rng, popRound.target.letter);
      locked = false;
      revealedIcon = "";
      speak(popRound.prompt);
      render();
    }, 2000);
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

function onTile(btn: HTMLButtonElement): void {
  if (locked) return;
  unlockAudio();
  const id = btn.dataset.id ?? "";
  const { round, result } = tapTile(wordRound, id);
  wordRound = round;
  if (result.kind === "placed") {
    sound.snap();
    award(1);
    if (result.complete) {
      locked = true;
      speak(result.wordSpeech ?? result.speech);
      speaker.then(result.wordSpeech ?? wordRound.info.word);
      sound.celebrate();
      burst();
      award(2);
    } else {
      speak(result.speech);
    }
    render();
    bumpSticker();
    if (result.complete) {
      window.setTimeout(() => {
        wordRound = makeWordRound(rng, wordRound.info.word);
        locked = false;
        speak(`Can you build ${wordRound.info.word}?`);
        render();
      }, 2400);
    }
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

function changeTrace(dir: 1 | -1): void {
  unlockAudio();
  traceKey = nextKey(traceKey, dir);
  resetTrace();
  sound.tap();
  speak(`Trace ${traceKey}!`);
  render();
}

function resetTrace(): void {
  drawn = [];
  tracing = false;
  traceDone = false;
}

interface Layout {
  side: number;
  ox: number;
  oy: number;
  w: number;
  h: number;
}

function layoutFor(canvas: HTMLCanvasElement): Layout {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const side = Math.min(w, h) * 0.82;
  return { side, ox: (w - side) / 2, oy: (h - side) / 2, w, h };
}

function toGlyph(canvas: HTMLCanvasElement, clientX: number, clientY: number): Pt {
  const rect = canvas.getBoundingClientRect();
  const lay = layoutFor(canvas);
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  return { x: ((x - lay.ox) / lay.side) * 100, y: ((y - lay.oy) / lay.side) * 100 };
}

function toScreen(lay: Layout, pt: Pt): Pt {
  return { x: lay.ox + (pt.x / 100) * lay.side, y: lay.oy + (pt.y / 100) * lay.side };
}

function startTraceLoop(): void {
  const canvas = app.querySelector<HTMLCanvasElement>("#trace");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const addPoint = (ev: PointerEvent, startStroke: boolean) => {
    const pt = toGlyph(canvas, ev.clientX, ev.clientY);
    if (startStroke || drawn.length === 0) drawn.push([pt]);
    else drawn[drawn.length - 1]!.push(pt);
    if (traceDone) return;
    const samples = sampleGlyph(glyphFor(traceKey), 3);
    const check = checkTrace(samples, drawn.flat());
    if (check.complete) {
      traceDone = true;
      award(2);
      sound.firework();
      speak(tracePraise(traceKey));
      burst();
      const cap = app.querySelector("[data-testid=caption]");
      if (cap) cap.textContent = caption;
      bumpSticker();
      const count = app.querySelector("[data-testid=sticker-count]");
      if (count) count.textContent = String(save.stickers);
    }
  };

  canvas.addEventListener("pointerdown", (ev) => {
    unlockAudio();
    tracing = true;
    canvas.setPointerCapture(ev.pointerId);
    addPoint(ev, true);
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (!tracing) return;
    addPoint(ev, false);
  });
  const end = () => {
    tracing = false;
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);

  const draw = () => {
    if (screen !== "trace" || !canvas.isConnected) return;
    const lay = layoutFor(canvas);
    ctx.clearRect(0, 0, lay.w, lay.h);
    const glyph = glyphFor(traceKey);
    const dots = sampleGlyph(glyph, 4.2);
    ctx.fillStyle = "#ffd8a8";
    for (const d of dots) {
      const s = toScreen(lay, d);
      ctx.beginPath();
      ctx.arc(s.x, s.y, Math.max(4, lay.side * 0.018), 0, Math.PI * 2);
      ctx.fill();
    }
    // start dots
    glyph.forEach((stroke, i) => {
      const s = toScreen(lay, stroke[0]!);
      ctx.fillStyle = "#69db7c";
      ctx.beginPath();
      ctx.arc(s.x, s.y, Math.max(7, lay.side * 0.028), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = `700 ${Math.max(12, lay.side * 0.045)}px Fredoka, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(i + 1), s.x, s.y + 1);
    });

    if (!traceDone) {
      guideT = (guideT + 0.006) % 1;
      const g = toScreen(lay, pointAlongGlyph(glyph, guideT));
      drawStar(ctx, g.x, g.y, Math.max(10, lay.side * 0.045), "#ffe066");
    }

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(10, lay.side * 0.055);
    let hueStep = 0;
    for (const stroke of drawn) {
      if (stroke.length === 1) {
        const a = toScreen(lay, stroke[0]!);
        ctx.fillStyle = `hsl(${(hueStep * 8) % 360} 90% 58%)`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 1; i < stroke.length; i++) {
        const a = toScreen(lay, stroke[i - 1]!);
        const b = toScreen(lay, stroke[i]!);
        hueStep += 1;
        ctx.strokeStyle = `hsl(${(hueStep * 8) % 360} 90% 58%)`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
    traceRaf = requestAnimationFrame(draw);
  };
  traceRaf = requestAnimationFrame(draw);
}

function stopTraceLoop(): void {
  if (traceRaf) cancelAnimationFrame(traceRaf);
  traceRaf = 0;
}

function bumpSticker(): void {
  app.querySelector(".sticker")?.classList.add("bump");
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
}
let particles: Particle[] = [];
let fxRunning = false;
const COLORS = ["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7", "#b197fc", "#ffa94d", "#ff8fab"];

function resizeFx(): void {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  fx.width = Math.floor(window.innerWidth * dpr);
  fx.height = Math.floor(window.innerHeight * dpr);
  fxCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function burst(): void {
  for (let i = 0; i < 46; i++) {
    particles.push({
      x: window.innerWidth * (0.2 + Math.random() * 0.6),
      y: window.innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 8,
      vy: -2 - Math.random() * 6,
      life: 1.15,
      color: COLORS[i % COLORS.length]!,
      size: 5 + Math.random() * 6,
    });
  }
  if (fxRunning) return;
  fxRunning = true;
  const step = () => {
    if (!fxCtx) return;
    fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles = particles.filter((p) => p.life > 0);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12;
      p.life -= 0.016;
      fxCtx.globalAlpha = Math.max(0, p.life);
      fxCtx.fillStyle = p.color;
      drawStar(fxCtx, p.x, p.y, p.size, p.color);
    }
    fxCtx.globalAlpha = 1;
    if (particles.length) requestAnimationFrame(step);
    else fxRunning = false;
  };
  requestAnimationFrame(step);
}

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  ctx.fillStyle = color;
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
});
resizeFx();
render();

declare global {
  interface Window {
    __sunnyAbc?: {
      screen: () => Screen;
      stickers: () => number;
      popTarget: () => string;
      word: () => string;
      traceKey: () => string;
      traceDone: () => boolean;
    };
  }
}
window.__sunnyAbc = {
  screen: () => screen,
  stickers: () => save.stickers,
  popTarget: () => popRound.target.letter,
  word: () => wordRound.info.word,
  traceKey: () => traceKey,
  traceDone: () => traceDone,
};
