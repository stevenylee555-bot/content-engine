import { describe, expect, it } from 'vitest';
import { blocklistCheck, factCheck, loadConcept } from '../src/pipeline/checks';
import { groupWords } from '../src/render/components/Captions';
import { spreadWords } from '../src/pipeline/timing';
import { segments } from '../src/render/components/Frame';
import fs from 'node:fs';
import path from 'node:path';

describe('script checks (hard rules 1 and 7)', () => {
  it('passes all three sample scripts', () => {
    for (const f of ['tokens-explainer', 'next-word-song', 'context-window-skit']) {
      const s = JSON.parse(fs.readFileSync(path.join(__dirname, `../content/scripts/${f}.json`), 'utf8'));
      const lines = s.beats ?? s.lyrics;
      expect(factCheck(lines, loadConcept(s.concept))).toEqual([]);
      expect(blocklistCheck(lines.map((l: { say: string }) => l.say))).toEqual([]);
    }
  });

  it('fails an unverified or unknown claim', () => {
    const concept = { id: 'x', title: 'x', claims: [{ id: 'c1', claim: 'x', source: 'https://example.org', status: 'unchecked' }] };
    const errors = factCheck([{ claims: ['c1', 'c9'] }], concept);
    expect(errors).toContain('claim c1 is "unchecked", not verified');
    expect(errors).toContain('beat 1 cites unknown claim "c9"');
  });

  it('catches blocked names case-insensitively as whole words', () => {
    expect(blocklistCheck(['as elon musk once said'])).toHaveLength(1);
    expect(blocklistCheck(['a pikachu-style mascot'])).toHaveLength(1);
    expect(blocklistCheck(['Muskrat facts'])).toHaveLength(0);
  });
});

describe('caption timing', () => {
  it('spreads words across the line in order with no gaps', () => {
    const w = spreadWords('Tokenization is lowkey unhinged!', 1, 3);
    expect(w[0].start).toBe(1);
    expect(w[w.length - 1].end).toBeCloseTo(3, 2);
    for (let i = 1; i < w.length; i++) expect(w[i].start).toBeCloseTo(w[i - 1].end, 2);
  });

  it('groups captions into short phone-readable chunks, breaking at punctuation', () => {
    const groups = groupWords(spreadWords('AI cannot read. Not one single word, honestly not even close.', 0, 4));
    for (const g of groups) expect(g.map((x) => x.text).join(' ').length).toBeLessThanOrEqual(22);
    expect(groups[0].map((x) => x.text)).toEqual(['AI', 'cannot', 'read.']);
  });

  it('holds the last diagram to the end of the video', () => {
    const beat = (start: number, end: number, v?: boolean) => ({ say: 'x', speaker: 'glitch' as const, start, end, words: [], visual: v ? { type: 'none' as const } : undefined });
    const segs = segments([beat(0, 2, true), beat(2, 4), beat(4, 6, true)], 30, 240);
    expect(segs.map((s) => [s.from, s.frames])).toEqual([[0, 120], [120, 120]]);
  });
});
