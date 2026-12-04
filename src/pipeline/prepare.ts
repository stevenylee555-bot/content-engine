/**
 * Turn a script file into the props a Remotion composition renders:
 * checks the facts and block list, computes real token splits, voices each line
 * (or estimates timing when no voice is available), and lays everything on a timeline.
 */
import fs from 'node:fs';
import path from 'node:path';
import { getEncoding } from 'js-tiktoken';
import type { Beat, Pose, Speaker, VideoProps, Visual } from '../render/types';
import { blocklistCheck, factCheck, loadConcept } from './checks';
import { GAP, estimateSeconds, spreadWords } from './timing';
import type { VoiceProvider } from '../providers/voice';
import { writeWav } from './wav';
import { writeMusic } from './synth-music';

export const ROOT = path.resolve(__dirname, '../..');

type ScriptBeat = { say: string; speaker?: Speaker; pose?: Pose; visual?: Visual; claims?: string[]; start?: number; end?: number };

export type Script = {
  id: string;
  concept: string;
  treatment: 'explainer' | 'song' | 'skit';
  topic: string;
  footnote?: string;
  tags?: Record<string, string>;
  beats?: ScriptBeat[];
  /** Song only: lines with fixed start/end seconds, sung over `audio`. */
  lyrics?: ScriptBeat[];
  audio?: string;
  bpm?: number;
  durationInSeconds?: number;
};

export const loadScript = (file: string): Script => JSON.parse(fs.readFileSync(file, 'utf8'));

const enc = getEncoding('o200k_base');

/** Replace token visuals' text with the real tokenizer output so the diagram never lies. */
const withTokens = (v?: Visual): Visual | undefined => {
  if (!v || v.type !== 'tokens') return v;
  const ids = enc.encode(v.text);
  return { ...v, tokens: ids.map((id) => ({ id, text: enc.decode([id]) })) };
};

const visualText = (v?: Visual): string[] => {
  if (!v) return [];
  switch (v.type) {
    case 'bigtext':
      return [v.text, v.sub ?? ''];
    case 'tokens':
      return [v.text, v.note ?? ''];
    case 'nextword':
      return [v.prompt, ...v.candidates.map((c) => c.text)];
    case 'window':
      return v.words;
    case 'stat':
      return [v.value, v.label, v.sub ?? ''];
    default:
      return [];
  }
};

export type Prepared = { props: VideoProps; voiced: boolean; warnings: string[] };

export const prepare = async (script: Script, voice?: VoiceProvider, voices: Record<string, string> = {}): Promise<Prepared> => {
  const lines = script.treatment === 'song' ? script.lyrics ?? [] : script.beats ?? [];
  if (!lines.length) throw new Error(`${script.id}: no beats or lyrics`);

  // Hard rules 1 and 7, checked before any rendering work.
  const concept = loadConcept(script.concept);
  const errors = [
    ...factCheck(lines, concept),
    ...blocklistCheck([script.topic, script.footnote ?? '', ...lines.flatMap((b) => [b.say, ...visualText(b.visual)])]),
  ];
  if (errors.length) throw new Error(`${script.id} failed checks:\n  - ${errors.join('\n  - ')}`);

  const warnings: string[] = [];
  const beats: Beat[] = [];
  let audio: string | undefined;
  let music: string | undefined;
  let voiced = false;

  if (script.treatment === 'song') {
    // Song: the track and line timings are given; spread words inside each line.
    for (const l of lines) {
      if (l.start == null || l.end == null) throw new Error(`${script.id}: every lyric line needs start and end`);
      beats.push({ say: l.say, speaker: 'glitch', pose: l.pose, visual: withTokens(l.visual), start: l.start, end: l.end, words: spreadWords(l.say, l.start, l.end) });
    }
    audio = script.audio;
    if (audio === 'audio/placeholder-song.wav') {
      writeMusic(path.join(ROOT, 'public', audio), { seconds: script.durationInSeconds ?? 60, bpm: script.bpm ?? 100, lead: true, leadFrom: 4.8 });
      warnings.push('Song uses the synthesised placeholder track (instrumental lead line, no sung vocal).');
    }
  } else {
    // Explainer / skit: voice each line, or estimate timing if no voice provider is available.
    let t = 0.4;
    const chunks: Float32Array[] = [];
    let sr = 24000;
    for (const b of lines) {
      const speaker = b.speaker ?? 'glitch';
      let dur = estimateSeconds(b.say);
      if (voice) {
        const s = await voice.synth(b.say, voices[speaker] ?? 'am_puck');
        sr = s.sampleRate;
        dur = s.samples.length / s.sampleRate;
        chunks.push(s.samples);
      }
      beats.push({ say: b.say, speaker, pose: b.pose, visual: withTokens(b.visual), start: +t.toFixed(3), end: +(t + dur).toFixed(3), words: spreadWords(b.say, t, t + dur) });
      t += dur + GAP;
    }
    if (voice) {
      voiced = true;
      // Lay the clips on one track with the same gaps the timeline uses.
      const total = Math.ceil((t + 1) * sr);
      const track = new Float32Array(total);
      beats.forEach((b, i) => track.set(chunks[i], Math.round(b.start * sr)));
      audio = `audio/${script.id}.wav`;
      writeWav(path.join(ROOT, 'public', audio), track, sr);
    } else {
      warnings.push('No voice: timing estimated at 2.6 words/s and the video has music only.');
    }
    music = `audio/bed-${script.id}.wav`;
    writeMusic(path.join(ROOT, 'public', music), { seconds: t + 2, bpm: 96, lead: false, gain: 0.9 });
  }

  const last = beats[beats.length - 1].end;
  const durationInSeconds = script.durationInSeconds ?? +(last + 1.6).toFixed(2);
  return {
    voiced,
    warnings,
    props: {
      id: script.id,
      treatment: script.treatment,
      title: concept.title,
      topic: script.topic,
      footnote: script.footnote,
      beats,
      audio,
      music,
      musicVolume: script.treatment === 'song' ? 1 : voiced ? 0.12 : 0.35,
      durationInSeconds,
      ...(script.bpm ? { bpm: script.bpm } : {}),
    } as VideoProps,
  };
};
