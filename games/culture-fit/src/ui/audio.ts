let context: AudioContext | undefined;

export function unlockAudio(): void {
  try {
    context ??= new AudioContext();
    void context.resume();
  } catch {
    // Silent browser fallback
  }
}

const tones = {
  hit: [130, 175],
  super: [520, 880],
  resist: [165, 95],
  alarm: [740, 480, 740],
  win: [660, 880, 1320],
  fired: [320, 240, 170, 115],
  tap: [480],
};

export type SoundKind = keyof typeof tones;

export function playSound(kind: SoundKind, muted: boolean): void {
  if (muted) return;
  const ctx = context;
  if (!ctx) return;
  tones[kind].forEach((hz, i) => {
    const o = ctx.createOscillator();
    const gain = ctx.createGain();
    const duration = kind === "fired" ? 0.28 : 0.12;
    const time = ctx.currentTime + i * duration * 0.72;
    o.type = kind === "fired" ? "sawtooth" : kind === "alarm" ? "square" : "triangle";
    o.frequency.setValueAtTime(hz, time);
    o.frequency.exponentialRampToValueAtTime(
      hz * (kind === "hit" ? 0.55 : kind === "fired" ? 0.72 : 1.04),
      time + duration,
    );
    gain.gain.setValueAtTime(0.06, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    o.connect(gain).connect(ctx.destination);
    o.start(time);
    o.stop(time + duration);
  });
}
