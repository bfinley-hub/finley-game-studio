const paths: Record<string, string> = {
  cash: "M3 6h18v14H3z M3 6l14-4v4 M21 11h-7v5h7 M17 13.5h.1",
  profit: "M2 18l7-8 4 4 9-10m-7 0h7v7",
  members:
    "M16 21v-2a6 5 0 00-14 0v2 M13 7a4 4 0 11-8 0 4 4 0 018 0 M17 4q6 4 0 7m1 4q4 1 4 6",
  smile: "M22 12a10 10 0 11-20 0 10 10 0 0120 0 M8 10h.1m8 0h.1 M8 15q4 5 8 0",
  leaf: "M3 21C5 11 15 13 18 6M5 17C-1 4 15 6 21 2Q24 22 5 17Z",
  star: "M12 2l3 6.6 7 .8-5.3 5 1.5 7-6.2-3.6-6.2 3.6 1.5-7L2 9.4l7-.8Z",
  map: "M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6 3V5",
  sun: "M17 12a5 5 0 11-10 0 5 5 0 0110 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  save: "M3 3h14l4 4v14H3zM7 3v7h9V3M7 21v-7h10v7",
  sound: "M2 9h4l6-5v16l-6-5H2zM16 8q4 4 0 8m3-11q7 7 0 14",
  mute: "M2 9h4l6-5v16l-6-5H2zM16 9l6 6m0-6-6 6",
  pause: "M9 5v14m6-14v14",
  Club: "M2 10l10-8 10 8M5 8v13h14V8M10 21v-7h4v7",
  Design: "M6 22V2l14 5-14 5M3 18q-4 5 9 4 12-1 3-5",
  Staff: "",
  Pricing:
    "M3 6h7m4 0h7M3 12h12m4 0h2M3 18h2m4 0h12M10 4h4v4h-4zM15 10h4v4h-4zM5 16h4v4H5z",
  Build: "M4 21V8h10v13M2 21h20M9 8V3h10v18M7 12h4m-4 4h4",
  Events:
    "M6 3h12v7a6 6 0 01-12 0zM6 6H2q0 7 5 7m11-7h4q0 7-5 7M12 16v5m-5 0h10",
  requests: "M8 5H4v17h16V5h-4M8 3h8v5H8zM8 14l3 3 5-6",
  chat: "M3 3h18v14H9l-6 5zM7 8h10M7 12h6",
  radar: "M21 10a9 9 0 11-7-7M17 12a5 5 0 11-5-5m0 5 9-9",
  expand: "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6",
  arrow: "M8 5l7 7-7 7",
};
paths.Staff = paths.members;
export const icon = (name: string) =>
  '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
  (name === "pause" ? 3 : 1.8) +
  '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[name] +
  '"/></svg>';
