import { it, expect } from "vitest";
import { items, type Item } from "../src/data/items";
import { quests } from "../src/data/quests";
import { recipes } from "../src/data/recipes";
import { spawn, type Point } from "../src/data/worldMap";
import { ready, stats } from "../src/sim/progress";
import { applyIntent, createWorld, stepWorld } from "../src/sim/world";

function setup() {
  const w = createWorld(),
    p = w.player;
  const go = (a: Point) => {
    p.x = a.x;
    p.y = a.y;
  };
  const visit = (id: string) => go(w.npcs.find((n) => n.id === id)!);
  return { w, p, go, visit };
}
it("completes all five quests through real combat, mining and forging intents", () => {
  const { w, p, go, visit } = setup();
  for (const [index, q] of quests.entries()) {
    visit(q.npc);
    applyIntent(w, { type: "acceptQuest" });
    expect(p.accepted).toBe(true);
    applyIntent(w, { type: "turnInQuest" });
    expect(p.quest).toBe(index);
    if (index === 1) {
      for (const node of w.nodes.slice(0, 2)) {
        go(node);
        applyIntent(w, { type: "interact" });
        stepWorld(w, 1.81);
      }
      expect(p.credit).toBe(4);
      expect(ready(p)).toBe(false);
      visit("anvil");
      applyIntent(w, { type: "craftRecipe", recipe: "sword" });
      expect(p.crafted).toBe(true);
    } else {
      for (const e of w.enemies
        .filter((e) => e.name === q.goal)
        .slice(0, q.count)) {
        go(e);
        e.hp = 1;
        applyIntent(w, { type: "target", id: e.id });
        stepWorld(w, 1.25);
        expect(e.hp).toBe(0);
      }
    }
    expect(ready(p)).toBe(true);
    visit(q.npc);
    const gold = p.gold,
      n = p.bag[q.reward] ?? 0,
      old = p.xp,
      level = p.level;
    applyIntent(w, { type: "turnInQuest" });
    expect(p.quest).toBe(index + 1);
    expect(p.gold).toBe(gold + q.gold);
    expect(p.bag[q.reward]).toBe(n + 1);
    expect(p.xp > old || p.level > level).toBe(true);
  }
  expect(w.loot.some((l) => items[l.item].rarity === 3)).toBe(true);
});
it("requires uninterrupted mining, grants ore after 1.8s, and replenishes both ores", () => {
  for (const item of ["iron", "copper"] as const) {
    const { p, w, go } = setup(),
      a = w.nodes.find((n) => n.item === item)!;
    go(a);
    applyIntent(w, { type: "interact" });
    stepWorld(w, 1);
    expect(p.cast).toBeCloseTo(0.8);
    applyIntent(w, { type: "move", x: 1, y: 0 });
    applyIntent(w, { type: "move", x: 0, y: 0 });
    expect(p.mining).toBe("");
    applyIntent(w, { type: "interact" });
    stepWorld(w, 1.79);
    expect(p.bag[item]).toBeUndefined();
    stepWorld(w, 0.01);
    expect(p.bag[item]).toBe(2);
    expect(a.respawn).toBeGreaterThan(0);
    go(spawn);
    stepWorld(w, 16.1);
    expect(a.respawn).toBe(0);
  }
});
it.each(Object.keys(recipes) as (keyof typeof recipes)[])(
  "checks forge proximity and consumes the exact cost of %s",
  (recipe) => {
    const { w, p, visit } = setup(),
      r = recipes[recipe];
    const forge = () => applyIntent(w, { type: "craftRecipe", recipe });
    p.bag = { copper: r.copper, iron: r.iron };
    forge();
    expect(p.bag[recipe]).toBeUndefined();
    visit("borin");
    forge();
    forge();
    expect(p.bag).toEqual({ [recipe]: 1 });
  },
);
it("separates automatic gold pickup from loot and recalculates all gear slots", () => {
  const { w, p } = setup(),
    base = stats(p);
  for (const item of ["sword", "shield", "plate", "ring"] as Item[]) {
    w.loot.push({ ...spawn, item, id: item, gold: 5 });
    stepWorld(w, 0.1);
    expect(p.bag[item]).toBeUndefined();
    applyIntent(w, { type: "interact" });
    expect(p.bag[item]).toBe(1);
    applyIntent(w, { type: "equipItem", item });
    expect(p.gear[items[item].slot!]).toBe(item);
  }
  expect(p.gold).toBe(40);
  expect(w.loot).toHaveLength(0);
  expect(stats(p)).toMatchObject({
    hp: base.hp + 95,
    attack: base.attack + 17,
    defense: base.defense + 14,
  });
  p.bag.ashen = 1;
  applyIntent(w, { type: "equipItem", item: "ashen" });
  expect(p.bag.sword).toBe(1);
});
it("trades only at the merchant and respects potion cooldown", () => {
  const { w, p, visit } = setup();
  const buy = () => applyIntent(w, { type: "buyItem", item: "potion" });
  buy();
  expect(p.gold).toBe(20);
  visit("mira");
  buy();
  expect(p.gold).toBe(14);
  applyIntent(w, { type: "sellItem", item: "potion" });
  expect(p.gold).toBe(17);
  p.hp = 1;
  for (let i = 0; i < 2; i++)
    applyIntent(w, { type: "useItem", item: "potion" });
  expect(p.hp).toBe(79);
  expect(p.bag.potion).toBe(3);
});
