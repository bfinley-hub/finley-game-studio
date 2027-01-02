import type { Palette } from "../data/config";
import { type C, type Ink, path, oval, gradient, glow, shine } from "./art";
export function unicorn(
  c: C,
  p: Palette,
  t: number,
  pose: "prance" | "run" | "fly" | "dash",
  wings: boolean,
  accessory?: import("../engine/save").Accessory,
) {
  c.save();
  c.lineJoin = c.lineCap = "round";
  const { body, shade, chrome, outline, mane, horn } = p;
  const metal = p.name === "Robot Silver",
    princess = p.name === "Cotton Candy";
  const draw = (d: string, f: Ink, w = 2.7) => path(c, d, f, outline, w);
  const coat = (a: number, b: number) =>
    gradient(c, a, b, chrome, body, body, shade, metal ? chrome : shade);
  const phase = t * (pose === "run" ? 16 : 3),
    wave = Math.sin(phase);
  c.translate(0, -3 + 2 * wave);
  if (pose === "prance") c.rotate(-0.14);
  if (pose === "dash") c.rotate(0.13);
  // Flowing tail
  c.save();
  c.translate(-34, -53);
  c.rotate(0.09 * wave);
  draw(
    "M6 1C-32 -44 -58 20 -90 -10C-80 37 -46 34 -25 14Q-11 1 0 14Z",
    mane[5],
    4,
  );
  mane.forEach((m, i) => {
    c.save();
    c.translate(0, i * 3.3);
    path(c, "M3 0C-32 -40 -56 20 -90 -10C-59 36 -26 -28 2 9Z", m);
    c.restore();
  });
  path(c, "M-12 -10Q-26 -17 -40 -5Q-26 -21 -12 -10", "#ffffff91");
  c.restore();
  function leg(x: number, front: boolean, far: boolean) {
    c.save();
    c.translate(x, -38);
    const direction = front ? -1 : 1;
    c.rotate(
      pose === "run"
        ? direction * wave * (far ? -1 : 1) * 0.73
        : direction * (far ? 0.26 : 0.96) + wave * 0.09,
    );
    draw(
      "M-10 -7 Q-12 7 -6 16 L-8 32 Q-9 39 7 37 L8 15 Q12 7 10 -6Z",
      far ? shade : coat(0, 38),
    );
    draw(
      "M-8 26L8 25L10 36Q3 40 -9 37Z",
      princess ? horn : metal ? "#6675af" : "#543494",
      2,
    );
    path(c, "M-7 27L7 26L7 29L-7 30Z", metal ? horn : chrome);
    c.restore();
  }
  leg(-26, false, true);
  leg(19, true, true);
  draw(
    "M-44 -48C-41 -83 4 -58 15 -71L31 -98L53 -80Q40 -69 37 -45C34 -12 -50 -13 -44 -48Z",
    coat(-71, -19),
  );
  leg(-29, false, false);
  leg(21, true, false);
  oval(c, -28, -46, 14, 14, body);
  oval(c, 21, -47, 13, 14, body);
  if (metal) {
    draw(
      "M-38 -49Q-36 -62 -22 -57L-16 -49L-22 -38L-34 -39Z",
      coat(-60, -38),
      1.6,
    );
    oval(c, -27, -48, 7, 7, outline);
    oval(c, -27, -48, 4, 4, horn);
    path(c, "M-10 -37L7 -37L11 -42", "transparent", shade);
  } else {
    shine(c, -31, -48, 10, horn);
    shine(c, -20, -53, 5, chrome);
    shine(c, -24, -42, 4, chrome);
  }
  if (wings) {
    c.save();
    c.translate(1, -51);
    c.rotate(0.4 * Math.sin(t * 22));
    c.shadowColor = p.wing;
    c.shadowBlur = 15;
    path(
      c,
      "M0 0Q-29 12 -44 -7L-26 -8Q-51 -11 -58 -29L-37 -24Q-62 -35 -63 -59C-26 -33 3 -50 0 0Z",
      gradient(c, -50, 0, "#fff", p.wing),
      "white",
      3,
    );
    path(c, "M-5 -5Q-14 -25 -41 -33Q-14 -21 -5 -5", chrome);
    c.restore();
  }
  c.translate(0, Math.sin(phase + 0.7) * 2);
  // Mane locks fan out behind the ear
  c.save();
  c.translate(28, -106);
  c.rotate(wave * 0.055);
  draw(
    "M4 -5C-40 -32 -42 22 -81 9Q-72 30 -51 29L-62 33Q-42 51 -27 42L-33 50Q-4 52 7 28Z",
    mane[5],
    4,
  );
  mane.forEach((m, i) => {
    c.save();
    c.translate(0, i * 6);
    c.scale(1 - i * 0.107, 1 - i * 0.035);
    path(c, "M4 -6C-38 -30 -47 23 -81 9C-50 47 -25 -8 6 10Z", m);
    c.restore();
  });
  path(c, "M-12 -8Q-26 -10 -42 5Q-24 -15 -12 -8", "#ffffff9e");
  c.restore();
  draw("M21 -85Q2 -95 10 -126Q32 -120 33 -102Z", coat(-126, -89));
  path(c, "M21 -97Q13 -105 14 -117Q23 -111 26 -103Z", "#ff8bc2");
  draw(
    "M22 -100C39 -126 68 -113 73 -92Q76 -86 83 -81C100 -64 78 -49 60 -57C42 -62 12 -61 22 -100Z",
    coat(-115, -56),
  );
  oval(
    c,
    74,
    -70,
    14,
    12,
    metal ? "#b8cde9" : princess ? "#ffacd3" : "#d6aeff",
    0.3,
  );
  oval(c, 80, -75, 2, 2.8, outline, -0.4);
  path(c, "M69 -66Q73 -62 78 -65", "transparent", outline, 1.8);
  oval(c, 38, -75, 8, 4, "#ff82b2ac");
  c.save();
  c.translate(52, -86);
  c.scale(1, t % 4 > 3.87 ? 0.09 : 1);
  oval(c, 0, 0, 11, 13, "#fff");
  oval(
    c,
    2,
    -1,
    9.6,
    12,
    gradient(
      c,
      -12,
      10,
      "#160f45",
      "#231448",
      metal ? "#009ffd" : princess ? "#c62a9c" : "#00e4e2",
    ),
  );
  path(
    c,
    "M-8 -4Q-13 -4 -15 -12L-8 -9Q-13 -14 -12 -17Q-6 -11 1 -13Z",
    "#251445",
  );
  oval(c, 5, -6, 4, 4, "white");
  oval(c, -2, 4, 2, 2, "white");
  c.restore();
  glow(c, 76, -131, 24, horn + "94");
  draw(
    "M51 -110L81 -143Q84 -144 69 -103Z",
    gradient(c, -143, -104, "#fff", horn, "#fff", horn),
    2,
  );
  path(
    c,
    "M60 -119L73 -114M67 -127L76 -123M74 -134L78 -132",
    "transparent",
    outline,
    1.6,
  );
  shine(c, 81, -142, 8 + wave * 3);
  draw(
    "M26 -105C35 -135 66 -112 72 -100Q60 -105 57 -100Q39 -90 24 -99Z",
    mane[0],
    2,
  );
  path(c, "M28 -104Q47 -122 68 -102Q50 -107 41 -100Z", mane[1]);
  path(c, "M28 -103Q43 -112 57 -105Q38 -93 28 -100Z", mane[2]);
  if (princess) {
    draw(
      "M22 -112L19 -127L29 -122L35 -135L40 -122L51 -126L45 -112Z",
      gradient(c, -130, -110, "#ffe26e", "#fff9ac", "#ffab24"),
      1.6,
    );
    oval(c, 34, -118, 3, 4, "#ff368c");
  }
  if (accessory === "party") {
    draw(
      "M7 -110L12 -157L47 -116Z",
      gradient(c, -154, -110, "#ffdc51", "#ff49bb", "#873cff"),
    );
    oval(c, 12, -155, 7, 7, "#fff64a");
    path(c, "M10 -125L33 -131M12 -140L22 -143", "transparent", "#fff", 4);
  } else if (accessory === "shades") {
    draw(
      "M27 -97H79L73 -80Q51 -66 40 -84Z",
      gradient(c, -96, -77, "#25faff", "#5622b3", "#ff3da0"),
      4,
    );
    path(
      c,
      "M29 -92L10 -99M52 -93L45 -84M63 -93L55 -81",
      "transparent",
      "white",
      3,
    );
  } else if (accessory === "space") {
    oval(c, 48, -90, 56, 53, "#59edff47");
    c.strokeStyle = "#c0ffff";
    c.lineWidth = 5;
    c.stroke();
    path(c, "M80 -121Q94 -113 94 -95", "transparent", "white", 6);
    oval(c, 2, -79, 13, 16, "#566ad9");
    oval(c, 2, -79, 8, 10, "#9ff");
  }
  shine(c, 24, -103, 9, horn);
  shine(c, -19, -86, 6);
  shine(c, -81, -55, 6 + wave * 3);
  c.restore();
}
