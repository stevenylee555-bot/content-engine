import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { C, FONT } from '../../theme';
import { Stage } from './Tokens';

type Props = { words: string[]; size: number; dur: number; note?: string };

const ROW = 104; // px per message row

/**
 * A chat that keeps growing. A glowing frame marks the context window: the last `size`
 * messages. Older messages scroll up out of the frame, dim and blur: the model can't see them.
 */
export const ContextWindow: React.FC<Props> = ({ words, size, dur, note }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const n = words.length;
  const step = Math.min(0.7, (dur * 0.75) / n);
  // How many messages have arrived (fractional, eased between arrivals).
  const arrived = Math.min(n, 1 + t / step);
  const whole = Math.floor(arrived);
  const frac = Easing.out(Easing.cubic)(arrived - whole);
  const shown = Math.min(n, whole + (whole < n ? frac : 0));
  // Scroll so the newest message sits at the bottom of the frame.
  const offset = Math.max(0, shown - size) * ROW;
  const frameTop = 560 - size * ROW; // the window's top edge inside the stage

  return (
    <Stage note={note}>
      <div style={{ position: 'relative', width: 920, height: 600 }}>
        {/* messages */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 600, overflow: 'hidden' }}>
          {words.slice(0, Math.ceil(shown)).map((w, i) => {
            const y = 560 - (Math.min(shown, n) - i) * ROW + (i === whole ? (1 - frac) * 40 : 0) + (offset ? 0 : 0);
            const outside = y < frameTop - 10;
            const appear = i < whole ? 1 : frac;
            const left = i % 2 === 0;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  top: y,
                  left: left ? 40 : undefined,
                  right: left ? undefined : 40,
                  maxWidth: 700,
                  padding: '14px 28px',
                  borderRadius: 26,
                  background: left ? C.bg2 : C.cyan,
                  color: left ? C.ink : '#0D0F24',
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: 46,
                  whiteSpace: 'nowrap',
                  opacity: appear * (outside ? 0.22 : 1),
                  filter: outside ? 'blur(4px)' : 'none',
                }}
              >
                {w}
              </div>
            );
          })}
        </div>
        {/* the window frame */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: frameTop - 12,
            height: size * ROW + 12,
            border: `6px solid ${C.yellow}`,
            borderRadius: 30,
            boxShadow: `0 0 40px ${C.yellow}66, inset 0 0 30px ${C.yellow}22`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: 20,
            top: frameTop - 60,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 34,
            color: C.yellow,
            letterSpacing: 2,
          }}
        >
          CONTEXT WINDOW
        </div>
        {shown > size + 0.5 && (
          <div
            style={{
              position: 'absolute',
              left: 20,
              top: 0,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 34,
              color: C.pink,
              letterSpacing: 2,
              opacity: interpolate(shown, [size + 0.5, size + 1.2], [0, 1], { extrapolateRight: 'clamp' }),
            }}
          >
            ↑ OUT OF SIGHT
          </div>
        )}
      </div>
    </Stage>
  );
};
