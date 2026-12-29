import { types, type Disc } from "../data/config";
import { status } from "../data/officeFloor";
import type { Game } from "../engine/game";
import {
  hitTest,
  milestoneTarget,
  nearby,
  setWalkTarget,
  stepOffice,
  type OfficeWorld,
  type Station,
} from "../engine/officeWorld";
import { brush, ink, gold } from "./office";
import { colors, scenery } from "./officeScenery";

const starters = new Image(),
  foes = new Image();
starters.src = "./starters.png";
foes.src = "./foes.png";
let background: HTMLCanvasElement | undefined;
const clamp = (n: number, max: number) =>
  max < 0 ? max / 2 : Math.max(0, Math.min(n, max));
export function mountOffice(
  canvas: HTMLCanvasElement,
  g: Game,
  w: OfficeWorld,
  paused: () => boolean,
  interact: (s: Station) => void,
  dismiss: () => void,
) {
  const c = canvas.getContext("2d")!,
    { rect, oval, poly, label } = brush(c);
  const keys = new Set<string>(),
    events = new AbortController(),
    options = { signal: events.signal };
  let width = 0,
    height = 0,
    dpr = 1,
    baseScale = 1,
    scale = 1,
    left = 0,
    top = 0,
    frame = 0,
    last = performance.now(),
    hover: Station | undefined;
  let ripple: { x: number; y: number; t: number } | undefined;
  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    baseScale = Math.min(width / 1200, height / 760);
    scale =
      baseScale < 0.73 ? Math.max(0.93, height / 760, width / 1200) : baseScale;
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  function walk(x: number, y: number, s?: Station) {
    dismiss();
    canvas.focus({ preventScroll: true });
    setWalkTarget(w, x, y, s);
    ripple = { x, y, t: w.time };
  }
  function point(e: PointerEvent) {
    const b = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - b.left) / scale + left,
      y: (e.clientY - b.top) / scale + top,
    };
  }
  function pick(x: number, y: number) {
    const beacon = milestoneTarget(g, w);
    if (
      beacon &&
      Math.abs(x - beacon.x) < 90 &&
      y > beacon.y - 140 &&
      y < beacon.y - 90
    )
      return beacon;
    return hitTest(w, x, y);
  }
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    const { x, y } = point(e);
    walk(x, y, pick(x, y));
  };
  canvas.onpointermove = (e) => {
    const { x, y } = point(e);
    hover = pick(x, y);
    canvas.style.cursor = hover ? "pointer" : "crosshair";
  };
  canvas.onpointerleave = () => (hover = undefined);
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || paused()) return;
      const key = e.key.toLowerCase();
      if (
        [
          "w",
          "a",
          "s",
          "d",
          "arrowup",
          "arrowleft",
          "arrowdown",
          "arrowright",
        ].includes(key)
      ) {
        keys.add(key);
        e.preventDefault();
        canvas.focus();
      } else if (
        ["e", " ", "enter"].includes(key) &&
        !(e.target as Element).closest("button,a")
      ) {
        e.preventDefault();
        const s = nearby(w);
        if (s && !e.repeat) {
          w.path = [];
          w.target = undefined;
          interact(s);
        }
      }
    },
    options,
  );
  window.addEventListener(
    "keyup",
    (e) => keys.delete(e.key.toLowerCase()),
    options,
  );
  window.addEventListener("blur", () => keys.clear(), options);
  const pressed = (k: string, a: string) =>
    Number(keys.has(k) || keys.has("arrow" + a));
  function ring(x: number, y: number, size: number, color: string) {
    c.beginPath();
    c.ellipse(x, y, size, size * 0.52, 0, 0, Math.PI * 2);
    c.strokeStyle = color;
    c.lineWidth = 3;
    c.stroke();
  }
  function person(
    x: number,
    y: number,
    d: Disc,
    index: number | undefined,
    stride: number,
    highlight: boolean,
  ) {
    const you = index === undefined,
      color = you ? gold : colors[d];
    oval("#15213a55", x, y + 1, 26, 10);
    if (highlight || you) ring(x, y, 30, you ? gold : "#fcffee");
    const dy = 2 * Math.sin(w.time * 3 + x * 0.02);
    for (const sign of [-1, 1]) {
      const foot = sign * Math.sin(stride) * 4;
      rect(ink, x + sign * 8 - 6, y - 14 + foot, 12, 17, 3);
      rect("#5c6681", x + sign * 8 - 4, y - 11 + foot, 8, 8);
    }
    rect(ink, x - 18, y - 30 + dy, 36, 22, 5);
    rect(color, x - 15, y - 29 + dy, 30, 17, 4);
    rect(ink, x - 3, y - 21 + dy, 6, 9);
    const cy = y - 42 + dy,
      n = index ?? types.indexOf(d),
      img = you ? starters : foes,
      cols = you ? 2 : 4;
    oval(ink, x, cy, 26);
    oval(color, x, cy, 24);
    if (img.naturalWidth) {
      const z = img.naturalWidth / cols;
      c.save();
      c.beginPath();
      c.arc(x, cy, 21, 0, 2 * Math.PI);
      c.clip();
      c.drawImage(
        img,
        z * ((n % cols) + 0.06),
        z * (Math.floor(n / cols) + 0.03),
        z * 0.88,
        z * 0.88,
        x - 22,
        cy - 22,
        44,
        44,
      );
      c.restore();
    }
    if (you) {
      rect(ink, x - 24, y - 96 + dy, 48, 23, 6);
      label("YOU", x, y - 84 + dy, 15, gold);
      poly(gold, x - 7, y - 73 + dy, x + 7, y - 73 + dy, x, y - 66 + dy);
    }
  }
  function bubble(msg: string, x: number, y: number, beacon = false) {
    const width = msg.length * 7.6 + 24,
      fill = beacon ? gold : "#fffef6";
    rect(ink, x - width / 2 - 2, y - 15, width + 4, 31, 8);
    rect(fill, x - width / 2, y - 13, width, 27, 6);
    poly(ink, x - 10, y + 14, x + 10, y + 14, x, y + 24);
    poly(fill, x - 8, y + 12, x + 8, y + 12, x, y + 21);
    label(msg, x, y, 14, ink, width - 10);
  }
  function draw(now: number) {
    const dt = Math.min(0.06, (now - last) / 1000);
    last = now;
    if (paused()) keys.clear();
    else {
      const s = stepOffice(
        w,
        dt,
        pressed("d", "right") - pressed("a", "left"),
        pressed("s", "down") - pressed("w", "up"),
      );
      if (s) interact(s);
    }
    const p = w.player,
      t = w.time,
      beacon = milestoneTarget(g, w),
      near = nearby(w);
    // Pull back slightly while walking so the next doorway stays visible.
    if (baseScale < 0.73) {
      const fit = Math.max(0.93, height / 760, width / 1200);
      const zoom = fit * (w.stride ? 1 : 1.06);
      scale += (zoom - scale) * (1 - Math.exp(-dt * 7));
    }
    left = clamp(p.x - width / scale / 2, 1200 - width / scale);
    top = clamp(p.y - height / scale / 2, 760 - height / scale);
    const k = scale * dpr;
    c.setTransform(k, 0, 0, k, -left * k, -top * k);
    c.clearRect(left, top, width / scale, height / scale);
    c.drawImage((background ??= scenery()), 0, 0, 1200, 760);
    const heat = g.heat >= 60 ? "#ff544f" : "#ffb346";
    rect(ink, 927, 233, 99, 27, 5);
    label("HR " + g.heat + "%", 986, 247, 14, heat);
    c.shadowBlur = 12;
    c.shadowColor = heat;
    oval(heat, 943, 246, 7 + Math.sin(t * 4));
    c.shadowBlur = 0;
    if (ripple && t - ripple.t < 0.85) {
      c.globalAlpha = 1 - (t - ripple.t) / 0.85;
      ring(ripple.x, ripple.y, 7 + 40 * (t - ripple.t), "white");
      c.globalAlpha = 1;
    }
    for (const [i, s] of w.stations.entries()) {
      const { id, x, y } = s,
        highlight = id === hover?.id || s === near || w.target === s;
      if (id === "desk") {
        ring(x, y, 30, highlight ? "white" : gold);
        rect(ink, x - 55, y - 92, 110, 49, 7);
        label("Your Desk", x, y - 77, 17, "white");
        label("SHOP", x, y - 56, 14, gold);
        poly(gold, x - 10, y - 35, x + 10, y - 35, x, y - 22);
        continue;
      }
      const npc = g.coworkers.find((o) => o.id === id),
        name = npc?.name ?? "HR Brenda",
        d = npc?.type ?? "C";
      const objective = beacon?.id === id;
      if (objective) ring(x, y, 38 + 5 * Math.sin(t * 5), gold);
      person(
        x,
        y,
        d,
        npc?.spriteIndex ?? 15,
        id === "marcus" || id === "trevor" ? t * 6 : 0,
        highlight,
      );
      const a = Math.max(44, name.length * 4.2 + 19);
      rect(ink, x - a, y - 100, a * 2, 29, 7);
      rect(colors[d], x - a + 4, y - 96, 20, 20, 6);
      label(d, x - a + 14, y - 85, 15);
      label(name, x + 11, y - 85, 16, "white", a * 2 - 30);
      if (npc) {
        const state = status(npc.relationship),
          color = {
            ally: "#148259",
            neutral: "#465b76",
            suspicious: "#a85b06",
            vendetta: "#ac2946",
          }[state];
        rect(color, x - 37, y + 10, 74, 19, 7);
        label(
          state === "vendetta"
            ? "☠ Vendetta"
            : state[0].toUpperCase() + state.slice(1),
          x,
          y + 20,
          12,
          "white",
          68,
        );
      }
      if (objective)
        bubble(beacon.label, x, y - 129 + Math.sin(t * 4) * 3, true);
      else if (
        !objective &&
        !(beacon?.id === "brenda" && id === "vance") &&
        Math.floor(t / 5 + 4) % w.stations.length === i &&
        t % 5 < 3
      )
        bubble(s.quip, x, y - 125 + Math.sin(t * 2) * 2);
    }
    person(p.x, p.y, g.type, undefined, w.stride, false);
    if (near && !paused() && !w.stride && width >= 760) {
      const y = p.y > 681 ? p.y - 119 : p.y + 31;
      rect(ink, p.x - 43, y - 12, 86, 24, 6);
      label(near.id === "desk" ? "E · Shop" : "E · Talk", p.x, y, 14, gold);
    }
    frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
  return {
    stop() {
      events.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
    },
    milestone() {
      const s = milestoneTarget(g, w);
      if (s) walk(s.x, s.y, s);
    },
  };
}
