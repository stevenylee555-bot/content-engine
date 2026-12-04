/**
 * Placeholder music, synthesised from scratch so there is no third-party audio anywhere.
 * Simple chiptune: kick + hat drums, bass, chord stabs, and (for the song) a lead melody
 * that follows the lyric lines. Replace with a licensed music service once research clears one.
 */
import { writeWav } from './wav';

const SR = 44100;

const midiHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

// I–V–vi–IV in C major, one chord per bar.
const CHORDS = [
  [60, 64, 67], // C
  [55, 59, 62], // G
  [57, 60, 64], // Am
  [53, 57, 60], // F
];

// Lead melody per bar (8 eighth notes), picked from C major pentatonic. 0 = rest.
const MELODY = [
  [72, 72, 74, 76, 76, 74, 72, 0],
  [74, 74, 76, 79, 79, 76, 74, 0],
  [76, 76, 74, 72, 72, 69, 72, 0],
  [69, 72, 74, 72, 69, 67, 69, 0],
];

type Opts = { seconds: number; bpm: number; lead: boolean; leadFrom?: number; leadTo?: number; gain?: number };

export const synthMusic = (o: Opts): Float32Array => {
  const n = Math.round(o.seconds * SR);
  const out = new Float32Array(n);
  const beat = 60 / o.bpm;
  const bar = beat * 4;
  const add = (start: number, dur: number, fn: (t: number) => number) => {
    const s = Math.round(start * SR);
    const e = Math.min(n, s + Math.round(dur * SR));
    for (let i = Math.max(0, s); i < e; i++) out[i] += fn((i - s) / SR);
  };
  const env = (t: number, a: number, d: number) => (t < a ? t / a : Math.exp(-(t - a) / d));
  const square = (f: number, t: number) => (Math.sin(2 * Math.PI * f * t) > 0 ? 1 : -1);
  const tri = (f: number, t: number) => 2 * Math.abs(2 * ((t * f) % 1) - 1) - 1;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

  const bars = Math.ceil(o.seconds / bar);
  for (let b = 0; b < bars; b++) {
    const t0 = b * bar;
    const ch = CHORDS[b % 4];
    const fadeIn = Math.min(1, b / 1.5);
    for (let k = 0; k < 4; k++) {
      const tb = t0 + k * beat;
      // kick on every beat
      add(tb, 0.25, (t) => 0.55 * fadeIn * Math.sin(2 * Math.PI * (50 + 90 * Math.exp(-t * 30)) * t) * Math.exp(-t * 12));
      // hat on the off-beat
      add(tb + beat / 2, 0.05, (t) => 0.08 * fadeIn * rnd() * Math.exp(-t * 80));
      // bass: root, octave down, eighth notes
      add(tb, beat * 0.45, (t) => 0.18 * tri(midiHz(ch[0] - 24), t) * env(t, 0.005, 0.2));
      add(tb + beat / 2, beat * 0.45, (t) => 0.12 * tri(midiHz(ch[0] - 12), t) * env(t, 0.005, 0.15));
      // chord stab on beats 2 and 4
      if (k % 2 === 1)
        for (const m of ch) add(tb, beat * 0.5, (t) => 0.045 * square(midiHz(m), t) * env(t, 0.01, 0.12));
    }
    // lead melody
    if (o.lead && t0 >= (o.leadFrom ?? 0) && t0 < (o.leadTo ?? Infinity)) {
      MELODY[b % 4].forEach((m, i) => {
        if (!m) return;
        add(t0 + (i * beat) / 2, beat * 0.45, (t) => 0.09 * (square(midiHz(m), t) * 0.6 + Math.sin(2 * Math.PI * midiHz(m) * t) * 0.4) * env(t, 0.01, 0.25));
      });
    }
  }
  // fade out last 2 s, normalise
  const fo = 2 * SR;
  for (let i = 0; i < fo; i++) out[n - 1 - i] *= i / fo;
  let peak = 0;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  const g = (o.gain ?? 0.9) / (peak || 1);
  for (let i = 0; i < n; i++) out[i] *= g;
  return out;
};

export const writeMusic = (file: string, o: Opts) => writeWav(file, synthMusic(o), SR);
