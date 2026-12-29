import { types, type Disc } from "../data/config";
import { tier, traits } from "../data/traits";

import { fight, type Game } from "../engine/game";
import type { BattleEvent } from "../engine/battle";
import { brush, office, ink, gold } from "./office";

const colors = { D: "#ff666b", I: "#ffda63", S: "#54eda5", C: "#6ec5ff" };
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const starters = new Image(),
  foes = new Image();
starters.src = "./starters.png";
foes.src = "./foes.png";

function bubble(
  c: CanvasRenderingContext2D,
  x: number,
  s: string,
  p: number,
  color: string,
  mobile: boolean,
) {
  const { rect, label, poly } = brush(c);
  c.save();
  c.translate(x, 166);
  const zoom = clamp(p * 8);
  c.scale(zoom, zoom);
  const size = mobile ? 29 : 23,
    lines: string[] = [];
  c.font = "bold " + size + 'px "Space Grotesk Variable", sans-serif';
  for (const word of s.split(" ")) {
    const line = lines.at(-1);
    if (!line || c.measureText(line + " " + word).width > 344) lines.push(word);
    else lines[lines.length - 1] += " " + word;
  }
  const step = Math.min(size + 3, 94 / lines.length),
    h = step * lines.length + 20;
  rect(ink, -189, -h - 21, 378, h + 10, 21);
  poly(ink, -32, -21, 14, 7, 37, -27);
  rect(color, -183, -h - 16, 366, h, 16);
  rect("white", -183, -h - 16, 366, h - 6, 16);
  poly("white", -23, -29, 10, -4, 25, -29);
  lines.forEach((l, i) =>
    label(l, 0, -h - 9 + (i + 0.5) * step, Math.min(size, step), ink, 343),
  );
  c.restore();
}
function projectile(c: CanvasRenderingContext2D, e: BattleEvent, p: number) {
  const { rect, label, poly, oval } = brush(c);
  c.save();
  const d = e.actor === "player" ? 1 : -1;
  c.translate(450 + d * (p - 0.5) * 360, 276 - 76 * Math.sin(Math.PI * p));
  const color = e.isShadow ? "#ff3266" : colors[e.attackerType];
  for (let j = 0; j < 9; j++)
    oval(
      j % 2 ? color : "white",
      -d * (34 + j * 9),
      Math.sin(j + p * 13) * 13,
      8 - j * 0.7,
    );
  c.rotate((p - 0.5) * (e.attackerType === "C" && !e.isShadow ? 6.28 : 1));
  if (e.isShadow) {
    oval(
      "rgba(255,12,54," + (0.24 + 0.15 * Math.sin(p * 22)) + ")",
      0,
      0,
      80 + 14 * Math.sin(p * 22),
    );
    for (let i = -3; i <= 3; i++)
      poly(
        i % 2 ? gold : "#ff4a2b",
        i * 15 - 20,
        0,
        i * 15,
        -60 - 20 * Math.sin(p * 25 + i),
        i * 15 + 20,
        0,
      );
    rect(ink, -69, -33, 138, 72, 7);
    rect("#fff3d5", -64, -28, 128, 62);
    poly("#fa5071", -64, -28, 64, -28, 0, 12);
    label("REPLY ALL", 0, 14, 22);
  } else
    switch (e.attackerType) {
      case "D":
        c.rotate(-d * 1.57);
        poly(ink, -23, -56, 23, -56, 12, -28, 25, 34, 0, 60, -25, 34, -12, -28);
        poly(
          "#f32849",
          -17,
          -51,
          17,
          -51,
          7,
          -28,
          19,
          32,
          0,
          52,
          -19,
          32,
          -7,
          -28,
        );
        poly("#ffac89", -13, 3, 10, -13, 12, 0, -15, 17);
        rect(ink, -11, -32, 22, 5);
        break;
      case "I":
        rect(ink, 6, -68, 10, 40);
        poly(ink, -34, -37, 34, -37, 23, 48, -23, 48);
        poly("#d88444", -29, -32, 29, -32, 18, 43, -18, 43);
        rect("white", -37, -39, 74, 11, 4);
        oval(gold, 0, 4, 19);
        label(":D", 0, 4, 20);
        for (let i = 0; i < 7; i++)
          label(
            "✦",
            58 * Math.cos(i + p),
            58 * Math.sin(i + p),
            24,
            gold,
            30,
            3,
          );
        break;
      case "S":
        poly(ink, -70, -43, 70, -43, 62, 21, 0, 66, -62, 21);
        poly(color, -64, -37, 64, -37, 56, 18, 0, 58, -56, 18);
        label("PER MY", 0, -14, 21);
        label("LAST EMAIL", 0, 10, 18);
        break;
      case "C":
        rect(ink, -54, -55, 108, 110);
        rect("white", -49, -50, 98, 100);
        rect("#168b68", -49, -50, 98, 22);
        for (let i = 0; i < 4; i++) {
          rect("#5b9e96", -49, -28 + i * 20, 98, 2);
          rect("#5b9e96", -49 + i * 25, -28, 2, 78);
        }
        label("#REF!", 0, 4, 27, "#fd5360", 100, 5);
    }
  c.restore();
}
function portrait(
  c: CanvasRenderingContext2D,
  mine: boolean,
  type: Disc,
  index: number,
  x: number,
  y: number,
  scale: number,
  ko: number,
  flash: boolean,
  aura: boolean,
  sweat: boolean,
  time: number,
) {
  const { rect, oval, poly, label } = brush(c);
  const sheet = mine ? starters : foes,
    n = mine ? 2 : 4,
    size = sheet.naturalWidth / n,
    d = mine ? 1 : -1;
  c.save();
  c.translate(x, y);
  c.rotate(-d * ko * 8);
  c.scale(1 / scale, scale);
  const color = colors[type];
  if (aura) {
    c.shadowColor = color;
    c.shadowBlur = 23;
    oval(color, 0, 0, 116 + 5 * Math.sin(time / 90));
    c.shadowBlur = 0;
  }
  oval(ink, 0, 5, 107);
  oval(color, 0, 0, 102);
  oval(ink, 0, 0, 95);
  if (size && sheet.complete) {
    c.save();
    c.beginPath();
    c.arc(0, 0, 90, 0, Math.PI * 2);
    c.clip();
    c.imageSmoothingEnabled = false;
    c.drawImage(
      sheet,
      (index % n) * size,
      Math.floor(index / n) * size,
      size,
      size,
      -90,
      -90,
      180,
      180,
    );
    c.restore();
  } else label(type, 0, 0, 85, color);
  if (flash)
    oval(Math.floor(time / 50) % 2 ? "#ff2136a0" : "#ffffffca", 0, 0, 99);
  if (sweat)
    for (let i = 0; i < 3; i++) {
      const p = (time / 620 + i / 3) % 1;
      c.save();
      c.translate(-d * (78 + 66 * p), -55 - 42 * Math.sin(3 * p));
      c.rotate(-d * 0.74);
      poly("#37afff", -8, 0, 0, -20, 8, 0);
      oval("#37afff", 0, 0, 8);
      oval("white", -3, -3, 2);
      c.restore();
    }
  if (ko) {
    rect(ink, -73, 23, 146, 78);
    rect("#cc8449", -68, 28, 136, 68);
    poly("#ffbf76", -68, 28, -89, 8, 89, 8, 68, 28);
    rect("#f5d8a2", -12, 28, 24, 68);
    label("DESK", 0, 64, 25, "white", 115, 5);
  }
  c.restore();
}
function overlay(
  c: CanvasRenderingContext2D,
  group: number,
  council: boolean,
  time: number,
) {
  const { rect, oval, poly, label } = brush(c);
  if (group === 4) {
    rect(ink, 0, 0, 900, 38);
    for (let i = 0; i < 8; i++)
      label(
        ["TACO ▲ 47.00", "PTO ▼ 99%", "DAD ▲ 2008"][i % 3],
        i * 174 + 87 - ((time / 17) % 522),
        20,
        21,
        i % 3 === 1 ? "#ff608e" : "#6df7b7",
      );
  }
  if (council) {
    rect(gold, 0, 0, 900, 38);
    for (let i = 0; i < 940; i += 38)
      poly(ink, i, 0, i + 20, 0, i - 6, 38, i - 26, 38);
    rect(gold, 256, 0, 388, 38);
    label("HR INVESTIGATION ROOM", 450, 20, 24);
    for (const x of [44, 856]) {
      const pulse = Math.sin(time / 75);
      c.shadowBlur = 35 + 25 * pulse;
      c.shadowColor = "red";
      oval(pulse > 0 ? "#ff7480" : "red", x, 35, 24);
      c.shadowBlur = 0;
      rect(ink, x - 28, 49, 56, 10);
      rect("white", x - 14, 23, 7, 18, 4);
    }
  }
}
function impact(
  c: CanvasRenderingContext2D,
  e: BattleEvent,
  x: number,
  p: number,
) {
  const { rect, label } = brush(c);
  const color = e.isShadow ? "#ff5377" : colors[e.attackerType];
  for (let i = 0; i < 24; i++) {
    const r = (40 + (i % 5) * 23) * Math.sqrt(p) * 1.6;
    c.save();
    c.translate(
      x + Math.cos(i * 2.4) * r,
      256 + Math.sin(i * 2.4) * r + 85 * p * p,
    );
    c.rotate(i + 6 * p);
    rect([color, "white", gold][i % 3], 0, 0, 16 * (1 - p), 9 * (1 - p));
    c.restore();
  }
  const y = 298 - 52 * p;
  if (e.isShadow) {
    c.save();
    c.translate(450, y - 62);
    c.rotate(-0.15);
    const z = 1 + 2 * (1 - clamp(p * 6));
    c.scale(z, z);
    rect("#b41243", -60, -27, 120, 54, 6);
    label("HR!", 0, 0, 43, "white");
    c.restore();
  }
  const damage = e.damage
    ? "−" +
      e.damage +
      " " +
      { D: "CLOSED!", I: "HYPED!", S: "NOTED!", C: "AUDITED!" }[e.attackerType]
    : e.callout.split(" · ")[0];
  label(damage, 450, y, 36, "white", 311, 8);
  const tag =
    e.multiplier === 1.5
      ? "SUPER EFFECTIVE!"
      : e.multiplier === 1.35
        ? "FLIPPED!"
        : e.multiplier < 1
          ? "RESISTED"
          : e.heal && e.damage
            ? "+" + e.heal + " HP"
            : "";
  if (tag) label(tag, 450, y + 42, 31, gold, 320, 7);
  if (e.hrHeatDelta)
    label(
      "+" + e.hrHeatDelta + "% HR HEAT!",
      450,
      y + 82,
      29,
      "#ff859a",
      318,
      7,
    );
}

