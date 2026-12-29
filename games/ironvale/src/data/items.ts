export type Slot = "weapon" | "offhand" | "armor" | "ring";
export const colors = ["#ece6d8", "#86e789", "#76baff", "#dc8aff"];
function item(
  name: string,
  price: number,
  rarity = 0,
  slot?: Slot,
  attack = 0,
  defense = 0,
  hp = 0,
) {
  return { name, price, rarity, slot, attack, defense, hp };
}
export const items = {
  potion: item("Health Potion", 6),
  copper: item("Copper Ore", 4),
  iron: item("Iron Ore", 6),
  herb: item("Wild Herb", 5),
  wood: item("Oak Wood", 5),
  blade: item("Traveler’s Blade", 16, 0, "weapon", 3),
  coat: item("Leather Jerkin", 18, 0, "armor", 0, 2, 15),
  fang: item("Wolf Fang Ring", 22, 1, "ring", 3, 0, 12),
  sword: item("Copper Broadsword", 28, 1, "weapon", 9),
  shield: item("Iron Heater Shield", 32, 1, "offhand", 0, 5, 20),
  plate: item("Tempered Plate Armor", 56, 2, "armor", 0, 7, 55),
  ring: item("Runed Iron Ring", 44, 2, "ring", 8, 2, 20),
  ashen: item("Ashen Greatsword", 70, 2, "weapon", 19),
  crown: item("Malakor’s Signet", 160, 3, "ring", 24, 10, 90),
};
export type Item = keyof typeof items;
export const shop: Item[] = ["potion", "blade", "coat"];
