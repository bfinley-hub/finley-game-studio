/**
 * Spoken prompts via the Web Speech API, with a silent visual fallback.
 * If speechSynthesis is missing or throws, callers still get on-screen text.
 */
export interface SpeakResult {
  spoken: boolean;
  text: string;
}

type SynthLike = {
  cancel(): void;
  speak(u: SpeechSynthesisUtterance): void;
  getVoices?(): SpeechSynthesisVoice[];
};

export function getSynth(): SynthLike | null {
  try {
    const s = (globalThis as unknown as { speechSynthesis?: SynthLike }).speechSynthesis;
    return s && typeof s.speak === "function" ? s : null;
  } catch {
    return null;
  }
}

export function speechAvailable(): boolean {
  return getSynth() !== null && typeof SpeechSynthesisUtterance !== "undefined";
}

function pickVoice(synth: SynthLike): SpeechSynthesisVoice | null {
  try {
    const voices = synth.getVoices?.() ?? [];
    const en = voices.filter((v) => /^en/i.test(v.lang));
    return (
      en.find((v) => /female|samantha|karen|victoria|zira|google us english/i.test(v.name)) ??
      en.find((v) => v.default) ??
      en[0] ??
      null
    );
  } catch {
    return null;
  }
}

export class Speaker {
  enabled = true;
  lastText = "";

  /** Speak text. Returns whether audio speech was actually requested. */
  say(text: string, opts: { rate?: number; pitch?: number; interrupt?: boolean } = {}): SpeakResult {
    this.lastText = text;
    if (!this.enabled) return { spoken: false, text };
    const synth = getSynth();
    if (!synth || typeof SpeechSynthesisUtterance === "undefined") return { spoken: false, text };
    try {
      if (opts.interrupt !== false) synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = opts.rate ?? 0.9;
      u.pitch = opts.pitch ?? 1.25;
      u.lang = "en-US";
      const voice = pickVoice(synth);
      if (voice) u.voice = voice;
      synth.speak(u);
      return { spoken: true, text };
    } catch {
      return { spoken: false, text };
    }
  }

  /** Queue a follow-up phrase without cutting off the current one. */
  then(text: string, opts: { rate?: number; pitch?: number } = {}): SpeakResult {
    return this.say(text, { ...opts, interrupt: false });
  }

  repeat(): SpeakResult {
    return this.say(this.lastText);
  }

  stop(): void {
    try {
      getSynth()?.cancel();
    } catch {
      /* ignore */
    }
  }
}
