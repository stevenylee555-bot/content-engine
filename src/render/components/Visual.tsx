import React from 'react';
import type { Visual as V } from '../types';
import { Tokens } from './diagrams/Tokens';
import { NextWord } from './diagrams/NextWord';
import { ContextWindow } from './diagrams/ContextWindow';
import { BigText, Stat } from './diagrams/Text';

/** Picks the diagram component for a beat's visual. `dur` is the beat length in seconds. */
export const Visual: React.FC<{ v: V; dur: number }> = ({ v, dur }) => {
  switch (v.type) {
    case 'bigtext':
      return <BigText text={v.text} sub={v.sub} color={v.color} />;
    case 'tokens':
      return <Tokens text={v.text} tokens={v.tokens ?? []} show={v.show} note={v.note} />;
    case 'nextword':
      return <NextWord prompt={v.prompt} candidates={v.candidates} pick={v.pick} dur={dur} note={v.note} />;
    case 'window':
      return <ContextWindow words={v.words} size={v.size} dur={dur} note={v.note} />;
    case 'stat':
      return <Stat value={v.value} label={v.label} sub={v.sub} />;
    default:
      return null;
  }
};