export function mountArena(
  root: HTMLElement,
  g: Game,
  events: BattleEvent[],
  paused: () => boolean,
  onHit: (e: BattleEvent) => void,
  checkpoint: (step: number) => void,
  done: () => void,
) {
  const canvas = root.querySelector("canvas")!,
    c = canvas.getContext("2d")!;
  const bg = document.createElement("canvas");
  const input = fight(g),
    enemy = input.enemy,
    moves = root.querySelectorAll<HTMLElement>(".move");
  const log = root.querySelector(".log")!;
  function record(e: BattleEvent) {
    const row = document.createElement("p");
    row.textContent =
      e.turn +
      ". " +
      (e.actor === "player" ? "You" : enemy.name) +
      " · " +
      tier(e.trait).name +
      " " +
      e.callout +
      " “" +
      e.attackerQuip +
      "”" +
      (e.defenderQuip ? " → “" + e.defenderQuip + "”" : "");
    log.prepend(row);
  }
  function hud(last?: BattleEvent) {
    const heat = last?.heat ?? g.heat;
    root.querySelector(".heat b")!.textContent = heat + "%";
    root.querySelector<HTMLElement>(".heat .bar div")!.style.width = heat + "%";
    function meter(
      id: string,
      type: Disc,
      hp: number,
      max: number,
      shield: number,
    ) {
      const el = root.querySelector<HTMLElement>("#" + id)!;
      el.className = "meter " + type;
      el.querySelector("strong")!.textContent =
        type + " · " + (id === "player" ? "You" : enemy.name);
      el.querySelector("span")!.textContent =
        "Cred " + hp + "/" + max + " · Shield " + shield;
      el.querySelectorAll<HTMLElement>(".bar div").forEach(
        (b, i) => (b.style.width = 100 * clamp((i ? shield : hp) / max) + "%"),
      );
    }
    meter(
      "player",
      last
        ? last.actor === "player"
          ? last.attackerType
          : last.defenderType
        : g.type,
      last?.playerHP ?? g.hp,
      g.max,
      last?.playerShield ?? input.player.shield ?? 0,
    );
    meter(
      "enemy",
      enemy.type,
      last?.enemyHP ?? enemy.hp,
      enemy.hp,
      last?.enemyShield ?? 0,
    );
  }
  let index = Math.min(g.step, events.length - 1),
    elapsed = 0,
    time = 0,
    previous = 0,
    frame = 0,
    activeTurn = 0;
  const hitTime = 800,
    stop = 90;
  events.slice(0, index).forEach(record);
  hud(events[index - 1]);
  function tick(now: number) {
    const dt = paused() ? 0 : Math.min(65, now - (previous || now)) * g.speed;
    previous = now;
    const e = events[index],
      mine = e.actor === "player",
      d = mine ? 1 : -1;
    const effect = traits[e.trait.id].effect;
    const support = ["amplify", "heal", "shield"].includes(effect);
    const duration = e.winner ? 2280 : e.defenderQuip ? 1820 : 1480;
    if (elapsed < hitTime && elapsed + dt >= hitTime) {
      hud(e);
      record(e);
      onHit(e);
    }
    elapsed += dt;
    const passed = elapsed - hitTime;
    const delay = support ? 0 : stop;
    const motion = elapsed - Math.min(delay, Math.max(0, passed));
    const p = clamp((motion - hitTime) / (duration - hitTime - delay));
    const last = events[passed >= 0 ? index : index - 1];
    const width = Math.max(
      1,
      Math.round(canvas.clientWidth * devicePixelRatio),
    );
    if (
      bg.width !== width ||
      canvas.width !== width ||
      bg.height !== Math.round((width * 440) / 900)
    ) {
      bg.width = canvas.width = width;
      bg.height = canvas.height = Math.round((width * 440) / 900);
      const b = bg.getContext("2d")!;
      b.scale(width / 900, bg.height / 440);
      office(b, enemy.group);
    }
    c.setTransform(width / 900, 0, 0, canvas.height / 440, 0, 0);
    c.save();
    const clock = time + motion;
    if (!support && passed >= 0 && (e.isShadow || e.multiplier === 1.5)) {
      const shake = Math.max(0, 1 - 4 * p) * 9;
      c.translate(Math.cos(clock) * shake, Math.sin(clock * 0.7) * shake);
    }
    c.drawImage(bg, 0, 0, 900, 440);
    overlay(c, enemy.group, enemy.council, clock);
    const { oval } = brush(c);
    const lunge = Math.sin(Math.PI * clamp((motion - 240) / 660));
    const squat = Math.sin(Math.PI * clamp(motion / 280));
    for (const left of [true, false]) {
      const actor = left === mine,
        sign = left ? 1 : -1;
      const ko =
        e.winner && left !== (e.winner === "player")
          ? clamp((p - 0.23) / 0.71)
          : 0;
      const hp = left ? (last?.playerHP ?? g.hp) : (last?.enemyHP ?? enemy.hp);
      const shield = left
        ? (last?.playerShield ?? input.player.shield)
        : (last?.enemyShield ?? 0);
      const recoil =
        !actor && !support ? Math.sin(Math.PI * clamp(p * 2.8)) : 0;
      const x =
        450 -
        sign * 266 +
        sign * ((actor ? 68 * lunge - 18 * squat : -43 * recoil) - ko * 350);
      const y =
        287 +
        5 * Math.sin(clock / 175 + sign) +
        (actor ? 14 * squat - lunge * 23 : 0) -
        Math.sin(ko * 3.14) * 115;
      const type = left ? (mine ? e.attackerType : e.defenderType) : enemy.type;
      oval("#0e0b2c60", x, 394, 107, 19);
      const lastAction =
        last?.actor === (left ? "player" : "enemy")
          ? last
          : events[(last?.turn ?? 0) - 2];
      portrait(
        c,
        left,
        type,
        left ? types.indexOf(g.type) : enemy.art,
        x,
        y,
        1 + (actor ? 0.12 * lunge - 0.15 * squat : -0.14 * recoil),
        ko,
        !actor && !support && passed >= 0 && passed < 260,
        !!shield ||
          (!!lastAction && traits[lastAction.trait.id].effect === "amplify"),
        hp / (left ? g.max : enemy.hp) < 0.35,
        clock,
      );
    }
    if (motion > 300 && passed < 0) {
      const travel = (motion - 300) / 500;
      projectile(c, e, support ? 0.42 * Math.sin(travel * Math.PI) : travel);
    }
    if (passed >= 0) impact(c, e, 450 + (support ? -d : d) * 230, p);
    const mobile = canvas.clientWidth < 650;
    bubble(
      c,
      450 - d * 249,
      e.attackerQuip,
      motion / 800,
      colors[e.attackerType],
      mobile,
    );
    if (passed >= 0 && e.defenderQuip)
      bubble(
        c,
        450 + d * 249,
        e.defenderQuip,
        passed / 680,
        colors[e.defenderType],
        mobile,
      );
    c.restore();
    if (e.cameo) {
      const { name, kind, text } = e.cameo;
      const { rect, label } = brush(c);
      rect(ink, 48, 392, 804, 44, 10);
      label(
        name + " · " + text,
        450,
        414,
        26,
        kind === "ally" ? colors.S : kind === "vendetta" ? colors.D : gold,
        780,
      );
    }
    const slot = mine ? moves[e.slotIndex] : undefined;
    if (activeTurn !== e.turn) {
      activeTurn = e.turn;
      root.querySelector("#turn")!.textContent = "Turn " + e.turn;
      slot?.classList.add("firing");
    }
    if (slot)
      slot.style.transform =
        "translateY(" +
        (-5 - 4 * Math.sin(motion / 110)) +
        "px) scale(" +
        (1.035 + 0.03 * Math.sin(motion / 110)) +
        ")";
    if (elapsed >= duration) {
      slot?.classList.remove("firing");
      if (slot) slot.style.transform = "";
      if (e.winner) {
        done();
        return;
      }
      time += duration;
      elapsed = 0;
      checkpoint(++index);
    }
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}
