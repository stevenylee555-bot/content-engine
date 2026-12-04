import React from 'react';
import { useVideoConfig } from 'remotion';
import type { VideoProps } from '../types';
import { Frame, Visuals, useBeat } from '../components/Frame';
import { Captions } from '../components/Captions';
import { Character } from '../components/Character';
import { C } from '../theme';

/** Skit: Glitch (left) and Dot (right) talk; the speaker leans in and gets their caption colour. */
export const Skit: React.FC<VideoProps> = (props) => {
  const { fps } = useVideoConfig();
  const { beat, talking } = useBeat(props.beats);
  const speaker = beat?.speaker ?? 'glitch';
  const words = beat ? beat.words : [];
  const poseFrom = beat ? Math.round(beat.start * fps) : 0;
  const lean = (who: string) => (speaker === who ? 1.06 : 0.94);
  return (
    <Frame props={props}>
      <Visuals beats={props.beats} />
      <Captions words={words} color={speaker === 'glitch' ? C.yellow : C.pink} />
      <div style={{ position: 'absolute', left: 100, top: 1330, transform: `scale(${lean('glitch')})`, transformOrigin: 'bottom center' }}>
        <Character who="glitch" pose={speaker === 'glitch' ? beat?.pose ?? 'idle' : 'idle'} talking={talking && speaker === 'glitch'} size={320} poseFrom={poseFrom} />
      </div>
      <div style={{ position: 'absolute', right: 110, top: 1400, transform: `scale(${lean('dot')})`, transformOrigin: 'bottom center' }}>
        <Character who="dot" pose={speaker === 'dot' ? beat?.pose ?? 'idle' : 'idle'} talking={talking && speaker === 'dot'} size={260} poseFrom={poseFrom} flip />
      </div>
    </Frame>
  );
};
