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
  return (t: number) =>
    cards.forEach(({ c, id }, i) => {
      c.clearRect(-160, -180, 290, 210);
      unicorn(c, styles[id], t + i, "prance", false);
    });
}
