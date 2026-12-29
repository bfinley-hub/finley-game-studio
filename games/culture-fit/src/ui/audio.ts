let context: AudioContext | undefined;
export function unlock() {
  try {
    context ??= new AudioContext();
    void context.resume();
  } catch {
    /* Silent browser */
  }
}
const tones = {
  hit: [105],
  super: [500, 990],
  resist: [145, 85],
  alarm: [770, 490, 770],
  win: [1150, 1650],
  fired: [320, 245, 168, 120],
  tap: [440],
};
export function sound(kind: keyof typeof tones) {
  const ctx = context;
  if (!ctx) return;
  tones[kind].forEach((hz, i) => {
    const o = ctx.createOscillator(),
      gain = ctx.createGain();
    const duration = kind === "fired" ? 0.32 : 0.14,
      time = ctx.currentTime + i * duration * 0.75;
    o.type =
      kind === "fired" ? "sawtooth" : kind === "alarm" ? "square" : "triangle";
    o.frequency.setValueAtTime(hz, time);
    o.frequency.exponentialRampToValueAtTime(
      hz * (kind === "hit" ? 0.28 : kind === "fired" ? 0.72 : 1),
      time + duration,
    );
    gain.gain.setValueAtTime(0.07, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    o.connect(gain).connect(ctx.destination);
    o.start(time);
    o.stop(time + duration);
  });
}
