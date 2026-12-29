import type { Disc } from "../data/config";
import { tier, traits, type Item } from "../data/traits";
const beats = { D: "S", S: "I", I: "C", C: "D" };
export function matchup(a: Disc, b: Disc) {
  return beats[a] === b ? 1.5 : beats[b] === a ? 0.7 : 1;
}
export function multiplier(item: Item, target: Disc) {
  const t = traits[item.id],
    m = matchup(t.discType, target);
  if (["shield", "heal", "amplify"].includes(t.effect)) return 1;
  return t.effect === "flip" ? Math.max(m, 1.35) : m;
}
export type Fighter = {
  type: Disc;
  hp: number;
  max: number;
  items: Item[];
  slotIndices?: number[];
  quip?: string;
  power?: number;
  shield?: number;
};
export type Cameo = {
  name: string;
  type: Disc;
  kind: "ally" | "vendetta" | "undermine";
  text: string;
};
export type Input = {
  cameos?: Cameo[];
  player: Fighter;
  enemy: Fighter;
  heat: number;
  resistance?: number;
  espresso?: boolean;
};
export type Side = "player" | "enemy";
export type BattleEvent = {
  cameo?: Cameo;
  turn: number;
  slotIndex: number;
  attackerType: Disc;
  defenderType: Disc;
  attackerQuip: string;
  defenderQuip: string;
  clashTag: string;
  isShadow: boolean;
  actor: Side;
  trait: Item;
  multiplier: number;
  damage: number;
  shield: number;
  heal: number;
  hrHeatDelta: number;
  heat: number;
  callout: string;
  banter: string;
  playerHP: number;
  enemyHP: number;
  playerShield: number;
  enemyShield: number;
  winner: Side | null;
};
const clashes: Record<Disc, [string, string][]> = {
  D: [
    ["YES OR NO. FIVE SECONDS!", "Okay, I’ll work Saturday!"],
    ["Pick a side. NOW.", "Both! I brought both dips!"],
    ["Who’s taking the fall?", "I can do it after carpool!"],
    ["Speak up or do it twice.", "Sorry! Sorry!"],
  ],
  S: [
    ["Let’s skip the icebreaker.", "But I rented a penguin!"],
    ["We voted for quiet time.", "Even my inside voice?"],
    ["I’ll watch the recording.", "But you’re the flash mob!"],
    ["Cake in the kitchen. No song.", "Then why did I warm up?!"],
  ],
  I: [
    ["We voted by applause!", "That’s not a unit!"],
    ["I made your chart a meme!", "WHERE’S THE LEGEND?!"],
    ["Who needs math? They love me!", "My formulas! My beautiful boys!"],
    ["I merged all the cells!", "You’ve killed the sort!"],
  ],
  C: [
    ["Policy 12.4. Two signatures.", "I SIGNED BIG!"],
    ["Your deadline was Sunday.", "FIRE SUNDAY!"],
    ["You’re acting vice president.", "I AM NOT ACTING!"],
    ["Your NDA covers yelling.", "THEN READ MY EYEBROWS!"],
  ],
};
const panic = {
  D: "WHO GAVE HR MY NUMBER?!",
  I: "Is this going on my story?!",
  S: "Do I apologize to Legal too?",
  C: "I need a witness for my witness!",
};
function ready(f: Fighter) {
  if (!f.items.length) throw Error("Equip at least one trait");
  return { ...f, shield: f.shield ?? 0, boost: 1 };
}
// Player acts first. The trait just played doubles as the player's defense type.
export function simulateBattle(input: Input) {
  const player = ready(input.player),
    enemy = ready(input.enemy);
  let heat = input.heat;
  const events: BattleEvent[] = [];
  const counts = { D: 0, I: 0, S: 0, C: 0 };
  for (let turn = 1; turn <= 80; turn++) {
    const mine = turn % 2 === 1,
      round = Math.floor((turn - 1) / 2);
    const [a, b] = mine ? [player, enemy] : [enemy, player];
    const trait = a.items[round % a.items.length],
      t = traits[trait.id],
      level = tier(trait);
    if (mine) player.type = t.discType;
    const m = multiplier(trait, b.type);
    const boosted = a.boost > 1;
    const value = Math.round(
      level.power *
        a.boost *
        (a.power ?? 1) *
        m *
        (turn === 1 && input.espresso ? 1.5 : 1),
    );
    a.boost = 1;
    let shield = 0,
      heal = 0,
      damage = 0;
    let callout =
      m === 1.5
        ? "SUPER EFFECTIVE!"
        : m === 0.7
          ? "RESISTED"
          : m === 1.35
            ? "FLIPPED!"
            : "";
    if (t.effect === "amplify") {
      a.boost = 1 + level.power / 100;
      callout = "AMPLIFIED!";
    } else if (t.effect === "shield") {
      shield = value;
      a.shield += shield;
      callout = "SHIELD +" + shield;
    } else if (t.effect === "heal") {
      heal = Math.min(value, a.max - a.hp);
      callout = "HEAL +" + heal;
    } else {
      const blocked = Math.min(b.shield, value);
      b.shield -= blocked;
      damage = Math.min(b.hp, value - blocked);
      b.hp -= damage;
      if (t.effect === "drain") heal = Math.min(damage, a.max - a.hp);
      callout +=
        (damage ? " −" + damage : " BLOCKED") + (heal ? " · +" + heal : "");
    }
    a.hp += heal;
    const hrHeatDelta = mine
      ? Math.min(
          100 - heat,
          Math.round(t.hrHeat * (1 - (input.resistance ?? 0))),
        )
      : 0;
    heat += hrHeatDelta;
    if (boosted) callout = "AMPLIFIED! " + callout;
    if (hrHeatDelta) callout += " · HR HEAT +" + hrHeatDelta + "%";
    const actor = mine ? "player" : "enemy";
    const winner = !b.hp ? actor : turn === 80 ? "enemy" : null;
    if (turn === 80 && b.hp) callout = "TIME EXPIRED";
    const type = t.discType;
    const clash = m === 1.5 && !t.isShadow;
    const [attackerQuip, defenderQuip] = clash
      ? clashes[type][counts[type]++ % clashes[type].length]
      : [level.quip, t.isShadow ? panic[b.type] : ""];
    events.push({
      cameo: input.cameos?.[turn - 1],
      slotIndex:
        a.slotIndices?.[round % a.items.length] ?? round % a.items.length,
      attackerType: type,
      defenderType: b.type,
      attackerQuip: round === 0 && a.quip ? a.quip : attackerQuip,
      defenderQuip: turn === 1 && winner && b.quip ? b.quip : defenderQuip,
      clashTag: m === 1.5 ? type + " > " + b.type : t.isShadow ? "SHADOW" : "",
      isShadow: t.isShadow,
      turn,
      actor,
      trait,
      multiplier: m,
      damage,
      shield,
      heal,
      hrHeatDelta,
      heat,
      callout,
      banter: level.flavor,
      playerHP: player.hp,
      enemyHP: enemy.hp,
      playerShield: player.shield,
      enemyShield: enemy.shield,
      winner,
    });
    if (winner) break;
  }
  return events;
}
