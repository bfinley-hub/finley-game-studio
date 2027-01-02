import type { Cue } from "../engine/types";
import { musicTempo } from "../engine/boost";
const hz = (key: number) => 440 * 2 ** ((key - 69) / 12);
const chords = [
  [50, 57, 61, 66],
  [45, 52, 59, 64],
  [47, 54, 62, 66],
  [43, 50, 59, 62],
];
const melody = [
  [74, 0, 78, 81, 0, 78, 76, 0],
  [73, 0, 76, 0, 83, 81, 0, 76],
  [74, 78, 0, 81, 0, 83, 85, 0],
  [83, 0, 79, 78, 0, 74, 0, 76],
  [78, 0, 81, 0, 86, 0, 85, 81],
  [83, 81, 0, 76, 0, 73, 76, 0],
  [78, 0, 74, 0, 81, 83, 0, 78],
  [79, 0, 83, 0, 81, 0, 76, 0],
];
export class Sound {
  private ctx?: AudioContext;
  private master?: GainNode;
  private next = 0;
  private step = 0;
  muted = false;
  private targetTempo = 1;
  private tempo = 1;
  setSpeed(multiplier: number) {
    this.targetTempo = musicTempo(multiplier);
  }
  private paused=false;
  pause(value:boolean){
    this.paused=value;
    if(value)void this.ctx?.suspend();
    else this.unlock();
  }
  unlock() {
    if(this.paused)return;
    if (!window.AudioContext) return;
    if (!this.ctx) {
      const a = (this.ctx = new AudioContext());
      this.master = a.createGain();
      this.master.gain.value = this.muted ? 0 : 0.52;
      this.master.connect(a.destination);
      this.next = a.currentTime + 0.04;
      this.schedule();
      window.setInterval(() => this.schedule(), 45);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }
  toggle() {
    this.muted = !this.muted;
    this.master?.gain.setTargetAtTime(
      this.muted ? 0 : 0.52,
      this.ctx!.currentTime,
      0.012,
    );
  }
  private tone(
    time: number,
    f: number,
    duration: number,
    volume: number,
    type: OscillatorType = "sine",
    end = f,
    attack = 0.009,
  ) {
    const a = this.ctx!,
      o = a.createOscillator(),
      g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, time);
    o.frequency.exponentialRampToValueAtTime(end, time + duration);
    g.gain.setValueAtTime(0, time);
    g.gain.linearRampToValueAtTime(volume, time + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    o.connect(g);
    g.connect(this.master!);
    o.start(time);
    o.stop(time + duration + 0.01);
  }
  private schedule() {
    const now = this.ctx!.currentTime;
    if (this.next < now) this.next = now + 0.015;
    while (this.next < now + 0.16) {
      this.tempo += (this.targetTempo - this.tempo) * 0.16;
      if (Math.abs(this.targetTempo - this.tempo) < 0.001) this.tempo = this.targetTempo;
      const tempo = this.tempo;
      const i = this.step % 8,
        bar = Math.floor(this.step / 8) % 8,
        chord = chords[bar % 4],
        time = this.next;
      if (!this.muted) {
        if (!i)
          for (const key of chord) {
            this.tone(time, hz(key), 3, 0.047, "triangle", hz(key), 0.33);
            this.tone(time, hz(key) * 1.004, 2.5, 0.029, "sine", hz(key), 0.28);
          }
        if (i % 2 === 0) this.tone(time, 135, 0.19, 0.16, "sine", 39);
        this.tone(
          time,
          hz(chord[[0, 1, 0, 2, 0, 1, 3, 1][i]] - 12),
          0.33 / tempo,
          0.095,
          "triangle",
        );
        this.tone(time + 0.129 / tempo, hz(chord[(i + 1) % 4] + 12), 0.25 / tempo, 0.037);
        const lead = melody[bar][i];
        if (lead) {
          this.tone(time, hz(lead), 0.43 / tempo, 0.074, "triangle");
          this.tone(time + 0.39 / tempo, hz(lead), 0.44 / tempo, 0.021);
        }
      }
      this.next += 60 / (114 * tempo) / 2;
      this.step++;
    }
  }
  effect(kind: Cue) {
    if (!this.ctx || this.muted) return;
    const time = this.ctx.currentTime;
    const notes = {
      finish:[74,81,86,90,88,90,93,98],
      super:[78,85,90,93,97,102],
      biome:[81,85,88,93,100],
      jump: [76, 81],
      wings: [81, 85, 88, 93],
      dash: [69, 76, 81, 85],
      star: [74, 78, 81, 86, 90, 93],
      fairy: [86, 90, 93],
      dolphin: [76, 83, 88, 95],
      rescue: [62, 69, 76, 81, 78, 86],
      wish: [62, 66, 69, 74, 78, 81, 86],
    }[kind];
    const delay =
      kind === "wish" || kind==="finish"
        ? 0.105
        : kind === "star"
          ? 0.018
          : kind === "rescue"
            ? 0.08
            : 0.046;
    notes.forEach((key, i) =>
      this.tone(
        time + i * delay,
        hz(key),
        0.37,
        kind === "dolphin" ? 0.048 : 0.115,
      ),
    );
    if (kind === "dash")
      for (let j = 0; j < 10; j++)
        this.tone(
          time,
          180 + j * 21,
          0.32,
          0.03,
          "triangle",
          1700 + j * 91,
          0.09,
        );
    if (kind === "star"||kind==="super") this.tone(time, 920, 0.098, 0.32, "triangle", 50);
    if (kind === "rescue") {
      this.tone(time, 120, 0.28, 0.25, "triangle", 780);
      for (let j = 0; j < 3; j++)
        this.tone(
          time + 0.21 + j * 0.12,
          590 + j * 60,
          0.11,
          0.15,
          "sine",
          970 + j * 80,
        );
    }
  }
}
