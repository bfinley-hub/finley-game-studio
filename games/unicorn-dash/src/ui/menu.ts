import { levels, type Race } from "../engine/race";
import {
  accessories,
  openLevel,
  unlocked,
  type Save,
  type Accessory,
} from "../engine/save";
import { styles, GAME_TITLE, type UnicornStyleId } from "../data/config";
import { unicorn } from "../render/unicorn";
import { gradient, shine, path } from "../render/art";
export const get = (id: string) => document.getElementById(id)!;
export function logo() {
  document.title = GAME_TITLE;
  document.querySelector("h1")!.ariaLabel = GAME_TITLE;
  const c = (get("logo") as HTMLCanvasElement).getContext("2d")!;
  c.save();
  c.scale(2, 2);
  c.translate(380, 0);
  c.textAlign = "center";
  c.lineJoin = "round";
  const [first, ...rest] = GAME_TITLE.split(" ");
  const colors = [
    "#ff417c",
    "#ff862c",
    "#ffcb19",
    "#45dd72",
    "#21cafa",
    "#6084ff",
    "#e267ff",
  ];
  function line(
    word: string,
    size: number,
    y: number,
    arc: number,
    multi: boolean,
  ) {
    c.font = "700 " + size + "px Fredoka";
    const widths = [...word].map((ch) =>
      ch === " " ? 29 : c.measureText(ch).width - 3,
    );
    const half = widths.reduce((a, b) => a + b) / 2;
    for (let layer = 0; layer < 6; layer++) {
      let x = -half;
      widths.forEach((w, i) => {
        x += w / 2;
        c.save();
        c.translate(x, y + arc * (x / half) ** 2 + [10, 6, 4, 0, 0, 0][layer]);
        c.rotate((2 * arc * x) / half ** 2);
        c.strokeStyle = [
          "#40167d",
          "#7a30b3",
          "#50178c",
          "#fff",
          "#552091",
          "#552091",
        ][layer];
        c.lineWidth = [23, 20, 23, 15, multi ? 0.1 : 6, 2][layer];
        if (layer < 5) c.strokeText(word[i], 0, 0);
        else {
          c.fillStyle = multi
            ? gradient(c, -size * 0.68, 0, colors[i], colors[i], colors[i])
            : gradient(c, -70, 4, "#fff", "#fff", "#deeaff");
          c.fillText(word[i], 0, 0);
        }
        c.restore();
        x += w / 2;
      });
    }
  }
  line(rest.join(" "), 94, 195, 8, false);
  line(first, 136, 103, 21, true);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * 317, 83);
    c.rotate(side * 0.33);
    path(
      c,
      "M0 -30L10 -10L32 -7L16 8L20 30L0 20L-20 30L-16 8L-32 -7L-10 -10Z",
      gradient(c, -27, 26, "#fff996", "#ffcf24", "#ff9525"),
      "white",
      5,
    );
    shine(c, -6, -7, 10);
    shine(c, side * 30, -51, 12, "#ffec69");
    shine(c, side * 41, 23, 18);
    c.restore();
  }
  c.restore();
}
export function previews(select: (id: UnicornStyleId) => void) {
  const cards = (Object.keys(styles) as UnicornStyleId[]).map((id) => {
    const b = document.createElement("button");
    b.id = id;
    b.dataset.testid = "style-" + id;
    b.innerHTML =
      '<canvas width="440" height="320"></canvas><span>' +
      styles[id].name +
      "</span>";
    get("styles").append(b);
    b.onclick = () => select(id);
    const c = b.querySelector("canvas")!.getContext("2d")!;
    c.translate(258, 307);
    c.scale(1.77, 1.77);
    return { c, id };
  });
  return (t: number, accessory: Accessory) =>
    cards.forEach(({ c, id }, i) => {
      c.clearRect(-160, -180, 290, 210);
      unicorn(c, styles[id], t + i, "prance", false, accessory);
    });
}

export function choices(
  s: Save,
  play: (id: number) => void,
  refresh: () => void,
) {
  const races = get("levels"),
    closet = get("closet");
  races.replaceChildren();
  closet.replaceChildren();
  for (const level of levels) {
    const b = document.createElement("button");
    b.dataset.testid = "level-" + level.id;
    b.disabled = !openLevel(s, level.id);
    const best = s.records[s.mode][level.id];
    const stars = best?.stars ?? 0;
    b.innerHTML = `<span>${b.disabled ? "🔒" : level.icon} Race ${level.id}</span><small>${level.name}</small><b>${"★".repeat(stars)}${"☆".repeat(3 - stars)} ${best ? ["", "🥇", "🥈", "🥉"][best.place] : ""}</b>`;
    b.onclick = () => play(level.id);
    races.append(b);
  }
  for (const a of accessories) {
    const b = document.createElement("button");
    b.dataset.testid = "cosmetic-" + a.id;
    b.disabled = !unlocked(s, a.id);
    b.ariaPressed = String(s.accessory === a.id);
    b.innerHTML = `<span>${a.icon} ${a.name}</span>${b.disabled ? "<small>🧚 " + s.totalFairiesCaught + " / " + a.cost + "</small>" : ""}`;
    b.onclick = () => {
      s.accessory = a.id;
      refresh();
    };
    closet.append(b);
  }
}
export function podium(
  race: Race,
  accessory: Accessory,
  play: (id: number) => void,
  home: () => void,
) {
  const result = race.result!,
    id = race.level.id;
  const panel = get("result");
  panel.innerHTML = `<div class="podium" data-testid="podium"><div>Race ${id} Complete!</div>
 <strong>${["", "1ST PLACE! 🏆", "2ND PLACE! 🥈", "3RD PLACE! 🥉"][result.place]}</strong>
 <div class="medals">${"★".repeat(result.stars)}${"☆".repeat(3 - result.stars)}</div>
 <div class="stand"></div>
 <button class="play" data-testid="next-race" id="next">${id === 4 ? "PLAY ENDLESS" : "NEXT RACE"} ▶</button>
 <section><button id="replay" data-testid="replay">REPLAY</button><button id="back" data-testid="levels">Levels</button></section></div>`;
  const order = race.rivals.map((o) => o.id);
  order.splice(result.place - 1, 0, race.player);
  for (const i of [1, 0, 2]) {
    const step = document.createElement("div");
    step.textContent =
      i + 1 + " " + (order[i] === race.player ? "YOU" : styles[order[i]].name);
    step.style.background = styles[order[i]].shade;
    const horse = document.createElement("canvas");
    horse.width = 240;
    horse.height = 175;
    const ctx = horse.getContext("2d")!;
    ctx.translate(136, 171);
    unicorn(
      ctx,
      styles[order[i]],
      0.3,
      "prance",
      false,
      order[i] === race.player ? accessory : "none",
    );
    step.append(horse);
    panel.querySelector(".stand")!.append(step);
  }
  get("next").onclick = () => play(id === 4 ? 0 : id + 1);
  get("replay").onclick = () => play(id);
  get("back").onclick = home;
}
