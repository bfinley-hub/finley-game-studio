import { expect, it } from "vitest";
import { quests } from "../src/data/quests";
import { applyIntent, createWorld, stepWorld } from "../src/sim/world";
import type { PlayerIntent } from "../src/sim/types";
import { ready, stats } from "../src/sim/progress";
import { hearth, pos } from "../src/data/worldMap";
it.each(["Warrior", "Ranger", "Mage"] as const)(
  "can finish as %s through player commands alone",
  (hero) => {
    const w = createWorld(hero),
      p = w.player;
    const send = (i: PlayerIntent) => applyIntent(w, i);
    function advance(done: () => boolean) {
      for (let i = 0; i < 500; i++) {
        if (done()) return;
        stepWorld(w, 0.1);
        if (!p.hp)
          throw Error(
            "Died on quest " + p.quest + " at " + p.x / 32 + "," + p.y / 32,
          );
        if (p.hp < stats(p).hp * 0.5) send({ type: "useItem", item: "potion" });
        if (!p.mining && p.auto)
          for (const slot of [0, 1, 2]) send({ type: "castAbility", slot });
      }
      throw Error("Timeout " + JSON.stringify(p));
    }
    function visit(id: string) {
      send({ type: "interact", id });
      advance(() => !p.path.length && !p.mining);
    }
    function travel(x: number, y: number) {
      send({ type: "moveTo", ...pos(x, y) });
      advance(() => !p.path.length);
    }
    for (const q of quests) {
      visit(q.npc);
      send({ type: "acceptQuest" });
      expect(p.accepted).toBe(true);
      if (q.goal === "Ore") {
        for (const a of w.nodes.slice(0, 2)) visit(a.id);
        visit("anvil");
        send({ type: "craftRecipe", recipe: "sword" });
        send({ type: "equipItem", item: "sword" });
      } else {
        if (p.quest === 2) {
          travel(22, 18);
        }
        for (const e of w.enemies
          .filter((e) => e.name === q.goal)
          .slice(0, q.count)) {
          send({ type: "target", id: e.id });
          advance(() => !e.hp);
        }
      }
      expect(ready(p)).toBe(true);
      visit(q.npc);
      send({ type: "turnInQuest" });
      send({ type: "equipItem", item: q.reward });
      send({ type: "moveTo", ...hearth });
      advance(() => !p.path.length && p.hp === stats(p).hp);
    }
    expect(p.quest).toBe(5);
  },
);
