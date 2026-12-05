import React from 'react';
import {INK, palette} from '../brand/theme';
import type {CharacterSpec, Expression, Pose} from '../lib/types';

/**
 * "Pawn" character: the brand's original silhouette.
 * One egg-shaped piece (no separate head), face in the top third, costume painted on
 * the lower half, noodle arms with mitten hands, stubby legs. Ink-navy outline.
 *
 * Local coordinates: 200 x 300 box, feet at the bottom centre (100, 300).
 */

const OUT = 5; // outline width

interface FaceDef {
  browL: number; // degrees, positive = inner end down (angry)
  browR: number;
  browY: number; // offset (negative = raised)
  lid: number; // 0..1 upper lid coverage
  pupil: number; // pupil radius scale
  mouth: 'line' | 'smile' | 'grin' | 'smirk' | 'grit' | 'o' | 'frown' | 'wobble' | 'firm' | 'scream' | 'softsmile' | 'tremble' | 'pressed';
  look?: number; // pupil x offset
  lookY?: number; // pupil y offset (positive = looking down)
  browYR?: number; // right brow offset when different from browY (raised-brow skepticism)
  eyes?: 'open' | 'squeeze' | 'happy'; // squeeze = shut tight (pain), happy = closed arcs (relief)
  shake?: number; // body tremble amplitude in px
  blush?: boolean;
}

const FACES: Record<Expression, FaceDef> = {
  neutral: {browL: 0, browR: 0, browY: 0, lid: 0.18, pupil: 1, mouth: 'line'},
  happy: {browL: -8, browR: -8, browY: -5, lid: 0.12, pupil: 1, mouth: 'grin'},
  smug: {browL: 6, browR: -14, browY: -2, lid: 0.5, pupil: 1, mouth: 'smirk'},
  angry: {browL: 28, browR: 28, browY: 6, lid: 0.3, pupil: 0.9, mouth: 'grit'},
  scared: {browL: -22, browR: -22, browY: -8, lid: 0, pupil: 0.6, mouth: 'wobble'},
  shocked: {browL: -6, browR: -6, browY: -14, lid: 0, pupil: 0.45, mouth: 'o'},
  sad: {browL: -20, browR: -20, browY: -2, lid: 0.38, pupil: 1, mouth: 'frown'},
  determined: {browL: 16, browR: 16, browY: 3, lid: 0.32, pupil: 1, mouth: 'firm'},
  sly: {browL: 4, browR: -10, browY: 0, lid: 0.52, pupil: 1, mouth: 'smirk', look: 4},
  terrified: {browL: -26, browR: -26, browY: -14, lid: 0, pupil: 0.38, mouth: 'scream', shake: 2.4},
  pain: {browL: 22, browR: 22, browY: 4, lid: 0, pupil: 1, mouth: 'grit', eyes: 'squeeze', shake: 1.2},
  grief: {browL: -26, browR: -26, browY: 2, lid: 0.55, pupil: 1, mouth: 'tremble', lookY: 4},
  relieved: {browL: -18, browR: -18, browY: -6, lid: 0, pupil: 1, mouth: 'softsmile', eyes: 'happy', blush: true},
  tender: {browL: -14, browR: -14, browY: -2, lid: 0.34, pupil: 1.1, mouth: 'softsmile', lookY: 2, blush: true},
  skeptical: {browL: -12, browR: 18, browY: -8, browYR: 4, lid: 0.42, pupil: 1, mouth: 'pressed', look: 5},
  exhausted: {browL: -12, browR: -12, browY: 2, lid: 0.62, pupil: 1, mouth: 'line', lookY: 5},
  hopeful: {browL: -12, browR: -12, browY: -8, lid: 0.08, pupil: 1.12, mouth: 'smile', lookY: -3},
};

const MOUTH_PRIORITY = 0.5; // mouths and eye styles switch halfway through a morph

/** Blend two faces; numbers interpolate, categorical parts switch at the midpoint. */
function blendFace(a: FaceDef, b: FaceDef, k: number): FaceDef {
  if (k >= 1) return b;
  const m = (x: number, y: number) => x + (y - x) * k;
  const late = k >= MOUTH_PRIORITY;
  return {
    browL: m(a.browL, b.browL),
    browR: m(a.browR, b.browR),
    browY: m(a.browY, b.browY),
    browYR: m(a.browYR ?? a.browY, b.browYR ?? b.browY),
    lid: m(a.lid, b.lid),
    pupil: m(a.pupil, b.pupil),
    look: m(a.look ?? 0, b.look ?? 0),
    lookY: m(a.lookY ?? 0, b.lookY ?? 0),
    shake: m(a.shake ?? 0, b.shake ?? 0),
    mouth: late ? b.mouth : a.mouth,
    eyes: late ? b.eyes : a.eyes,
    blush: late ? b.blush : a.blush,
  };
}

/** [upperAngle, elbowBend] in degrees; 0 = hanging down, + = outward/up, - = across the body. */
type ArmPose = [number, number];
const POSES: Record<Pose, {back: ArmPose; front: ArmPose}> = {
  idle: {back: [14, 8], front: [14, -8]},
  point: {back: [12, 6], front: [95, 0]},
  'arms-up': {back: [155, 15], front: [155, 15]},
  'arms-crossed': {back: [-60, -33], front: [-60, -33]},
  wave: {back: [12, 6], front: [140, 35]},
  hold: {back: [14, 8], front: [35, -55]},
  facepalm: {back: [14, 8], front: [-120, -46]},
  shrug: {back: [40, 110], front: [40, 110]},
};

export interface PawnProps {
  spec: CharacterSpec;
  expression?: Expression;
  /** Expression being morphed away from, with morph 0..1 (1 = fully `expression`). */
  fromExpression?: Expression;
  morph?: number;
  pose?: Pose;
  facing?: 'left' | 'right';
  /** 0..1 mouth opening for lip flap. */
  mouthOpen?: number;
  /** Seconds since the character appeared; drives idle motion and blinks. */
  t: number;
  walk?: boolean;
  seed?: number;
  sweat?: boolean;
  tears?: boolean;
  anger?: boolean;
  ghost?: boolean;
  /** Head bandage and a dressing on the cheek (wounded). */
  bandage?: boolean;
  /** Pixel height of the character on screen (default 420). */
  size?: number;
}

const rad = (d: number) => (d * Math.PI) / 180;

const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
};

function bodyPath(g: number) {
  const x = (dx: number) => 100 + dx * g;
  return [
    `M 100 30`,
    `C ${x(46)} 30, ${x(63)} 92, ${x(63)} 172`,
    `C ${x(63)} 238, ${x(50)} 272, 100 272`,
    `C ${x(-50)} 272, ${x(-63)} 238, ${x(-63)} 172`,
    `C ${x(-63)} 92, ${x(-46)} 30, 100 30 Z`,
  ].join(' ');
}

