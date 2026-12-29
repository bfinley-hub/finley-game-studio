export const ink = "#14132e",
  gold = "#ffcf48";
export function brush(c: CanvasRenderingContext2D) {
  function rect(
    color: string,
    x: number,
    y: number,
    w: number,
    h: number,
    r = 0,
  ) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function oval(color: string, x: number, y: number, w: number, h = w) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fill();
  }
  function poly(color: string, ...pts: number[]) {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.fill();
  }
  function label(
    s: string,
    x: number,
    y: number,
    size: number,
    color = ink,
    max = 900,
    outline = 0,
  ) {
    c.font = "bold " + size + 'px "Space Grotesk Variable", sans-serif';
    c.textAlign = "center";
    c.textBaseline = "middle";
    if (outline) {
      c.strokeStyle = ink;
      c.lineWidth = outline;
      c.lineJoin = "round";
      c.strokeText(s, x, y, max);
    }
    c.fillStyle = color;
    c.fillText(s, x, y, max);
  }
  return { rect, oval, poly, label };
}
// Paint the static scenery once per resolution, including the perspective floor.
export function office(c: CanvasRenderingContext2D, t: number) {
  const { rect, oval, poly, label } = brush(c);
  const walls = ["#9dbcb8", "#8892ad", "#92cada", "#773b34", "#231c50"];
  rect(walls[t], 0, 0, 900, 440);
  const floor = ["#c4d9cf", "#626783", "#516583", "#64312d", "#292347"][t];
  rect(floor, 0, 299, 900, 141);
  for (let i = -8; i < 9; i++) {
    const x = 450 + i * 68;
    poly(
      "#18153930",
      x,
      299,
      x + 2,
      299,
      450 + i * 130 + 3,
      440,
      450 + i * 130,
      440,
    );
  }
  for (const y of [315, 343, 387]) rect("#14153433", 0, y, 900, 3);
  rect(ink, 0, 288, 900, 12);
  if (t < 2) {
    rect("#435872", 0, 0, 900, 43);
    for (let x = 20; x < 900; x += 300) {
      poly("#c5e6eb", x, 27, x + 35, 8, x + 208, 8, x + 240, 27);
      rect("#ffffe8", x, 27, 240, 7);
      poly("#ffffdb19", x, 34, x + 240, 34, x + 300, 288, x - 60, 288);
    }
  }
  if (t === 0) {
    rect("#628c92", 0, 211, 900, 77);
    for (let x = 8; x < 302; x += 60) {
      rect("#32435b", x, 84, 60, 217);
      rect("#597d88", x + 3, 88, 53, 203);
      rect("#81a5a3", x + 3, 88, 5, 203);
      for (let j = 0; j < 4; j++) rect("#344661", x + 14, 106 + j * 7, 29, 3);
      rect(ink, x + 43, 177, 6, 22);
    }
    rect("#472941", 671, 64, 211, 244, 9);
    rect("#c24a59", 679, 69, 196, 226, 6);
    rect(ink, 688, 83, 136, 171);
    rect("#ffe699", 837, 109, 24, 43, 4);
    for (let i = 0; i < 16; i++) {
      const x = 700 + (i % 4) * 31,
        y = 90 + Math.floor(i / 4) * 40;
      rect(
        [gold, "#23b3c9", "#f6646b", "#65d098"][(i + Math.floor(i / 4)) % 4],
        x,
        y,
        19,
        29,
        4,
      );
      rect("#ffffff99", x + 3, y + 3, 4, 18);
      rect("#94aec6", x - 9, y + 30, 32, 5);
    }
    rect("#263c50", 348, 68, 204, 111, 4);
    rect("#fff6df", 354, 74, 192, 99);
    label("DAYS SINCE LAST", 450, 91, 20);
    label("INCIDENT:", 450, 124, 23);
    label("0", 450, 155, 36, "#d72c49");
    oval("#61bad6", 426, 364, 85, 13);
    oval("#76d0e6", 380, 379, 42, 8);
    oval("#61bad6", 317, 367, 13, 5);
    poly("#ab662b", 477, 319, 548, 336, 535, 379, 460, 368);
    poly(gold, 477, 319, 546, 336, 532, 372, 460, 362);
    oval("#ffe772", 465, 342, 14, 26);
    oval("#856035", 465, 342, 9, 19);
    poly("#865333", 523, 360, 598, 233, 604, 236, 530, 362);
    for (let i = 0; i < 9; i++)
      rect("#fff1d2", 500 + i * 5, 354, 4, 17 + (i % 4) * 4);
  } else if (t === 1) {
    c.save();
    c.translate(450, 108);
    c.rotate(-0.1);
    rect("#35304d", -115, -54, 230, 112);
    rect("#ffb994", -110, -49, 220, 102);
    label("HANG IN THERE", 0, -27, 24);
    rect(ink, -65, -4, 130, 4);
    oval("#ba643a", 0, 23, 20);
    poly("#ba643a", -20, 20, -20, 4, 0, 17, 20, 4, 20, 20);
    label("• ᴥ •", 0, 24, 17, "white");
    c.restore();
    for (let j = 0; j < 2; j++)
      for (let x = -j * 90; x < 900; x += 182) {
        const y = 141 + j * 80;
        rect("#59617c", x, y, 180, 83);
        rect("#b1b5c2", x, y, 176, 6);
        rect("#9199ab", x, y, 9, 83);
        rect(ink, x + 27, y + 12, 85, 55, 6);
        rect("#78ebff", x + 32, y + 17, 75, 45);
        for (let k = 0; k < 4; k++)
          rect("#2993b4", x + 37, y + 23 + k * 8, 55 - (k % 2) * 28, 3);
        oval(ink, x + 140, y + 40, 22);
        oval("#59617c", x + 140, y + 43, 17);
        rect("#59617c", x + 128, y + 50, 24, 20);
        rect("#282741", x + 118, y + 39, 9, 21, 4);
        rect("#282741", x + 153, y + 39, 9, 21, 4);
        rect("#c1c7cf", x, y + 68, 180, 10);
      }
  } else {
    if (t === 3) {
      for (let x = 0; x < 900; x += 62) {
        rect("#482033", x, 0, 5, 290);
        rect("#a7583a", x + 6, 0, 3, 290);
      }
      rect("#301f31", 58, 8, 784, 253);
      rect("#8cd7f7", 70, 18, 760, 230);
      oval("#fff6a3", 610, 73, 43);
      for (let i = 0; i < 14; i++)
        oval("#298571", 98 + i * 54, 166, 28, 28 + (i % 3) * 10);
      rect("#7fc65a", 70, 165, 760, 83);
      oval("#bef06c", 450, 204, 164, 32);
      oval("#335748", 450, 206, 11, 4);
      rect("white", 447, 110, 5, 96);
      poly("#fa4158", 451, 108, 501, 126, 451, 140);
      rect("#341e29", 18, 247, 100, 46);
      rect(gold, 29, 229, 78, 18);
      poly(gold, 83, 108, 91, 111, 60, 222, 50, 222);
      rect(gold, 35, 213, 64, 16, 6);
      rect("#fffab9", 38, 215, 54, 4);
    } else {
      for (let i = 0; i < 24; i++) {
        const y = 65 + ((i * 73) % 139),
          x = i * 39;
        rect(t === 4 ? "#101432" : "#578dac", x, y, 38, 295 - y);
        for (let k = 0; k < 3; k++)
          for (let j = y + 7; j < 280; j += 13)
            if ((k + j) % 4)
              rect(
                t === 4
                  ? ["#829fff", "#ffc976", "#e990f9"][(k + j) % 3]
                  : "#95d8e2",
                x + 5 + 10 * k,
                j,
                6,
                6,
              );
      }
    }
    for (let x = 150; x < 900; x += 200) {
      rect("#20223c", x, 0, 11, 288);
      poly("#ffffff20", x + 11, 0, x + 74, 0, x + 11, 176);
    }
    if (t === 2) {
      rect("#36425a", 294, 44, 312, 162);
      rect("#ebfff9", 300, 50, 300, 150);
      c.save();
      c.translate(450, 105);
      c.rotate(-0.1);
      label("SYNERGY → KPI → ???", 0, 0, 25, "#214691");
      label("↗   ↘   ↖   ↓   ↙", 0, 33, 32, "#d43149");
      label("???    →    $$$", -5, 64, 23, "#167b65");
      c.restore();
      for (let x = 40; x < 900; x += 130) rect("#303253", x, 219, 88, 86, 17);
      poly("#924d36", 175, 251, 725, 251, 900, 318, 0, 318);
      rect("#482338", 0, 318, 900, 20);
      rect("#ffd18c", 0, 314, 900, 5);
      for (let x = 130; x < 820; x += 143) {
        rect("white", x, 241, 19, 29);
        rect("#a35d4b", x, 250, 19, 13);
      }
    } else if (t === 4) {
      rect("#754025", 299, 268, 302, 36);
      rect(gold, 291, 262, 318, 10);
      for (const x of [355, 386, 498, 526])
        poly("#df8219", x, 177, x + 28, 175, x + 12, 264, x - 7, 264);
      oval("#e89919", 436, 166, 111, 59);
      oval(gold, 439, 155, 110, 53);
      oval("#fff69c", 421, 121, 46, 9);
      poly(
        "#ec9b1d",
        361,
        131,
        308,
        112,
        318,
        187,
        295,
        219,
        311,
        176,
        300,
        97,
        364,
        117,
      );
      oval("#ffa715", 527, 155, 54, 57);
      for (const d of [-1, 1])
        poly(
          "#ffec98",
          527 + d * 26,
          127,
          527 + d * 76,
          107,
          527 + d * 83,
          66,
          527 + d * 57,
          94,
          527 + d * 16,
          102,
        );
      oval("#ffe389", 528, 187, 42, 24);
      for (const x of [511, 545]) {
        oval("#883e27", x, 184, 7);
        oval(ink, x, 144, 5);
      }
      oval(gold, 528, 207, 15);
      oval("#bd7026", 528, 207, 9);
    }
  }
}
