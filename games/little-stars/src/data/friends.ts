export type FriendKind = "bunny" | "chick" | "cupcake" | "star" | "puppy" | "frog";

export interface FriendKindInfo {
  kind: FriendKind;
  label: string;
}

export const FRIEND_KINDS: readonly FriendKindInfo[] = [
  { kind: "bunny", label: "bunny" },
  { kind: "chick", label: "chick" },
  { kind: "cupcake", label: "cupcake" },
  { kind: "star", label: "star" },
  { kind: "puppy", label: "puppy" },
  { kind: "frog", label: "frog" },
];

export const COUNT_WORDS = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
] as const;

export function countWord(n: number): string {
  return COUNT_WORDS[n] ?? String(n);
}
