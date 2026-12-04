import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Character } from '../components/Character';
import { C, FONT, MONO, CHIP } from '../theme';
import { Frame } from '../components/Frame';
import type { Pose } from '../types';

/** One still for owner approval: characters, poses, palette, type and caption style. */
export const CharacterSheet: React.FC = () => {
  const poses: Pose[] = ['idle', 'point', 'shrug', 'shocked', 'proud'];
  const label = (t: string) => (
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.dim, textTransform: 'uppercase', letterSpacing: 2, textAlign: 'center' }}>{t}</div>
  );
  return (
    <Frame props={{ id: 'sheet', treatment: 'explainer', title: '', topic: 'Character sheet · draft', beats: [], durationInSeconds: 1 }}>
      <AbsoluteFill style={{ padding: '230px 60px 60px', fontFamily: FONT, color: C.ink }}>
        <div style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
          <Character who="glitch" pose="point" talking={false} size={380} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 900, fontSize: 96, color: C.yellow }}>GLITCH</div>
            <div style={{ fontWeight: 700, fontSize: 36, lineHeight: 1.35, marginTop: 10 }}>
              A boxy little robot with a screen for a face. Loud, overconfident, often wrong, and corrects itself on camera. Underneath, it really wants you to get it.
            </div>
            <div style={{ fontWeight: 700, fontSize: 30, color: C.dim, marginTop: 18 }}>Voice: Kokoro am_puck · lead in explainers, songs, skits</div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 40 }}>
          {poses.map((p) => (
            <div key={p}>
              <Character who="glitch" pose={p} talking={p === 'point'} size={180} poseFrom={-100} />
              {label(p)}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 40, alignItems: 'center', marginTop: 60 }}>
          <Character who="dot" pose="shrug" talking={false} size={260} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 900, fontSize: 80, color: C.pink }}>DOT</div>
            <div style={{ fontWeight: 700, fontSize: 34, lineHeight: 1.35, marginTop: 8 }}>
              Glitch's deadpan sidekick in skits. Asks the question the viewer is thinking, and is never impressed.
            </div>
            <div style={{ fontWeight: 700, fontSize: 30, color: C.dim, marginTop: 14 }}>Voice: Kokoro af_heart</div>
          </div>
        </div>
        <div style={{ marginTop: 60 }}>{label('Palette')}</div>
        <div style={{ display: 'flex', gap: 18, justifyContent: 'center', marginTop: 16 }}>
          {[C.bg, C.bg2, ...CHIP, C.ink].map((c) => (
            <div key={c} style={{ textAlign: 'center' }}>
              <div style={{ width: 92, height: 92, borderRadius: 20, background: c, border: `3px solid ${C.grid}` }} />
              <div style={{ fontFamily: MONO, fontSize: 18, color: C.dim, marginTop: 6 }}>{c}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 50 }}>{label('Captions · Inter Black, word-by-word, active word highlighted')}</div>
        <div style={{ textAlign: 'center', marginTop: 18, fontWeight: 900, fontSize: 78, textTransform: 'uppercase', WebkitTextStroke: '3px #000', paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(0,0,0,0.6)' }}>
          <span>AI CAN'T </span>
          <span style={{ color: C.yellow }}>READ</span>
          <span style={{ color: 'rgba(244,245,255,0.55)' }}> WORDS</span>
        </div>
      </AbsoluteFill>
    </Frame>
  );
};
