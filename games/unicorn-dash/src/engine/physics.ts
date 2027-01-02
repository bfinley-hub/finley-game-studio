import { modes } from "../data/config";
import type { Run } from "./types";
import {
  dashVelocity,
  runningSpeed,
  jumpPace,
  dashDuration,
  dashCooldown,
  safeMultiplier,
} from "./boost";
function launch(r: Run) {
  const second = !r.ground && r.coyote <= 0;
  if ((second && r.wings) || (r.dash > 0 && !r.dashChain)) return;
  if (r.dash > 0) {
    // After smashing a star, a jump can take over from the extended dash.
    r.dash = 0;
    r.dashChain = false;
  }
  const k = jumpPace(r.mode, r.speedMultiplier);
  r.wings = second;
  r.vy = -607 * k;
  r.hold = 0.18 / k;
  r.buffer = r.coyote = 0;
  r.ground = false;
  r.events.push({ kind: second ? "wings" : "jump", x: r.x, y: r.y });
}
export function jump(r: Run) {
  if (r.phase !== "playing") return;
  r.held = true;
  r.buffer = modes[r.mode].buffer;
  launch(r);
}
export function dash(r: Run) {
  if (r.phase !== "playing") return;
  if (r.cooldown > 0 || (r.dash > 0 && !r.dashChain)) {
    // Remember a slightly early press so rapid star chains remain responsive.
    if (r.cooldown > 0 && r.cooldown < 0.15) r.dashBuffer = 0.16;
    return;
  }
  r.dash = dashDuration(r);
  r.cooldown = dashCooldown(r);
  r.dashBuffer = 0;
  r.dashChain = false;
  r.vy = r.hold = 0;
  r.events.push({ kind: "dash", x: r.x, y: r.y - 40 });
}
export function move(r: Run, dt: number) {
  const cfg = modes[r.mode],
    wasGround = r.ground,
    prev = r.y;
  const m = safeMultiplier(r.mode, r.speedMultiplier);
  const k = jumpPace(r.mode, m);
  r.speed = runningSpeed(r);
  const dashSpeed = dashVelocity(m);
  r.x += (r.speed + (r.dash > 0 ? dashSpeed : 0)) * dt;
  if (!r.held) r.hold = 0;
  if (!r.dash) {
    r.vy += (r.hold > 0 && r.vy < 0 ? 940 : 1410) * k * k * dt;
    r.y += r.vy * dt;
  }
  r.ground = false;
  for (const p of r.world.islands) {
    if (
      r.x >= p.x - 10 &&
      r.x <= p.x + p.width + 10 &&
      prev <= p.y &&
      r.y >= p.y &&
      r.vy >= 0
    ) {
      r.ground = true;
      r.y = p.y;
      r.vy = 0;
      r.wings = false;
      r.coyote = cfg.coyote;
      if (!wasGround) r.cooldown = 0;
      break;
    }
  }
  if (!r.ground) r.coyote = Math.max(0, r.coyote - dt);
  if (r.buffer > 0) launch(r);
}
