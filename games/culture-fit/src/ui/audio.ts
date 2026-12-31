class SoundBank {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureCtx(): AudioContext | null {
    if (this.muted || typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = "sine",
    gainVal = 0.08,
    delay = 0,
  ): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  pickup(): void {
    this.tone(523, 0.09, "triangle", 0.09, 0);
    this.tone(659, 0.12, "triangle", 0.09, 0.07);
  }

  objective(): void {
    this.tone(440, 0.09, "triangle", 0.1, 0);
    this.tone(554, 0.09, "triangle", 0.1, 0.08);
    this.tone(659, 0.16, "triangle", 0.11, 0.16);
  }

  decoy(): void {
    this.tone(740, 0.08, "sine", 0.08, 0);
    this.tone(880, 0.12, "sine", 0.08, 0.08);
  }

  alert(): void {
    this.tone(310, 0.11, "sawtooth", 0.07, 0);
    this.tone(415, 0.16, "sawtooth", 0.08, 0.09);
  }

  bluffPass(): void {
    this.tone(523, 0.09, "triangle", 0.1, 0);
    this.tone(659, 0.09, "triangle", 0.1, 0.08);
    this.tone(784, 0.18, "triangle", 0.1, 0.16);
  }

  bluffFail(): void {
    this.tone(240, 0.14, "sawtooth", 0.09, 0);
    this.tone(185, 0.24, "sawtooth", 0.1, 0.12);
  }

  fired(): void {
    this.tone(260, 0.16, "sawtooth", 0.09, 0);
    this.tone(220, 0.16, "sawtooth", 0.09, 0.16);
    this.tone(165, 0.35, "sawtooth", 0.1, 0.32);
  }

  victory(): void {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => this.tone(n, 0.18, "triangle", 0.1, i * 0.1));
  }
}

export const sound = new SoundBank();
