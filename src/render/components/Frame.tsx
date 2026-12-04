import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, continueRender, delayRender } from 'remotion';
import { C, FONT, loadFonts } from '../theme';
import type { Beat, VideoProps, Visual as V } from '../types';
import { Visual } from './Visual';

/** Make sure the bundled fonts are loaded before the first frame is captured. */
const useFonts = () => {
  const [handle] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    loadFonts();
    document.fonts.ready.then(() => continueRender(handle));
  }, [handle]);
};

/** Background, progress bar, topic pill, audio. Every treatment sits inside this. */
export const Frame: React.FC<{ props: VideoProps; children: React.ReactNode }> = ({ props, children }) => {
  useFonts();
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const drift = (frame * 0.4) % 60;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 35%, #1B1F4A 0%, ${C.bg} 65%)`, overflow: 'hidden' }}>
      {/* dot grid */}
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${C.grid} 3px, transparent 3px)`,
          backgroundSize: '60px 60px',
          backgroundPosition: `${drift}px ${drift}px`,
          opacity: 0.7,
        }}
      />
      {/* progress bar: a visible reason to keep watching */}
      <div style={{ position: 'absolute', top: 0, left: 0, height: 14, width: `${(frame / durationInFrames) * 100}%`, background: C.yellow }} />
      {/* topic pill */}
      <div style={{ position: 'absolute', top: 110, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 46,
            letterSpacing: 1,
            color: '#0D0F24',
            background: C.cyan,
            padding: '14px 34px',
            borderRadius: 999,
            textTransform: 'uppercase',
            boxShadow: '0 8px 0 rgba(0,0,0,0.45)',
          }}
        >
          {props.topic}
        </div>
      </div>
      {props.footnote && (
        <div style={{ position: 'absolute', top: 212, left: 80, right: 80, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 32, color: C.dim }}>
          {props.footnote}
        </div>
      )}
      {children}
      {props.audio && <Audio src={staticFile(props.audio)} />}
      {props.music && <Audio src={staticFile(props.music)} volume={props.musicVolume ?? 1} />}
    </AbsoluteFill>
  );
};

/**
 * Group beats into visual segments: a beat without a visual keeps the previous one on screen,
 * so a diagram can stay up (and keep animating) across several spoken lines.
 */
export const segments = (beats: Beat[], fps: number, totalFrames: number) => {
  const out: { v: V; from: number; frames: number; dur: number }[] = [];
  for (const b of beats) {
    if (b.visual) out.push({ v: b.visual, from: Math.round(b.start * fps), frames: 0, dur: 0 });
  }
  out.forEach((s, i) => {
    const end = i + 1 < out.length ? out[i + 1].from : totalFrames; // last segment holds to the end
    s.frames = Math.max(1, end - s.from);
    s.dur = s.frames / fps;
  });
  return out;
};

export const Visuals: React.FC<{ beats: Beat[] }> = ({ beats }) => {
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <>
      {segments(beats, fps, durationInFrames).map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.frames} layout="none">
          <Visual v={s.v} dur={s.dur} />
        </Sequence>
      ))}
    </>
  );
};

/** The beat being spoken at the current frame (or the last one that started). */
export const useBeat = (beats: Beat[]) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let idx = -1;
  beats.forEach((b, i) => {
    if (t >= b.start) idx = i;
  });
  const beat = idx >= 0 ? beats[idx] : undefined;
  const talking = !!beat && t < beat.end;
  return { beat, idx, talking, t };
};
