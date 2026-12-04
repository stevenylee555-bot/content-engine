// Shared types between the render pipeline (Node) and the Remotion compositions (browser).

export type Word = { text: string; start: number; end: number };

export type Token = { text: string; id: number };

export type Visual =
  | { type: 'bigtext'; text: string; sub?: string; color?: string }
  | { type: 'tokens'; text: string; tokens?: Token[]; show: 'plain' | 'split' | 'ids' | 'numbers'; note?: string }
  | { type: 'nextword'; prompt: string; candidates: { text: string; p: number }[]; pick: number; note?: string }
  | { type: 'window'; words: string[]; size: number; note?: string }
  | { type: 'stat'; value: string; label: string; sub?: string }
  | { type: 'none' };

export type Pose = 'idle' | 'point' | 'shrug' | 'shocked' | 'proud';

export type Speaker = 'glitch' | 'dot';

/** One spoken (or sung) line, with timing in seconds from the start of the video. */
export type Beat = {
  say: string;
  speaker: Speaker;
  pose?: Pose;
  visual?: Visual;
  start: number;
  end: number;
  words: Word[];
};

export type VideoProps = {
  id: string;
  treatment: 'explainer' | 'song' | 'skit';
  title: string;
  /** Short line pinned at the top: what the video teaches. */
  topic: string;
  beats: Beat[];
  /** File in /public, e.g. "audio/tokens-explainer.wav". Optional: renders silent without it. */
  audio?: string;
  /** Background music bed (explainer/skit) or the song track (song). */
  music?: string;
  musicVolume?: number;
  durationInSeconds: number;
  /** Small on-screen disclosure, e.g. that probabilities are illustrative. */
  footnote?: string;
};
