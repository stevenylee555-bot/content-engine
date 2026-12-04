import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT } from '../../theme';
import { Stage } from './Tokens';

/** A punchy statement that slams in. Use for hooks and rules of thumb. */
export const BigText: React.FC<{ text: string; sub?: string; color?: string; note?: string }> = ({ text, sub, color = C.ink, note }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame, fps, config: { damping: 11, mass: 0.7 } });
  const s = spring({ frame: frame - 10, fps, config: { damping: 200 } });
  return (
    <Stage note={note}>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: text.length > 22 ? 96 : 124,
          lineHeight: 1.02,
          color,
          textAlign: 'center',
          maxWidth: 940,
          textTransform: 'uppercase',
          transform: `scale(${0.6 + 0.4 * k}) rotate(${(1 - k) * -4}deg)`,
          opacity: Math.min(1, k * 2),
          textShadow: '0 10px 0 rgba(0,0,0,0.5)',
        }}
      >
        {text}
      </div>
      {sub && (
        <div style={{ marginTop: 36, fontFamily: FONT, fontWeight: 700, fontSize: 48, color: C.dim, textAlign: 'center', maxWidth: 900, opacity: s }}>
          {sub}
        </div>
      )}
    </Stage>
  );
};

/** One big number with a label, counting up. */
export const Stat: React.FC<{ value: string; label: string; sub?: string; note?: string }> = ({ value, label, sub, note }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 30 });
  // Count up any leading number in the value, keep the rest of the string as is.
  const m = value.match(/^([\d,.]+)(.*)$/);
  let shown = value;
  if (m) {
    const target = parseFloat(m[1].replace(/,/g, ''));
    const decimals = (m[1].split('.')[1] || '').length;
    shown = (target * k).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + m[2];
  }
  return (
    <Stage note={note}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 150, color: C.yellow, textShadow: '0 10px 0 rgba(0,0,0,0.5)' }}>{shown}</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, color: C.ink, textTransform: 'uppercase', marginTop: 10, textAlign: 'center', maxWidth: 940 }}>{label}</div>
      {sub && <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 44, color: C.dim, marginTop: 24, textAlign: 'center', maxWidth: 900, opacity: k }}>{sub}</div>}
    </Stage>
  );
};
