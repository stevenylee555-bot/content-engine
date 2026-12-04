import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT } from '../theme';
import type { Word } from '../types';

/**
 * Word-by-word captions. Words are shown in short groups (max ~4 words / 18 chars)
 * so a phone viewer can read a group in one glance; the word being spoken is highlighted.
 */
export const groupWords = (words: Word[], maxChars = 18, maxWords = 4): Word[][] => {
  const groups: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    const len = cur.reduce((n, x) => n + x.text.length + 1, 0) + w.text.length;
    if (cur.length && (len > maxChars || cur.length >= maxWords)) {
      groups.push(cur);
      cur = [];
    }
    cur.push(w);
    // End a group at sentence punctuation.
    if (/[.!?,:;]$/.test(w.text)) {
      groups.push(cur);
      cur = [];
    }
  }
  if (cur.length) groups.push(cur);
  return groups;
};

export const Captions: React.FC<{ words: Word[]; color?: string; y?: number; size?: number }> = ({
  words,
  color = C.yellow,
  y = 1130,
  size = 78,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const groups = groupWords(words);
  // Show the group whose time span contains t; between groups keep the last one up.
  let g = groups.find((gr) => t >= gr[0].start && t < gr[gr.length - 1].end + 0.05);
  if (!g) g = [...groups].reverse().find((gr) => t >= gr[0].start);
  if (!g) return null;
  const pop = Math.min(1, (t - g[0].start) * 8);
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        top: y,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '0 22px',
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.12,
        textTransform: 'uppercase',
        transform: `scale(${0.9 + 0.1 * pop})`,
      }}
    >
      {g.map((w, i) => {
        const active = t >= w.start && t < w.end;
        const spoken = t >= w.start;
        return (
          <span
            key={i}
            style={{
              color: active ? color : spoken ? C.ink : 'rgba(244,245,255,0.55)',
              WebkitTextStroke: '3px #000',
              paintOrder: 'stroke fill',
              textShadow: '0 6px 0 rgba(0,0,0,0.6)',
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
