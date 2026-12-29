import type { ShapeItem, ShapeName } from "../data/shapes";
import type { FriendKind } from "../data/friends";
import type { HiderKind } from "../data/animals";

function face(cx: number, cy: number, scale = 1): string {
  const e = 3.2 * scale;
  return `
    <g class="face">
      <circle cx="${cx - 8 * scale}" cy="${cy}" r="${e}" fill="#2b2d42"/>
      <circle cx="${cx + 8 * scale}" cy="${cy}" r="${e}" fill="#2b2d42"/>
      <circle cx="${cx - 7 * scale}" cy="${cy - 1.2 * scale}" r="${1.1 * scale}" fill="#fff"/>
      <circle cx="${cx + 9 * scale}" cy="${cy - 1.2 * scale}" r="${1.1 * scale}" fill="#fff"/>
      <circle cx="${cx - 13 * scale}" cy="${cy + 6 * scale}" r="${3.4 * scale}" fill="#ff8fab" opacity="0.75"/>
      <circle cx="${cx + 13 * scale}" cy="${cy + 6 * scale}" r="${3.4 * scale}" fill="#ff8fab" opacity="0.75"/>
      <path d="M${cx - 7 * scale} ${cy + 7 * scale} Q${cx} ${cy + 15 * scale} ${cx + 7 * scale} ${cy + 7 * scale}" fill="none" stroke="#2b2d42" stroke-width="${2.4 * scale}" stroke-linecap="round"/>
    </g>`;
}

function shapePath(shape: ShapeName): string {
  switch (shape) {
    case "Circle":
      return '<circle cx="50" cy="52" r="38"/>';
    case "Square":
      return '<rect x="14" y="16" width="72" height="72" rx="16"/>';
    case "Triangle":
      return '<path d="M50 10 L90 84 Q92 90 84 90 L16 90 Q8 90 10 84 Z"/>';
    case "Star":
      return '<path d="M50 8 L61 36 L91 37 L68 56 L76 86 L50 69 L24 86 L32 56 L9 37 L39 36 Z"/>';
    case "Heart":
      return '<path d="M50 88 C20 66 8 50 12 34 C16 18 34 14 50 30 C66 14 84 18 88 34 C92 50 80 66 50 88 Z"/>';
    case "Diamond":
      return '<path d="M50 8 L90 50 L50 92 L10 50 Z"/>';
  }
}

export function shapeSvg(item: ShapeItem, smiling = true): string {
  const faceY = item.shape === "Triangle" ? 62 : item.shape === "Heart" ? 48 : 52;
  return `<svg viewBox="0 0 100 100" aria-hidden="true" class="shape-svg">
    <g fill="${item.fill}" stroke="${item.shade}" stroke-width="4" stroke-linejoin="round">${shapePath(item.shape)}</g>
    <ellipse cx="36" cy="30" rx="10" ry="6" fill="#fff" opacity="0.35"/>
    ${smiling ? face(50, faceY, item.shape === "Star" ? 0.85 : 1) : ""}
  </svg>`;
}

