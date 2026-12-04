import React from 'react';
import { useVideoConfig } from 'remotion';
import type { VideoProps } from '../types';
import { Frame, Visuals, useBeat } from '../components/Frame';
import { Captions } from '../components/Captions';
import { Character } from '../components/Character';

/** Explainer: Glitch talks to camera, the diagram does the teaching, captions word by word. */
export const Explainer: React.FC<VideoProps> = (props) => {
  const { fps } = useVideoConfig();
  const { beat, talking } = useBeat(props.beats);
  const words = props.beats.flatMap((b) => b.words);
  return (
    <Frame props={props}>
      <Visuals beats={props.beats} />
      <Captions words={words} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1330, display: 'flex', justifyContent: 'center' }}>
        <Character who="glitch" pose={beat?.pose ?? 'idle'} talking={talking} size={330} poseFrom={beat ? Math.round(beat.start * fps) : 0} />
      </div>
    </Frame>
  );
};
