// Scorecard distances in yards for the front and back nine.
export const scorecard = [
  [4, 376], [5, 521], [3, 176], [4, 418], [4, 394],
  [3, 162], [4, 405], [5, 548], [4, 382],
  [4, 399], [4, 427], [3, 184], [5, 534], [4, 363],
  [3, 193], [4, 412], [5, 557], [4, 441],
] as const;
export const options = [
  ["Bunkers", "None", "Standard", "Championship"],
  ["Water Hazard", "None", "Fairway Pond", "Island Carry"],
  ["Fairway & Trees", "Wide & Forgiving", "Classic Parkland", "Tight & Tree-Lined"],
  ["Cart Path", "Walking Trail", "Paved Cart Path"],
  ["Green Speed", "Friendly", "Club Pace", "Tournament Fast"],
];
export const clamp = (v: number, max = 100) => Math.min(max, Math.max(0, v));
export function holeMath([sand, lake, trees, path, speed]: number[]) {
  const difficulty = 12 + 9 * sand + 14 * lake + 12 * trees + 9 * speed;
  const beauty = clamp(39 + 9 * sand + 14 * lake + 8 * trees + 3 * path);
  const paceMinutes = 9 + sand + lake * 2 + trees * 2 + speed - path * 2;
  const shotValue = Math.round(
    clamp(
      73 +
        beauty * 0.32 -
        Math.abs(58 - difficulty) * 1.18 -
        Math.max(0, paceMinutes - 16) * 3,
    ),
  );
  return { difficulty, beauty, shotValue, paceMinutes };
}