function Arm({
  side,
  pose,
  sleeve,
  skin,
  g,
  wave,
}: {
  side: 1 | -1;
  pose: ArmPose;
  sleeve: string;
  skin: string;
  g: number;
  wave: number;
}) {
  const sx = 100 + side * 54 * g;
  const sy = 160;
  const [a, bend] = pose;
  const a1 = rad(a);
  const a2 = rad(a + bend + wave);
  const L1 = 40;
  const L2 = 36;
  const ex = sx + side * Math.sin(a1) * L1;
  const ey = sy + Math.cos(a1) * L1;
  const hx = ex + side * Math.sin(a2) * L2;
  const hy = ey + Math.cos(a2) * L2;
  const d = `M ${sx} ${sy} L ${ex} ${ey} L ${hx} ${hy}`;
  return (
    <g>
      <path d={d} stroke={INK} strokeWidth={18 + OUT} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={sleeve} strokeWidth={18 - OUT + 2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={hx} cy={hy} r={12} fill={skin} stroke={INK} strokeWidth={OUT} />
      <circle cx={hx - side * 5} cy={hy - 6} r={5} fill={skin} stroke={INK} strokeWidth={3.5} />
    </g>
  );
}

export function handPosition(pose: Pose, g = 1, side: 1 | -1 = 1): [number, number] {
  const [a, bend] = POSES[pose][side === 1 ? 'front' : 'back'];
  const sx = 100 + side * 54 * g;
  const ex = sx + side * Math.sin(rad(a)) * 40;
  const ey = 160 + Math.cos(rad(a)) * 40;
  return [ex + side * Math.sin(rad(a + bend)) * 36, ey + Math.cos(rad(a + bend)) * 36];
}

function Headgear({spec, g}: {spec: CharacterSpec; g: number}) {
  const c = spec.headgearColor ?? palette.gold;
  const dark = shade(c, -40);
  const w = 46 * g;
  switch (spec.headgear) {
    case 'crown':
      return (
        <g stroke={INK} strokeWidth={OUT} strokeLinejoin="round">
          <path d={`M ${100 - w * 0.75} 50 L ${100 - w * 0.8} 14 L ${100 - w * 0.4} 34 L 100 6 L ${100 + w * 0.4} 34 L ${100 + w * 0.8} 14 L ${100 + w * 0.75} 50 Z`} fill={c} />
          <circle cx={100} cy={36} r={5} fill={palette.stampRed} strokeWidth={3} />
        </g>
      );
    case 'tall-crown':
      return (
        <g stroke={INK} strokeWidth={OUT} strokeLinejoin="round">
          <path d={`M ${100 - w * 0.62} 52 L ${100 - w * 0.55} -18 Q 100 -34 ${100 + w * 0.55} -18 L ${100 + w * 0.62} 52 Z`} fill={c} />
          <path d={`M ${100 - w * 0.6} 30 L ${100 + w * 0.6} 30`} stroke={dark} strokeWidth={6} />
          <path d={`M ${100 - w * 0.62} 52 L ${100 - w * 0.55} -18 Q 100 -34 ${100 + w * 0.55} -18 L ${100 + w * 0.62} 52 Z`} fill="none" />
        </g>
      );
    case 'crested-helmet':
      return (
        <g stroke={INK} strokeWidth={OUT} strokeLinejoin="round">
          <path d={`M 100 -26 C ${100 + w * 1.3} -26, ${100 + w * 1.25} 30, ${100 + w * 1.1} 34 L ${100 + w * 0.2} 22 L ${100 - w * 0.2} 22 C ${100 - w * 0.6} 0, ${100 - w * 0.6} -26, 100 -26 Z`} fill={palette.stampRed} />
          <path d={`M ${100 - w * 1.05} 60 C ${100 - w} 2, ${100 + w} 2, ${100 + w * 1.05} 60 Z`} fill={c} />
          <path d={`M ${100 - w * 1.05} 60 L ${100 + w * 1.05} 60`} stroke={dark} strokeWidth={6} />
        </g>
      );
    case 'round-helmet':
      return (
        <g stroke={INK} strokeWidth={OUT} strokeLinejoin="round">
          <path d={`M ${100 - w * 1.25} 56 C ${100 - w} 2, ${100 + w} 2, ${100 + w * 1.25} 56 Z`} fill={c} />
          <path d={`M ${100 - w * 1.35} 56 L ${100 + w * 1.35} 56`} strokeWidth={OUT + 3} stroke={INK} />
        </g>
      );
    case 'turban':
      return (
        <g stroke={INK} strokeWidth={OUT} strokeLinejoin="round">
          <ellipse cx={100} cy={34} rx={w * 1.05} ry={30} fill={c} />
          <path d={`M ${100 - w} 40 Q 100 14 ${100 + w} 30`} fill="none" stroke={dark} strokeWidth={5} />
          <path d={`M ${100 - w * 0.9} 26 Q 100 50 ${100 + w * 0.9} 22`} fill="none" stroke={dark} strokeWidth={5} />
          <circle cx={100} cy={18} r={7} fill={palette.accentAlt} />
        </g>
      );
    case 'fez':
      return (
        <g stroke={INK} strokeWidth={OUT} strokeLinejoin="round">
          <path d={`M ${100 - w * 0.6} 40 L ${100 - w * 0.45} -8 L ${100 + w * 0.45} -8 L ${100 + w * 0.6} 40 Z`} fill={c} />
          <path d={`M 100 -8 Q ${100 + w * 0.9} 0 ${100 + w * 0.7} 30`} fill="none" stroke={INK} strokeWidth={3} />
          <circle cx={100 + w * 0.7} cy={32} r={5} fill={INK} />
        </g>
      );
    case 'laurel':
      return (
        <g stroke={INK} strokeWidth={3}>
          {[-1, 1].map((s) =>
            [0, 1, 2, 3].map((i) => (
              <ellipse key={`${s}${i}`} cx={100 + s * (14 + i * 11) * g} cy={44 + i * 5} rx={9} ry={5} transform={`rotate(${s * (20 + i * 15)} ${100 + s * (14 + i * 11) * g} ${44 + i * 5})`} fill={c} />
            )),
          )}
        </g>
      );
    case 'bicorne':
      return (
        <g stroke={INK} strokeWidth={OUT} strokeLinejoin="round">
          <path d={`M ${100 - w * 1.5} 44 Q 100 -30 ${100 + w * 1.5} 44 Q 100 26 ${100 - w * 1.5} 44 Z`} fill={c} />
          <circle cx={100 + w * 0.3} cy={22} r={7} fill={palette.stampRed} strokeWidth={3} />
        </g>
      );
    case 'top-hat':
      return (
        <g stroke={INK} strokeWidth={OUT} strokeLinejoin="round">
          <rect x={100 - w * 0.62} y={-30} width={w * 1.24} height={68} rx={4} fill={c} />
          <rect x={100 - w * 0.62} y={20} width={w * 1.24} height={10} fill={dark} />
          <ellipse cx={100} cy={40} rx={w * 1.1} ry={9} fill={c} />
        </g>
      );
    case 'hood':
      return (
        <g stroke={INK} strokeWidth={OUT} strokeLinejoin="round">
          <path d={`M ${100 - w * 1.3} 150 C ${100 - w * 1.5} 0, ${100 + w * 1.5} 0, ${100 + w * 1.3} 150 L ${100 + w * 0.95} 150 C ${100 + w * 1.05} 60, ${100 - w * 1.05} 60, ${100 - w * 0.95} 150 Z`} fill={c} />
        </g>
      );
    case 'peaked-cap':
      return (
        <g stroke={INK} strokeWidth={OUT} strokeLinejoin="round">
          <path d={`M ${100 - w * 1.05} 50 C ${100 - w * 1.1} 6, ${100 + w * 1.1} 6, ${100 + w * 1.05} 50 Z`} fill={c} />
          <path d={`M ${100 - w * 0.2} 50 Q ${100 + w * 1.4} 46 ${100 + w * 1.5} 60 L ${100 + w * 0.2} 58 Z`} fill={INK} />
          <rect x={100 - w * 1.05} y={40} width={w * 2.1} height={10} fill={dark} />
          <circle cx={100} cy={30} r={6} fill={palette.gold} strokeWidth={3} />
        </g>
      );
    case 'ushanka':
      return (
        <g stroke={INK} strokeWidth={OUT} strokeLinejoin="round">
          <path d={`M ${100 - w * 1.15} 58 C ${100 - w * 1.15} 4, ${100 + w * 1.15} 4, ${100 + w * 1.15} 58 Z`} fill={c} />
          <rect x={100 - w * 1.25} y={44} width={22} height={52} rx={10} fill={c} />
          <rect x={100 + w * 1.25 - 22} y={44} width={22} height={52} rx={10} fill={c} />
          <rect x={100 - w * 1.1} y={36} width={w * 2.2} height={16} rx={8} fill={shade(c, 30)} />
        </g>
      );
    case 'wide-hat':
      return (
        <g stroke={INK} strokeWidth={OUT} strokeLinejoin="round">
          <ellipse cx={100} cy={46} rx={w * 1.75} ry={13} fill={c} />
          <path d={`M ${100 - w * 0.85} 46 C ${100 - w * 0.8} -6, ${100 + w * 0.8} -6, ${100 + w * 0.85} 46 Z`} fill={c} />
          <path d={`M ${100 - w * 0.84} 36 L ${100 + w * 0.84} 36`} stroke={dark} strokeWidth={8} />
        </g>
      );
    case 'pickelhaube':
      return (
        <g stroke={INK} strokeWidth={OUT} strokeLinejoin="round">
          <path d={`M 94 8 L 100 -34 L 106 8 Z`} fill={palette.gold} />
          <path d={`M ${100 - w * 1.05} 58 C ${100 - w * 1.05} 0, ${100 + w * 1.05} 0, ${100 + w * 1.05} 58 Z`} fill={c} />
          <path d={`M ${100 - w * 0.4} 30 L 100 18 L ${100 + w * 0.4} 30 L 100 44 Z`} fill={palette.gold} strokeWidth={3} />
          <path d={`M ${100 - w * 1.2} 58 L ${100 + w * 1.2} 58`} strokeWidth={OUT + 4} />
        </g>
      );
    case 'mitre':
      return (
        <g stroke={INK} strokeWidth={OUT} strokeLinejoin="round">
          <path d={`M ${100 - w * 0.75} 52 L ${100 - w * 0.7} 0 Q ${100 - w * 0.35} -40 100 -62 Q ${100 + w * 0.35} -40 ${100 + w * 0.7} 0 L ${100 + w * 0.75} 52 Z`} fill={c} />
          <path d={`M 100 -40 V 30 M ${100 - w * 0.3} -8 H ${100 + w * 0.3}`} stroke={palette.gold} strokeWidth={8} />
          <path d={`M ${100 - w * 0.75} 44 H ${100 + w * 0.75}`} stroke={palette.gold} strokeWidth={8} />
        </g>
      );
    default:
      return null;
  }
}

function PigEars({g, t}: {g: number; t: number}) {
  const flop = Math.sin(t * 3) * 3;
  return (
    <g stroke={INK} strokeWidth={OUT} strokeLinejoin="round" fill="#F08A9A">
      <path d={`M ${100 - 22 * g} 44 L ${100 - 52 * g} ${4 + flop} L ${100 - 46 * g} 62 Z`} />
      <path d={`M ${100 + 22 * g} 44 L ${100 + 52 * g} ${4 - flop} L ${100 + 46 * g} 62 Z`} />
    </g>
  );
}

function DogEars({g, t, color}: {g: number; t: number; color: string}) {
  const f = Math.sin(t * 2.5) * 2;
  return (
    <g stroke={INK} strokeWidth={OUT} strokeLinejoin="round">
      <path d={`M ${100 - 20 * g} 40 L ${100 - 44 * g} ${-6 + f} L ${100 - 50 * g} 66 Z`} fill={color} />
      <path d={`M ${100 - 27 * g} 40 L ${100 - 42 * g} ${10 + f} L ${100 - 44 * g} 54 Z`} fill="#E8A88A" strokeWidth={0} />
      <path d={`M ${100 + 20 * g} 40 L ${100 + 44 * g} ${-6 - f} L ${100 + 50 * g} 66 Z`} fill={color} />
      <path d={`M ${100 + 27 * g} 40 L ${100 + 42 * g} ${10 - f} L ${100 + 44 * g} 54 Z`} fill="#E8A88A" strokeWidth={0} />
    </g>
  );
}

function DogTail({g, t, color}: {g: number; t: number; color: string}) {
  const w = Math.sin(t * 7) * 5;
  return (
    <g>
      <path d={`M ${100 - 56 * g} 200 c -30 -6 -44 ${-36 + w} -22 -58 c 18 -16 40 2 26 20`} fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
      <path d={`M ${100 - 56 * g} 200 c -30 -6 -44 ${-36 + w} -22 -58 c 18 -16 40 2 26 20`} fill="none" stroke={color} strokeWidth={18} strokeLinecap="round" />
    </g>
  );
}

function PigTail({g, t}: {g: number; t: number}) {
  const w = Math.sin(t * 8) * 4;
  return (
    <path
      d={`M ${100 - 60 * g} 220 c -18 -4 -30 ${-10 + w} -22 -22 c 8 -10 22 -2 14 8 c -6 8 -18 0 -14 -10`}
      fill="none"
      stroke={INK}
      strokeWidth={9}
      strokeLinecap="round"
    />
  );
}

function HairBack({spec, g}: {spec: CharacterSpec; g: number}) {
  const c = spec.hairColor ?? '#3B2A20';
  if (spec.hair === 'long')
    return <path d={`M ${100 - 58 * g} 70 C ${100 - 64 * g} 20, ${100 + 64 * g} 20, ${100 + 58 * g} 70 L ${100 + 66 * g} 160 L ${100 - 66 * g} 160 Z`} fill={c} stroke={INK} strokeWidth={OUT} />;
  return null;
}

function HairFront({spec, g}: {spec: CharacterSpec; g: number}) {
  const c = spec.hairColor ?? '#3B2A20';
  switch (spec.hair) {
    case 'short':
    case 'long':
      return <path d={`M ${100 - 42 * g} 56 C ${100 - 40 * g} 22, ${100 + 40 * g} 22, ${100 + 42 * g} 56 Q ${100 + 10 * g} 40 ${100 - 6 * g} 52 Q ${100 - 22 * g} 40 ${100 - 42 * g} 56 Z`} fill={c} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />;
    case 'curly':
      return (
        <g fill={c} stroke={INK} strokeWidth={OUT}>
          {[-30, -12, 6, 24].map((dx, i) => (
            <circle key={i} cx={100 + dx * g + 3} cy={38 + (i % 2) * 4} r={15} />
          ))}
        </g>
      );
    case 'bun':
      return (
        <g fill={c} stroke={INK} strokeWidth={OUT}>
          <circle cx={100} cy={22} r={16} />
          <path d={`M ${100 - 42 * g} 58 C ${100 - 40 * g} 26, ${100 + 40 * g} 26, ${100 + 42 * g} 58 Q 100 42 ${100 - 42 * g} 58 Z`} />
        </g>
      );
    default:
      return null;
  }
}

function Beard({spec, g}: {spec: CharacterSpec; g: number}) {
  const c = spec.hairColor ?? '#3B2A20';
  const s = {fill: c, stroke: INK, strokeWidth: OUT, strokeLinejoin: 'round' as const};
  switch (spec.beard) {
    case 'stubble':
      return (
        <g fill={c} opacity={0.45}>
          {[-24, -14, -4, 6, 16, -19, -9, 1, 11, 21].map((dx, i) => (
            <circle key={i} cx={100 + dx * g} cy={i < 5 ? 140 : 147} r={1.8} />
          ))}
        </g>
      );
    case 'short':
      return <path d={`M ${100 - 38 * g} 116 Q ${100 - 34 * g} 166 100 168 Q ${100 + 34 * g} 166 ${100 + 38 * g} 116 Q ${100 + 26 * g} 148 100 146 Q ${100 - 26 * g} 148 ${100 - 38 * g} 116 Z`} {...s} />;
    case 'long':
      return <path d={`M ${100 - 38 * g} 116 Q ${100 - 36 * g} 186 100 200 Q ${100 + 36 * g} 186 ${100 + 38 * g} 116 Q ${100 + 26 * g} 150 100 148 Q ${100 - 26 * g} 150 ${100 - 38 * g} 116 Z`} {...s} />;
    case 'braided':
      return (
        <g {...s}>
          <path d={`M ${100 - 38 * g} 116 Q ${100 - 34 * g} 168 100 170 Q ${100 + 34 * g} 168 ${100 + 38 * g} 116 Q ${100 + 26 * g} 148 100 146 Q ${100 - 26 * g} 148 ${100 - 38 * g} 116 Z`} />
          <rect x={92} y={168} width={16} height={44} rx={8} />
          <path d="M 92 182 L 108 182 M 92 196 L 108 196" fill="none" />
        </g>
      );
    case 'mustache':
      return <path d={`M 100 122 C 88 112, 70 116, 64 128 C 76 124, 90 128, 100 126 C 110 128, 124 124, 136 128 C 130 116, 112 112, 100 122 Z`} {...s} />;
    default:
      return null;
  }
}

function Mouth({kind, open, cx, t = 0}: {kind: FaceDef['mouth']; open: number; cx: number; t?: number}) {
  const y = 128;
  const s = {stroke: INK, strokeWidth: OUT, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  if (open > 0.15) {
    const h = 6 + open * 16;
    return (
      <g>
        <ellipse cx={cx} cy={y + 2} rx={11 + open * 3} ry={h / 2 + 2} fill="#7A2230" {...s} />
        <ellipse cx={cx} cy={y + h / 2 - 1} rx={6} ry={Math.max(1, h / 5)} fill="#E46A6A" />
      </g>
    );
  }
  switch (kind) {
    case 'smile':
      return <path d={`M ${cx - 14} ${y} Q ${cx} ${y + 14} ${cx + 14} ${y}`} fill="none" {...s} />;
    case 'grin':
      return <path d={`M ${cx - 18} ${y - 4} Q ${cx} ${y + 26} ${cx + 18} ${y - 4} Z`} fill="#7A2230" {...s} />;
    case 'smirk':
      return <path d={`M ${cx - 12} ${y + 3} Q ${cx + 4} ${y + 8} ${cx + 16} ${y - 6}`} fill="none" {...s} />;
    case 'grit':
      return (
        <g>
          <rect x={cx - 17} y={y - 7} width={34} height={16} rx={5} fill="#FFFFFF" {...s} />
          <path d={`M ${cx - 17} ${y + 1} L ${cx + 17} ${y + 1} M ${cx - 6} ${y - 7} L ${cx - 6} ${y + 9} M ${cx + 6} ${y - 7} L ${cx + 6} ${y + 9}`} {...s} strokeWidth={3} />
        </g>
      );
    case 'o':
      return <ellipse cx={cx} cy={y + 3} rx={10} ry={14} fill="#7A2230" {...s} />;
    case 'frown':
      return <path d={`M ${cx - 13} ${y + 7} Q ${cx} ${y - 6} ${cx + 13} ${y + 7}`} fill="none" {...s} />;
    case 'wobble':
      return <path d={`M ${cx - 15} ${y + 3} q 5 -6 10 0 q 5 6 10 0 q 5 -6 10 0`} fill="none" {...s} />;
    case 'firm':
      return <path d={`M ${cx - 12} ${y + 2} L ${cx + 12} ${y + 1}`} fill="none" {...s} />;
    case 'scream': {
      // tall, downturned oval: a cry of terror (no teeth, so it can't read as a grin)
      const h = 34 + Math.sin(t * 30) * 2;
      return (
        <g>
          <path d={`M ${cx - 9} ${y - 4} Q ${cx} ${y - 9} ${cx + 9} ${y - 4} Q ${cx + 15} ${y + h * 0.55} ${cx + 8} ${y + h} Q ${cx} ${y + h + 3} ${cx - 8} ${y + h} Q ${cx - 15} ${y + h * 0.55} ${cx - 9} ${y - 4} Z`} fill="#5A1824" {...s} />
          <ellipse cx={cx} cy={y + h - 6} rx={6} ry={4} fill="#C8505A" />
        </g>
      );
    }
    case 'softsmile':
      return <path d={`M ${cx - 11} ${y + 1} Q ${cx} ${y + 9} ${cx + 11} ${y + 1}`} fill="none" {...s} />;
    case 'tremble': {
      const j = Math.sin(t * 38) * 1.6;
      return <path d={`M ${cx - 15} ${y + 8} q 5 ${-7 + j} 10 -5 q 5 ${2 - j} 10 0 q 5 ${3 + j} 10 5`} fill="none" {...s} />;
    }
    case 'pressed':
      return <path d={`M ${cx - 13} ${y + 3} q 7 -3 13 0 q 6 2 12 -2`} fill="none" {...s} />;
    default:
      return <path d={`M ${cx - 9} ${y + 2} Q ${cx} ${y + 6} ${cx + 9} ${y + 2}`} fill="none" {...s} />;
  }
}

function Eye({cx, cy, lid, pupil, look, lookY = 0, iris, browAngle, browY, side, style = 'open'}: {cx: number; cy: number; lid: number; pupil: number; look: number; lookY?: number; iris: string; browAngle: number; browY: number; side: 1 | -1; style?: FaceDef['eyes']}) {
  const brow = (
    <path
      d={`M ${cx - 13} ${cy - 26 + browY} L ${cx + 13} ${cy - 26 + browY}`}
      stroke={INK}
      strokeWidth={6.5}
      strokeLinecap="round"
      transform={`rotate(${-side * browAngle} ${cx} ${cy - 26 + browY})`}
    />
  );
  if (style === 'squeeze') {
    // shut tight: a ">" / "<" chevron pointing at the nose
    const d = side === -1 ? `M ${cx - 12} ${cy - 9} L ${cx + 9} ${cy + 1} L ${cx - 12} ${cy + 10}` : `M ${cx + 12} ${cy - 9} L ${cx - 9} ${cy + 1} L ${cx + 12} ${cy + 10}`;
    return (
      <g>
        <path d={d} fill="none" stroke={INK} strokeWidth={OUT + 0.5} strokeLinecap="round" strokeLinejoin="round" />
        {brow}
      </g>
    );
  }
  if (style === 'happy') {
    // closed, upturned arcs: eyes shut in relief
    return (
      <g>
        <path d={`M ${cx - 13} ${cy + 4} Q ${cx} ${cy - 10} ${cx + 13} ${cy + 4}`} fill="none" stroke={INK} strokeWidth={OUT + 0.5} strokeLinecap="round" />
        {brow}
      </g>
    );
  }
  const rx = 14;
  const ry = 18;
  const clipId = `eye-${cx.toFixed(1)}-${cy}`;
  const lidH = ry * 2 * lid;
  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
        </clipPath>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#FFFFFF" />
      <g clipPath={`url(#${clipId})`}>
        <circle cx={cx + look} cy={cy + 3 + lookY} r={9.5 * Math.max(0.55, pupil)} fill={iris} />
        <circle cx={cx + look} cy={cy + 3 + lookY} r={5 * pupil} fill={INK} />
        <circle cx={cx + look - 3} cy={cy - 1 + lookY} r={2.6} fill="#FFFFFF" />
      </g>
      {lid > 0.02 && (
        <path
          d={`M ${cx - rx - 1} ${cy - ry + lidH} Q ${cx} ${cy - ry + lidH + 4} ${cx + rx + 1} ${cy - ry + lidH} L ${cx + rx + 1} ${cy - ry - 3} L ${cx - rx - 1} ${cy - ry - 3} Z`}
          clipPath={`url(#${clipId})`}
          fill="var(--lid)"
          stroke={INK}
          strokeWidth={3.5}
        />
      )}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={OUT - 1} />
      {brow}
    </g>
  );
}

function PropItem({prop, hand, t}: {prop: CharacterSpec['prop']; hand: [number, number]; t: number}) {
  const [x, y] = hand;
  const s = {stroke: INK, strokeWidth: OUT, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  switch (prop) {
    case 'spear':
      return (
        <g {...s}>
          <path d={`M ${x} ${y + 60} L ${x} ${y - 150}`} strokeWidth={14} stroke={INK} />
          <path d={`M ${x} ${y + 60} L ${x} ${y - 150}`} strokeWidth={6} stroke="#8B5E34" />
          <path d={`M ${x - 11} ${y - 148} L ${x} ${y - 186} L ${x + 11} ${y - 148} Z`} fill="#C9D1DE" />
        </g>
      );
    case 'sword':
      return (
        <g {...s}>
          <path d={`M ${x - 5} ${y - 12} L ${x - 5} ${y - 104} L ${x} ${y - 118} L ${x + 5} ${y - 104} L ${x + 5} ${y - 12} Z`} fill="#D9DFEA" />
          <rect x={x - 17} y={y - 16} width={34} height={8} rx={3} fill={palette.gold} />
        </g>
      );
    case 'torch': {
      const f = Math.sin(t * 18) * 3;
      return (
        <g {...s}>
          <path d={`M ${x} ${y + 10} L ${x + 4} ${y - 60}`} strokeWidth={12} />
          <path d={`M ${x} ${y + 10} L ${x + 4} ${y - 60}`} strokeWidth={6} stroke="#8B5E34" />
          <path d={`M ${x + 4} ${y - 62} C ${x - 18} ${y - 80}, ${x + f} ${y - 110}, ${x + 6} ${y - 122} C ${x + 14} ${y - 104}, ${x + 26} ${y - 84}, ${x + 4} ${y - 62} Z`} fill={palette.gold} />
          <path d={`M ${x + 4} ${y - 68} C ${x - 4} ${y - 80}, ${x + f} ${y - 94}, ${x + 6} ${y - 100} C ${x + 10} ${y - 90}, ${x + 14} ${y - 80}, ${x + 4} ${y - 68} Z`} fill={palette.accent} strokeWidth={0} />
        </g>
      );
    }
    case 'orb':
      return (
        <g {...s}>
          <circle cx={x + 6} cy={y - 26} r={26} fill={palette.gold} />
          <path d={`M ${x - 6} ${y - 38} q 8 -6 16 -2`} fill="none" stroke="#FFF4C8" strokeWidth={5} />
          <circle cx={x + 6} cy={y - 26} r={40 + Math.sin(t * 5) * 4} fill={palette.gold} opacity={0.2} strokeWidth={0} />
        </g>
      );
    case 'book':
      return (
        <g {...s}>
          <rect x={x - 22} y={y - 64} width={58} height={76} rx={4} fill="#1F2E5A" />
          <rect x={x - 14} y={y - 54} width={42} height={56} rx={2} fill="none" stroke={palette.gold} strokeWidth={3} />
          <circle cx={x + 7} cy={y - 34} r={8} fill="none" stroke={palette.gold} strokeWidth={3} />
        </g>
      );
    case 'scroll':
      return (
        <g {...s}>
          <rect x={x - 8} y={y - 40} width={44} height={56} rx={4} fill={palette.paper} />
          <rect x={x - 12} y={y - 46} width={52} height={10} rx={5} fill={palette.parchmentDark} />
          <path d={`M ${x} ${y - 24} h 28 M ${x} ${y - 12} h 22 M ${x} ${y} h 26`} strokeWidth={3} />
        </g>
      );
    case 'shield':
      return (
        <g {...s}>
          <circle cx={x} cy={y} r={42} fill={palette.gold} />
          <circle cx={x} cy={y} r={28} fill={palette.stampRed} />
          <circle cx={x} cy={y} r={8} fill={palette.gold} />
        </g>
      );
    case 'map':
      return (
        <g {...s}>
          <rect x={x - 10} y={y - 44} width={60} height={46} fill={palette.parchment} transform={`rotate(-8 ${x} ${y})`} />
          <path d={`M ${x} ${y - 30} q 14 -8 26 4 q 8 10 18 2`} fill="none" stroke={palette.stampRed} strokeWidth={3} strokeDasharray="5 4" />
        </g>
      );
    case 'rifle':
      return (
        <g {...s}>
          <path d={`M ${x - 30} ${y + 26} L ${x + 120} ${y - 24}`} strokeWidth={16} />
          <path d={`M ${x - 30} ${y + 26} L ${x + 120} ${y - 24}`} strokeWidth={8} stroke="#5C5F6E" />
          <path d={`M ${x - 52} ${y + 40} L ${x - 4} ${y + 16} L ${x + 4} ${y + 30} L ${x - 44} ${y + 58} Z`} fill="#8B5E34" />
        </g>
      );
    case 'telescope':
      return (
        <g {...s}>
          <path d={`M ${x - 6} ${y + 4} L ${x + 70} ${y - 40}`} strokeWidth={22} />
          <path d={`M ${x - 6} ${y + 4} L ${x + 70} ${y - 40}`} strokeWidth={13} stroke={palette.gold} />
          <path d={`M ${x + 30} ${y - 18} L ${x + 70} ${y - 40}`} strokeWidth={9} stroke="#8B5E34" />
        </g>
      );
    case 'hammer':
      return (
        <g {...s}>
          <path d={`M ${x - 4} ${y + 30} L ${x + 30} ${y - 60}`} strokeWidth={14} />
          <path d={`M ${x - 4} ${y + 30} L ${x + 30} ${y - 60}`} strokeWidth={7} stroke="#8B5E34" />
          <rect x={x + 6} y={y - 92} width={54} height={30} rx={4} fill="#6E747A" transform={`rotate(20 ${x + 33} ${y - 77})`} />
        </g>
      );
    case 'baby':
      return (
        <g {...s} strokeWidth={4.5}>
          <ellipse cx={x - 30} cy={y - 6} rx={58} ry={30} fill="#EDE4CC" />
          <circle cx={x - 70} cy={y - 22} r={22} fill="#F2CBA8" />
          <path d={`M ${x - 78} ${y - 24} q 4 -4 8 0 M ${x - 66} ${y - 25} q 4 -4 8 0`} fill="none" strokeWidth={3} />
        </g>
      );
    case 'toothbrush':
      return (
        <g {...s} strokeWidth={4}>
          <rect x={x - 6} y={y - 70} width={14} height={80} rx={6} fill="#C9A77C" />
          <rect x={x - 8} y={y - 96} width={18} height={30} rx={4} fill="#F4F1EA" />
        </g>
      );
    case 'crate':
      return (
        <g {...s} strokeWidth={5}>
          <rect x={x - 110} y={y - 80} width={130} height={86} fill="#7A6A3A" />
          <path d={`M ${x - 110} ${y - 37} H ${x + 20}`} strokeWidth={4} />
          <rect x={x - 84} y={y - 70} width={18} height={24} rx={4} fill="#C9A23A" strokeWidth={3} />
          <rect x={x - 54} y={y - 70} width={18} height={24} rx={4} fill="#C9A23A" strokeWidth={3} />
        </g>
      );
    case 'rod':
      return (
        <g {...s}>
          <path d={`M ${x} ${y + 40} L ${x + 50} ${y - 120}`} strokeWidth={14} />
          <path d={`M ${x} ${y + 40} L ${x + 50} ${y - 120}`} strokeWidth={7} stroke="#8A8F96" />
        </g>
      );
    case 'vodka':
      return (
        <g {...s} strokeWidth={4.5}>
          <path d={`M ${x - 14} ${y + 20} L ${x - 14} ${y - 20} L ${x - 6} ${y - 34} L ${x - 6} ${y - 50} L ${x + 6} ${y - 50} L ${x + 6} ${y - 34} L ${x + 14} ${y - 20} L ${x + 14} ${y + 20} Z`} fill="#CFE8EE" />
          <rect x={x - 14} y={y - 8} width={28} height={22} fill="#F4F1EA" strokeWidth={3} />
        </g>
      );
    case 'beer':
      return (
        <g {...s} strokeWidth={4.5}>
          <path d={`M ${x - 12} ${y + 22} L ${x - 12} ${y - 16} L ${x - 5} ${y - 30} L ${x - 5} ${y - 46} L ${x + 5} ${y - 46} L ${x + 5} ${y - 30} L ${x + 12} ${y - 16} L ${x + 12} ${y + 22} Z`} fill="#7A4B1A" />
          <rect x={x - 12} y={y - 6} width={24} height={16} fill={palette.gold} strokeWidth={3} />
        </g>
      );
    case 'cigarette':
      return (
        <g>
          <rect x={x - 4} y={y - 30} width={8} height={34} fill="#F4F1EA" stroke={INK} strokeWidth={3} />
          <circle cx={x} cy={y - 32} r={4} fill={palette.accent} />
        </g>
      );
    case 'pipe':
      return (
        <g {...s}>
          <path d={`M ${x - 10} ${y + 10} L ${x - 70} ${y - 50}`} strokeWidth={14} />
          <path d={`M ${x - 10} ${y + 10} L ${x - 70} ${y - 50}`} strokeWidth={7} stroke="#C9A77C" />
        </g>
      );
    case 'drum':
      return (
        <g {...s} strokeWidth={5}>
          <rect x={x - 70} y={y - 30} width={80} height={60} fill="#C8323A" />
          <ellipse cx={x - 30} cy={y - 30} rx={40} ry={12} fill="#EDE4CC" />
          <path d={`M ${x - 70} ${y - 20} L ${x - 50} ${y + 30} L ${x - 30} ${y - 20} L ${x - 10} ${y + 30}`} fill="none" stroke={palette.gold} strokeWidth={4} />
        </g>
      );
    case 'goblet':
      return (
        <g {...s}>
          <path d={`M ${x - 14} ${y - 36} L ${x + 14} ${y - 36} Q ${x + 12} ${y - 12} ${x} ${y - 10} Q ${x - 12} ${y - 12} ${x - 14} ${y - 36} Z`} fill={palette.gold} />
          <path d={`M ${x} ${y - 10} L ${x} ${y + 4} M ${x - 10} ${y + 6} L ${x + 10} ${y + 6}`} />
        </g>
      );
    default:
      return null;
  }
}

export const Pawn: React.FC<PawnProps> = ({
  spec,
  expression = 'neutral',
  fromExpression,
  morph = 1,
  pose = 'idle',
  facing = 'right',
  mouthOpen = 0,
  t,
  walk = false,
  seed = 0,
  sweat,
  tears,
  anger,
  ghost,
  bandage,
  size = 420,
}) => {
  const g = spec.girth ?? 1;
  const hScale = spec.height ?? 1;
  const face = fromExpression && morph < 1 ? blendFace(FACES[fromExpression] ?? FACES.neutral, FACES[expression] ?? FACES.neutral, morph) : FACES[expression] ?? FACES.neutral;
  const outfit = spec.outfit;
  const outfitDark = spec.outfitDark ?? shade(outfit, -45);
  const trim = spec.trim ?? palette.gold;
  const skin = spec.skin;
  const lidColor = shade(skin, -18);
  const pig = spec.animal === 'pig';
  const dog = spec.animal === 'dog';
  const bear = spec.animal === 'bear';
  const emu = spec.animal === 'emu';
  const furry = dog || bear;
  const beast = pig || dog || bear || emu;

  // Blink every ~3.4 s (seeded), lasting ~0.12 s.
  const period = 3.4 + (seed % 7) * 0.23;
  const phase = (t + seed * 0.71) % period;
  const blink = phase < 0.12 ? 1 - Math.abs(phase - 0.06) / 0.06 : 0;
  const lid = Math.max(face.lid, blink);

  const breathe = 1 + Math.sin(t * 2.4 + seed) * 0.012;
  const bob = walk ? Math.abs(Math.sin(t * 9)) * -10 : 0;
  const legSwing = walk ? Math.sin(t * 9) * 22 : 0;
  const waveAnim = pose === 'wave' ? Math.sin(t * 10) * 25 : 0;
  const shrugLift = pose === 'shrug' ? -6 : 0;
  const scared = (expression === 'scared' ? Math.sin(t * 50) * 1.5 : 0) + Math.sin(t * 47) * (face.shake ?? 0);

  const poseDef = POSES[pose];
  const fx = 6; // features shift toward facing direction
  const look = (face.look ?? 0) + 2;
  const sleeve = furry || emu ? skin : outfitDark;
  const capeColor = spec.capeColor ?? palette.stampRed;
  const frontHand = handPosition(pose, g, 1);

  const pxScale = (size / 300) * hScale;

  return (
    <svg
      width={200 * pxScale}
      height={330 * pxScale}
      viewBox="0 -30 200 330"
      style={{overflow: 'visible', display: 'block', ['--lid' as string]: lidColor, opacity: ghost ? 0.78 : 1, transform: ghost ? `translateY(${Math.sin(t * 2.2) * 14 - 30}px)` : undefined}}
    >
      {ghost && <ellipse cx={100} cy={4} rx={46} ry={12} fill="none" stroke={palette.gold} strokeWidth={9} />}
      <g transform={`translate(${scared} ${bob}) ${facing === 'left' ? 'translate(200 0) scale(-1 1)' : ''}`}>
        {/* ground shadow */}
        <ellipse cx={100} cy={296 - bob} rx={60 * g} ry={8} fill={palette.shadow} />
        {/* cape */}
        {spec.cape && (
          <path
            d={`M ${100 - 50 * g} 140 Q ${100 - 90 * g} ${260 + Math.sin(t * 3) * 6} ${100 - 70 * g} 282 L ${100 + 40 * g} 282 Q ${100 + 30 * g} 200 ${100 + 40 * g} 140 Z`}
            fill={capeColor}
            stroke={INK}
            strokeWidth={OUT}
            strokeLinejoin="round"
          />
        )}
        {/* legs */}
        {[-1, 1].map((s) => (
          <g key={s} transform={`rotate(${s * legSwing} ${100 + s * 22} 262)`}>
            {emu ? (
              <g>
                <rect x={100 + s * 22 - 5} y={240} width={10} height={50} fill="#8A8A86" stroke={INK} strokeWidth={3.5} />
                <path d={`M ${100 + s * 22} 290 l -14 6 M ${100 + s * 22} 290 l 18 4 M ${100 + s * 22} 290 l 4 8`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
              </g>
            ) : (
              <>
                <rect x={100 + s * 22 - 11} y={250} width={22} height={40} rx={10} fill={furry ? skin : outfitDark} stroke={INK} strokeWidth={OUT} />
                <ellipse cx={100 + s * 22 + 8} cy={290} rx={17} ry={9} fill={INK} />
              </>
            )}
          </g>
        ))}
        {pig && <PigTail g={g} t={t} />}
        {dog && <DogTail g={g} t={t} color={skin} />}
        <HairBack spec={spec} g={g} />
        {/* back arm */}
        <g transform={`translate(0 ${shrugLift})`}>
          <Arm side={-1} pose={poseDef.back} sleeve={sleeve} skin={skin} g={g} wave={0} />
        </g>
        <g transform={`translate(100 272) scale(1 ${breathe}) translate(-100 -272)`}>
          {/* body */}
          <defs>
            <clipPath id={`pawn-body-${g}`}>
              <path d={bodyPath(g)} />
            </clipPath>
          </defs>
          <path d={bodyPath(g)} fill={skin} />
          <g clipPath={`url(#pawn-body-${g})`}>
            {!beast && <rect x={0} y={150} width={200} height={140} fill={outfit} />}
            {dog && <ellipse cx={100} cy={215} rx={36 * g} ry={58} fill={spec.trim === 'none' ? skin : '#FFF4E2'} />}
            {bear && <ellipse cx={100} cy={222} rx={40 * g} ry={52} fill={shade(skin, 28)} />}
            {emu && (
              <g fill="none" stroke={shade(skin, -35)} strokeWidth={4} strokeLinecap="round">
                {Array.from({length: 26}, (_, i) => (
                  <path key={i} d={`M ${40 + (i % 7) * 20 + (Math.floor(i / 7) % 2) * 10} ${150 + Math.floor(i / 7) * 34} q 4 14 -4 24`} />
                ))}
              </g>
            )}
            {/* soft single shadow tone on the far side */}
            <path d={`M ${100 + 40 * g} 30 C ${100 + 70 * g} 80, ${100 + 70 * g} 240, ${100 + 30 * g} 280 L 200 280 L 200 30 Z`} fill={palette.shadow} opacity={0.5} />
            {!beast && (
              <>
                <rect x={0} y={150} width={200} height={13} fill={outfitDark} />
                <rect x={94} y={150} width={13} height={13} fill={trim} stroke={INK} strokeWidth={3} />
                <path d={`M ${100 - 30 * g} 150 L 100 182 L ${100 + 30 * g} 150`} fill="none" stroke={trim} strokeWidth={5} />
              </>
            )}
            {pig && (
              <g fill="#E07A8C" opacity={0.55}>
                <ellipse cx={70} cy={210} rx={16} ry={11} />
                <ellipse cx={120} cy={236} rx={12} ry={8} />
              </g>
            )}
          </g>
          <path d={bodyPath(g)} fill="none" stroke={INK} strokeWidth={OUT} />
          {pig && <PigEars g={g} t={t} />}
          {dog && <DogEars g={g} t={t} color={skin} />}
          {bear && (
            <g stroke={INK} strokeWidth={OUT}>
              <circle cx={100 - 46 * g} cy={36} r={22} fill={skin} />
              <circle cx={100 - 46 * g} cy={38} r={11} fill={shade(skin, 28)} strokeWidth={0} />
              <circle cx={100 + 46 * g} cy={36} r={22} fill={skin} />
              <circle cx={100 + 46 * g} cy={38} r={11} fill={shade(skin, 28)} strokeWidth={0} />
            </g>
          )}
          {emu && <path d={`M 92 20 q -6 -26 8 -34 q 2 18 8 -6 q 8 16 4 40`} fill={shade(skin, -40)} stroke={INK} strokeWidth={4} />}
          {dog && spec.outfit !== 'none' && <path d={`M ${100 - 56 * g} 150 Q 100 168 ${100 + 56 * g} 150`} fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round" />}
          {dog && spec.outfit !== 'none' && <path d={`M ${100 - 56 * g} 150 Q 100 168 ${100 + 56 * g} 150`} fill="none" stroke={outfit} strokeWidth={8} strokeLinecap="round" />}
          <HairFront spec={spec} g={g} />
          {bandage && (
            <g stroke={INK} strokeLinejoin="round">
              <path d={`M ${100 - 52 * g} 66 Q 100 44 ${100 + 52 * g} 62 L ${100 + 50 * g} 44 Q 100 26 ${100 - 48 * g} 46 Z`} fill="#F4F1EA" strokeWidth={4} />
              <path d={`M ${100 - 40 * g} 58 Q 100 40 ${100 + 40 * g} 52`} fill="none" stroke="#C9C3B4" strokeWidth={3} />
              <path d={`M ${100 + 46 * g} 50 l 22 -10 l -4 18 Z`} fill="#F4F1EA" strokeWidth={3.5} />
              <ellipse cx={66} cy={120} rx={13} ry={9} fill="#E07A6A" opacity={0.55} stroke="none" />
              <rect x={50} y={104} width={26} height={22} rx={3} fill="#F4F1EA" strokeWidth={3.5} transform="rotate(-10 63 115)" />
            </g>
          )}
          {/* face */}
          <g transform={`translate(${fx} 0)`}>
            <Eye cx={78} cy={92} lid={lid} pupil={face.pupil} look={look} lookY={face.lookY ?? 0} iris={spec.eyeColor ?? '#5B8DEF'} browAngle={face.browL} browY={face.browY} side={-1} style={face.eyes} />
            <Eye cx={122} cy={92} lid={lid} pupil={face.pupil} look={look} lookY={face.lookY ?? 0} iris={spec.eyeColor ?? '#5B8DEF'} browAngle={face.browR} browY={face.browYR ?? face.browY} side={1} style={face.eyes} />
            {spec.glasses && (
              <g fill="none" stroke={INK} strokeWidth={4}>
                <circle cx={78} cy={94} r={21} />
                <circle cx={122} cy={94} r={21} />
                <path d="M 99 92 Q 100 86 101 92 M 57 90 L 44 84 M 143 90 L 156 84" />
              </g>
            )}
            {emu ? (
              <g stroke={INK} strokeWidth={OUT} strokeLinejoin="round">
                <path d="M 86 108 Q 100 100 118 106 L 150 116 Q 120 128 88 120 Z" fill="#3A3A3A" />
                <path d="M 92 114 L 146 116" stroke="#6E6E6A" strokeWidth={2.5} />
              </g>
            ) : bear ? (
              <g stroke={INK} strokeWidth={OUT}>
                <ellipse cx={100} cy={120} rx={30} ry={20} fill={shade(skin, 32)} />
                <path d="M 90 108 Q 100 102 110 108 Q 110 118 100 120 Q 90 118 90 108 Z" fill={INK} />
              </g>
            ) : dog ? (
              <g stroke={INK} strokeWidth={OUT}>
                <ellipse cx={100} cy={118} rx={30} ry={20} fill={spec.trim === 'none' ? shade(skin, 12) : '#FFF4E2'} />
                <path d="M 90 106 Q 100 100 110 106 Q 110 116 100 118 Q 90 116 90 106 Z" fill={INK} />
              </g>
            ) : pig ? (
              <g stroke={INK} strokeWidth={OUT}>
                <ellipse cx={100} cy={112} rx={22} ry={14} fill="#F08A9A" />
                <ellipse cx={92} cy={112} rx={3.5} ry={5.5} fill={INK} strokeWidth={0} />
                <ellipse cx={108} cy={112} rx={3.5} ry={5.5} fill={INK} strokeWidth={0} />
              </g>
            ) : (
              <path d="M 104 104 q 7 6 0 11" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
            )}
            {(expression === 'happy' || expression === 'smug' || face.blush) && (
              <g fill={palette.accent} opacity={0.35}>
                <ellipse cx={64} cy={118} rx={9} ry={5} />
                <ellipse cx={136} cy={118} rx={9} ry={5} />
              </g>
            )}
            <Beard spec={spec} g={g} />
            <Mouth kind={face.mouth} open={mouthOpen} cx={100} t={t} />
            {spec.prop === 'cigar' && (
              <g>
                <rect x={110} y={124} width={30} height={9} rx={3} fill="#7A4B2A" stroke={INK} strokeWidth={3.5} />
                <circle cx={141} cy={128} r={3} fill={palette.accent} />
              </g>
            )}
          </g>
          <Headgear spec={spec} g={g} />
          {/* emotion extras */}
          {sweat && (
            <path d={`M 150 ${60 + ((t * 40) % 30)} q 8 14 0 18 q -8 -4 0 -18 Z`} fill="#9ED8F5" stroke={INK} strokeWidth={3} />
          )}
          {tears && (
            <g fill="#9ED8F5" stroke={INK} strokeWidth={2.5}>
              <path d={`M 70 ${112 + ((t * 60) % 50)} q 5 9 0 12 q -5 -3 0 -12 Z`} />
              <path d={`M 132 ${112 + ((t * 60 + 25) % 50)} q 5 9 0 12 q -5 -3 0 -12 Z`} />
            </g>
          )}
          {anger && (
            <g stroke={palette.stampRed} strokeWidth={5} strokeLinecap="round" fill="none" transform={`translate(146 40) scale(${1 + Math.sin(t * 12) * 0.12})`}>
              <path d="M -10 -4 q 6 0 6 -6 M 4 -10 q 0 6 6 6 M 10 4 q -6 0 -6 6 M -4 10 q 0 -6 -6 -6" />
            </g>
          )}
        </g>
        {/* front arm + prop */}
        <g transform={`translate(0 ${shrugLift})`}>
          {pose === 'arms-crossed' && <Arm side={-1} pose={poseDef.back} sleeve={sleeve} skin={skin} g={g} wave={0} />}
          {spec.prop && spec.prop !== 'cigar' && spec.prop !== 'shield' && pose !== 'arms-crossed' && pose !== 'facepalm' && <PropItem prop={spec.prop} hand={frontHand} t={t} />}
          <Arm side={1} pose={poseDef.front} sleeve={sleeve} skin={skin} g={g} wave={waveAnim} />
          {spec.prop === 'shield' && <PropItem prop="shield" hand={[100 - 30 * g, 200]} t={t} />}
        </g>
      </g>
    </svg>
  );
};
