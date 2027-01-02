let ctx: AudioContext | undefined;
export function unlock() {
  if (window.AudioContext) {
    ctx ??= new AudioContext();
    void ctx.resume();
  }
}
export function play(
  kind: "strike" | "cup" | "cash" | "upgrade",
  muted: boolean,
) {
  if (!ctx || muted) return;
  const audio = ctx;
  const notes = {
    strike: [1350],
    cup: [480, 320],
    cash: [820, 1250],
    upgrade: [392, 494, 587, 784],
  }[kind];
  notes.forEach((freq, i) => {
    const tone = audio.createOscillator(),
      gain = audio.createGain(),
      t = audio.currentTime + 0.075 * i;
    tone.frequency.value = freq;
    if (kind === "strike" || kind === "cup")
      tone.frequency.exponentialRampToValueAtTime(freq * 0.3, t + 0.055);
    gain.gain.setValueAtTime(0.038, t);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      t + (kind === "strike" ? 0.065 : 0.35),
    );
    tone.connect(gain).connect(audio.destination);
    tone.start(t);
    tone.stop(t + 0.4);
  });
}
