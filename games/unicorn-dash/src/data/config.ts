export const GAME_TITLE = "Rainbow Unicorn Dash";
export type UnicornStyleId = "robot-silver" | "cotton-candy" | "starlight";
export const rainbow = [
  "#ff497c",
  "#ff963b",
  "#ffea44",
  "#4cefaa",
  "#33ccff",
  "#9051ff",
];
export interface Palette {
  name: string;
  body: string;
  shade: string;
  chrome: string;
  outline: string;
  mane: string[];
  horn: string;
  wing: string;
  trail: string[];
}
export const styles: Record<UnicornStyleId, Palette> = {
  "robot-silver": {
    name: "Robot Silver",
    body: "#e8f7ff",
    shade: "#7896d6",
    chrome: "#ffffff",
    outline: "#394582",
    mane: rainbow,
    horn: "#43edff",
    wing: "#a8ffff",
    trail: rainbow,
  },
  "cotton-candy": {
    name: "Cotton Candy",
    body: "#ffdaed",
    shade: "#f581ba",
    chrome: "#fff8f4",
    outline: "#99366f",
    mane: ["#fa488e", "#ff8eca", "#ffe389", "#fff4c0", "#f798ef", "#bc68f4"],
    horn: "#ffc134",
    wing: "#fff4bd",
    trail: ["#ff5eb4", "#ffbcdb", "#ffe281", "#ffa1f8", "#c891ff"],
  },
  starlight: {
    name: "Starlight",
    body: "#b89aff",
    shade: "#664cc4",
    chrome: "#f6dfff",
    outline: "#392679",
    mane: ["#4126ae", "#7633e9", "#b057ff", "#ff76ed", "#39e9fd", "#9fffee"],
    horn: "#59fff2",
    wing: "#89fdff",
    trail: ["#ff80ea", "#b167ff", "#674dff", "#43ceff", "#77ffed"],
  },
};
export const modes = {
  "little-kid": {
    speed: 205,
    max: 1025,
    width: 820,
    gap: 65,
    coyote: 0.18,
    buffer: 0.18,
  },
  classic: {
    speed: 285,
    max: 1710,
    width: 620,
    gap: 110,
    coyote: 0.14,
    buffer: 0.15,
  },
};
export type Mode = keyof typeof modes;
