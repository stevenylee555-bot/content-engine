import type { Word } from '../render/types';

/** Speaking rate used when no voice audio exists yet (words per second). Kokoro reads at roughly this pace. */
export const EST_WPS = 2.6;
export const GAP = 0.35; // pause between beats, seconds

export const estimateSeconds = (say: string) => Math.max(1, say.split(/\s+/).filter(Boolean).length / EST_WPS + 0.2);

/**
 * Spread a line's words across [start, end], weighting by word length plus a little extra
 * after punctuation. Good to within a few frames for short lines; Whisper replaces this in phase 2.
 */
export const spreadWords = (say: string, start: number, end: number): Word[] => {
  const parts = say.split(/\s+/).filter(Boolean);
  const weight = (w: string) => w.replace(/[^\p{L}\p{N}]/gu, '').length + 2 + (/[.!?…]$/.test(w) ? 4 : /[,;:]$/.test(w) ? 2 : 0);
  const total = parts.reduce((n, w) => n + weight(w), 0);
  const words: Word[] = [];
  let t = start;
  for (const w of parts) {
    const d = ((end - start) * weight(w)) / total;
    words.push({ text: w, start: +t.toFixed(3), end: +(t + d).toFixed(3) });
    t += d;
  }
  return words;
};
