import React from 'react';
import { Composition, CalculateMetadataFunction } from 'remotion';
import { Explainer } from './compositions/Explainer';
import { Song } from './compositions/Song';
import { Skit } from './compositions/Skit';
import { CharacterSheet } from './compositions/CharacterSheet';
import { Still } from 'remotion';
import { FPS, H, W } from './theme';
import type { VideoProps } from './types';

const meta: CalculateMetadataFunction<VideoProps> = ({ props }) => ({
  durationInFrames: Math.round(props.durationInSeconds * FPS),
});

const empty: VideoProps = {
  id: 'empty',
  treatment: 'explainer',
  title: 'Empty',
  topic: 'Preview',
  beats: [{ say: 'Render with a script file.', speaker: 'glitch', start: 0, end: 2, words: [{ text: 'Render', start: 0, end: 1 }] }],
  durationInSeconds: 3,
};

export const Root: React.FC = () => (
  <>
    <Composition id="Explainer" component={Explainer} width={W} height={H} fps={FPS} durationInFrames={90} defaultProps={empty} calculateMetadata={meta} />
    <Composition id="Song" component={Song as React.FC<VideoProps>} width={W} height={H} fps={FPS} durationInFrames={90} defaultProps={empty} calculateMetadata={meta} />
    <Composition id="Skit" component={Skit} width={W} height={H} fps={FPS} durationInFrames={90} defaultProps={empty} calculateMetadata={meta} />
    <Still id="CharacterSheet" component={CharacterSheet} width={W} height={H} />
  </>
);