export function friendSvg(kind: FriendKind, lit: boolean): string {
  const glow = lit ? '<circle cx="50" cy="54" r="46" fill="#fff3bf" opacity="0.85"/>' : "";
  switch (kind) {
    case "bunny":
      return `<svg viewBox="0 0 100 100" aria-hidden="true">${glow}
        <ellipse cx="36" cy="22" rx="9" ry="22" fill="#f8f0fc" stroke="#d0bfff" stroke-width="3"/>
        <ellipse cx="64" cy="22" rx="9" ry="22" fill="#f8f0fc" stroke="#d0bfff" stroke-width="3"/>
        <ellipse cx="36" cy="24" rx="4" ry="14" fill="#ffc9de"/>
        <ellipse cx="64" cy="24" rx="4" ry="14" fill="#ffc9de"/>
        <circle cx="50" cy="60" r="30" fill="#fff" stroke="#d0bfff" stroke-width="3"/>
        ${face(50, 58)}
      </svg>`;
    case "chick":
      return `<svg viewBox="0 0 100 100" aria-hidden="true">${glow}
        <ellipse cx="50" cy="60" rx="32" ry="30" fill="#ffe066" stroke="#f59f00" stroke-width="3"/>
        <path d="M50 14 L56 28 L44 28 Z" fill="#ffe066" stroke="#f59f00" stroke-width="2"/>
        <path d="M46 62 L54 66 L46 70 Z" fill="#ff922b"/>
        ${face(50, 54, 0.9)}
      </svg>`;
    case "cupcake":
      return `<svg viewBox="0 0 100 100" aria-hidden="true">${glow}
        <path d="M24 58 L32 90 L68 90 L76 58 Z" fill="#ffa8c5" stroke="#e64980" stroke-width="3"/>
        <path d="M22 58 Q28 30 50 28 Q72 30 78 58 Z" fill="#fff0f6" stroke="#e64980" stroke-width="3"/>
        <circle cx="50" cy="24" r="7" fill="#ff6b6b"/>
        ${face(50, 50, 0.8)}
      </svg>`;
    case "star":
      return `<svg viewBox="0 0 100 100" aria-hidden="true">${glow}
        <path d="M50 8 L61 36 L91 37 L68 56 L76 86 L50 69 L24 86 L32 56 L9 37 L39 36 Z" fill="#ffd43b" stroke="#f08c00" stroke-width="3" stroke-linejoin="round"/>
        ${face(50, 50, 0.8)}
      </svg>`;
    case "puppy":
      return `<svg viewBox="0 0 100 100" aria-hidden="true">${glow}
        <ellipse cx="22" cy="48" rx="12" ry="20" fill="#c48a4a" transform="rotate(-18 22 48)"/>
        <ellipse cx="78" cy="48" rx="12" ry="20" fill="#c48a4a" transform="rotate(18 78 48)"/>
        <circle cx="50" cy="56" r="30" fill="#f0c48a" stroke="#a86b32" stroke-width="3"/>
        <ellipse cx="50" cy="68" rx="12" ry="9" fill="#fff4e0"/>
        <ellipse cx="50" cy="64" rx="5" ry="3.5" fill="#3d2b1f"/>
        ${face(50, 52, 0.9)}
      </svg>`;
    case "frog":
      return `<svg viewBox="0 0 100 100" aria-hidden="true">${glow}
        <circle cx="32" cy="32" r="14" fill="#8ce99a" stroke="#2f9e44" stroke-width="3"/>
        <circle cx="68" cy="32" r="14" fill="#8ce99a" stroke="#2f9e44" stroke-width="3"/>
        <ellipse cx="50" cy="62" rx="34" ry="28" fill="#69db7c" stroke="#2f9e44" stroke-width="3"/>
        <circle cx="32" cy="32" r="6" fill="#fff"/>
        <circle cx="68" cy="32" r="6" fill="#fff"/>
        <circle cx="33" cy="33" r="3" fill="#2b2d42"/>
        <circle cx="69" cy="33" r="3" fill="#2b2d42"/>
        <path d="M36 68 Q50 80 64 68" fill="none" stroke="#2b2d42" stroke-width="3" stroke-linecap="round"/>
        <circle cx="30" cy="62" r="4" fill="#ff8fab" opacity="0.7"/>
        <circle cx="70" cy="62" r="4" fill="#ff8fab" opacity="0.7"/>
      </svg>`;
  }
}

