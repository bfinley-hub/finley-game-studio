import type { Item } from "./items";
function quest(
  name: string,
  npc: string,
  goal: string,
  hint: string,
  reward: Item,
  xp: number,
  count = 4,
) {
  return { name, npc, goal, hint, reward, xp, count, gold: xp / 5 };
}
export const quests = [
  quest(
    "Wolf Trouble",
    "rowan",
    "Timber Wolf",
    "Hunt wolves on the north road through Whispering Woods.",
    "fang",
    90,
  ),
  quest(
    "Ore for the Forge",
    "borin",
    "Ore",
    "Mine copper or iron along the south road in Redrock Quarry. Forge any gear here.",
    "shield",
    150,
  ),
  quest(
    "Bandit Bounty",
    "rowan",
    "Forest Bandit",
    "Follow the northern trail east across the river in Whispering Woods.",
    "plate",
    170,
  ),
  quest(
    "Kobold Clearing",
    "borin",
    "Kobold Miner",
    "Clear the miners around the tracks in southern Redrock Quarry.",
    "ashen",
    230,
  ),
  quest(
    "Fall of Warden Malakor",
    "rowan",
    "Warden Malakor",
    "Ride the east road to Ashen Keep. Escape the red circle before the slam!",
    "ring",
    350,
    1,
  ),
];
