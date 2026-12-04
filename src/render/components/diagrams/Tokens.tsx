import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, CHIP, FONT, MONO } from '../../theme';
import type { Token } from '../../types';

type Props = { text: string; tokens: Token[]; show: 'plain' | 'split' | 'ids' | 'numbers'; note?: string };

/**
 * A sentence, then the same sentence cut into real tokenizer output, then each token's ID.
 * Each mode starts from where the previous one ended, so consecutive beats read as one motion.
 */
export const Tokens: React.FC<Props> = ({ text, tokens, show, note }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (show === 'numbers') {
    // Chips collapse into a single list of numbers: what the model actually receives.
    const k = spring({ frame, fps, config: { damping: 200 } });
    return (
      <Stage note={note}>
        <div style={{ fontFamily: FONT, fontWeight: 800, color: C.dim, fontSize: 40, marginBottom: 30, opacity: k }}>
          WHAT THE MODEL SEES
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18, maxWidth: 900 }}>
          {tokens.map((tok, i) => {
            const d = spring({ frame: frame - i * 3, fps, config: { damping: 14 } });
            return (
              <div
                key={i}
                style={{
                  fontFamily: MONO,
                  fontWeight: 700,
                  fontSize: 56,
                  color: CHIP[i % CHIP.length],
                  background: C.bg2,
                  border: `3px solid ${CHIP[i % CHIP.length]}`,
                  borderRadius: 16,
                  padding: '10px 18px',
                  transform: `scale(${d}) translateY(${(1 - d) * 40}px)`,
                }}
              >
                {tok.id}
              </div>
            );
          })}
        </div>
      </Stage>
    );
  }

  const typed = show === 'plain' ? Math.floor(interpolate(t, [0, 1.2], [0, text.length], { extrapolateRight: 'clamp' })) : text.length;
  let consumed = 0;

  return (
    <Stage note={note}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-start', maxWidth: 960, rowGap: 34 }}>
        {tokens.map((tok, i) => {
          const start = consumed;
          consumed += tok.text.length;
          const visible = tok.text.slice(0, Math.max(0, typed - start));
          if (!visible) return null;
          // split: chips separate one after another
          const sp = show === 'plain' ? 0 : show === 'split' ? spring({ frame: frame - 6 - i * 4, fps, config: { damping: 13 } }) : 1;
          const idk = show === 'ids' ? spring({ frame: frame - 4 - i * 4, fps, config: { damping: 14 } }) : 0;
          const col = CHIP[i % CHIP.length];
          const lead = visible.startsWith(' ');
          const body = lead ? visible.slice(1) : visible;
          return (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: `0 ${sp * 8}px` }}>
              <div
                style={{
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: 76,
                  color: sp > 0.5 ? '#0D0F24' : C.ink,
                  background: `rgba(${hexRgb(col)},${sp})`,
                  borderRadius: 14,
                  padding: `4px ${sp * 14}px`,
                  whiteSpace: 'pre',
                  transform: `translateY(${-sp * 6}px) rotate(${(i % 2 ? 1 : -1) * sp * 2}deg)`,
                  boxShadow: sp > 0.5 ? `0 8px 0 rgba(0,0,0,0.45)` : 'none',
                }}
              >
                {lead && <span style={{ opacity: sp * 0.6 }}>{sp > 0.3 ? '·' : ' '}</span>}
                {body}
              </div>
              {show === 'ids' && (
                <div
                  style={{
                    fontFamily: MONO,
                    fontWeight: 700,
                    fontSize: 34,
                    color: col,
                    marginTop: 10,
                    opacity: idk,
                    transform: `translateY(${(1 - idk) * -20}px)`,
                  }}
                >
                  {tok.id}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {show !== 'plain' && (
        <div
          style={{
            marginTop: 50,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 44,
            color: C.ink,
            opacity: interpolate(t, [1, 1.6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          }}
        >
          <span style={{ color: C.yellow }}>{text.split(/\s+/).length} words</span>
          <span style={{ color: C.dim }}> → </span>
          <span style={{ color: C.cyan }}>{tokens.length} tokens</span>
        </div>
      )}
    </Stage>
  );
};

export const Stage: React.FC<{ children: React.ReactNode; note?: string }> = ({ children, note }) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      top: 300,
      height: 780,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    {children}
    {note && (
      <div style={{ position: 'absolute', bottom: 0, fontFamily: FONT, fontWeight: 700, fontSize: 34, color: C.dim, textAlign: 'center', left: 80, right: 80 }}>
        {note}
      </div>
    )}
  </div>
);

export const hexRgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
};
