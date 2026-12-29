export interface Animal {
  id: string;
  name: string;
  sound: string;
}

export const ANIMALS: readonly Animal[] = [
  { id: "cow", name: "Cow", sound: "Moo!" },
  { id: "duck", name: "Duck", sound: "Quack!" },
  { id: "dog", name: "Dog", sound: "Woof!" },
  { id: "cat", name: "Cat", sound: "Meow!" },
  { id: "frog", name: "Frog", sound: "Ribbit!" },
  { id: "lion", name: "Lion", sound: "Roar!" },
  { id: "elephant", name: "Elephant", sound: "Toot!" },
  { id: "pig", name: "Pig", sound: "Oink!" },
];

export type HiderKind = "barn" | "bush" | "cloud";

export const HIDERS: readonly HiderKind[] = ["barn", "bush", "cloud"];

export function animalById(id: string): Animal | undefined {
  return ANIMALS.find((a) => a.id === id);
}

export function animalPhrase(animal: Animal): string {
  return `${animal.name}! ${animal.sound}`;
}
