import { doors, rooms, solids } from "../engine/officeWorld";
import { brush, ink, gold } from "./office";

export const colors = {
  D: "#ff797b",
  S: "#63e49d",
  I: "#ffda63",
  C: "#79baff",
};
export function scenery() {
  const canvas = document.createElement("canvas");
  canvas.width = 2400;
  canvas.height = 1520;
  const c = canvas.getContext("2d")!;
  c.scale(2, 2);
  const { rect: r, oval: o, poly, label } = brush(c);
  const navy = "#29354c",
    white = "#f6faf3",
    shadow = "#15233940";
  function block(
    x: number,
    y: number,
    w: number,
    h: number,
    top: string,
    front: string,
    depth = 6,
    round = 3,
  ) {
    r(shadow, x + 3, y + 5, w, h, round);
    r(navy, x, y, w, h, round);
    r(front, x + 2, y + 2, w - 4, h - 4, round);
    r(top, x + 2, y + 2, w - 4, h - 3 - depth, round);
    r("#ffffff65", x + 4, y + 2, w - 8, 2);
  }
  for (const [i, b] of rooms.entries()) {
    c.save();
    c.beginPath();
    c.rect(b.x, b.y, b.w, b.h);
    c.clip();
    c.translate(b.x, b.y);
    const wood = i === 2 || i === 4;
    const w = wood ? 122 : 36,
      h = wood ? 18 : 36;
    for (let row = 0; row * h < b.h; row++)
      for (let col = -1; col * w < b.w; col++) {
        const x = col * w + (wood ? (row * 43) % w : 0),
          y = row * h,
          k = (row + col + 2) % 2;
        const color = wood
          ? ["#e6ae78", "#ebb783", "#e8b07c", "#e3a675", "#eeb985"][
              (row * 3 + col + 5) % 5
            ]
          : i === 1
            ? ["#f7edd2", "#abd4cb"][k]
            : i === 0
              ? ["#91acbd", "#97b2c2"][k]
              : i === 3
                ? "#cae0e6"
                : "#ded4be";
        r(color, x, y, w, h);
        r("#23305520", x, y, w, 1);
        r("#ffffff32", x, y + 1, w, 1);
        r("#23305518", x, y, 1, h);
        if (i === 0)
          for (let j = 3; j < 36; j += 4)
            r(
              "#34587612",
              x + (k ? j : 0),
              y + (k ? 0 : j),
              k ? 1 : w,
              k ? h : 1,
            );
        if (wood) {
          r("#88442621", x + 14, y + 6, 63, 2);
          r("#fff3be42", x + 47, y + 13, 57, 1);
        }
      }
    c.restore();
  }
  // Woven runner and brass thresholds
  r("#285265", 561, 30, 118, 720);
  r("#367788", 566, 30, 108, 720);
  for (const x of [570, 668]) r("#f4d09a", x, 30, 2, 720);
  for (let y = 32; y < 746; y += 5) r("#143d5317", 572, y, 96, 2);
  for (let y = 108; y < 735; y += 106) {
    poly("#e5d7a94d", 620, y - 23, 643, y, 620, y + 23, 597, y);
    poly("#397887", 620, y - 19, 639, y, 620, y + 19, 601, y);
    poly("#ebd49a75", 620, y - 6, 626, y, 620, y + 6, 614, y);
  }
  for (const [x, y] of doors) {
    r("#645c5a", x - 8, y, 16, 102);
    r("#f2cf94", x - 6, y, 12, 102);
    r("#fff2c1", x - 5, y, 3, 102);
    for (const j of [6, 94]) o(navy, x, y + j, 2);
  }
  // Executive rug
  r("#884656", 909, 61, 238, 145, 6);
  r("#efbc7d", 915, 67, 226, 133, 4);
  r("#a65454", 917, 69, 222, 129, 3);
  function mug(x: number, y: number) {
    o(shadow, x + 1, y + 6, 8, 4);
    o(white, x + 7, y, 4);
    o(navy, x + 7, y, 2);
    r(white, x - 6, y, 12, 7, 2);
    o(white, x, y, 6, 5);
    o("#693d31", x, y, 4, 3);
  }
  function paper(x: number, y: number) {
    r("#7688a2", x + 2, y + 2, 20, 23);
    r(white, x, y, 20, 23);
    for (let j = 0; j < 4; j++)
      r("#8eaec0", x + 3, y + 4 + j * 4, 14 - (j % 2) * 5, 2);
  }
  function computer(x: number, y: number) {
    r(navy, x - 13, y + 15, 26, 5);
    r(navy, x - 4, y + 9, 8, 10);
    block(x - 26, y - 19, 52, 32, navy, ink, 4);
    r("#64e5ff", x - 22, y - 15, 44, 22);
    r("#2693c5", x - 20, y - 12, 40, 16);
    for (let i = 0; i < 3; i++)
      r(
        i === 0 ? white : "#7ee7fa",
        x - 17,
        y - 10 + i * 4,
        13 + (i % 2) * 10,
        2,
      );
    poly(
      "#ffffff44",
      x + 5,
      y - 15,
      x + 19,
      y - 15,
      x + 6,
      y + 7,
      x - 8,
      y + 7,
    );
    block(x - 21, y + 23, 42, 14, "#e4edea", "#9bafc3", 3, 2);
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 2; j++)
        r("#778aa0", x - 17 + i * 4, y + 26 + j * 3, 3, 2);
    o(navy, x + 30, y + 30, 5, 7);
    o(white, x + 30, y + 29, 4, 5);
  }
  for (const { x, y, w, h, kind } of solids) {
    c.save();
    c.translate(x, y);
    switch (kind) {
      case "wall":
      case "partition":
      case "glass": {
        const glass = kind === "glass",
          vertical = w < h;
        r("#16223c26", 3, 6, w + 3, h + 5);
        block(
          0,
          0,
          w,
          h,
          glass ? "#9be5ec" : kind === "partition" ? "#c1d5d8" : "#f2ead8",
          glass ? "#479eb9" : "#647a92",
          vertical ? 5 : 6,
          1,
        );
        if (vertical) r(glass ? "#448ea9" : "#8897a7", w - 5, 2, 3, h - 4);
        if (glass)
          for (let i = 12; i < (vertical ? h : w) - 10; i += 48) {
            if (vertical) {
              r(navy, 0, i, w, 3);
              poly(white, 2, i - 4, 10, i - 10, 10, i - 6, 2, i);
            } else {
              r(navy, i, 0, 3, h);
              poly(white, i + 4, 9, i + 11, 2, i + 16, 2, i + 9, 9);
            }
          }
        break;
      }
      case "desk":
      case "shop":
      case "executive":
      case "forms": {
        const big = kind === "executive";
        block(
          0,
          0,
          w,
          h,
          big ? "#b76a47" : "#f4c28b",
          big ? "#723748" : "#af704d",
          10,
        );
        r("#f8d59b", 4, h - 11, w - 8, 2);
        for (let i = 0; i < 3; i++) r("#8b452733", 7, h - 9 + i * 2, 25, 1);
        if (kind === "forms") {
          paper(18, 12);
          paper(60, 9);
          mug(116, 18);
        } else {
          computer(w / 2, big ? 19 : 9);
          mug(w - 17, 15);
          paper(8, 12);
          if (big) {
            block(131, 43, 43, 15, gold, "#ba6429", 3);
            label("BOSS", 152, 50, 9);
          }
        }
        break;
      }
      case "chair":
      case "leather": {
        const dark = kind === "leather";
        o(shadow, w / 2, h * 0.7, w * 0.6, h * 0.47);
        for (const a of [5, w - 5]) o(ink, a, h - 1, 4);
        block(3, 0, w - 6, h - 3, dark ? "#554659" : "#4e6b87", ink, 6, 7);
        block(2, h - 16, w - 4, 17, dark ? "#795664" : "#6991ad", navy, 6, 6);
        for (const a of [0, w - 6]) r(ink, a, 6, 6, 16, 3);
        break;
      }
      case "plant": {
        o(shadow, 20, 26, 22, 14);
        o(navy, 17, 19, 18);
        o("#df7b4e", 17, 18, 16);
        o("#ffe0ab", 17, 14, 17, 13);
        o("#593e36", 17, 14, 14, 10);
        c.translate(17, 8);
        for (let i = 0; i < 10; i++) {
          c.rotate(2.4);
          const l = i < 6 ? 27 : 18;
          poly("#174f4b", 0, 7, -9, -10, -4, -l, 6, -15, 7, -6);
          poly(i % 2 ? "#43ac6f" : "#78c867", 0, 4, -7, -10, -4, 3 - l, 4, -13);
          poly("#b6e981", 0, 1, -3, 6 - l, 1, -7);
        }
        break;
      }
      case "cooler":
        block(0, 0, w, h, white, "#889fbd", 9);
        r(navy, 8, 16, 30, 24);
        r("#5ccfff", 13, 15, 6, 8);
        r("#fc7771", 27, 15, 6, 8);
        block(6, -24, 34, 35, "#5cbafa", "#3476c2", 7, 9);
        r("#bef9ff", 11, -19, 5, 19, 2);
        r("#bdf5ff", 9, 0, 28, 2);
        break;
      case "counter":
        block(0, 0, w, h, "#fff1c5", "#ba8055", 15);
        for (let i = 8; i < 150; i += 50) r(navy, i, h - 11, 20, 3);
        block(12, -11, 41, 46, "#475062", ink, 6);
        r(ink, 17, 1, 30, 25);
        o("#c1e5e9", 32, 16, 12, 10);
        o("#70352b", 32, 19, 10, 6);
        r("#fc5c50", 40, -6, 6, 4);
        mug(68, 20);
        block(87, 3, 65, 34, "#ffadc7", "#c66a86", 5);
        for (let i = 0; i < 4; i++) {
          const a = 98 + i * 14;
          o("#ad602c", a, 19, 7);
          o(i % 2 ? "#ec6e9c" : "#814331", a, 17, 7);
          o("#ffd9ba", a, 17, 2);
          r(white, a - 4, 13, 3, 2);
        }
        break;
      case "lunch":
        o(navy, 39, 40, 39, 37);
        o("#c6945a", 39, 37, 37, 36);
        o("#fff0c8", 39, 34, 37, 33);
        mug(21, 27);
        mug(55, 44);
        break;
      case "table":
        block(0, 0, w, h, "#904539", "#582f3b", 10, 20);
        r("#e1a369", 10, 8, w - 20, h - 27, 14);
        r("#ae5742", 12, 10, w - 24, h - 31, 13);
        for (const a of [27, 109, 191]) {
          paper(a, 19);
          mug(a + 22, 48);
        }
        break;
      case "board":
        block(0, 0, w, h, white, "#8294a8", 6);
        for (const [i, d] of Object.keys(colors).entries()) {
          const a = (i * Math.PI) / 2;
          c.beginPath();
          c.moveTo(32, 23);
          c.arc(32, 23, 19, a, a + Math.PI / 2);
          c.fillStyle = colors[d as keyof typeof colors];
          c.fill();
          label(
            d,
            32 + 11 * Math.cos(a + 0.78),
            23 + 11 * Math.sin(a + 0.78),
            10,
          );
        }
        label("DiSC", 91, 15, 16);
        label("D → S → I → C", 94, 32, 11);
        break;
      case "files":
        for (let i = 0; i < 3; i++) {
          block(i * 46, 0, 46, h, "#b6ceda", "#849db5", 46);
          for (let j = 0; j < 2; j++) {
            const z = 19 + j * 21;
            r(navy, i * 46 + 4, z, 38, 19);
            r("#bccbd2", i * 46 + 5, z + 1, 36, 17);
            r(white, i * 46 + 15, z + 3, 16, 6);
            r(navy, i * 46 + 13, z + 11, 20, 3);
          }
        }
        break;
    }
    c.restore();
  }
  for (const start of [52, 334, 785, 1032]) {
    block(start, 1, 114, 30, "#8dcde2", "#5f7d97", 5);
    for (let i = 0; i < 10; i++)
      r(
        "#5996bc",
        start + 6 + i * 10,
        20 - ((i * 7) % 15),
        8,
        5 + ((i * 7) % 15),
      );
    for (const a of [38, 76]) r(navy, start + a, 1, 3, 25);
    r(white, start + 3, 24, 108, 3);
  }
  block(931, 272, 68, 67, white, "#778faa", 6);
  label("SAFETY", 965, 285, 12);
  r("#309574", 958, 296, 14, 25);
  r("#309574", 952, 302, 26, 13);
  for (const [i, [x, y]] of [
    [265, 27],
    [264, 471],
    [954, 27],
    [834, 247],
    [835, 474],
    [620, 43],
  ].entries()) {
    const title = rooms[i].kind.toUpperCase(),
      w = title.length * 9 + 28;
    r(shadow, x - w / 2 + 2, y - 9, w, 27, 5);
    r(navy, x - w / 2, y - 14, w, 27, 5);
    label(title, x, y, 14, white);
    for (const a of [-1, 1]) o(gold, x + a * (w / 2 - 7), y, 1.6);
  }
  return canvas;
}
