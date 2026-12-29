let context: AudioContext | undefined;
export let muted = false;
export function unlock() {
  if (!globalThis.AudioContext) return;
  context ??= new AudioContext();
  if (context.state === "suspended") void context.resume();
}
export function toggle() {
  muted = !muted;
}
export function play(key: string) {
  const ctx = context;
  if (!ctx || muted) return;
  function tone(
    start: number,
    end: number,
    duration: number,
    type: OscillatorType = "sine",
    delay = 0,
  ) {
    if (!ctx) return;
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      t = ctx.currentTime + delay;
    o.type = type;
    o.frequency.setValueAtTime(start, t);
    o.frequency.exponentialRampToValueAtTime(end, t + duration);
    g.gain.setValueAtTime(0.065, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + duration);
  }
  switch (key) {
    case "level":
    case "quest":
      (key === "level" ? [330, 494, 660, 988] : [440, 554, 660, 880]).forEach(
        (f, i) => tone(f, f, 0.6, "triangle", i * 0.105),
      );
      break;
    case "mine":
    case "forge":
    case "clang": {
      const base = key === "mine" ? 1250 : key === "forge" ? 420 : 760;
      for (const n of [1, 1.73, 2.31]) tone(base * n, base * n * 0.96, 0.35);
      tone(210, 42, 0.12, "triangle");
      break;
    }
    case "ice":
      for (let i = 0; i < 7; i++)
        tone(2300 + i * 250, 500, 0.14, "triangle", i * 0.019);
      break;
    case "fire":
      for (let i = 0; i < 5; i++) tone(125 + i * 21, 45, 0.42, "sawtooth");
      break;
    case "arrow":
      tone(920, 128, 0.18, "triangle");
      break;
    case "bolt":
      tone(1400, 245, 0.25);
      break;
    case "slam":
      tone(185, 25, 0.8, "sawtooth");
      tone(93, 27, 1);
      break;
    case "hurt":
      tone(125, 54, 0.18, "triangle");
      break;
    default:
      tone(740, 740, 0.18);
      tone(988, 988, 0.28, "sine", 0.08);
  }
}
