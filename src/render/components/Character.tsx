import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C } from '../theme';
import type { Pose, Speaker } from '../types';

type Props = {
  who: Speaker;
  pose?: Pose;
  talking: boolean;
  size?: number;
  /** Frame at which the current pose started, so pose changes can spring in. */
  poseFrom?: number;
  flip?: boolean;
};

/** Mouth opening 0..1 while talking: a few overlapping sines read as speech. */
const mouthOpen = (frame: number, talking: boolean) => {
  if (!talking) return 0;
  const v = 0.5 + 0.3 * Math.sin(frame * 1.7) + 0.2 * Math.sin(frame * 0.63 + 1);
  return Math.max(0, Math.min(1, v));
};

/** Blink every ~3.3 s for 4 frames. */
const blink = (frame: number, seed: number) => {
  const t = (frame + seed) % 100;
  return t < 4 ? 0.15 : 1;
};

export const Character: React.FC<Props> = (p) =>
  p.who === 'glitch' ? <Glitch {...p} /> : <Dot {...p} />;

/**
 * GLITCH: boxy robot, screen face, one antenna. Loud, overconfident, corrects itself on camera.
 * Drawn on a 400x460 box. Everything is plain SVG so the look never drifts between videos.
 */
const Glitch: React.FC<Props> = ({ pose = 'idle', talking, size = 380, poseFrom = 0, flip }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bob = Math.sin(frame / 12) * 6;
  const k = spring({ frame: frame - poseFrom, fps, config: { damping: 12 } });
  const m = mouthOpen(frame, talking);
  const eye = blink(frame, 7);
  const shocked = pose === 'shocked';
  const proud = pose === 'proud';

  // Arm angles (degrees) per pose, eased from idle with a spring.
  const target = {
    idle: [20, -20],
    point: [20, -120],
    shrug: [95, -95],
    shocked: [118, -118],
    proud: [60, -60],
  }[pose];
  const la = interpolate(k, [0, 1], [20, target[0]]);
  const ra = interpolate(k, [0, 1], [-20, target[1]]);

  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 400 460" style={{ overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined }}>
      <g transform={`translate(0 ${bob})`}>
        {/* shadow */}
        <ellipse cx={200} cy={448 - bob} rx={110 - bob} ry={12} fill="#000" opacity={0.35} />
        {/* antenna */}
        <line x1={200} y1={70} x2={200} y2={22} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        <circle cx={200} cy={18} r={14} fill={shocked ? C.pink : C.cyan}>
        </circle>
        <circle cx={200} cy={18} r={22 + 4 * Math.sin(frame / 5)} fill={shocked ? C.pink : C.cyan} opacity={0.25} />
        {/* arms (behind body) */}
        <g transform={`rotate(${la} 70 250)`}>
          <line x1={70} y1={250} x2={10} y2={330} stroke={C.yellow} strokeWidth={22} strokeLinecap="round" />
          <circle cx={6} cy={336} r={18} fill={C.ink} />
        </g>
        <g transform={`rotate(${ra} 330 250)`}>
          <line x1={330} y1={250} x2={390} y2={330} stroke={C.yellow} strokeWidth={22} strokeLinecap="round" />
          <circle cx={394} cy={336} r={18} fill={C.ink} />
        </g>
        {/* legs */}
        <rect x={140} y={380} width={30} height={55} rx={12} fill={C.yellow} />
        <rect x={230} y={380} width={30} height={55} rx={12} fill={C.yellow} />
        {/* body */}
        <rect x={60} y={70} width={280} height={320} rx={56} fill={C.yellow} />
        <rect x={60} y={70} width={280} height={320} rx={56} fill="none" stroke="#000" strokeOpacity={0.15} strokeWidth={6} />
        {/* screen face */}
        <rect x={92} y={104} width={216} height={170} rx={34} fill="#12142B" />
        <rect x={92} y={104} width={216} height={170} rx={34} fill="url(#scan)" opacity={0.35} />
        <defs>
          <pattern id="scan" width="8" height="8" patternUnits="userSpaceOnUse">
            <rect width="8" height="2" fill={C.cyan} opacity={0.18} />
          </pattern>
        </defs>
        {/* eyes */}
        {shocked ? (
          <>
            <circle cx={155} cy={175} r={26} fill="none" stroke={C.cyan} strokeWidth={10} />
            <circle cx={245} cy={175} r={26} fill="none" stroke={C.cyan} strokeWidth={10} />
          </>
        ) : proud ? (
          <>
            <path d="M130 182 Q155 152 180 182" stroke={C.cyan} strokeWidth={12} fill="none" strokeLinecap="round" />
            <path d="M220 182 Q245 152 270 182" stroke={C.cyan} strokeWidth={12} fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <rect x={136} y={150 + (1 - eye) * 25} width={38} height={50 * eye} rx={14} fill={C.cyan} />
            <rect x={226} y={150 + (1 - eye) * 25} width={38} height={50 * eye} rx={14} fill={C.cyan} />
          </>
        )}
        {/* mouth */}
        {shocked ? (
          <ellipse cx={200} cy={238} rx={18} ry={14 + m * 6} fill={C.cyan} />
        ) : (
          <rect x={165} y={232 - m * 8} width={70} height={8 + m * 18} rx={8} fill={C.cyan} />
        )}
        {/* chest light */}
        <circle cx={200} cy={330} r={16} fill={talking ? C.pink : '#B23A5E'} />
        <rect x={110} y={318} width={50} height={10} rx={5} fill="#000" opacity={0.18} />
        <rect x={240} y={318} width={50} height={10} rx={5} fill="#000" opacity={0.18} />
      </g>
    </svg>
  );
};

/**
 * DOT: Glitch's small, deadpan sidekick in skits. A round pink blob with big eyes.
 * Drawn on the same 400x460 box so the two characters line up.
 */
const Dot: React.FC<Props> = ({ pose = 'idle', talking, size = 300, poseFrom = 0, flip }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bob = Math.sin(frame / 10 + 2) * 8;
  const k = spring({ frame: frame - poseFrom, fps, config: { damping: 10 } });
  const m = mouthOpen(frame + 11, talking);
  const eye = blink(frame, 41);
  const squash = 1 + 0.04 * Math.sin(frame / 10 + 2);
  const lid = pose === 'shrug' ? 0.45 : 0; // deadpan half-lidded look
  const tilt = pose === 'point' ? interpolate(k, [0, 1], [0, -8]) : 0;
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 400 460" style={{ overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined }}>
      <g transform={`translate(0 ${bob}) rotate(${tilt} 200 300)`}>
        <ellipse cx={200} cy={448 - bob} rx={100} ry={12} fill="#000" opacity={0.35} />
        <ellipse cx={200} cy={290} rx={150 * (2 - squash)} ry={150 * squash} fill={C.pink} />
        <ellipse cx={160} cy={220} rx={40} ry={24} fill="#fff" opacity={0.25} />
        {/* eyes */}
        {[150, 250].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy={270} rx={34} ry={40 * eye} fill="#fff" />
            <circle cx={x + 6} cy={276} r={16 * eye} fill="#12142B" />
            {lid > 0 && <rect x={x - 36} y={226} width={72} height={40 * lid * 2} fill={C.pink} />}
          </g>
        ))}
        {/* mouth */}
        <rect x={180} y={340 - m * 6} width={40} height={6 + m * 16} rx={6} fill="#12142B" />
      </g>
    </svg>
  );
};
