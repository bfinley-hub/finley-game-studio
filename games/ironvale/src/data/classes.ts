export type Hero = "Warrior" | "Ranger" | "Mage";
function skill(name: string, cost: number, cd: number, description: string) {
  return { name, cost, cd, description };
}
export const classes = {
  Warrior: {
    role: "Melee • Tank",
    hp: 155,
    attack: 15,
    defense: 6,
    resource: "Stamina",
    range: 68,
    skills: [
      skill("Heroic Strike", 15, 1.4, "Cleave nearby enemies in front"),
      skill("Shield Bash", 20, 5, "Stun for 2 seconds"),
      skill("Whirlwind", 30, 6, "Strike all nearby enemies"),
      skill("Battle Shout", 25, 14, "Heal 35% and gain armor for 6 seconds"),
    ],
  },
  Ranger: {
    role: "Ranged • Agility",
    hp: 120,
    attack: 16,
    defense: 3,
    resource: "Energy",
    range: 295,
    skills: [
      skill("Quick Shot", 12, 1, "Fire a swift arrow"),
      skill("Frost Arrow", 20, 5, "Slow for 3 seconds"),
      skill("Volley", 32, 6, "Rain arrows around the target"),
      skill("Evasive Roll", 18, 7, "Dash and sprint for 2 seconds"),
    ],
  },
  Mage: {
    role: "Magic • Burst",
    hp: 100,
    attack: 19,
    defense: 2,
    resource: "Mana",
    range: 270,
    skills: [
      skill("Fireball", 25, 2.4, "Hurl a blazing fireball"),
      skill("Frost Nova", 24, 7, "Root nearby foes for 2.5 seconds"),
      skill("Arcane Bolt", 10, 0.8, "Launch a bolt of magic"),
      skill(
        "Blink",
        20,
        8,
        "Teleport forward and absorb 50 damage for 4 seconds",
      ),
    ],
  },
};
