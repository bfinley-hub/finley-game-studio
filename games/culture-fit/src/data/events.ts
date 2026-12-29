import type { Disc } from "./config";

type Choice = [Disc, string, string, "salary" | "earned", number];
export const dilemmas: {
  title: string;
  setup: string;
  choices: [Choice, Choice];
}[] = [
  {
    title: "Half a birthday cake",
    setup:
      "Someone left a knife in the box. Six adults have shaved off slices so thin you can read through them.",
    choices: [
      [
        "D",
        "Take the half marked BETH.",
        "Beth buys back the B. You keep ETH.",
        "salary",
        12,
      ],
      [
        "S",
        "Cut the last slice in half forever.",
        "They name the remaining molecule after you.",
        "earned",
        5,
      ],
    ],
  },
  {
    title: "The CEO just posted in #general",
    setup:
      "A bathrobe selfie. One nostril. The caption reads “Is this the rash you meant, Dr. Liu?”",
    choices: [
      [
        "I",
        "Start a solidarity selfie chain.",
        "You’re the face of open enrollment. Specifically your nose.",
        "earned",
        6,
      ],
      [
        "C",
        "Submit a dermatology copay claim.",
        "Finance approves it as an internal headshot.",
        "salary",
        14,
      ],
    ],
  },
  {
    title: "Your password has expired",
    setup:
      "IT now requires 19 characters, a haiku and one emotion you’ve never shared with Dad.",
    choices: [
      [
        "C",
        "File a syllable dispute.",
        "IT pays you to stop pronouncing SQL.",
        "salary",
        13,
      ],
      [
        "I",
        "Perform it at open mic.",
        "Standing ovation. Everyone now has access to Payroll.",
        "earned",
        7,
      ],
    ],
  },
  {
    title: "“Got a quick sec?”",
    setup:
      "Friday. 4:52 PM. The typing dots disappear, then return with reinforcements.",
    choices: [
      [
        "D",
        "Bill by the dot.",
        "They switch to voice notes. You bill by the breath.",
        "salary",
        16,
      ],
      [
        "S",
        "Type “of course!” until Monday.",
        "Three coworkers spend the weekend watching your dots. You’re a thriller.",
        "earned",
        6,
      ],
    ],
  },
  {
    title: "The microwave has a suspect",
    setup:
      "A hot trout rotates under a handwritten sign begging people to stop heating trout.",
    choices: [
      [
        "C",
        "Dust the Start button for dill.",
        "Facilities hires you for the cold case of the missing forks.",
        "salary",
        15,
      ],
      [
        "S",
        "Apologize on behalf of the ocean.",
        "The breakroom signs your petition for a second ocean.",
        "earned",
        5,
      ],
    ],
  },
  {
    title: "Mandatory fun, court two",
    setup:
      "Your VP brought a monogrammed paddle and a personal line judge to charity pickleball.",
    choices: [
      [
        "D",
        "Acquire the other charity.",
        "You win by merger. The ref still gets a tote.",
        "salary",
        12,
      ],
      [
        "I",
        "Introduce the ball to the crowd.",
        "It gets a walk-up song and more followers than the VP.",
        "earned",
        7,
      ],
    ],
  },
  {
    title: "Is the printer okay?",
    setup:
      "The little screen says FEED ME. It already ate a W-2 and part of Greg’s tie.",
    choices: [
      [
        "S",
        "Sit with it through the jam.",
        "It prints your raise on the back of Greg’s divorce papers.",
        "salary",
        14,
      ],
      [
        "C",
        "Ask for the incident in writing.",
        "It spits out 300 signed confessions. You publish.",
        "earned",
        6,
      ],
    ],
  },
  {
    title: "A meeting with no host",
    setup:
      "Nine faces. Zero agenda. Someone’s smoke detector chirps every 43 seconds.",
    choices: [
      [
        "I",
        "Teach everyone the harmony.",
        "You go viral as the Low Batteries.",
        "earned",
        5,
      ],
      [
        "D",
        "End meeting for all.",
        "Accounting sends you half the money you just saved.",
        "salary",
        18,
      ],
    ],
  },
];
export const firings = [
  "Security lets you finish your lukewarm LaCroix in the revolving door.",
  "HR cites Section 4B. Someone wrote “your whole vibe” in pen.",
  "Your badge still works on the vending machine. It charges you for the box.",
  "They give your chair a standing ovation as you leave.",
  "Your replacement has been shadowing you for a week. You thought it was Bring Your Kid to Work Day.",
];
export const roasts = [
  "You said you were irreplaceable. They got a temp before I got the sheets on.",
  "Honey, stop calling it a home office. I can hear you losing at foosball.",
  "You got endorsed for leadership by the man who walked you to the car?",
  "I put your résumé on the fridge. Under your brother’s actual paycheck.",
  "The tacos got here before you. At least one of you delivered.",
];
