/** Lightweight synthesized Web Audio SFX. No audio files, no network. */
export class SoundBoard {
  private ctx: AudioContext | null = null;
  enabled = true;

  unlock(): void {
    try {
      if (!this.ctx) {
        const Ctor =
          typeof AudioContext !== "undefined"
            ? AudioContext
            : (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        this.ctx = new Ctor();
      }
      if (this.ctx.state === "suspended") void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  }

  private tone(
    freq: number,
    start: number,
    dur: number,
    type: OscillatorType = "sine",
    gain = 0.18,
    slideTo?: number,
  ): void {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  private noise(start: number, dur: number, gain = 0.12, filterFreq = 1200): void {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + start;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = filterFreq;
    const g = ctx.createGain();
    g.gain.value = gain;
    src.connect(filter).connect(g).connect(ctx.destination);
    src.start(t0);
  }

  tap(): void {
    this.tone(660, 0, 0.09, "triangle", 0.12);
  }

  pop(): void {
    this.tone(420, 0, 0.12, "sine", 0.2, 900);
  }

  chime(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, i * 0.08, 0.35, "sine", 0.16));
  }

  sparkle(): void {
    [1318, 1568, 2093, 1760, 2349].forEach((f, i) => this.tone(f, i * 0.05, 0.22, "triangle", 0.08));
  }

  gentle(): void {
    this.tone(392, 0, 0.18, "sine", 0.12);
    this.tone(494, 0.12, 0.22, "sine", 0.1);
  }

  /** Rising xylophone note for counting: step 1..10. */
  xylophone(step: number): void {
    const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5, 1174.66, 1318.51];
    const f = scale[Math.max(0, Math.min(scale.length - 1, step - 1))]!;
    this.tone(f, 0, 0.4, "triangle", 0.22);
    this.tone(f * 2, 0, 0.25, "sine", 0.06);
  }

  celebrate(): void {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this.tone(f, i * 0.09, 0.4, "triangle", 0.16));
    this.sparkle();
  }

  firework(): void {
    this.noise(0, 0.25, 0.1, 2500);
    [880, 1174, 1568, 2093].forEach((f, i) => this.tone(f, 0.05 + i * 0.06, 0.5, "sine", 0.1));
  }

  door(): void {
    this.tone(300, 0, 0.16, "square", 0.05, 520);
    this.tone(700, 0.1, 0.12, "triangle", 0.1);
  }

  snap(): void {
    this.tone(880, 0, 0.08, "square", 0.06);
    this.tone(1320, 0.05, 0.12, "sine", 0.12);
  }

  animal(kind: string): void {
    switch (kind) {
      case "cow":
        this.tone(180, 0, 0.7, "sawtooth", 0.12, 140);
        this.tone(90, 0, 0.7, "sine", 0.12, 70);
        break;
      case "duck":
        this.tone(520, 0, 0.12, "square", 0.08, 380);
        this.tone(520, 0.18, 0.12, "square", 0.08, 380);
        break;
      case "dog":
        this.tone(300, 0, 0.1, "sawtooth", 0.12, 160);
        this.tone(320, 0.18, 0.1, "sawtooth", 0.12, 170);
        break;
      case "cat":
        this.tone(600, 0, 0.45, "sine", 0.12, 900);
        this.tone(900, 0.3, 0.3, "sine", 0.08, 650);
        break;
      case "frog":
        this.tone(160, 0, 0.16, "square", 0.08, 120);
        this.tone(150, 0.2, 0.2, "square", 0.08, 110);
        break;
      case "lion":
        this.noise(0, 0.6, 0.16, 500);
        this.tone(110, 0, 0.6, "sawtooth", 0.12, 70);
        break;
      case "elephant":
        this.tone(420, 0, 0.6, "sawtooth", 0.1, 980);
        break;
      case "pig":
        this.tone(240, 0, 0.12, "square", 0.08, 180);
        this.tone(260, 0.16, 0.14, "square", 0.08, 170);
        break;
      default:
        this.pop();
    }
  }
}
