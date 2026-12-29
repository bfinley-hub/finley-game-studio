import { GAME_TITLE } from "../data/config";
import { classes, type Hero } from "../data/classes";
import { landscape } from "../render/landscape";
import { portrait } from "../render/sprites";
export function creation(
  start: (hero: Hero, name: string) => void,
  cancel?: () => void,
) {
  const el = document.createElement("section");
  el.id = "creation";
  const heroes = Object.keys(classes) as Hero[];
  el.innerHTML = `<canvas id="sky"></canvas><div id="sparks"></div><div id="intro">
 <div class="logo"><div class="crest"><i></i><svg width="64" height="52" viewBox="0 0 64 52" fill="#ffdb8e" stroke="#4c2b20" stroke-width="1.5"><path d="M1 8L24 16L32 1L40 16L63 8L49 30L32 50L15 30Z"/><path fill="#462739" d="M9 15L24 21L32 9L40 21L55 15L43 30L32 44L21 30Z"/><path d="M32 12L41 26L32 41L23 26Z" fill="#ffe5a2"/><path fill="#bc4c31" d="M32 17L37 26L32 36L27 26Z"/></svg><i></i></div><h1>${GAME_TITLE}</h1></div>
 <form class="frame"><div class="rivet"></div><h2><i></i>Create Character<i></i></h2>
 <label for="name">Character name</label><div class="field"><input id="name" name="name" maxlength="18" value="Shrimp" autocomplete="off" spellcheck="false"><svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor"><path d="M4 15L15 4L20 9L9 20L3 21ZM16 3L18 1L23 6L21 8Z"/></svg></div>
 <label>Choose your class</label><div class="cards">${heroes.map((h) => `<button type="button" data-hero="${h}"><canvas></canvas><b>${h}</b><small>${classes[h].role}</small><span>✓</span></button>`).join("")}</div>
 <button class="primary" type="submit"><em>◆</em> Enter World <em>◆</em></button>
 ${cancel ? '<small>Entering replaces your current save. <button type="button" id="cancel">Cancel</button></small>' : ""}</form></div>`;
  document.body.append(el);
  const resize = () => landscape(el.querySelector("canvas")!);
  window.addEventListener("resize", resize);
  resize();
  const close = () => {
    window.removeEventListener("resize", resize);
    el.remove();
  };
  el.querySelector("#cancel")?.addEventListener("click", () => {
    close();
    cancel?.();
  });
  let chosen: Hero = "Warrior";
  const cards = el.querySelectorAll<HTMLButtonElement>(".cards button");
  cards.forEach((card, i) => {
    portrait(card.querySelector("canvas")!, heroes[i]);
    card.onclick = () => {
      chosen = heroes[i];
      cards.forEach((b) => b.setAttribute("aria-pressed", String(b === card)));
    };
  });
  cards[0].click();
  el.querySelector("form")!.onsubmit = (e) => {
    e.preventDefault();
    const name = el.querySelector("input")!.value.trim() || "Shrimp";
    close();
    start(chosen, name);
  };
}