export function animalSvg(id: string): string {
  switch (id) {
    case "cow":
      return `<svg viewBox="0 0 120 120" aria-hidden="true">
        <ellipse cx="28" cy="42" rx="14" ry="10" fill="#f8f9fa" stroke="#495057" stroke-width="3"/>
        <ellipse cx="92" cy="42" rx="14" ry="10" fill="#f8f9fa" stroke="#495057" stroke-width="3"/>
        <path d="M40 28 Q36 12 46 18" fill="#f1f3f5" stroke="#495057" stroke-width="3"/>
        <path d="M80 28 Q84 12 74 18" fill="#f1f3f5" stroke="#495057" stroke-width="3"/>
        <circle cx="60" cy="64" r="36" fill="#fff" stroke="#495057" stroke-width="3"/>
        <ellipse cx="42" cy="52" rx="12" ry="9" fill="#343a40"/>
        <ellipse cx="78" cy="70" rx="10" ry="8" fill="#343a40"/>
        <ellipse cx="60" cy="82" rx="20" ry="14" fill="#ffc9c9" stroke="#e03131" stroke-width="2"/>
        <circle cx="53" cy="82" r="3" fill="#c92a2a"/>
        <circle cx="67" cy="82" r="3" fill="#c92a2a"/>
        <circle cx="48" cy="58" r="4" fill="#212529"/>
        <circle cx="72" cy="58" r="4" fill="#212529"/>
      </svg>`;
    case "duck":
      return `<svg viewBox="0 0 120 120" aria-hidden="true">
        <ellipse cx="62" cy="74" rx="36" ry="26" fill="#ffe066" stroke="#f08c00" stroke-width="3"/>
        <circle cx="46" cy="46" r="22" fill="#ffe066" stroke="#f08c00" stroke-width="3"/>
        <path d="M26 48 L8 54 L26 60 Z" fill="#ff922b" stroke="#e8590c" stroke-width="2"/>
        <circle cx="42" cy="42" r="4" fill="#212529"/>
        <path d="M78 70 Q96 62 100 78 Q88 84 76 78" fill="#ffd43b" stroke="#f08c00" stroke-width="2"/>
      </svg>`;
    case "dog":
      return `<svg viewBox="0 0 120 120" aria-hidden="true">
        <ellipse cx="30" cy="58" rx="14" ry="24" fill="#a86b32" transform="rotate(-16 30 58)"/>
        <ellipse cx="90" cy="58" rx="14" ry="24" fill="#a86b32" transform="rotate(16 90 58)"/>
        <circle cx="60" cy="66" r="34" fill="#e0b070" stroke="#8d5524" stroke-width="3"/>
        <ellipse cx="60" cy="80" rx="16" ry="12" fill="#fff4e0"/>
        <ellipse cx="60" cy="74" rx="7" ry="5" fill="#3d2b1f"/>
        <circle cx="48" cy="60" r="4.5" fill="#212529"/>
        <circle cx="72" cy="60" r="4.5" fill="#212529"/>
        <path d="M52 86 Q60 94 68 86" fill="#ff8787"/>
      </svg>`;
    case "cat":
      return `<svg viewBox="0 0 120 120" aria-hidden="true">
        <path d="M32 46 L28 16 L52 36 Z" fill="#ffa94d" stroke="#e8590c" stroke-width="3" stroke-linejoin="round"/>
        <path d="M88 46 L92 16 L68 36 Z" fill="#ffa94d" stroke="#e8590c" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="60" cy="66" r="34" fill="#ffc078" stroke="#e8590c" stroke-width="3"/>
        <circle cx="48" cy="62" r="4.5" fill="#212529"/>
        <circle cx="72" cy="62" r="4.5" fill="#212529"/>
        <path d="M56 74 L64 74 L60 80 Z" fill="#e64980"/>
        <path d="M60 80 Q52 88 46 82 M60 80 Q68 88 74 82" fill="none" stroke="#212529" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M28 72 H44 M28 80 H44 M92 72 H76 M92 80 H76" stroke="#212529" stroke-width="2" stroke-linecap="round"/>
      </svg>`;
    case "frog":
      return `<svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="40" cy="38" r="16" fill="#8ce99a" stroke="#2b8a3e" stroke-width="3"/>
        <circle cx="80" cy="38" r="16" fill="#8ce99a" stroke="#2b8a3e" stroke-width="3"/>
        <ellipse cx="60" cy="72" rx="40" ry="30" fill="#69db7c" stroke="#2b8a3e" stroke-width="3"/>
        <circle cx="40" cy="38" r="7" fill="#fff"/>
        <circle cx="80" cy="38" r="7" fill="#fff"/>
        <circle cx="41" cy="39" r="3.5" fill="#212529"/>
        <circle cx="81" cy="39" r="3.5" fill="#212529"/>
        <path d="M42 78 Q60 94 78 78" fill="none" stroke="#212529" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="36" cy="72" r="5" fill="#ff8fab" opacity="0.75"/>
        <circle cx="84" cy="72" r="5" fill="#ff8fab" opacity="0.75"/>
      </svg>`;
    case "lion":
      return `<svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="64" r="46" fill="#f08c00"/>
        <circle cx="60" cy="64" r="32" fill="#ffd43b" stroke="#e67700" stroke-width="3"/>
        <circle cx="48" cy="60" r="4.5" fill="#212529"/>
        <circle cx="72" cy="60" r="4.5" fill="#212529"/>
        <ellipse cx="60" cy="74" rx="8" ry="6" fill="#fff3bf"/>
        <path d="M56 72 L64 72 L60 78 Z" fill="#c92a2a"/>
        <path d="M60 78 Q52 86 46 80 M60 78 Q68 86 74 80" fill="none" stroke="#212529" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`;
    case "elephant":
      return `<svg viewBox="0 0 120 120" aria-hidden="true">
        <ellipse cx="28" cy="62" rx="18" ry="24" fill="#adb5bd" stroke="#495057" stroke-width="3"/>
        <ellipse cx="92" cy="62" rx="18" ry="24" fill="#adb5bd" stroke="#495057" stroke-width="3"/>
        <circle cx="60" cy="60" r="32" fill="#ced4da" stroke="#495057" stroke-width="3"/>
        <path d="M60 70 Q58 96 46 104" fill="none" stroke="#868e96" stroke-width="12" stroke-linecap="round"/>
        <circle cx="48" cy="54" r="4.5" fill="#212529"/>
        <circle cx="72" cy="54" r="4.5" fill="#212529"/>
        <circle cx="40" cy="66" r="5" fill="#ffc9c9" opacity="0.8"/>
        <circle cx="80" cy="66" r="5" fill="#ffc9c9" opacity="0.8"/>
      </svg>`;
    case "pig":
      return `<svg viewBox="0 0 120 120" aria-hidden="true">
        <path d="M34 42 L26 20 L50 34 Z" fill="#ffa8c5" stroke="#e64980" stroke-width="3" stroke-linejoin="round"/>
        <path d="M86 42 L94 20 L70 34 Z" fill="#ffa8c5" stroke="#e64980" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="60" cy="66" r="34" fill="#ffc9de" stroke="#e64980" stroke-width="3"/>
        <ellipse cx="60" cy="76" rx="16" ry="12" fill="#ff8fab" stroke="#e64980" stroke-width="2"/>
        <circle cx="54" cy="76" r="3" fill="#c2255c"/>
        <circle cx="66" cy="76" r="3" fill="#c2255c"/>
        <circle cx="48" cy="58" r="4.5" fill="#212529"/>
        <circle cx="72" cy="58" r="4.5" fill="#212529"/>
      </svg>`;
    default:
      return `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="30" fill="#ffd43b"/></svg>`;
  }
}

