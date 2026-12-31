class RetroAudio {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensure(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === "undefined") return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, dur: number, type: OscillatorType = "square", vol = 0.08, delay = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.01);
  }

  blip() {
    this.tone(660, 0.05, "square", 0.05);
  }

  step() {
    this.tone(180, 0.03, "triangle", 0.03);
  }

  hit(eff: number) {
    if (eff >= 2) {
      this.tone(520, 0.08, "square", 0.09, 0);
      this.tone(780, 0.12, "square", 0.09, 0.07);
      this.tone(1040, 0.14, "square", 0.08, 0.14);
    } else if (eff <= 0.5) {
      this.tone(220, 0.09, "triangle", 0.07, 0);
      this.tone(160, 0.12, "triangle", 0.06, 0.08);
    } else {
      this.tone(360, 0.07, "sawtooth", 0.07, 0);
      this.tone(240, 0.08, "square", 0.06, 0.06);
    }
  }

  heal() {
    const notes = [523.25, 523.25, 523.25, 659.25, 783.99];
    const delays = [0, 0.13, 0.26, 0.39, 0.52];
    notes.forEach((n, i) => this.tone(n, 0.11, "triangle", 0.09, delays[i]));
  }

  wobble() {
    this.tone(320, 0.08, "triangle", 0.06, 0);
    this.tone(420, 0.08, "triangle", 0.06, 0.1);
  }

  recruitSuccess() {
    this.tone(523.25, 0.1, "square", 0.08, 0);
    this.tone(659.25, 0.1, "square", 0.08, 0.1);
    this.tone(783.99, 0.1, "square", 0.08, 0.2);
    this.tone(1046.5, 0.26, "square", 0.09, 0.32);
  }

  levelUp() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, i) => this.tone(n, 0.11, "square", 0.08, i * 0.09));
  }

  badgeFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const delays = [0, 0.11, 0.22, 0.33, 0.48, 0.6];
    notes.forEach((n, i) => this.tone(n, 0.16, "square", 0.09, delays[i]));
  }

  encounter() {
    const notes = [330, 392, 494, 587, 659];
    notes.forEach((n, i) => this.tone(n, 0.06, "sawtooth", 0.07, i * 0.05));
  }
}

export const sfx = new RetroAudio();
