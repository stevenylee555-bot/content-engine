import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, CHIP, FONT } from '../../theme';
import { Stage } from './Tokens';

type Props = { prompt: string; candidates: { text: string; p: number }[]; pick: number; dur: number; note?: string };

/**
 * The prompt so far, the model's odds for the next token as bars, then the chosen token
 * flies up and joins the prompt. Repeating this beat with a longer prompt shows the loop.
 */
export const NextWord: React.FC<Props> = ({ prompt, candidates, pick, dur, note }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pickAt = Math.max(1.5, dur * 0.5);
  const chosen = interpolate(t, [pickAt, pickAt + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const fly = spring({ frame: frame - (pickAt + 0.5) * fps, fps, config: { damping: 15 } });
  const max = Math.max(...candidates.map((c) => c.p));
  const word = candidates[pick].text;

  return (
    <Stage note={note}>
      {/* prompt box */}
      <div
        style={{
          width: 920,
          minHeight: 190,
          background: C.bg2,
          border: `4px solid ${C.grid}`,
          borderRadius: 28,
          padding: '28px 36px',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 62,
          color: C.ink,
          lineHeight: 1.25,
          boxSizing: 'border-box',
        }}
      >
        {prompt}
        <span
          style={{
            color: C.yellow,
            display: 'inline-block',
            opacity: fly,
            transform: `translateY(${(1 - fly) * 300}px) scale(${1 + (1 - fly) * 0.3})`,
          }}
        >
          {fly > 0.02 ? `\u00A0${word}` : ''}
        </span>
        <span style={{ color: C.cyan, opacity: Math.floor(t * 2.5) % 2 ? 1 : 0 }}>▌</span>
      </div>

      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: C.dim, margin: '40px 0 18px', letterSpacing: 2 }}>
        NEXT TOKEN ODDS
      </div>

      <div style={{ width: 920, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {candidates.map((c, i) => {
          const grow = spring({ frame: frame - 8 - i * 5, fps, config: { damping: 18 } });
          const isPick = i === pick;
          const fade = isPick ? 1 : 1 - chosen * 0.6;
          const col = CHIP[i % CHIP.length];
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20, opacity: fade }}>
              <div
                style={{
                  width: 230,
                  textAlign: 'right',
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: 52,
                  color: isPick && chosen > 0.5 ? C.yellow : C.ink,
                }}
              >
                {c.text}
              </div>
              <div style={{ flex: 1, height: 62, background: '#0A0C1D', borderRadius: 14, overflow: 'hidden', position: 'relative' }}>
                <div
                  style={{
                    width: `${(c.p / max) * 100 * grow}%`,
                    height: '100%',
                    background: isPick && chosen > 0 ? C.yellow : col,
                    borderRadius: 14,
                    boxShadow: isPick && chosen > 0.5 ? `0 0 ${30 * chosen}px ${C.yellow}` : 'none',
                  }}
                />
              </div>
              <div style={{ width: 130, fontFamily: FONT, fontWeight: 900, fontSize: 48, color: C.ink, opacity: grow }}>
                {Math.round(c.p * 100 * grow)}%
              </div>
            </div>
          );
        })}
      </div>
    </Stage>
  );
};
