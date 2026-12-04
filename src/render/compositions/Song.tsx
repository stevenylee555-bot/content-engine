import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import type { VideoProps } from '../types';
import { Frame, Visuals, useBeat } from '../components/Frame';
import { Captions } from '../components/Captions';
import { Character } from '../components/Character';
import { C, FONT } from '../theme';

/**
 * Song: an audio track plus timed lyrics. Lyrics are karaoke captions; the next line waits
 * underneath so viewers can sing along. Glitch bounces on the beat.
 */
export const Song: React.FC<VideoProps & { bpm?: number }> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { beat, idx } = useBeat(props.beats);
  const bpm = props.bpm ?? 100;
  const beatPhase = ((frame / fps) * bpm) / 60;
  const bounce = Math.abs(Math.sin(beatPhase * Math.PI)) * 26;
  const next = props.beats[idx + 1];
  const words = props.beats.flatMap((b) => b.words);
  return (
    <Frame props={props}>
      <Visuals beats={props.beats} />
      <Captions words={words} color={C.green} />
      {next && (
        <div style={{ position: 'absolute', top: 1290, left: 80, right: 80, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.dim, textTransform: 'uppercase' }}>
          next: {next.say}
        </div>
      )}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1380 - bounce, display: 'flex', justifyContent: 'center' }}>
        <Character who="glitch" pose={beat?.pose ?? 'proud'} talking={!!beat && frame / fps < beat.end} size={300} poseFrom={beat ? Math.round(beat.start * fps) : 0} />
      </div>
    </Frame>
  );
};
