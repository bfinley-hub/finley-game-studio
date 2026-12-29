const face = (cx: number, cy: number) =>
  `<circle cx="${cx - 7}" cy="${cy}" r="2.6" fill="#2b2d42"/><circle cx="${cx + 7}" cy="${cy}" r="2.6" fill="#2b2d42"/><path d="M${cx - 6} ${cy + 7} Q${cx} ${cy + 13} ${cx + 6} ${cy + 7}" fill="none" stroke="#2b2d42" stroke-width="2.2" stroke-linecap="round"/>`;

export function iconSvg(name: string): string {
  const body = ICONS[name] ?? ICONS.sun!;
  return `<svg viewBox="0 0 100 100" aria-hidden="true" class="icon-svg">${body}</svg>`;
}

const ICONS: Record<string, string> = {
  apple: `<path d="M50 30 C30 18 14 36 18 58 C22 82 40 92 50 84 C60 92 78 82 82 58 C86 36 70 18 50 30Z" fill="#ff6b6b" stroke="#c92a2a" stroke-width="3"/><path d="M50 30 Q54 14 66 12" fill="none" stroke="#2b8a3e" stroke-width="4" stroke-linecap="round"/><ellipse cx="62" cy="22" rx="8" ry="4" fill="#69db7c" transform="rotate(-20 62 22)"/>${face(50, 56)}`,
  bear: `<circle cx="28" cy="30" r="12" fill="#c48a4a"/><circle cx="72" cy="30" r="12" fill="#c48a4a"/><circle cx="50" cy="56" r="32" fill="#e0b070" stroke="#8d5524" stroke-width="3"/><ellipse cx="50" cy="68" rx="12" ry="9" fill="#fff4e0"/>${face(50, 52)}`,
  cat: `<path d="M24 40 L20 14 L44 32Z" fill="#ffa94d" stroke="#e8590c" stroke-width="3"/><path d="M76 40 L80 14 L56 32Z" fill="#ffa94d" stroke="#e8590c" stroke-width="3"/><circle cx="50" cy="58" r="30" fill="#ffc078" stroke="#e8590c" stroke-width="3"/>${face(50, 54)}`,
  dog: `<ellipse cx="24" cy="50" rx="12" ry="20" fill="#a86b32"/><ellipse cx="76" cy="50" rx="12" ry="20" fill="#a86b32"/><circle cx="50" cy="56" r="30" fill="#e0b070" stroke="#8d5524" stroke-width="3"/><ellipse cx="50" cy="68" rx="12" ry="8" fill="#fff4e0"/>${face(50, 52)}`,
  egg: `<ellipse cx="50" cy="56" rx="26" ry="34" fill="#fff4e6" stroke="#e9c46a" stroke-width="3"/>${face(50, 56)}`,
  fish: `<ellipse cx="46" cy="54" rx="30" ry="20" fill="#4dabf7" stroke="#1c7ed6" stroke-width="3"/><path d="M74 54 L94 38 L94 70Z" fill="#74c0fc" stroke="#1c7ed6" stroke-width="3"/>${face(42, 52)}`,
  goat: `<circle cx="50" cy="58" r="28" fill="#f8f9fa" stroke="#868e96" stroke-width="3"/><path d="M34 34 Q28 14 40 24" fill="none" stroke="#adb5bd" stroke-width="5" stroke-linecap="round"/><path d="M66 34 Q72 14 60 24" fill="none" stroke="#adb5bd" stroke-width="5" stroke-linecap="round"/>${face(50, 56)}`,
  hat: `<ellipse cx="50" cy="70" rx="38" ry="10" fill="#845ef7"/><path d="M28 68 Q30 28 50 24 Q70 28 72 68Z" fill="#9775fa" stroke="#5f3dc4" stroke-width="3"/><rect x="30" y="56" width="40" height="8" fill="#ffd43b"/>`,
  igloo: `<path d="M14 78 Q14 28 50 24 Q86 28 86 78Z" fill="#e7f5ff" stroke="#74c0fc" stroke-width="3"/><path d="M36 78 V58 Q50 46 64 58 V78" fill="#d0ebff" stroke="#4dabf7" stroke-width="3"/><path d="M20 52 H80 M28 40 H72" stroke="#a5d8ff" stroke-width="3"/>`,
  jam: `<rect x="28" y="32" width="44" height="52" rx="8" fill="#f06595" stroke="#a61e4d" stroke-width="3"/><rect x="32" y="22" width="36" height="14" rx="4" fill="#ffe066" stroke="#f08c00" stroke-width="3"/>${face(50, 58)}`,
  kite: `<path d="M50 8 L82 42 L50 78 L18 42Z" fill="#ff8787" stroke="#c92a2a" stroke-width="3"/><path d="M50 8 V78 M18 42 H82" stroke="#fff" stroke-width="3"/><path d="M50 78 Q42 90 54 96" fill="none" stroke="#f08c00" stroke-width="3"/>`,
  lion: `<circle cx="50" cy="54" r="40" fill="#f08c00"/><circle cx="50" cy="56" r="26" fill="#ffd43b" stroke="#e67700" stroke-width="3"/>${face(50, 54)}`,
  moon: `<path d="M62 16 A34 34 0 1 0 62 86 A26 26 0 1 1 62 16Z" fill="#ffe066" stroke="#f08c00" stroke-width="3"/>${face(42, 52)}`,
  nest: `<path d="M16 58 Q50 92 84 58 Q70 70 50 68 Q30 70 16 58Z" fill="#c48a4a" stroke="#8d5524" stroke-width="3"/><ellipse cx="38" cy="52" rx="10" ry="13" fill="#e7f5ff" stroke="#74c0fc" stroke-width="2"/><ellipse cx="58" cy="50" rx="10" ry="13" fill="#fff4e6" stroke="#e9c46a" stroke-width="2"/>`,
  octopus: `<circle cx="50" cy="42" r="26" fill="#da77f2" stroke="#9c36b5" stroke-width="3"/><path d="M26 60 Q18 84 30 86 M40 66 Q36 90 46 88 M60 66 Q64 90 54 88 M74 60 Q82 84 70 86" fill="none" stroke="#cc5de8" stroke-width="7" stroke-linecap="round"/>${face(50, 40)}`,
  pig: `<circle cx="50" cy="56" r="30" fill="#ffc9de" stroke="#e64980" stroke-width="3"/><ellipse cx="50" cy="66" rx="14" ry="10" fill="#ff8fab"/>${face(50, 50)}`,
  queen: `<path d="M22 40 L32 62 H68 L78 40 L64 52 L50 28 L36 52Z" fill="#ffd43b" stroke="#f08c00" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="74" r="14" fill="#ffc9c9"/>${face(50, 72)}`,
  rainbow: `<path d="M14 74 A36 36 0 0 1 86 74" fill="none" stroke="#ff6b6b" stroke-width="8"/><path d="M24 74 A26 26 0 0 1 76 74" fill="none" stroke="#ffd43b" stroke-width="8"/><path d="M34 74 A16 16 0 0 1 66 74" fill="none" stroke="#4dabf7" stroke-width="8"/>`,
  sun: `<circle cx="50" cy="50" r="22" fill="#ffd43b" stroke="#f08c00" stroke-width="3"/><g stroke="#fab005" stroke-width="5" stroke-linecap="round"><path d="M50 10 V22 M50 78 V90 M10 50 H22 M78 50 H90 M22 22 L30 30 M70 70 L78 78 M78 22 L70 30 M30 70 L22 78"/></g>${face(50, 50)}`,
  turtle: `<ellipse cx="50" cy="56" rx="30" ry="22" fill="#69db7c" stroke="#2b8a3e" stroke-width="3"/><circle cx="78" cy="50" r="12" fill="#8ce99a" stroke="#2b8a3e" stroke-width="3"/><circle cx="82" cy="48" r="2.4" fill="#2b2d42"/><path d="M36 46 H64 M50 36 V76" stroke="#2b8a3e" stroke-width="3"/>`,
  umbrella: `<path d="M14 54 Q50 8 86 54 Q68 44 50 54 Q32 44 14 54Z" fill="#ff6b6b" stroke="#c92a2a" stroke-width="3"/><path d="M50 54 V82 Q50 92 40 90" fill="none" stroke="#495057" stroke-width="4" stroke-linecap="round"/>`,
  van: `<rect x="12" y="36" width="62" height="34" rx="8" fill="#4dabf7" stroke="#1c7ed6" stroke-width="3"/><path d="M74 46 H86 L92 60 V70 H74Z" fill="#74c0fc" stroke="#1c7ed6" stroke-width="3"/><circle cx="32" cy="74" r="8" fill="#343a40"/><circle cx="74" cy="74" r="8" fill="#343a40"/><rect x="22" y="44" width="18" height="14" rx="3" fill="#e7f5ff"/>`,
  whale: `<ellipse cx="48" cy="58" rx="34" ry="22" fill="#4dabf7" stroke="#1864ab" stroke-width="3"/><path d="M78 50 Q96 36 92 58 Q96 70 78 64" fill="#74c0fc" stroke="#1864ab" stroke-width="3"/><path d="M40 30 Q46 16 54 28" fill="#a5d8ff"/>${face(40, 56)}`,
  fox: `<path d="M24 42 L18 16 L42 34Z" fill="#ff922b" stroke="#d9480f" stroke-width="3"/><path d="M76 42 L82 16 L58 34Z" fill="#ff922b" stroke="#d9480f" stroke-width="3"/><circle cx="50" cy="58" r="28" fill="#ffa94d" stroke="#d9480f" stroke-width="3"/><path d="M50 62 L38 78 Q50 86 62 78Z" fill="#fff4e6"/>${face(50, 52)}`,
  yoyo: `<circle cx="50" cy="62" r="24" fill="#ff6b6b" stroke="#c92a2a" stroke-width="3"/><circle cx="50" cy="62" r="10" fill="#ffe066"/><path d="M50 38 V10" stroke="#868e96" stroke-width="3"/>`,
  zebra: `<circle cx="50" cy="56" r="30" fill="#f8f9fa" stroke="#343a40" stroke-width="3"/><path d="M32 40 L40 70 M50 32 V78 M66 40 L60 72" stroke="#343a40" stroke-width="4"/><path d="M36 28 L32 14 L46 26 M64 28 L68 14 L54 26" fill="#f8f9fa" stroke="#343a40" stroke-width="3"/>${face(50, 54)}`,
  bug: `<ellipse cx="50" cy="58" rx="24" ry="28" fill="#ff6b6b" stroke="#c92a2a" stroke-width="3"/><circle cx="50" cy="30" r="12" fill="#343a40"/><path d="M50 36 V84" stroke="#c92a2a" stroke-width="3"/><circle cx="40" cy="54" r="4" fill="#212529"/><circle cx="60" cy="66" r="4" fill="#212529"/>${face(50, 28)}`,
  bus: `<rect x="12" y="28" width="76" height="46" rx="10" fill="#ffd43b" stroke="#f08c00" stroke-width="3"/><rect x="20" y="36" width="16" height="14" rx="3" fill="#e7f5ff"/><rect x="42" y="36" width="16" height="14" rx="3" fill="#e7f5ff"/><rect x="64" y="36" width="16" height="14" rx="3" fill="#e7f5ff"/><circle cx="30" cy="78" r="8" fill="#343a40"/><circle cx="70" cy="78" r="8" fill="#343a40"/>`,
  cup: `<path d="M28 30 H68 L62 84 H34Z" fill="#74c0fc" stroke="#1c7ed6" stroke-width="3"/><path d="M68 42 Q86 46 68 66" fill="none" stroke="#1c7ed6" stroke-width="5"/>${face(48, 54)}`,
  bee: `<ellipse cx="50" cy="58" rx="28" ry="20" fill="#ffd43b" stroke="#f08c00" stroke-width="3"/><path d="M40 40 V76 M54 38 V78" stroke="#343a40" stroke-width="5"/><ellipse cx="36" cy="36" rx="14" ry="8" fill="#e7f5ff" stroke="#74c0fc" stroke-width="2" transform="rotate(-20 36 36)"/><ellipse cx="64" cy="36" rx="14" ry="8" fill="#e7f5ff" stroke="#74c0fc" stroke-width="2" transform="rotate(20 64 36)"/>${face(50, 58)}`,
  bat: `<path d="M18 62 Q28 30 46 48 Q50 28 54 48 Q72 30 82 62 Q66 52 58 66 Q50 56 42 66 Q34 52 18 62Z" fill="#845ef7" stroke="#5f3dc4" stroke-width="3"/>${face(50, 56)}`,
  car: `<path d="M16 62 L26 42 H70 L84 62 V74 H16Z" fill="#ff6b6b" stroke="#c92a2a" stroke-width="3"/><path d="M32 44 L36 56 H62 L66 44" fill="#e7f5ff"/><circle cx="32" cy="76" r="8" fill="#343a40"/><circle cx="70" cy="76" r="8" fill="#343a40"/>`,
};

export function starIcon(): string {
  return `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3 L20 12 L30 13 L22.5 19.5 L25 29 L16 23.5 L7 29 L9.5 19.5 L2 13 L12 12 Z" fill="#ffd43b" stroke="#f08c00" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
}
