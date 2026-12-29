import type { Hero } from "../data/classes";
type C = CanvasRenderingContext2D;
const palette: Record<string, string> = {
  k: "#141321",
  d: "#303046",
  s: "#555774",
  a: "#8795b3",
  b: "#bbcde2",
  w: "#f5f5db",
  y: "#ffd56a",
  o: "#bc712f",
  m: "#733737",
  r: "#bd2936",
  t: "#ff503e",
  f: "#ffb578",
  h: "#523228",
  l: "#a76538",
  g: "#215342",
  e: "#419554",
  n: "#95cf60",
  v: "#452974",
  p: "#8052c8",
  u: "#bb82ff",
  i: "#60efff",
  c: "#1687bd",
};
const heads: Record<string, string[]> = {
  Warrior: [
    "       rrrrttttt",
    "     rrttrrrrrrrtt",
    "    rrrrrmmmyyrrrrt",
    "   rrmm   oyyyo  rr",
    "   rm    asyybba  m",
    "   m   aabwybbbaa",
    "      abbwwybbbaas",
    "      abbbbybaaaas",
    "     oyoooyyyoooooo",
    "     sssskkykkkkkas",
    "     sasskkykwwkkbs",
    "      sassayabbabas",
    "      dasasyakakass",
    "       dsssyakakas",
    "        ddsyssass",
    "        mrrrroo",
  ],
  Ranger: [
    "               ny",
    "              nn",
    "      ggg    ne",
    "     geenneeneg",
    "    geenneeeeggg",
    "    gennneeegggg",
    "   gennneeenggggg",
    "   genneeennneggg",
    "  geeenggghhhnnegg",
    "  geeggkhhffhhgneg",
    " ggeegkfkhffkfgggg",
    " ggeggkfkhffkfggeg",
    " geeggghlllllhggeg",
    "  ggggenneeeggggg",
    "   gggggeeeegggg",
    "      gggooygg",
  ],
  Mage: [
    "      uuppp",
    "     upvvpppp",
    "    upv  vuppp",
    "    v    uppppv",
    "        upppppvv",
    "       upppppppvv",
    "      uppvvppppvv",
    "      oooyyyooooo",
    "    uuppoyiyopppp",
    "  uuppppppppppppppvv",
    " vvvvvvvvvvvvvvvvvvvv",
    "     bbskiikikkbb",
    "     abskkkkkkkba",
    "     abawbbwbwwba",
    "     saabwwbbwbba",
    "      sabbwbbwba",
  ],
  Villager: [
    "",
    "",
    "",
    "",
    "",
    "        hllllll",
    "      hllfffflll",
    "      hlllhhllllh",
    "     hllhhffffhlh",
    "     hlhffffffflh",
    "     hlffkkfffkkh",
    "     hlffkkfffkkh",
    "      hffffflffh",
    "       llfffffl",
    "        hlfflh",
    "        hhhhh",
  ],
};
const bodies: Record<Hero, string[]> = {
  Warrior: [
    "     aasrrrttrrrrraba",
    "    abbbayooooooabwwba",
    "   abwwbasabbbaasabbbas",
    "   sbbbaasaaybaassaaass",
    "   osssoasaoyoaasdosso",
    "    aaasdsaayoaasdassa",
    "    ssasdhhooyohhdsass",
    "   ssasddhhoyyohhddssa",
    "   ddssrraasddsaarrssd",
    "    ddrmaaasddsaaarmd",
    "   rmrmssssddddssssmr",
    "  rrrmdhhhhd  dhhhhdmr",
    "  mmmdabboad  dabboadm",
    "     dsssasd  dsssasd",
  ],
  Ranger: [
    "     ggenneeegggggge",
    "    eeegggnneeeggggen",
    "   gennellllnnngeeegg",
    "   gggehfloollllogeeg",
    "   llhlhffllloooohhhh",
    "   ohhhohlllfoooyhlll",
    "   hlhhlhhlffflhhhohh",
    "   lhhlgooyyoollhglhl",
    "   hhhgeehhhhlhhleglh",
    "    ggeeeellhlleeeeg",
    "   ggeeggghh  hhgeegg",
    "  gggehlllhh  hhllhhgg",
    "  gggdhoolhd  dhoohhgg",
    "     dhhhhd   dhhhhh",
  ],
  Mage: [
    "      pvaabwbbavvppp",
    "    uppvvabwwbavpupuv",
    "   upppvvvabbavvppuuv",
    "   upppvvvvyavvvvpppv",
    "   oyyovvppyyppvvoyyo",
    "   vppvvvppyyppvvvppv",
    "   vppvvoooyyooovvppv",
    "   oyyovvvviivvvvoyyo",
    "   hffvvpvpyypvpvvffh",
    "    vvvppvpyypvppvvv",
    "    vvpupvpyypvpuppv",
    "   vvpupvvpyypvvpuppv",
    "   vpppvvvpyypvvvpppv",
    "  oyyyyyyyyyyyyyyyyyyo",
  ],
};
function pixel(
  c: C,
  rows: string[],
  x: number,
  y: number,
  custom: Record<string, string> = {},
) {
  for (const outline of [true, false])
    rows.forEach((row, j) =>
      [...row].forEach((key, i) => {
        if (key === " ") return;
        c.fillStyle = outline ? palette.k : (custom[key] ?? palette[key]);
        c.fillRect(
          x + i - Number(outline),
          y + j - Number(outline),
          outline ? 3 : 1,
          outline ? 3 : 1,
        );
      }),
    );
}
const cache = new Map<string, HTMLCanvasElement>();
export function sprite(
  c: C,
  kind: string,
  x: number,
  y: number,
  scale: number,
  face = 1.57,
  walk = 0,
  flash = false,
) {
  const back = Math.sin(face) < -0.75,
    key = kind + (back ? "Back" : "Front");
  let texture = cache.get(key);
  if (!texture) {
    texture = document.createElement("canvas");
    texture.width = 36;
    texture.height = 34;
    const ctx = texture.getContext("2d")!;
    ctx.translate(3, 2);
    paint(ctx, kind, back);
    cache.set(key, texture);
  }

  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(Math.cos(face) < -0.3 ? -scale : scale, scale);
  c.translate(-12, -30 - Math.round(walk));
  if (flash) c.filter = "brightness(3)";
  c.drawImage(texture, -3, -2);
  c.restore();
}
function paint(c: C, kind: string, back: boolean) {
  if (kind === "Timber Wolf")
    pixel(
      c,
      [
        "                   s   s",
        " s                sas sa",
        "  as             sabaaas",
        "  sasaaaaaaaaaaaasaaaaaas",
        "   ssaaaaabaaaaaaskyaakay",
        "    saaaaaaaaabbbaawwwwbww",
        "    ssaasaaaaabbbbbaawww",
        "    ssas ssssssbabbabb",
        "    sas       ssassas",
        "   ss as       sa sa",
        "   bb bb       bb bb",
      ],
      0,
      19,
    );
  else if (kind === "Training Dummy")
    pixel(
      c,
      [
        "    yyyyy",
        "   yyooyyy",
        "   yokoyky",
        "    ooooo",
        "hhhhhhhhhhhhhh",
        "   rrryrrr",
        "   rrwwwrr",
        "   rwyoywr",
        "   rrwwwrr",
        "   rrrrrrr",
        "     hl",
        "     hl",
        "     hl",
        "    hhhh",
      ],
      5,
      16,
    );
  else if (kind === "Stone Golem")
    pixel(
      c,
      [
        "      aaaaaaa",
        "     abbaaaaas",
        "     ssiissiiis",
        "  aa  ssssssss aa",
        " abbaaaaaiaaaaaabaa",
        "abbbaasaiiiasaaabbba",
        "saasssasaiasssasaass",
        "aaasasaaaaaaasssaaas",
        "ssasssssssssssssaass",
        "asss aaas  aaas sssa",
        "ssss ssas  ssss ssss",
        "    aaas   aaas",
        "    ssss   ssss",
      ],
      2,
      17,
    );
  else {
    const hero: Hero =
      kind === "Warrior" ||
      kind.includes("Squire") ||
      kind.includes("Guard") ||
      kind.includes("Malakor")
        ? "Warrior"
        : kind === "Mage" || kind.includes("Rowan")
          ? "Mage"
          : "Ranger";
    const villager = /Borin|Mira|Bram|Bandit|Kobold/.test(kind);
    const tint: Record<string, string> = kind.includes("Malakor")
      ? { a: "#583677", b: "#925cb6", y: "#ff523d", w: "#ff5629" }
      : kind.includes("Guard")
        ? { r: "#422d53", a: "#d8c6a2", b: "#fff1c1" }
        : kind.includes("Rowan")
          ? { p: "#406290", v: "#213960", u: "#62b7cc" }
          : kind.includes("Mira")
            ? {
                h: "#632b23",
                l: "#ed7845",
                f: "#ffbe87",
                g: "#803255",
                e: "#d14d71",
              }
            : kind.includes("Borin")
              ? {
                  f: "#e99858",
                  h: "#762e15",
                  l: "#cc5724",
                  e: "#7b899e",
                  g: "#4c4e68",
                }
              : villager
                ? {
                    e: "#ce623d",
                    g: "#782f36",
                    f: kind.includes("Kobold") ? "#d36f32" : "#ffbd84",
                  }
                : {};
    pixel(c, bodies[hero], 0, 16, tint);
    pixel(c, heads[villager ? "Villager" : hero], 0, 0, tint);
    if (back)
      pixel(
        c,
        ["aaaaaaaa", "assssssa", "assssssa", "ssssssss"],
        8,
        10,
        hero === "Ranger" ? { a: "#306942", s: "#265939" } : tint,
      );
    if (kind.includes("Borin"))
      pixel(c, ["  rrrr", " rtttrr", "  rtrr", "   rr"], 8, 13, {
        r: "#913722",
        t: "#dd6424",
      });
    if (kind.includes("Mira"))
      pixel(c, [" ywwwwwyy", "yyttttttyy", "    tt"], 6, 4);
    if (kind.includes("Kobold"))
      pixel(c, [" h       h", " hl     lh", " hllhhlhlh"], 7, 3);
    if (kind.includes("Malakor"))
      pixel(
        c,
        ["y    y    y", "oy   y   yo", "oyyyyyyyyyo", "oooorrorooo"],
        6,
        1,
      );
    if (hero === "Warrior") {
      pixel(
        c,
        [
          " w",
          " bw",
          " bbw",
          "  bbw",
          "  bbw",
          "   bbw",
          "   bbw",
          "    bbw",
          "    bbw",
          "     bbw y",
          "     bbyy",
          "      yy",
          "     yyl",
          "    y  lh",
          "        o",
        ],
        0,
        9,
      );
      pixel(
        c,
        [
          "    yyy",
          "  yyoroyy",
          " yorrtrrroy",
          " yrrryrrrro",
          " yrryyyrrro",
          " orrryrrrro",
          "  orryrrro",
          "  orrrrrro",
          "   orrrro",
          "    orro",
          "     oo",
        ],
        15,
        17,
        tint,
      );
    } else if (hero === "Mage") {
      pixel(
        c,
        [
          "   i",
          "  iwi",
          " iwwwi",
          "  ici",
          "y  c  y",
          "oy   yo",
          " oyyyo",
          "   l",
          "   h",
          "   l",
          "   h",
          "   l",
          "  ffh",
          "   l",
          "   h",
          "   l",
          "   h",
          "   l",
          "   h",
          "   l",
          "   h",
        ],
        18,
        8,
      );
    } else if (!villager)
      pixel(
        c,
        [
          " y",
          "  ol",
          "  aol",
          "  a ol",
          "  a  oy",
          "  a   l",
          "  a   l",
          "  a   l",
          "  a  ff",
          "  a   h",
          "  a   l",
          "  a  oy",
          "  a ol",
          "  aol",
          "  ol",
          " y",
        ],
        17,
        13,
      );
  }
}
export function portrait(canvas: HTMLCanvasElement, hero: Hero) {
  canvas.width = 78;
  canvas.height = 58;
  const c = canvas.getContext("2d")!,
    color = { Warrior: "#e06b3e", Ranger: "#64c780", Mage: "#aa74ff" }[hero];
  const g = c.createRadialGradient(39, 29, 0, 39, 29, 44);
  g.addColorStop(0, color);
  g.addColorStop(1, "#101421");
  c.fillStyle = g;
  c.fillRect(0, 0, 78, 58);
  for (let i = 0; i < 78; i++) {
    const y = 37 + Math.sin(i * 0.22) * 4 + Math.sin(i * 0.6) * 2;
    c.fillStyle = "#0d132755";
    c.fillRect(i, y, 1, 22);
    if (i % 6 === 1)
      for (let j = 0; j < 19; j++) {
        const r = j * 0.21;
        c.fillRect(
          i - Math.floor(r),
          y + j - 14 + Math.sin(i) * 7,
          Math.floor(r) * 2 + 1,
          1,
        );
      }
    c.fillStyle = i % 2 ? color : "#ffe6ac";
    c.fillRect(i, (i * 513 + i * i * 7) % 47, 1, 1);
  }
  c.fillStyle = "#101520";
  c.fillRect(0, 51, 78, 8);
  for (let i = 0; i < 34; i++) {
    c.fillStyle = i % 3 ? color + "70" : "#706178";
    c.fillRect((i * 17) % 78, 50 + (i % 6), 4, 1);
  }
  c.imageSmoothingEnabled = false;
  sprite(c, hero, 39, 52, 1.5);
}