export function hiderSvg(kind: HiderKind, open: boolean): string {
  if (kind === "barn") {
    const left = open ? "translate(-28 0) rotate(-18 30 60)" : "";
    const right = open ? "translate(28 0) rotate(18 90 60)" : "";
    return `<svg viewBox="0 0 120 120" aria-hidden="true" class="hider">
      <path d="M10 50 L60 12 L110 50 V108 H10 Z" fill="#e03131" stroke="#9b1c1c" stroke-width="3"/>
      <rect x="18" y="52" width="84" height="54" fill="#7a1f1f"/>
      <g transform="${left}"><rect x="20" y="52" width="40" height="54" fill="#fa5252" stroke="#9b1c1c" stroke-width="3"/><path d="M24 56 L56 102 M56 56 L24 102" stroke="#ffe3e3" stroke-width="4"/></g>
      <g transform="${right}"><rect x="60" y="52" width="40" height="54" fill="#fa5252" stroke="#9b1c1c" stroke-width="3"/><path d="M64 56 L96 102 M96 56 L64 102" stroke="#ffe3e3" stroke-width="4"/></g>
      <circle cx="60" cy="36" r="6" fill="#ffe066"/>
    </svg>`;
  }
  if (kind === "bush") {
    const shift = open ? 16 : 0;
    return `<svg viewBox="0 0 120 120" aria-hidden="true" class="hider">
      <ellipse cx="60" cy="96" rx="40" ry="10" fill="#2b8a3e" opacity="0.25"/>
      <g transform="translate(${-shift} 0)">
        <circle cx="42" cy="70" r="26" fill="#51cf66" stroke="#2b8a3e" stroke-width="3"/>
        <circle cx="34" cy="58" r="8" fill="#8ce99a" opacity="0.7"/>
      </g>
      <g transform="translate(${shift} 0)">
        <circle cx="78" cy="70" r="26" fill="#40c057" stroke="#2b8a3e" stroke-width="3"/>
        <circle cx="86" cy="56" r="16" fill="#69db7c" stroke="#2b8a3e" stroke-width="3"/>
      </g>
      <circle cx="60" cy="48" r="18" fill="#69db7c" stroke="#2b8a3e" stroke-width="3" opacity="${open ? 0.15 : 1}"/>
    </svg>`;
  }
  const shift = open ? 22 : 0;
  return `<svg viewBox="0 0 120 120" aria-hidden="true" class="hider">
    <g transform="translate(${-shift} ${open ? -6 : 0})">
      <ellipse cx="48" cy="68" rx="32" ry="22" fill="#fff" stroke="#d0ebff" stroke-width="3"/>
      <circle cx="36" cy="56" r="16" fill="#fff"/>
    </g>
    <g transform="translate(${shift} ${open ? -6 : 0})">
      <ellipse cx="74" cy="66" rx="30" ry="22" fill="#f8f9ff" stroke="#d0ebff" stroke-width="3"/>
      <circle cx="84" cy="54" r="16" fill="#fff"/>
    </g>
  </svg>`;
}

export function starIcon(): string {
  return `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3 L20 12 L30 13 L22.5 19.5 L25 29 L16 23.5 L7 29 L9.5 19.5 L2 13 L12 12 Z" fill="#ffd43b" stroke="#f08c00" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
}
