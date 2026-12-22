import React from 'react';
import {interpolate, random, spring, useVideoConfig} from 'remotion';
import {fonts, INK, palette} from '../brand/theme';
import type {SceneObject} from '../lib/types';
import {BOX2, renderObject2} from './Objects2';
import {BOX3} from './Objects3';
import {BOX4} from './Objects4';
import {BOX5} from './Objects5';

/**
 * Drawn set pieces in the brand style (ink-navy outline, flat fill, one shadow tone).
 * Each object is drawn in its own local box with the anchor at bottom centre.
 */

const S = {stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

const UnionFlag: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <rect width={w} height={h} fill="#22397A" />
    <path d={`M 0 0 L ${w} ${h} M ${w} 0 L 0 ${h}`} stroke="#FFFFFF" strokeWidth={h * 0.22} />
    <path d={`M 0 0 L ${w} ${h} M ${w} 0 L 0 ${h}`} stroke="#C8323A" strokeWidth={h * 0.08} />
    <path d={`M ${w / 2} 0 V ${h} M 0 ${h / 2} H ${w}`} stroke="#FFFFFF" strokeWidth={h * 0.32} />
    <path d={`M ${w / 2} 0 V ${h} M 0 ${h / 2} H ${w}`} stroke="#C8323A" strokeWidth={h * 0.18} />
  </g>
);

const IndiaFlag: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <rect width={w} height={h / 3} fill="#F08A2C" />
    <rect y={h / 3} width={w} height={h / 3} fill="#FFFFFF" />
    <rect y={(2 * h) / 3} width={w} height={h / 3} fill="#2E8B3E" />
    <circle cx={w / 2} cy={h / 2} r={h / 7.5} fill="none" stroke="#1F3A8A" strokeWidth={3} />
    {Array.from({length: 12}, (_, i) => (
      <line key={i} x1={w / 2} y1={h / 2} x2={w / 2 + Math.cos((i * Math.PI) / 6) * (h / 7.5)} y2={h / 2 + Math.sin((i * Math.PI) / 6) * (h / 7.5)} stroke="#1F3A8A" strokeWidth={1.5} />
    ))}
  </g>
);

const UsFlag: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    {Array.from({length: 7}, (_, i) => (
      <rect key={i} y={(i * 2 * h) / 13} width={w} height={h / 13} fill="#C8323A" />
    ))}
    {Array.from({length: 6}, (_, i) => (
      <rect key={i} y={((i * 2 + 1) * h) / 13} width={w} height={h / 13} fill="#FFFFFF" />
    ))}
    <rect width={w * 0.42} height={(h * 7) / 13} fill="#22397A" />
    {Array.from({length: 12}, (_, i) => (
      <circle key={i} cx={w * 0.06 + (i % 4) * w * 0.1} cy={h * 0.08 + Math.floor(i / 4) * h * 0.15} r={h * 0.035} fill="#FFFFFF" />
    ))}
  </g>
);

const PakFlag: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <rect width={w} height={h} fill="#1F6B3A" />
    <rect width={w * 0.25} height={h} fill="#FFFFFF" />
    <circle cx={w * 0.62} cy={h / 2} r={h * 0.3} fill="#FFFFFF" />
    <circle cx={w * 0.67} cy={h * 0.45} r={h * 0.26} fill="#1F6B3A" />
  </g>
);

const DeFlag: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <rect width={w} height={h / 3} fill="#1A1A1A" />
    <rect y={h / 3} width={w} height={h / 3} fill="#FFFFFF" />
    <rect y={(2 * h) / 3} width={w} height={h / 3} fill="#D7372B" />
  </g>
);

const FrFlag: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <rect width={w / 3} height={h} fill="#2F4FA0" />
    <rect x={w / 3} width={w / 3} height={h} fill="#FFFFFF" />
    <rect x={(2 * w) / 3} width={w / 3} height={h} fill="#D7372B" />
  </g>
);

const PtFlag: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <rect width={w} height={h} fill="#DA291C" />
    <rect width={w * 0.4} height={h} fill="#046A38" />
    <circle cx={w * 0.4} cy={h / 2} r={h * 0.22} fill="#FFE900" stroke="#C9A000" strokeWidth={2} />
  </g>
);

const BdFlag: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <rect width={w} height={h} fill="#006A4E" />
    <circle cx={w * 0.45} cy={h / 2} r={h * 0.3} fill="#F42A41" />
  </g>
);

const JpFlag: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <rect width={w} height={h} fill="#FFFFFF" />
    <circle cx={w * 0.5} cy={h / 2} r={h * 0.3} fill="#BC002D" />
  </g>
);

const NoFlag: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <rect width={w} height={h} fill="#BA0C2F" />
    <rect x={w * 0.28} width={w * 0.16} height={h} fill="#FFFFFF" />
    <rect y={h * 0.38} width={w} height={h * 0.24} fill="#FFFFFF" />
    <rect x={w * 0.31} width={w * 0.1} height={h} fill="#00205B" />
    <rect y={h * 0.43} width={w} height={h * 0.14} fill="#00205B" />
  </g>
);

const UssrFlag: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <rect width={w} height={h} fill="#CC2A1E" />
    <path d={`M ${w * 0.1} ${h * 0.12} l ${h * 0.05} ${h * 0.1} l ${h * 0.11} 0 l ${-h * 0.09} ${h * 0.07} l ${h * 0.04} ${h * 0.11} l ${-h * 0.11} ${-h * 0.07} l ${-h * 0.11} ${h * 0.07} l ${h * 0.04} ${-h * 0.11} l ${-h * 0.09} ${-h * 0.07} l ${h * 0.11} 0 Z`} fill="#F2C14E" />
    <path d={`M ${w * 0.09} ${h * 0.52} Q ${w * 0.17} ${h * 0.6} ${w * 0.24} ${h * 0.4}`} stroke="#F2C14E" strokeWidth={h * 0.06} fill="none" strokeLinecap="round" />
    <path d={`M ${w * 0.1} ${h * 0.4} L ${w * 0.22} ${h * 0.56}`} stroke="#F2C14E" strokeWidth={h * 0.05} strokeLinecap="round" />
  </g>
);

/** Waving flag on a pole. Box 220 x 300. */
const Flag: React.FC<{variant?: string; t: number}> = ({variant, t}) => {
  const w = 170;
  const h = 110;
  const wave = (k: number) => Math.sin(t * 5 + k) * 8;
  const clip = `M 0 ${wave(0)} Q ${w / 2} ${wave(1) - 10} ${w} ${wave(2)} L ${w} ${h + wave(2)} Q ${w / 2} ${h + wave(1) - 10} 0 ${h + wave(0)} Z`;
  const id = `flagclip-${variant}`;
  return (
    <g>
      <rect x={20} y={0} width={10} height={300} rx={4} fill="#8B5E34" {...S} strokeWidth={4} />
      <circle cx={25} cy={-4} r={10} fill={palette.gold} {...S} strokeWidth={4} />
      <g transform="translate(30 10)">
        <defs>
          <clipPath id={id}>
            <path d={clip} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id})`}>{variant === 'us' ? <UsFlag w={w} h={h + 10} /> : variant === 'india' ? <IndiaFlag w={w} h={h + 10} /> : variant === 'navy' ? <NavyEnsign w={w} h={h + 10} /> : variant === 'pak' ? <PakFlag w={w} h={h + 10} /> : variant === 'ussr' ? <UssrFlag w={w} h={h + 10} /> : variant === 'de' ? <DeFlag w={w} h={h + 10} /> : variant === 'fr' ? <FrFlag w={w} h={h + 10} /> : variant === 'no' ? <NoFlag w={w} h={h + 10} /> : variant === 'jp' ? <JpFlag w={w} h={h + 10} /> : variant === 'bd' ? <BdFlag w={w} h={h + 10} /> : variant === 'pt' ? <PtFlag w={w} h={h + 10} /> : <UnionFlag w={w} h={h + 10} />}</g>
        <path d={clip} fill="none" {...S} strokeWidth={5} />
      </g>
    </g>
  );
};

/** 1850s steam frigate. Box 600 x 420, bow to the right. */
const Ship: React.FC<{variant?: string; t: number; fire?: number}> = ({variant, t, fire}) => {
  const hull = variant === 'us' ? '#2E3B5E' : '#25283A';
  const smoke = Array.from({length: 5}, (_, i) => {
    const k = (t * 0.5 + i / 5) % 1;
    return {x: 300 - k * 120, y: 70 - k * 160, r: 26 + k * 40, o: 0.7 * (1 - k)};
  });
  return (
    <g>
      {/* masts and furled sails */}
      {[140, 300, 450].map((mx, i) => (
        <g key={i}>
          <rect x={mx - 5} y={20 + i * 10} width={10} height={300} fill="#8B5E34" {...S} strokeWidth={4} />
          {[70, 150].map((yy) => (
            <rect key={yy} x={mx - 70} y={yy + i * 10} width={140} height={18} rx={9} fill={palette.paper} {...S} strokeWidth={4} />
          ))}
        </g>
      ))}
      {/* funnel + smoke */}
      {smoke.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y + 100} r={p.r} fill="#6E7385" opacity={p.o} />
      ))}
      <rect x={265} y={170} width={44} height={120} fill="#1E2340" {...S} />
      <rect x={265} y={190} width={44} height={14} fill={palette.stampRed} />
      {/* ensign at the stern */}
      <g transform="translate(30 150)">
        <rect x={0} y={0} width={6} height={150} fill="#8B5E34" />
        <g transform="translate(-86 4)">
          {variant === 'us' ? <UsFlag w={86} h={56} /> : (
            <g>
              <rect width={86} height={56} fill="#C8323A" />
              <g transform="scale(0.5)"><UnionFlag w={86} h={56} /></g>
            </g>
          )}
          <rect width={86} height={56} fill="none" {...S} strokeWidth={4} />
        </g>
      </g>
      {/* hull */}
      <path d="M 10 290 L 590 290 L 540 410 L 60 410 Z" fill={hull} {...S} />
      <rect x={24} y={318} width={545} height={22} fill={palette.paper} />
      {Array.from({length: 9}, (_, i) => (
        <rect key={i} x={70 + i * 52} y={321} width={22} height={16} fill={INK} />
      ))}
      <path d="M 10 290 L 590 290 L 540 410 L 60 410 Z" fill="none" {...S} />
      {/* bow sprit */}
      <path d="M 585 292 L 660 240" {...S} strokeWidth={10} />
      {fire !== undefined && t >= fire && t < fire + 1.4 && <MuzzleBlast x={570} y={330} k={(t - fire) / 1.4} big />}
    </g>
  );
};

const MuzzleBlast: React.FC<{x: number; y: number; k: number; big?: boolean}> = ({x, y, k, big}) => {
  const r = (big ? 90 : 60) * (0.4 + k);
  return (
    <g opacity={1 - k}>
      {k < 0.25 && <path d={`M ${x} ${y} l ${r * 1.2} -${r * 0.4} l -${r * 0.3} ${r * 0.4} l ${r * 0.9} ${r * 0.3} l -${r * 1.1} ${r * 0.1} Z`} fill={palette.gold} {...S} strokeWidth={4} />}
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={x + r * 0.8 + i * r * 0.35} cy={y - i * r * 0.18} r={r * (0.5 + i * 0.12)} fill="#D9D6CC" opacity={0.85} {...S} strokeWidth={3} />
      ))}
    </g>
  );
};

/** Wheeled field cannon. Box 300 x 200, muzzle to the right. */
const Cannon: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const recoil = fire !== undefined && t >= fire && t < fire + 0.3 ? -20 * (1 - (t - fire) / 0.3) : 0;
  return (
    <g>
      <g transform={`translate(${recoil} 0)`}>
        <path d="M 40 120 L 250 70 Q 270 66 272 84 L 274 100 Q 272 112 256 114 L 60 160 Q 30 160 30 140 Z" fill="#3F4556" {...S} />
        <rect x={262} y={70} width={18} height={46} rx={6} fill="#2A2F3D" {...S} strokeWidth={4} />
      </g>
      <path d="M 20 190 L 160 140 L 170 160 L 40 200 Z" fill="#8B5E34" {...S} />
      <circle cx={120} cy={150} r={50} fill="#A0703F" {...S} />
      <circle cx={120} cy={150} r={10} fill={INK} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M 120 150 L ${120 + Math.cos((i * Math.PI) / 3) * 46} ${150 + Math.sin((i * Math.PI) / 3) * 46}`} {...S} strokeWidth={5} />
      ))}
      {fire !== undefined && t >= fire && t < fire + 1.2 && <MuzzleBlast x={284} y={92} k={(t - fire) / 1.2} />}
    </g>
  );
};

/** Potato patch: rows of leaves with potatoes peeking out. Box 520 x 160. */
const Potatoes: React.FC<{t: number}> = ({t}) => (
  <g>
    <ellipse cx={260} cy={130} rx={260} ry={34} fill="#7A5236" {...S} />
    {Array.from({length: 7}, (_, i) => {
      const x = 50 + i * 70;
      const sway = Math.sin(t * 2 + i) * 4;
      return (
        <g key={i}>
          <ellipse cx={x + 8} cy={128} rx={22} ry={15} fill="#C99A5B" {...S} strokeWidth={4} />
          <circle cx={x + 2} cy={124} r={2.5} fill={INK} />
          <path d={`M ${x} 118 q ${-20 + sway} -40 ${-6 + sway} -70 M ${x} 118 q ${18 + sway} -36 ${10 + sway} -62`} {...S} strokeWidth={5} fill="none" />
          <ellipse cx={x - 8 + sway} cy={52} rx={16} ry={10} fill={palette.grass} {...S} strokeWidth={4} />
          <ellipse cx={x + 14 + sway} cy={58} rx={15} ry={9} fill={palette.grass} {...S} strokeWidth={4} />
        </g>
      );
    })}
  </g>
);

/** Settler's log cabin. Box 420 x 330. */
const Cabin: React.FC = () => (
  <g>
    <path d="M 20 130 L 210 20 L 400 130 Z" fill="#6E3B2A" {...S} />
    <rect x={40} y={130} width={340} height={200} fill="#A0703F" {...S} />
    {[0, 1, 2, 3, 4].map((i) => (
      <path key={i} d={`M 40 ${165 + i * 36} H 380`} {...S} strokeWidth={4} opacity={0.6} />
    ))}
    <rect x={180} y={220} width={70} height={110} fill="#5A3A22" {...S} />
    <rect x={80} y={180} width={64} height={56} fill="#FFE7A8" {...S} />
    <path d="M 112 180 V 236 M 80 208 H 144" {...S} strokeWidth={4} />
    <rect x={300} y={40} width={36} height={70} fill="#6E7385" {...S} />
  </g>
);

/** Tombstone with painted text. Box 260 x 300. */
const Grave: React.FC<{text?: string}> = ({text}) => {
  const lines = (text ?? 'R.I.P.').split('|');
  return (
    <g>
      <ellipse cx={130} cy={292} rx={140} ry={18} fill="#5E8C46" {...S} strokeWidth={4} />
      <path d="M 40 290 L 40 110 Q 40 20 130 20 Q 220 20 220 110 L 220 290 Z" fill="#B8BCC8" {...S} />
      <path d="M 196 100 Q 196 46 140 40" {...S} strokeWidth={4} opacity={0.4} fill="none" />
      {lines.map((l, i) => (
        <text key={i} x={130} y={110 + i * 56} textAnchor="middle" fontFamily={fonts.title} fontSize={i === 0 ? 50 : 44} fill={INK}>
          {l}
        </text>
      ))}
      {[60, 92, 170, 200].map((fx, i) => (
        <g key={i}>
          <path d={`M ${fx} 292 v -22`} stroke="#3E7D3A" strokeWidth={4} />
          <circle cx={fx} cy={266} r={8} fill={i % 2 ? palette.gold : palette.accent} {...S} strokeWidth={3} />
        </g>
      ))}
    </g>
  );
};

/** Whisky bottle. Box 90 x 220. */
const Bottle: React.FC = () => (
  <g>
    <path d="M 32 0 H 58 V 60 Q 86 80 86 110 V 210 Q 86 220 76 220 H 14 Q 4 220 4 210 V 110 Q 4 80 32 60 Z" fill="#B5651D" opacity={0.95} {...S} />
    <rect x={12} y={120} width={66} height={56} fill={palette.parchment} {...S} strokeWidth={4} />
    <text x={45} y={156} textAnchor="middle" fontFamily={fonts.title} fontSize={22} fill={INK}>
      XXX
    </text>
    <rect x={30} y={-10} width={30} height={16} rx={4} fill="#5A3A22" {...S} strokeWidth={4} />
  </g>
);

/** Gold coin with a value. Box 160 x 160. */
const Coin: React.FC<{text?: string; t: number}> = ({text, t}) => {
  const spin = Math.abs(Math.cos(t * 3));
  return (
    <g transform={`translate(80 80) scale(${0.35 + 0.65 * spin} 1) translate(-80 -80)`}>
      <circle cx={80} cy={80} r={76} fill={palette.gold} {...S} />
      <circle cx={80} cy={80} r={58} fill="none" stroke="#B67C1C" strokeWidth={6} />
      <text x={80} y={98} textAnchor="middle" fontFamily={fonts.title} fontSize={52} fill={INK}>
        {text ?? '$'}
      </text>
    </g>
  );
};

/** Wooden fence segment. Box 400 x 140. */
const Fence: React.FC = () => (
  <g>
    <rect x={0} y={50} width={400} height={18} fill="#A0703F" {...S} strokeWidth={4} />
    <rect x={0} y={96} width={400} height={18} fill="#A0703F" {...S} strokeWidth={4} />
    {[10, 110, 210, 310].map((x) => (
      <path key={x} d={`M ${x} 140 V 20 L ${x + 20} 0 L ${x + 40} 20 V 140 Z`} fill="#C08A50" {...S} strokeWidth={4} />
    ))}
  </g>
);

/** Small island with a tree, for sea backgrounds. Box 600 x 220. */
const Island: React.FC<{t: number}> = () => (
  <g>
    <path d="M 0 200 Q 80 80 220 90 Q 330 40 460 100 Q 560 120 600 200 Z" fill={palette.grass} {...S} />
    <path d="M 0 200 Q 300 230 600 200" fill="none" stroke={palette.sand} strokeWidth={14} />
    {[180, 260, 420].map((x, i) => (
      <g key={i}>
        <rect x={x - 6} y={40 - i * 6} width={12} height={60} fill="#8B5E34" {...S} strokeWidth={4} />
        <path d={`M ${x} ${-30 - i * 6} L ${x + 34} ${44 - i * 6} L ${x - 34} ${44 - i * 6} Z`} fill="#3E7D3A" {...S} strokeWidth={4} />
      </g>
    ))}
  </g>
);


/** Old roadster bicycle; variant 'cargo' carries a rocket nose cone on the rear carrier. Box 480 x 300, front to the right. */
const Bicycle: React.FC<{variant?: string; t: number; moving: boolean}> = ({variant, t, moving}) => {
  const spin = moving ? t * 360 : 0;
  const wheel = (cx: number) => (
    <g transform={`translate(${cx} 230)`}>
      <circle r={68} fill="none" {...S} strokeWidth={9} />
      <g transform={`rotate(${spin})`}>
        {Array.from({length: 8}, (_, i) => (
          <path key={i} d={`M 0 0 L ${Math.cos((i * Math.PI) / 4) * 64} ${Math.sin((i * Math.PI) / 4) * 64}`} stroke={INK} strokeWidth={3} />
        ))}
      </g>
      <circle r={8} fill={palette.gold} {...S} strokeWidth={3} />
    </g>
  );
  return (
    <g>
      {variant === 'cargo' && (
        <g transform="translate(-40 96) rotate(-8 150 40)">
          <path d="M 0 40 Q 60 -6 210 10 L 230 10 L 230 70 L 210 70 Q 60 86 0 40 Z" fill="#E9EEF4" {...S} />
          <path d="M 0 40 Q 30 18 70 14 L 70 66 Q 30 62 0 40 Z" fill={palette.stampRed} {...S} strokeWidth={5} />
          <path d="M 150 8 V 72 M 185 9 V 71" stroke={palette.inkSoft} strokeWidth={5} />
          <path d="M 120 4 L 135 76 M 190 4 L 175 76" stroke="#8B5E34" strokeWidth={7} />
        </g>
      )}
      {wheel(90)}
      {wheel(390)}
      <path d="M 90 230 L 190 120 L 330 120 L 240 230 Z M 190 120 L 240 230 M 330 120 L 390 230 M 320 90 L 330 120" fill="none" stroke="#2F4A8A" strokeWidth={10} strokeLinejoin="round" />
      <path d="M 300 86 Q 330 70 360 88" fill="none" {...S} strokeWidth={8} />
      <path d="M 170 104 h 50" {...S} strokeWidth={12} />
      <rect x={60} y={150} width={130} height={10} rx={4} fill="#5A3A22" {...S} strokeWidth={4} />
      <circle cx={240} cy={230} r={18} fill="none" {...S} strokeWidth={5} />
      <circle cx={356} cy={84} r={7} fill={palette.gold} {...S} strokeWidth={3} />
    </g>
  );
};

/** Sounding rocket on a launch rail. Box 220 x 720. fire = lift-off time. */
const Rocket: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire !== undefined && t >= fire ? t - fire : -1;
  const lift = k > 0 ? -(k * k * 520 + k * 120) : 0;
  const shake = k < 0 && fire !== undefined && t > fire - 1.2 ? Math.sin(t * 80) * 2 : 0;
  const flame = 0.8 + 0.2 * Math.sin(t * 60);
  return (
    <g>
      {/* launch rail */}
      <path d="M 70 720 L 100 140 L 120 140 L 150 720" fill="none" stroke="#6E7385" strokeWidth={10} />
      <path d="M 40 720 L 180 720" {...S} strokeWidth={10} />
      {[260, 400, 540, 660].map((y) => (
        <path key={y} d={`M ${78 + (720 - y) * 0.02} ${y} H ${142 - (720 - y) * 0.02}`} stroke="#6E7385" strokeWidth={6} />
      ))}
      {/* smoke trail */}
      {k > 0 &&
        Array.from({length: 14}, (_, i) => {
          const age = i * 0.12;
          if (age > k) return null;
          const y = 680 + lift * (1 - age / Math.max(k, 0.01)) * 0.0 + (-(Math.max(0, k - age) ** 2 * 520 + Math.max(0, k - age) * 120)) + 40;
          return <circle key={i} cx={110 + (random(`tr${i}`) - 0.5) * 40} cy={y} r={30 + age * 70} fill="#E6E2D6" opacity={Math.max(0, 0.85 - age * 0.45)} />;
        })}
      {k > 0 && k < 2.5 &&
        Array.from({length: 8}, (_, i) => (
          <circle key={`g${i}`} cx={110 + (i - 3.5) * 46 * (1 + k)} cy={700 - (i % 3) * 20} r={50 + k * 40} fill="#D9D6CC" opacity={Math.max(0, 0.8 - k * 0.3)} />
        ))}
      <g transform={`translate(${shake} ${lift})`}>
        {k > 0 && (
          <g>
            <path d={`M 88 600 Q 110 ${600 + 240 * flame} 132 600 Z`} fill={palette.gold} />
            <path d={`M 98 600 Q 110 ${600 + 140 * flame} 122 600 Z`} fill="#FFF6D6" />
          </g>
        )}
        <path d="M 110 120 Q 140 170 140 230 L 140 560 L 80 560 L 80 230 Q 80 170 110 120 Z" fill="#F4F6FA" {...S} />
        <path d="M 110 120 Q 140 170 140 230 L 80 230 Q 80 170 110 120 Z" fill={palette.stampRed} {...S} />
        <rect x={80} y={380} width={60} height={22} fill={palette.inkSoft} />
        <path d="M 80 560 L 50 610 L 80 600 Z M 140 560 L 170 610 L 140 600 Z" fill={palette.stampRed} {...S} strokeWidth={5} />
        <rect x={86} y={556} width={48} height={46} fill="#9AA2B4" {...S} strokeWidth={5} />
        <path d="M 80 230 L 140 230 L 140 560 L 80 560 Z" fill="none" {...S} />
      </g>
    </g>
  );
};

/** White Kerala coast church with a tiled roof and a cross. Box 560 x 560. */
const Church: React.FC = () => (
  <g>
    <path d="M 20 330 L 140 250 L 420 250 L 540 330 Z" fill="#B5553A" {...S} />
    <rect x={40} y={330} width={480} height={230} fill="#F1EEE6" {...S} />
    <path d="M 150 330 L 280 140 L 410 330 Z" fill="#FBF6EA" {...S} />
    <rect x={150} y={330} width={260} height={230} fill="#FBF6EA" {...S} />
    <path d="M 280 40 V 140 M 248 72 H 312" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    <path d="M 280 44 V 136 M 252 72 H 308" stroke={palette.gold} strokeWidth={6} strokeLinecap="round" />
    <circle cx={280} cy={260} r={32} fill="#7FB3D5" {...S} strokeWidth={5} />
    <path d="M 280 228 V 292 M 248 260 H 312" stroke={INK} strokeWidth={3} />
    <path d="M 240 560 V 440 Q 280 390 320 440 V 560 Z" fill="#6E3B2A" {...S} />
    {[80, 440].map((x) => (
      <path key={x} d={`M ${x} 460 V 410 Q ${x + 20} 386 ${x + 40} 410 V 460 Z`} fill="#7FB3D5" {...S} strokeWidth={5} />
    ))}
  </g>
);

/** Coconut palm. Box 300 x 560. */
const Palm: React.FC<{t: number; idx: number}> = ({t, idx}) => {
  const sway = Math.sin(t * 1.3 + idx) * 4;
  return (
    <g>
      <path d="M 140 560 Q 120 300 170 110 L 190 112 Q 146 300 170 560 Z" fill="#9C7B5B" {...S} />
      {[200, 300, 400, 480].map((y) => (
        <path key={y} d={`M ${135 + (560 - y) * 0.05} ${y} h 34`} stroke={INK} strokeWidth={3} opacity={0.4} />
      ))}
      <g transform={`rotate(${sway} 180 110)`}>
        {[-150, -110, -60, -20, 25, 70].map((a, i) => {
          const r = (a * Math.PI) / 180;
          const ex = 180 + Math.cos(r) * 150;
          const ey = 110 + Math.sin(r) * 60 + 60;
          return <path key={i} d={`M 180 110 Q ${180 + Math.cos(r) * 90} ${70 + Math.sin(r) * 50} ${ex} ${ey} Q ${180 + Math.cos(r) * 70} ${110 + Math.sin(r) * 30} 180 116 Z`} fill={i % 2 ? '#3E7D3A' : '#5A9A45'} {...S} strokeWidth={4} />;
        })}
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={168 + i * 14} cy={126 + (i % 2) * 8} r={12} fill="#7A5236" {...S} strokeWidth={3} />
        ))}
      </g>
    </g>
  );
};

/** Glowing orange sodium-vapour cloud that spreads after it appears. Box 800 x 500. */
const GlowCloud: React.FC<{tt: number}> = ({tt}) => {
  const g = Math.min(1, tt / 2.5);
  return (
    <g opacity={Math.min(1, tt * 1.5)}>
      <defs>
        <radialGradient id="sodium">
          <stop offset="0%" stopColor="#FFE08A" stopOpacity={0.95} />
          <stop offset="55%" stopColor="#FF8A3A" stopOpacity={0.7} />
          <stop offset="100%" stopColor="#FF5B3A" stopOpacity={0} />
        </radialGradient>
      </defs>
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse key={i} cx={400 + (i - 2) * 110 * g} cy={250 + Math.sin(i * 2) * 50 * g} rx={120 + 140 * g} ry={80 + 70 * g} fill="url(#sodium)" />
      ))}
    </g>
  );
};

/** Big moon disc with craters. Box 700 x 700. */
const Moon: React.FC = () => (
  <g>
    <circle cx={350} cy={350} r={340} fill="#D9D6CC" {...S} />
    <path d="M 120 600 A 340 340 0 0 0 690 380 A 300 300 0 0 1 120 600 Z" fill="#B8B4A8" />
    {[[220, 220, 60], [430, 170, 40], [500, 420, 75], [260, 480, 45], [360, 330, 28], [140, 360, 30]].map(([x, y, r], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r={r} fill="#BDB9AD" {...S} strokeWidth={4} />
        <path d={`M ${x - r * 0.6} ${y - r * 0.3} A ${r} ${r} 0 0 1 ${x + r * 0.6} ${y - r * 0.3}`} fill="none" stroke="#A39E91" strokeWidth={5} />
      </g>
    ))}
  </g>
);

/** Moon lander with gold foil body and a small rover ramp. Box 340 x 300. fire = descent burn until touchdown. */
const Lander: React.FC<{t: number; fire?: number; us?: boolean}> = ({t, fire, us}) => {
  const k = fire !== undefined ? t - fire : 9;
  const descend = k < 0 ? -300 : k < 1.6 ? -300 * (1 - k / 1.6) ** 2 : 0;
  const burning = k < 1.6;
  const flame = 0.8 + 0.2 * Math.sin(t * 50);
  return (
    <g>
      {k >= 1.6 && k < 3.5 &&
        Array.from({length: 8}, (_, i) => (
          <circle key={i} cx={170 + (i - 3.5) * 40 * (1 + (k - 1.6))} cy={290 - (i % 3) * 10} r={22 + (k - 1.6) * 18} fill="#CFCBBE" opacity={Math.max(0, 0.8 - (k - 1.6) * 0.45)} />
        ))}
      <g transform={`translate(0 ${descend})`}>
        {burning && <path d={`M 150 230 Q 170 ${230 + 120 * flame} 190 230 Z`} fill={palette.gold} />}
        <path d="M 70 200 L 30 290 M 270 200 L 310 290 M 110 210 L 100 290 M 230 210 L 240 290" {...S} strokeWidth={8} />
        <path d="M 10 290 h 40 M 290 290 h 40 M 85 290 h 30 M 225 290 h 30" {...S} strokeWidth={8} />
        <path d="M 60 110 L 280 110 L 270 220 L 70 220 Z" fill={palette.gold} {...S} />
        <path d="M 80 140 L 260 140 M 90 180 L 250 180" stroke="#B67C1C" strokeWidth={5} />
        <rect x={110} y={70} width={120} height={40} fill="#E8EBF2" {...S} />
        <path d="M 170 70 V 20" {...S} strokeWidth={6} />
        <circle cx={170} cy={16} r={12} fill="#E8EBF2" {...S} strokeWidth={4} />
        <rect x={0} y={130} width={60} height={40} fill="#2F4A8A" {...S} strokeWidth={4} />
        <rect x={280} y={130} width={60} height={40} fill="#2F4A8A" {...S} strokeWidth={4} />
        {us ? (
          <g>
            {/* small US flag patch (Apollo) */}
            {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={140} y={186 + i * 7} width={60} height={7} fill={i % 2 ? '#FFFFFF' : '#C8323A'} />)}
            <rect x={140} y={186} width={24} height={18} fill="#2F4A8A" />
          </g>
        ) : (
          <g>
            {/* small tricolour patch */}
            <rect x={140} y={186} width={60} height={12} fill="#FF9933" />
            <rect x={140} y={198} width={60} height={12} fill="#FFFFFF" />
            <rect x={140} y={210} width={60} height={10} fill="#138808" />
          </g>
        )}
      </g>
    </g>
  );
};

/** Newspaper page with a mocking cartoon: a farmer and a cow knocking at an "ELITE SPACE CLUB" door. Box 560 x 700. */
const Newspaper: React.FC<{text?: string}> = ({text}) => (
  <g>
    <rect x={10} y={10} width={540} height={680} fill="#F1EEE6" {...S} />
    <text x={280} y={86} textAnchor="middle" fontFamily={fonts.typewriter} fontSize={46} fill={INK}>
      {text ?? 'THE DAILY WORLD'}
    </text>
    <path d="M 40 106 H 520 M 40 116 H 520" stroke={INK} strokeWidth={4} />
    <rect x={50} y={140} width={460} height={380} fill="#FBF6EA" {...S} strokeWidth={4} />
    <rect x={300} y={200} width={160} height={300} fill="#C9C3B4" {...S} strokeWidth={4} />
    <circle cx={440} cy={360} r={8} fill={INK} />
    <rect x={300} y={160} width={190} height={40} fill="#F4E7C8" {...S} strokeWidth={3} />
    <text x={395} y={188} textAnchor="middle" fontFamily={fonts.title} fontSize={20} fill={INK}>
      ELITE SPACE CLUB
    </text>
    {/* cow */}
    <path d="M 120 470 V 505 M 145 472 V 505 M 205 472 V 505 M 228 470 V 505" {...S} strokeWidth={7} />
    <ellipse cx={175} cy={440} rx={78} ry={42} fill="#FFFFFF" {...S} strokeWidth={4} />
    <path d="M 150 412 q 20 10 10 34 q -24 4 -26 -18 Z M 205 438 q 18 -6 22 14 q -16 14 -26 -2 Z" fill={INK} />
    <path d="M 252 430 q 18 20 8 50" fill="none" {...S} strokeWidth={4} />
    <rect x={72} y={396} width={46} height={58} rx={20} fill="#FFFFFF" {...S} strokeWidth={4} />
    <path d="M 78 398 q -14 -18 -4 -28 M 112 398 q 14 -18 4 -28" fill="none" {...S} strokeWidth={5} />
    <ellipse cx={95} cy={444} rx={20} ry={12} fill="#F7B2BD" {...S} strokeWidth={3} />
    <circle cx={86} cy={414} r={4} fill={INK} />
    <circle cx={104} cy={414} r={4} fill={INK} />
    {/* farmer knocking */}
    <path d="M 262 505 L 268 390 Q 270 360 300 362 Q 322 366 318 392 L 312 505 Z" fill="#F1EEE6" {...S} strokeWidth={4} />
    <circle cx={292} cy={340} r={26} fill="#9C6A45" {...S} strokeWidth={4} />
    <path d="M 266 330 Q 292 300 318 330 Q 292 322 266 330 Z" fill="#E7A93A" {...S} strokeWidth={4} />
    <path d="M 312 400 L 300 352 L 304 340" fill="none" {...S} strokeWidth={6} />
    <path d="M 286 395 Q 300 390 300 352" fill="none" stroke="#9C6A45" strokeWidth={10} strokeLinecap="round" />
    {[560, 600, 640].map((y) => (
      <path key={y} d={`M 50 ${y} H 510`} stroke={INK} strokeWidth={6} opacity={0.25} />
    ))}
  </g>
);

/** Telegram form (same 560 x 700 box as the newspaper): header strip and typed message lines. */
const Telegram: React.FC<{text?: string; header?: string}> = ({text, header}) => (
  <g>
    <rect x={10} y={10} width={540} height={680} fill="#F4E7C8" {...S} />
    <rect x={10} y={10} width={540} height={110} fill="#E7A93A" {...S} />
    <text x={280} y={86} textAnchor="middle" fontFamily={fonts.title} fontSize={54} fill={INK}>
      {header ?? 'TELEGRAM'}
    </text>
    {(text ?? '').split('|').map((line, i) => (
      <text key={i} x={50} y={210 + i * 70} fontFamily={fonts.typewriter} fontSize={44} fill={INK}>
        {line}
      </text>
    ))}
    {[480, 540, 600].map((y) => (
      <path key={y} d={`M 50 ${y} H 510`} stroke={INK} strokeWidth={5} opacity={0.2} />
    ))}
  </g>
);

/** Red planet with an orbiting probe. Box 500 x 500. */
const Planet: React.FC<{t: number}> = ({t}) => {
  const a = t * 1.4;
  const px = 250 + Math.cos(a) * 230;
  const py = 250 + Math.sin(a) * 80;
  const front = Math.sin(a) > 0;
  const probe = (
    <g transform={`translate(${px} ${py})`}>
      <rect x={-14} y={-12} width={28} height={24} fill={palette.gold} {...S} strokeWidth={3} />
      <rect x={-46} y={-6} width={30} height={12} fill="#2F4A8A" {...S} strokeWidth={3} />
      <rect x={16} y={-6} width={30} height={12} fill="#2F4A8A" {...S} strokeWidth={3} />
    </g>
  );
  return (
    <g>
      {!front && probe}
      <circle cx={250} cy={250} r={180} fill="#D0603A" {...S} />
      <path d="M 120 380 A 180 180 0 0 0 420 200 A 160 160 0 0 1 120 380 Z" fill="#A9472A" />
      {[[190, 180, 30], [300, 280, 40], [210, 320, 20]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#B9502F" {...S} strokeWidth={3} />
      ))}
      <ellipse cx={250} cy={250} rx={230} ry={80} fill="none" stroke={palette.paper} strokeWidth={3} strokeDasharray="10 12" opacity={0.6} />
      {front && probe}
    </g>
  );
};


/** Small propeller plane in profile, facing right. Box 520 x 220. Use drift to fly it across. */
const Plane: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d="M 40 120 Q 60 80 160 82 L 420 90 Q 480 96 500 120 Q 480 146 420 150 L 160 156 Q 60 158 40 120 Z" fill="#8A93A6" {...S} />
    <path d="M 60 110 L 20 40 L 80 40 L 130 100 Z" fill="#5E667A" {...S} />
    <path d="M 220 120 L 160 200 L 250 200 L 320 124 Z" fill="#5E667A" {...S} />
    <path d="M 200 116 L 170 30 L 240 30 L 290 112 Z" fill="#7A8294" {...S} />
    {[300, 350, 400].map((x) => (
      <circle key={x} cx={x} cy={110} r={10} fill="#BFE3F0" {...S} strokeWidth={3} />
    ))}
    <rect x={496} y={108} width={14} height={24} fill={INK} />
    <ellipse cx={514} cy={120} rx={6} ry={60 * Math.abs(Math.sin(t * 40))} fill={INK} opacity={0.5} />
  </g>
);

/** Paper leaflets fluttering down from the top of their box. Box 900 x 1200. */
const Leaflets: React.FC<{tt: number}> = ({tt}) => (
  <g>
    {Array.from({length: 22}, (_, i) => {
      const x0 = random(`lf${i}`) * 860 + 20;
      const delay = random(`ld${i}`) * 1.6;
      const k = Math.max(0, tt - delay);
      const y = -80 + k * (260 + random(`lv${i}`) * 160);
      if (y > 1180) return null;
      const x = x0 + Math.sin(k * 3 + i) * 40;
      const r = Math.sin(k * 4 + i * 2) * 35;
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <rect x={-28} y={-20} width={56} height={40} fill="#FBF6EA" stroke={INK} strokeWidth={3} />
          <path d="M -18 -8 H 18 M -18 2 H 14 M -18 11 H 8" stroke={INK} strokeWidth={2.5} opacity={0.6} />
        </g>
      );
    })}
  </g>
);

/** Jungle fern / leafy bush. Box 420 x 260. */
const Bush: React.FC<{t: number; idx: number}> = ({t, idx}) => {
  const sw = Math.sin(t * 1.4 + idx) * 3;
  return (
    <g transform={`rotate(${sw} 210 260)`}>
      {[-70, -45, -20, 0, 20, 45, 70].map((a, i) => {
        const r = ((a - 90) * Math.PI) / 180;
        const ex = 210 + Math.cos(r) * 230;
        const ey = 260 + Math.sin(r) * 230;
        return <path key={i} d={`M 210 260 Q ${210 + Math.cos(r) * 120 - 30} ${260 + Math.sin(r) * 140} ${ex} ${ey} Q ${210 + Math.cos(r) * 120 + 30} ${260 + Math.sin(r) * 100} 210 260 Z`} fill={i % 2 ? '#2F6B33' : '#4C8C3E'} {...S} strokeWidth={4} />;
      })}
    </g>
  );
};

/** Bookshop shelf full of book spines. Box 520 x 520. */
const Books: React.FC = () => {
  const cols = ['#C8323A', '#3D6FD8', '#E7A93A', '#3E9C5A', '#7B45C2', '#F1EEE6', '#B5553A'];
  return (
    <g>
      <rect x={10} y={10} width={500} height={500} fill="#8A5B3A" {...S} />
      {[0, 1, 2].map((row) => (
        <g key={row}>
          {Array.from({length: 11}, (_, i) => {
            const h = 110 + ((i * 37 + row * 13) % 30);
            const w = 34 + ((i * 7 + row) % 3) * 4;
            const x = 30 + i * 42;
            const yb = 170 + row * 160;
            return <rect key={i} x={x} y={yb - h} width={w} height={h} fill={cols[(i + row * 3) % cols.length]} stroke={INK} strokeWidth={3} />;
          })}
          <rect x={10} y={170 + row * 160} width={500} height={14} fill="#6E3B2A" {...S} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

/** Letter from home: envelope with a family photo poking out. Box 520 x 420. */
const Letter: React.FC = () => (
  <g>
    <g transform="rotate(-8 260 180)">
      <rect x={140} y={20} width={240} height={190} fill="#FBF6EA" {...S} />
      <rect x={160} y={40} width={200} height={150} fill="#C9C3B4" stroke={INK} strokeWidth={3} />
      {[200, 260, 320].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy={110 - (i === 1 ? 10 : 0)} r={20} fill="#E0B48A" stroke={INK} strokeWidth={3} />
          <path d={`M ${x - 26} 190 Q ${x} 130 ${x + 26} 190 Z`} fill={i === 1 ? '#8A93A6' : '#5E667A'} stroke={INK} strokeWidth={3} />
        </g>
      ))}
    </g>
    <rect x={20} y={170} width={480} height={240} fill="#F4E7C8" {...S} />
    <path d="M 20 170 L 260 310 L 500 170" fill="none" {...S} />
    <circle cx={260} cy={310} r={22} fill={palette.stampRed} {...S} strokeWidth={4} />
  </g>
);


/** Soviet diesel attack submarine (Foxtrot-like) in profile, bow to the right. Box 900 x 300. */
const Submarine: React.FC<{t: number; surfaced?: boolean}> = ({t, surfaced}) => (
  <g>
    {!surfaced &&
      Array.from({length: 8}, (_, i) => {
        const k = (t * 0.8 + i / 8) % 1;
        return <circle key={i} cx={40 - k * 160} cy={210 - k * 120 + Math.sin(i * 3) * 14} r={6 + k * 10} fill="none" stroke="#BFE3F0" strokeWidth={3} opacity={0.7 * (1 - k)} />;
      })}
    {/* sail / conning tower */}
    <path d="M 380 120 L 400 40 Q 405 26 420 26 L 540 26 Q 556 26 560 44 L 600 120 Z" fill="#2B3140" {...S} />
    <rect x={455} y={-10} width={10} height={40} fill="#3A4152" {...S} strokeWidth={3} />
    <rect x={480} y={-30} width={8} height={60} fill="#3A4152" {...S} strokeWidth={3} />
    <path d="M 470 70 l 12 -10 l 12 10 l -4 14 h -16 Z" fill={palette.stampRed} stroke={INK} strokeWidth={3} />
    {/* hull */}
    <path d="M 40 170 Q 60 112 170 112 L 760 112 Q 880 120 892 186 Q 880 250 760 258 L 170 258 Q 60 258 40 200 Z" fill="#353C4E" {...S} />
    <path d="M 70 214 Q 90 248 170 250 L 760 250 Q 860 244 884 204 Q 860 236 760 240 L 170 240 Q 100 238 70 214 Z" fill="#232838" />
    {Array.from({length: 10}, (_, i) => (
      <circle key={i} cx={240 + i * 52} cy={150} r={5} fill="#232838" />
    ))}
    {/* hydroplanes + rudder */}
    <path d="M 120 186 L 60 150 L 90 150 L 150 180 Z" fill="#2B3140" {...S} strokeWidth={4} />
    <path d="M 800 160 L 850 140 L 860 150 L 815 170 Z" fill="#2B3140" {...S} strokeWidth={4} />
    <path d="M 36 150 L 10 120 L 10 240 L 36 214 Z" fill="#2B3140" {...S} strokeWidth={4} />
    {/* propeller */}
    <ellipse cx={18} cy={185} rx={8} ry={40 * Math.abs(Math.sin(t * 9))} fill={INK} opacity={0.6} />
  </g>
);

/** 1960s US destroyer in profile, bow to the right, hull number 508. Box 760 x 340. */
const Destroyer: React.FC<{t: number; fire?: number; text?: string; variant?: string; sinkAfter?: number; idx: number}> = ({t, fire, text, variant, sinkAfter, idx}) => {
  const k = fire !== undefined ? t - fire : -1;
  const sk = sinkAfter !== undefined && k > sinkAfter ? Math.min(1, (k - sinkAfter) / 3.2) : 0;
  const ease = sk * sk * (3 - 2 * sk);
  const hull = variant === 'india' ? '#8C95A3' : '#7C8494';
  return (
  <g>
    <defs>
      <clipPath id={`dclip${idx}`}>
        <rect x={-200} y={-700} width={1200} height={1032} />
      </clipPath>
    </defs>
    <g clipPath={`url(#dclip${idx})`}>
    <g transform={`translate(0 ${ease * 340}) rotate(${ease * 9} 380 330)`}>
    {Array.from({length: 4}, (_, i) => {
      const k = (t * 0.4 + i / 4) % 1;
      return <circle key={i} cx={360 - k * 120} cy={70 - k * 120} r={18 + k * 34} fill="#9AA1AE" opacity={0.6 * (1 - k)} />;
    })}
    {/* mast + radar */}
    <rect x={420} y={20} width={12} height={170} fill="#6E7685" {...S} strokeWidth={4} />
    <rect x={386} y={40} width={80} height={14} rx={6} fill="#6E7685" {...S} strokeWidth={4} transform={`rotate(${Math.sin(t * 2) * 6} 426 47)`} />
    {/* funnel */}
    <path d="M 330 190 L 345 90 L 395 90 L 400 190 Z" fill="#7C8494" {...S} />
    <rect x={340} y={90} width={58} height={16} fill="#2B2F3A" />
    {/* superstructure */}
    <path d="M 220 250 L 230 180 L 520 180 L 560 250 Z" fill="#9AA1AE" {...S} />
    <path d="M 470 180 L 480 130 L 545 130 L 560 180 Z" fill="#9AA1AE" {...S} />
    {[250, 300, 450, 500].map((x) => (
      <rect key={x} x={x} y={200} width={26} height={16} fill="#2B2F3A" />
    ))}
    {/* guns */}
    <rect x={580} y={222} width={70} height={30} rx={8} fill="#7C8494" {...S} strokeWidth={4} />
    <path d="M 640 232 L 720 222" {...S} strokeWidth={9} />
    <rect x={120} y={222} width={70} height={30} rx={8} fill="#7C8494" {...S} strokeWidth={4} />
    <path d="M 130 232 L 60 222" {...S} strokeWidth={9} />
    {/* hull */}
    <path d="M 10 250 L 750 240 L 700 330 L 50 330 Z" fill={hull} {...S} />
    <path d="M 40 300 L 720 292 L 700 330 L 50 330 Z" fill="#5A6170" />
    {text && <text x={640} y={292} fontFamily={fonts.title} fontSize={40} fill="#FFFFFF" stroke={INK} strokeWidth={2} textAnchor="middle">{text}</text>}
    <path d="M 10 250 L 750 240 L 700 330 L 50 330 Z" fill="none" {...S} />
  {k > 0 && <Flames x={380} y={250} w={220} h={Math.min(1, k * 2) * 150} t={t} seed={idx} />}
    {k > 0.4 && <SmokeColumn x={380} y={200} t={t} k0={0.1} big />}
    </g>
    </g>
    {k >= 0 && k < 0.5 && <circle cx={380} cy={250} r={60 + k * 500} fill="#FFE08A" opacity={1 - k * 2} />}
  </g>
  );
};

/** Depth charge sinking from the top of its box, bursting into a shock ring + bubbles. Box 400 x 900. burst = seconds after appearing (default 0.9). */
const DepthCharge: React.FC<{tt: number; burst: number}> = ({tt, burst}) => {
  const fall = Math.min(tt, burst) / burst;
  const y = 40 + fall * fall * 520;
  const k = (tt - burst) / 1.1;
  return (
    <g>
      {tt < burst && (
        <g transform={`translate(200 ${y}) rotate(${tt * 80})`}>
          <rect x={-26} y={-36} width={52} height={72} rx={10} fill="#4A505E" {...S} strokeWidth={4} />
          <path d="M -26 -14 H 26 M -26 14 H 26" stroke={INK} strokeWidth={4} />
        </g>
      )}
      {k >= 0 && k < 1 && (
        <g opacity={1 - k}>
          <circle cx={200} cy={600} r={40 + k * 300} fill="none" stroke="#FFFFFF" strokeWidth={14 * (1 - k) + 2} />
          <circle cx={200} cy={600} r={30 + k * 180} fill="#DFF3FA" opacity={0.5 * (1 - k)} />
          {k < 0.25 && <circle cx={200} cy={600} r={90} fill="#FFF1C2" opacity={0.9} />}
          {Array.from({length: 14}, (_, i) => (
            <circle key={i} cx={200 + Math.cos(i * 2.1) * (60 + k * 220)} cy={600 + Math.sin(i * 2.1) * (40 + k * 160) - k * 220} r={8 + (i % 4) * 6} fill="none" stroke="#FFFFFF" strokeWidth={4} />
          ))}
        </g>
      )}
    </g>
  );
};

/** Nuclear torpedo: long body, radiation trefoil, warning band; pulses red when armed (fire). Box 800 x 180. */
const Torpedo: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const armed = fire !== undefined && t >= fire;
  const glow = armed ? 0.35 + 0.3 * Math.sin((t - fire!) * 9) : 0;
  return (
    <g>
      {armed && <ellipse cx={400} cy={90} rx={420} ry={110} fill="#FF2A1A" opacity={glow * 0.5} />}
      <path d="M 60 50 L 640 50 Q 770 52 790 90 Q 770 128 640 130 L 60 130 Z" fill="#8C9077" {...S} />
      <rect x={520} y={50} width={46} height={80} fill={palette.gold} stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path key={i} d={`M ${524 + i * 7} 50 l -10 80`} stroke={INK} strokeWidth={4} opacity={0.7} />
      ))}
      <g transform="translate(330 90)">
        <circle r={34} fill={palette.gold} stroke={INK} strokeWidth={4} />
        {[0, 1, 2].map((k) => (
          <path key={k} d="M 0 0 L -14 -26 A 30 30 0 0 1 14 -26 Z" fill={INK} transform={`rotate(${k * 120})`} />
        ))}
        <circle r={7} fill={palette.gold} stroke={INK} strokeWidth={3} />
      </g>
      <path d="M 60 50 L 20 20 L 20 160 L 60 130 Z" fill="#6E715C" {...S} strokeWidth={4} />
      <ellipse cx={14} cy={90} rx={6} ry={40} fill={INK} />
    </g>
  );
};

/** Thermometer whose red column rises to `text` degrees (default 50) over 0.6 s. Box 200 x 620. */
const Thermometer: React.FC<{tt: number; text?: string}> = ({tt, text}) => {
  const deg = Number(text ?? 50);
  const k = Math.min(1, tt / 0.6);
  const ease = 1 - Math.pow(1 - k, 3);
  const top = 520 - ease * (deg / 60) * 440;
  const shown = Math.round(ease * deg);
  return (
    <g>
      <rect x={70} y={40} width={60} height={500} rx={30} fill="#F1EEE6" {...S} />
      <circle cx={100} cy={540} r={60} fill={palette.stampRed} {...S} />
      <rect x={86} y={top} width={28} height={540 - top} fill={palette.stampRed} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M 130 ${520 - i * 73} h 22`} stroke={INK} strokeWidth={4} />
      ))}
      <text x={100} y={556} fontFamily={fonts.title} fontSize={40} fill="#FFFFFF" textAnchor="middle">{shown}°</text>
    </g>
  );
};

/** Earth seen from space, slowly turning; red alarm glow when fire is set. Box 700 x 700. */
const Globe: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const shift = (t * 18) % 700;
  const alarm = fire !== undefined && t >= fire ? 0.35 + 0.25 * Math.sin((t - fire) * 6) : 0;
  const lands = (dx: number) => (
    <g transform={`translate(${dx} 0)`}>
      <path d="M 120 180 Q 220 120 300 190 Q 330 260 260 300 Q 300 360 250 420 Q 200 380 160 320 Q 90 280 120 180 Z" fill="#8DBF6A" stroke={INK} strokeWidth={4} />
      <path d="M 260 440 Q 320 430 330 500 Q 320 590 270 620 Q 250 540 230 500 Q 230 450 260 440 Z" fill="#8DBF6A" stroke={INK} strokeWidth={4} />
      <path d="M 420 160 Q 520 110 640 170 Q 660 260 560 270 Q 600 330 520 360 Q 470 300 430 260 Q 380 210 420 160 Z" fill="#8DBF6A" stroke={INK} strokeWidth={4} />
      <path d="M 470 380 Q 540 370 560 440 Q 540 520 500 540 Q 460 480 450 420 Z" fill="#C9A86A" stroke={INK} strokeWidth={4} />
    </g>
  );
  return (
    <g>
      {alarm > 0 && <circle cx={350} cy={350} r={380} fill="#FF2A1A" opacity={alarm * 0.45} />}
      <defs>
        <clipPath id="globeclip">
          <circle cx={350} cy={350} r={320} />
        </clipPath>
      </defs>
      <circle cx={350} cy={350} r={320} fill="#2F7FA6" />
      <g clipPath="url(#globeclip)">
        {lands(-shift)}
        {lands(700 - shift)}
        <circle cx={430} cy={430} r={330} fill="#0E1230" opacity={0.28} />
      </g>
      <circle cx={350} cy={350} r={320} fill="none" {...S} strokeWidth={8} />
    </g>
  );
};


/** Atomic mushroom cloud that boils up from the ground over ~2.5 s. variant 'far' = small and hazy, already risen. Box 700 x 1000. */
const Mushroom: React.FC<{tt: number; far?: boolean}> = ({tt, far}) => {
  const k = far ? 1 : Math.min(1, tt / 2.6);
  const e = 1 - Math.pow(1 - k, 3);
  const top = 980 - e * 760;
  const capR = 120 + e * 170;
  const boil = (i: number) => Math.sin(tt * 2 + i * 1.7) * 10;
  const capCol = far ? '#C8B8A8' : '#EDE3D2';
  const shade = far ? '#9A8A7A' : '#B8A48E';
  return (
    <g opacity={far ? 0.75 : 1}>
      {/* stem */}
      <path d={`M ${350 - 40 - e * 20} 1000 Q ${350 - 30} ${(1000 + top) / 2} ${350 - 50} ${top + capR * 0.5} L ${350 + 50} ${top + capR * 0.5} Q ${350 + 30} ${(1000 + top) / 2} ${350 + 40 + e * 20} 1000 Z`} fill={shade} {...S} />
      {/* ring skirt */}
      <ellipse cx={350} cy={top + capR * 0.75} rx={capR * 0.8} ry={capR * 0.16} fill={shade} {...S} strokeWidth={4} />
      {/* cap puffs */}
      {[-1.1, -0.55, 0, 0.55, 1.1].map((dx, i) => (
        <circle key={i} cx={350 + dx * capR * 0.75 + boil(i)} cy={top + Math.abs(dx) * capR * 0.35 + boil(i + 3) * 0.5} r={capR * (0.62 - Math.abs(dx) * 0.12)} fill={capCol} {...S} strokeWidth={5} />
      ))}
      <ellipse cx={350} cy={top + capR * 0.45} rx={capR * 0.9} ry={capR * 0.25} fill={shade} opacity={0.5} />
      {/* fire glow at the base */}
      {!far && <ellipse cx={350} cy={990} rx={220 + 60 * e} ry={60} fill="#FF8A3A" opacity={0.6 * (1 - k * 0.5)} />}
      {!far && <circle cx={350} cy={top + capR * 0.2} r={capR * 0.5} fill="#FFB060" opacity={0.25 * (1 - k)} />}
    </g>
  );
};

/** 1940s steam locomotive and one coach in profile, heading right; windows glow at night. Box 900 x 320. */
const Train: React.FC<{t: number; night?: boolean}> = ({t, night}) => (
  <g>
    {/* coach */}
    <rect x={20} y={90} width={430} height={170} rx={14} fill={night ? '#3A2A2A' : '#6B3A2A'} {...S} />
    <rect x={10} y={76} width={450} height={26} rx={10} fill="#2A2228" {...S} />
    {[60, 160, 260, 360].map((x) => (
      <rect key={x} x={x} y={120} width={70} height={60} rx={6} fill={night ? '#F4C76A' : '#BFE3F0'} {...S} strokeWidth={4} />
    ))}
    {/* locomotive */}
    <rect x={480} y={70} width={150} height={190} fill="#2A2A33" {...S} />
    <rect x={500} y={95} width={70} height={60} rx={6} fill={night ? '#F4C76A' : '#BFE3F0'} {...S} strokeWidth={4} />
    <rect x={620} y={140} width={240} height={120} rx={50} fill="#2A2A33" {...S} />
    <rect x={770} y={70} width={44} height={80} fill="#2A2A33" {...S} />
    <path d="M 860 260 L 900 260 L 880 220 Z" fill="#8A93A6" {...S} strokeWidth={4} />
    {night && <circle cx={866} cy={196} r={14} fill="#FFE8A8" {...S} strokeWidth={3} />}
    {/* smoke */}
    {[0, 1, 2, 3].map((i) => {
      const p = (t * 0.9 + i * 0.25) % 1;
      return <circle key={i} cx={792 - p * 380} cy={60 - p * 120} r={22 + p * 40} fill={night ? '#5A5260' : '#D9D6CC'} opacity={0.8 * (1 - p)} />;
    })}
    {/* wheels */}
    {[80, 190, 340, 430, 540, 640, 760].map((x, i) => (
      <g key={x} transform={`rotate(${t * 400 + i * 20} ${x} 268)`}>
        <circle cx={x} cy={268} r={34} fill="#3A3A44" {...S} />
        <path d={`M ${x - 30} 268 L ${x + 30} 268 M ${x} 238 L ${x} 298`} stroke={INK} strokeWidth={4} />
      </g>
    ))}
    <rect x={0} y={300} width={900} height={14} fill="#5A4A3E" />
  </g>
);

/** Collapsed house: beams, tiles and plaster in a heap. Box 700 x 300. */
const Rubble: React.FC = () => (
  <g>
    <path d="M 10 300 Q 120 160 260 200 Q 360 90 470 170 Q 600 150 690 300 Z" fill="#8A7A66" {...S} />
    {[[90, 230, -25], [240, 180, 18], [380, 150, -8], [520, 200, 30], [300, 250, 70]].map(([x, y, r], i) => (
      <rect key={i} x={x} y={y} width={170} height={20} rx={4} fill="#6B4A30" {...S} strokeWidth={4} transform={`rotate(${r} ${x + 85} ${y + 10})`} />
    ))}
    {Array.from({length: 10}, (_, i) => (
      <rect key={i} x={40 + i * 62} y={220 + ((i * 37) % 60)} width={44} height={18} rx={3} fill="#4A5568" stroke={INK} strokeWidth={3} transform={`rotate(${(i * 29) % 50 - 25} ${60 + i * 62} ${230 + ((i * 37) % 60)})`} />
    ))}
    {/* the half wall still standing */}
    <path d="M 560 300 L 560 60 L 620 30 L 640 140 L 690 120 L 690 300 Z" fill="#C9A27A" {...S} />
    <rect x={590} y={90} width={60} height={70} fill="#E8D9B0" stroke={INK} strokeWidth={4} />
  </g>
);

/** Small tin of burn ointment. Box 160 x 120. */
const Ointment: React.FC = () => (
  <g>
    <ellipse cx={80} cy={100} rx={70} ry={18} fill="#B8BCC6" {...S} />
    <rect x={10} y={50} width={140} height={50} fill="#D9DCE3" {...S} />
    <ellipse cx={80} cy={50} rx={70} ry={18} fill="#EEF0F4" {...S} />
    <rect x={56} y={60} width={48} height={32} fill="#FBF6EA" stroke={INK} strokeWidth={3} />
    <path d="M 80 64 L 80 88 M 68 76 L 92 76" stroke={palette.stampRed} strokeWidth={6} />
  </g>
);

/** A bomb drifting down under a parachute. Box 200 x 360. */
const Parachute: React.FC<{tt: number}> = ({tt}) => {
  const sway = Math.sin(tt * 2) * 8;
  return (
    <g transform={`rotate(${sway} 100 300)`}>
      <path d="M 10 90 Q 100 -20 190 90 Q 145 70 100 90 Q 55 70 10 90 Z" fill="#F1EEE6" {...S} strokeWidth={5} />
      <path d="M 12 90 L 92 250 M 100 90 L 100 250 M 188 90 L 108 250" stroke={INK} strokeWidth={3} />
      <rect x={80} y={250} width={40} height={90} rx={18} fill="#5E667A" {...S} strokeWidth={4} />
    </g>
  );
};

/** Suitcase wireless set (SOE "B2" style). Pulsing signal arcs while transmitting (from fire, or always for variant 'on'). Box 360 x 300. */
const Radio: React.FC<{t: number; on: boolean; dead?: boolean}> = ({t, on, dead}) => (
  <g>
    <line x1={300} y1={120} x2={330} y2={-120} stroke={INK} strokeWidth={5} />
    <circle cx={330} cy={-124} r={8} fill={dead ? '#5E667A' : palette.stampRed} stroke={INK} strokeWidth={3} />
    {on && !dead &&
      [0, 1, 2].map((i) => {
        const k = ((t * 1.4 + i / 3) % 1);
        return <path key={i} d={`M ${330 - 30 - k * 90} ${-124 - 20 - k * 60} A ${40 + k * 110} ${40 + k * 110} 0 0 1 ${330 + 30 + k * 90} ${-124 - 20 - k * 60}`} fill="none" stroke={palette.accentAlt} strokeWidth={8} opacity={1 - k} strokeLinecap="round" />;
      })}
    <rect x={10} y={110} width={340} height={180} rx={18} fill="#6B4A30" {...S} />
    <rect x={30} y={80} width={300} height={60} rx={10} fill="#8A6040" {...S} />
    <rect x={150} y={60} width={60} height={24} rx={8} fill="none" stroke={INK} strokeWidth={7} />
    <rect x={40} y={150} width={280} height={120} rx={8} fill="#3A3E48" {...S} strokeWidth={5} />
    {[0, 1, 2].map((i) => <circle key={i} cx={90 + i * 70} cy={190} r={20} fill="#C9C3B4" stroke={INK} strokeWidth={4} />)}
    {[0, 1, 2].map((i) => <line key={i} x1={90 + i * 70} y1={190} x2={90 + i * 70 + 12 * Math.cos(t * (on ? 3 : 0) + i)} y2={190 - 12 * Math.sin(t * (on ? 3 : 0) + i)} stroke={INK} strokeWidth={4} />)}
    <rect x={70} y={226} width={170} height={26} rx={6} fill="#22252E" stroke={INK} strokeWidth={3} />
    <circle cx={280} cy={240} r={12} fill={dead ? '#5E667A' : on ? (Math.sin(t * 12) > 0 ? '#FF5B3A' : '#7A2A22') : '#7A2A22'} stroke={INK} strokeWidth={3} />
    {/* morse key */}
    <rect x={250} y={262} width={70} height={14} rx={4} fill="#C9A24C" stroke={INK} strokeWidth={3} />
  </g>
);

/** Open storybook with a little drawn castle on one page and lines of text; sparkles drift up. Box 560 x 380. */
const Storybook: React.FC<{t: number; text?: string; dim?: boolean}> = ({t, text, dim}) => (
  <g>
    {!dim && <ellipse cx={280} cy={170} rx={300} ry={190} fill="#FFE7A8" opacity={0.22 + 0.06 * Math.sin(t * 2)} />}
    <path d="M 20 330 L 20 70 Q 150 30 280 80 Q 410 30 540 70 L 540 330 Q 410 290 280 340 Q 150 290 20 330 Z" fill="#7A2E2A" {...S} />
    <path d="M 36 312 L 36 64 Q 160 30 280 74 L 280 324 Q 160 282 36 312 Z" fill="#FBF6EA" {...S} strokeWidth={5} />
    <path d="M 524 312 L 524 64 Q 400 30 280 74 L 280 324 Q 400 282 524 312 Z" fill="#FBF6EA" {...S} strokeWidth={5} />
    {/* castle + crescent on the left page */}
    <g transform="translate(90 120)" fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round">
      <path d="M 10 140 L 10 70 L 30 70 L 30 50 L 50 50 L 50 70 L 70 70 L 70 30 L 85 10 L 100 30 L 100 70 L 120 70 L 120 50 L 140 50 L 140 70 L 160 70 L 160 140 Z" fill="#E7D3A8" />
      <path d="M 75 140 L 75 110 Q 85 96 95 110 L 95 140" />
      <path d="M 150 0 A 18 18 0 1 0 168 22 A 14 14 0 1 1 150 0 Z" fill="#F2B33D" />
    </g>
    {/* text lines on the right page */}
    {text ? (
      <text x={402} y={130} fontFamily={'"Special Elite", "Courier New", monospace'} fontSize={26} fill={INK} textAnchor="middle">
        {text.split('|').map((l, i) => <tspan key={i} x={402} dy={i ? 34 : 0}>{l}</tspan>)}
      </text>
    ) : (
      Array.from({length: 6}, (_, i) => <line key={i} x1={310} y1={110 + i * 30} x2={500 - (i % 3) * 30} y2={110 + i * 30} stroke={INK} strokeWidth={4} opacity={0.45} strokeLinecap="round" />)
    )}
    {!dim &&
      Array.from({length: 8}, (_, i) => {
        const k = (t * 0.35 + i / 8) % 1;
        const x = 120 + ((i * 71) % 320) + Math.sin(t * 2 + i) * 14;
        return <path key={i} d="M 0 -12 L 3 -3 L 12 0 L 3 3 L 0 12 L -3 3 L -12 0 L -3 -3 Z" fill="#FFD95A" stroke={INK} strokeWidth={2} transform={`translate(${x} ${60 - k * 260}) scale(${0.6 + 0.6 * Math.sin(k * Math.PI)})`} opacity={1 - k} />;
      })}
  </g>
);

/** Heavy chain from a wall ring down to wrist shackles. Box 300 x 520 (shackles at the bottom). */
const Chains: React.FC<{t: number}> = ({t}) => {
  const sway = Math.sin(t * 1.2) * 6;
  const links = 11;
  return (
    <g>
      {Array.from({length: links}, (_, i) => {
        const k = i / (links - 1);
        const x = 0 + k * 200 + Math.sin(k * Math.PI) * sway;
        const y = 300 + k * 170 + Math.sin(k * Math.PI) * (70 + sway);
        return <ellipse key={i} cx={x} cy={y} rx={i % 2 ? 10 : 22} ry={i % 2 ? 22 : 12} fill="none" stroke="#9AA0AE" strokeWidth={11} />;
      })}
      <g transform="translate(220 470)">
        <rect x={-60} y={-24} width={50} height={46} rx={10} fill="#8A90A0" {...S} strokeWidth={4} />
        <rect x={10} y={-24} width={50} height={46} rx={10} fill="#8A90A0" {...S} strokeWidth={4} />
        <path d="M -10 0 L 10 0" stroke="#9AA0AE" strokeWidth={10} />
      </g>
    </g>
  );
};

/** Desk with an oil lamp and a stack of paper. Box 600 x 360. */
const Desk: React.FC<{t: number}> = ({t}) => (
  <g>
    <circle cx={470} cy={120} r={90} fill="#FFD98A" opacity={0.3 + 0.05 * Math.sin(t * 6)} />
    <rect x={20} y={200} width={560} height={40} rx={6} fill="#8A5B3A" {...S} />
    <rect x={50} y={240} width={40} height={120} fill="#6B4A30" {...S} />
    <rect x={510} y={240} width={40} height={120} fill="#6B4A30" {...S} />
    <rect x={130} y={180} width={140} height={22} fill="#FBF6EA" stroke={INK} strokeWidth={4} />
    <rect x={140} y={168} width={140} height={14} fill="#F1EEE6" stroke={INK} strokeWidth={4} />
    <rect x={445} y={170} width={50} height={32} rx={6} fill="#C9A24C" {...S} strokeWidth={4} />
    <path d="M 450 170 Q 450 80 470 70 Q 490 80 490 170 Z" fill="#FFF1C2" opacity={0.75} stroke={INK} strokeWidth={4} />
    <path d={`M 470 140 Q ${462 + Math.sin(t * 9) * 3} 118 470 104 Q ${478 + Math.sin(t * 7) * 3} 120 470 140 Z`} fill="#FF9A3A" />
  </g>
);

/** Doves flying up and away. Box 600 x 900; birds start at the bottom. */
const Doves: React.FC<{tt: number}> = ({tt}) => (
  <g>
    {Array.from({length: 5}, (_, i) => {
      const k = Math.max(0, tt - i * 0.25);
      const x = 300 + (i - 2) * 90 + Math.sin(k * 1.6 + i) * 30 + k * (i % 2 ? 30 : -24);
      const y = 860 - k * 210 - i * 10;
      const flap = Math.sin(k * 14 + i) * 18;
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${1 - i * 0.08})`} opacity={Math.max(0, 1 - k / 4.5)}>
          <path d={`M 0 0 Q -30 ${-24 - flap} -60 ${-8 - flap} Q -30 -4 0 6 Q 30 -4 60 ${-8 - flap} Q 30 ${-24 - flap} 0 0 Z`} fill="#FBF6EA" {...S} strokeWidth={4} />
          <ellipse cx={0} cy={6} rx={12} ry={16} fill="#FBF6EA" {...S} strokeWidth={4} />
        </g>
      );
    })}
  </g>
);

/** Barbed-wire fence on wooden posts. Box 1000 x 300. */
const Wire: React.FC = () => (
  <g>
    {[60, 360, 660, 940].map((x) => <rect key={x} x={x - 12} y={20} width={24} height={280} fill="#4A3A2E" {...S} strokeWidth={4} />)}
    {[70, 150, 230].map((y) => (
      <g key={y}>
        <path d={`M 0 ${y} Q 250 ${y + 14} 500 ${y} T 1000 ${y}`} fill="none" stroke="#2A2A33" strokeWidth={4} />
        {Array.from({length: 16}, (_, i) => <path key={i} d={`M ${30 + i * 62} ${y - 9} l 10 18 M ${40 + i * 62} ${y - 9} l -10 18`} stroke="#2A2A33" strokeWidth={3} />)}
      </g>
    ))}
  </g>
);

/** Sandbag trench parapet with snow on top. Draw in front of characters (behind: false). Box 640 x 240. */
const Trench: React.FC = () => (
  <g>
    {[0, 1, 2].map((r) =>
      Array.from({length: 7 - r}, (_, c) => (
        <rect key={`${r}-${c}`} x={20 + r * 45 + c * 88} y={190 - r * 58} width={86} height={52} rx={22} fill={r % 2 ? '#8E7A58' : '#A08A64'} {...S} strokeWidth={4} />
      )),
    )}
    <path d="M 100 84 Q 180 60 260 80 Q 340 62 420 80 Q 480 66 540 84 L 540 96 Q 320 84 100 96 Z" fill="#FFFFFF" stroke={INK} strokeWidth={3} />
    <rect x={0} y={236} width={640} height={8} fill="#E6EAEE" />
  </g>
);

/** Big rock with a snow cap. Box 320 x 260. */
const Boulder: React.FC = () => (
  <g>
    <path d="M 20 250 L 40 120 L 110 50 L 210 40 L 290 110 L 305 250 Z" fill="#7A808C" {...S} />
    <path d="M 110 50 L 140 120 L 220 140 L 290 110" fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />
    <path d="M 50 110 L 110 46 L 210 36 L 292 108 Q 230 90 190 100 Q 150 80 120 96 Q 80 90 50 110 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} />
  </g>
);

/** Woolly sheep / yak-herd flock animal. Box 200 x 150. */
const Sheep: React.FC<{t: number; idx: number}> = ({t, idx}) => (
  <g transform={`translate(0 ${Math.abs(Math.sin(t * 3 + idx)) * -4})`}>
    <rect x={50} y={95} width={14} height={45} fill="#3A3430" {...S} strokeWidth={3} />
    <rect x={130} y={95} width={14} height={45} fill="#3A3430" {...S} strokeWidth={3} />
    <ellipse cx={100} cy={80} rx={75} ry={45} fill="#F1EEE6" {...S} />
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={45 + i * 36} cy={45} r={20} fill="#F1EEE6" stroke={INK} strokeWidth={3} />)}
    <ellipse cx={175} cy={70} rx={26} ry={20} fill="#3A3430" {...S} strokeWidth={4} />
    <circle cx={182} cy={66} r={4} fill="#FFFFFF" />
  </g>
);


/** Indian naval ensign as flown in 1971 (1950–2001): white field, red St George's cross, tricolour in the canton. */
const NavyEnsign: React.FC<{w: number; h: number}> = ({w, h}) => (
  <g>
    <rect width={w} height={h} fill="#FFFFFF" />
    <rect x={w / 2 - h * 0.09} width={h * 0.18} height={h} fill="#C8323A" />
    <rect y={h / 2 - h * 0.09} width={w} height={h * 0.18} fill="#C8323A" />
    <IndiaFlag w={w / 2 - h * 0.09} h={h / 2 - h * 0.09} />
  </g>
);

/** Flames licking up from a base line, flickering. */
const Flames: React.FC<{x: number; y: number; w: number; h: number; t: number; seed?: number}> = ({x, y, w, h, t, seed = 0}) => {
  const n = Math.max(3, Math.round(w / 40));
  const tongue = (k: number, scale: number, col: string) =>
    Array.from({length: n}, (_, i) => {
      const cx = x - w / 2 + ((i + 0.5) * w) / n;
      const hh = h * scale * (0.6 + 0.4 * Math.abs(Math.sin(t * 9 + i * 1.7 + seed + k)));
      const ww = (w / n) * 0.9 * scale;
      return <path key={`${k}${i}`} d={`M ${cx - ww} ${y} Q ${cx - ww * 0.6} ${y - hh * 0.5} ${cx + Math.sin(t * 7 + i) * 8} ${y - hh} Q ${cx + ww * 0.6} ${y - hh * 0.5} ${cx + ww} ${y} Z`} fill={col} />;
    });
  return (
    <g>
      <ellipse cx={x} cy={y - h * 0.3} rx={w * 0.8} ry={h * 0.7} fill="#FF7A2A" opacity={0.18 + 0.06 * Math.sin(t * 13 + seed)} />
      {tongue(0, 1, '#E8452A')}
      {tongue(1, 0.7, '#FF9A2E')}
      {tongue(2, 0.4, '#FFE08A')}
    </g>
  );
};

/** Column of black smoke rising from a point. */
const SmokeColumn: React.FC<{x: number; y: number; t: number; k0: number; big?: boolean}> = ({x, y, t, k0, big}) => (
  <g>
    {Array.from({length: 7}, (_, i) => {
      const k = (t * 0.35 + i / 7 + k0) % 1;
      const r = (big ? 40 : 24) + k * (big ? 110 : 60);
      return <circle key={i} cx={x - k * (big ? 160 : 80) + Math.sin(i * 2 + t) * 10} cy={y - k * (big ? 520 : 260)} r={r} fill={i % 2 ? '#2A2628' : '#3B3638'} opacity={0.75 * (1 - k)} />;
    })}
  </g>
);

/** Styx anti-ship missile with swept wings, flame and smoke trail. Box 360 x 120, nose to the right. */
const MissileShape: React.FC<{t: number}> = ({t}) => (
  <g>
    {Array.from({length: 6}, (_, i) => (
      <circle key={i} cx={-40 - i * 55} cy={62 + Math.sin(t * 6 + i) * 4} r={16 + i * 7} fill="#D9D6CC" opacity={0.55 - i * 0.08} />
    ))}
    <path d={`M 40 62 L ${-20 - 30 * Math.abs(Math.sin(t * 30))} 50 L ${-50 - 20 * Math.abs(Math.sin(t * 23))} 62 L ${-20 - 30 * Math.abs(Math.sin(t * 27))} 74 Z`} fill="#FF9A2E" />
    <path d="M 40 62 L 0 56 L -14 62 L 0 68 Z" fill="#FFE08A" />
    <path d="M 40 44 L 270 44 Q 340 50 352 62 Q 340 74 270 80 L 40 80 Z" fill="#8F9A8A" {...S} strokeWidth={5} />
    <path d="M 120 44 L 170 6 L 200 6 L 190 44 Z" fill="#6F7A6A" {...S} strokeWidth={4} />
    <path d="M 120 80 L 170 116 L 200 116 L 190 80 Z" fill="#6F7A6A" {...S} strokeWidth={4} />
    <path d="M 40 44 L 20 16 L 64 16 L 80 44 Z" fill="#6F7A6A" {...S} strokeWidth={4} />
    <rect x={240} y={44} width={14} height={36} fill={palette.stampRed} />
  </g>
);

/** Osa-class missile boat: low hull, four missile containers, Indian naval ensign. Box 640 x 270, bow to the right. fire = a missile leaves the forward container. */
const MissileBoat: React.FC<{t: number; fire?: number; text?: string; idx: number}> = ({t, fire, text, idx}) => {
  const k = fire !== undefined && t >= fire ? t - fire : -1;
  const ang = -14;
  return (
    <g>
      {/* wake */}
      <path d={`M 0 230 Q -60 222 -140 236`} stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.5 + 0.2 * Math.sin(t * 8 + idx)} strokeLinecap="round" />
      {/* mast + radar */}
      <rect x={330} y={40} width={10} height={110} fill="#6E7685" {...S} strokeWidth={4} />
      <rect x={302} y={44} width={66} height={12} rx={6} fill="#6E7685" {...S} strokeWidth={4} transform={`rotate(${Math.sin(t * 3 + idx) * 10} 335 50)`} />
      {/* ensign */}
      <g transform="translate(40 92)">
        <rect x={0} y={0} width={5} height={90} fill="#5A4A3A" />
        <g transform={`translate(-66 2) skewY(${Math.sin(t * 6 + idx) * 4})`}>
          <NavyEnsign w={66} h={42} />
          <rect width={66} height={42} fill="none" {...S} strokeWidth={3} />
        </g>
      </g>
      {/* bridge */}
      <path d="M 280 180 L 290 130 L 400 130 L 420 180 Z" fill="#A7AFBC" {...S} />
      {[300, 335, 370].map((x) => <rect key={x} x={x} y={142} width={22} height={14} fill="#2B2F3A" />)}
      {/* missile containers (aft pair and fore pair, angled up toward the bow) */}
      {[[90, 178], [430, 176]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${ang})`}>
          <rect x={0} y={-46} width={170} height={44} rx={8} fill="#8C95A3" {...S} strokeWidth={5} />
          <circle cx={170} cy={-24} r={18} fill={i === 1 && k >= 0 ? '#2B2F3A' : '#7C8494'} {...S} strokeWidth={4} />
        </g>
      ))}
      {/* hull */}
      <path d="M 14 182 L 560 178 Q 610 180 636 168 L 600 236 L 40 238 Z" fill="#7C8494" {...S} />
      <path d="M 30 214 L 610 210 L 600 236 L 40 238 Z" fill="#5A6170" />
      {text && <text x={520} y={208} fontFamily={fonts.title} fontSize={30} fill="#FFFFFF" stroke={INK} strokeWidth={2} textAnchor="middle">{text}</text>}
      <path d="M 14 182 L 560 178 Q 610 180 636 168 L 600 236 L 40 238 Z" fill="none" {...S} />
      {/* launch: missile leaves the fore container, blast and smoke cloud */}
      {k >= 0 && k < 2.5 && (
        <g>
          {Array.from({length: 6}, (_, i) => (
            <circle key={i} cx={600 + Math.cos(i) * 40 - k * 30} cy={130 + Math.sin(i * 1.7) * 30 - k * 20} r={(30 + i * 8) * Math.min(1, k * 4 + 0.3)} fill="#E8E4DA" opacity={Math.max(0, 0.85 - k * 0.35)} stroke={INK} strokeWidth={2} />
          ))}
          {k < 0.2 && <circle cx={610} cy={130} r={90} fill="#FFE08A" opacity={1 - k * 5} />}
          {k < 1.2 && (
            <g transform={`translate(${560 + k * 900} ${120 - k * 260}) rotate(${ang - 8}) scale(0.62)`}>
              <MissileShape t={t} />
            </g>
          )}
        </g>
      )}
    </g>
  );
};

/** Row of harbour oil tanks. Box 900 x 460. fire = the tanks explode and burn, one after another. */
const OilTanks: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const tanks = [[140, 150, 170], [350, 190, 220], [580, 160, 190], [780, 130, 150]];
  return (
    <g>
      {tanks.map(([x, w, h], i) => {
        const k = fire !== undefined ? t - fire - i * 0.25 : -1;
        return (
          <g key={i}>
            {k > 0.3 && <SmokeColumn x={x} y={440 - h} t={t} k0={i * 0.2} big />}
            <rect x={x - w / 2} y={440 - h} width={w} height={h} fill={k > 0.4 ? '#4A3A34' : '#D9D4C8'} {...S} />
            <ellipse cx={x} cy={440 - h} rx={w / 2} ry={18} fill={k > 0.4 ? '#3A2E2A' : '#EDE8DC'} {...S} strokeWidth={5} />
            {[0.3, 0.6].map((f) => <line key={f} x1={x - w / 2} y1={440 - h + h * f} x2={x + w / 2} y2={440 - h + h * f} stroke={INK} strokeWidth={3} opacity={0.4} />)}
            <path d={`M ${x - w / 2 + 14} ${440 - h + 10} L ${x + w / 2 - 14} 440`} stroke={INK} strokeWidth={3} opacity={0.3} />
            {k > 0 && k < 0.35 && <circle cx={x} cy={440 - h} r={60 + k * 600} fill="#FFE08A" opacity={1 - k / 0.35} />}
            {k > 0.1 && <Flames x={x} y={440 - h + 6} w={w * 1.1} h={Math.min(1, k * 2) * (140 + h * 0.4)} t={t} seed={i * 3} />}
          </g>
        );
      })}
      <rect x={0} y={436} width={900} height={14} fill="#3A3E48" {...S} strokeWidth={4} />
    </g>
  );
};

/** Merchant ship loaded with ammunition crates. Box 760 x 340, bow to the right. fire = it blows apart. */
const Cargo: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire !== undefined ? t - fire : -1;
  const gone = k > 0.25;
  return (
    <g>
      {!gone && (
        <g>
          <path d="M 70 250 L 90 150 L 210 150 L 220 250 Z" fill="#E8E2D2" {...S} />
          <rect x={130} y={90} width={40} height={60} fill="#2B2F3A" {...S} strokeWidth={4} />
          {[100, 140, 180].map((x) => <rect key={x} x={x} y={170} width={20} height={14} fill="#2B2F3A" />)}
          {[300, 480].map((x) => (
            <g key={x}>
              <rect x={x - 5} y={80} width={10} height={170} fill="#8A6A3A" {...S} strokeWidth={4} />
              <path d={`M ${x} 90 L ${x + 120} 160`} {...S} strokeWidth={6} />
            </g>
          ))}
          {[260, 330, 400, 470, 540, 610].map((x, i) => (
            <g key={x}>
              <rect x={x} y={i % 2 ? 200 : 210} width={60} height={i % 2 ? 50 : 40} fill="#6B6A44" {...S} strokeWidth={4} />
              <rect x={x + 8} y={(i % 2 ? 200 : 210) + 8} width={44} height={8} fill={palette.stampRed} />
            </g>
          ))}
          <path d="M 20 250 L 740 246 L 690 330 L 60 330 Z" fill="#3A2E2E" {...S} />
          <path d="M 40 290 L 714 286 L 690 330 L 60 330 Z" fill="#7A2A22" />
          <path d="M 20 250 L 740 246 L 690 330 L 60 330 Z" fill="none" {...S} />
        </g>
      )}
      {gone && (
        <g>
          <path d="M 60 270 L 330 262 L 300 330 L 80 330 Z" fill="#2A2224" {...S} transform={`rotate(${Math.min(14, k * 6)} 200 330)`} />
          <path d="M 420 262 L 720 256 L 680 330 L 440 330 Z" fill="#2A2224" {...S} transform={`rotate(${-Math.min(16, k * 7)} 560 330)`} />
          <Flames x={210} y={272} w={260} h={170} t={t} seed={1} />
          <Flames x={560} y={266} w={260} h={190} t={t} seed={4} />
          <SmokeColumn x={380} y={240} t={t} k0={0} big />
        </g>
      )}
      {k >= 0 && k < 1.4 && (
        <g opacity={1 - k / 1.4}>
          <circle cx={380} cy={220} r={80 + k * 520} fill="#FFE08A" />
          <circle cx={380} cy={220} r={50 + k * 340} fill="#FF9A2E" />
          {Array.from({length: 12}, (_, i) => (
            <rect key={i} x={380 + Math.cos(i * 0.52) * k * 520} y={220 - Math.sin(i * 0.52 + 0.3) * k * 420 + k * k * 260} width={22} height={16} fill="#3A2E2E" transform={`rotate(${i * 40 + k * 300} ${380 + Math.cos(i * 0.52) * k * 520} ${220 - Math.sin(i * 0.52 + 0.3) * k * 420})`} />
          ))}
        </g>
      )}
    </g>
  );
};

/** Shell burst: flash, dirt and smoke from the fire time. Box 400 x 420. */
const Burst: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  if (fire === undefined || t < fire) return null;
  const k = t - fire;
  const flash = Math.max(0, 1 - k * 3);
  return (
    <g>
      {flash > 0 && <circle cx={200} cy={340} r={60 + k * 400} fill="#FFE08A" opacity={flash} />}
      {Array.from({length: 7}, (_, i) => (
        <circle key={i} cx={200 + Math.sin(i * 2.1) * (40 + k * 60)} cy={360 - k * (90 + i * 25) - i * 20} r={30 + i * 8 + k * 30} fill={i % 2 ? '#6A6460' : '#8A8480'} opacity={Math.max(0, 0.85 - k * 0.35)} stroke={INK} strokeWidth={3} />
      ))}
      {Array.from({length: 8}, (_, i) => (
        <rect key={i} x={200 + Math.cos(i) * k * 300} y={360 - Math.sin(i * 0.7 + 1) * k * 380 + k * k * 300} width={14} height={10} fill="#4A3A2E" />
      ))}
    </g>
  );
};

/** Signal flare drifting down, lighting the snow red. Box 300 x 600. */
const Flare: React.FC<{tt: number}> = ({tt}) => (
  <g>
    <circle cx={150} cy={80 + tt * 40} r={150} fill="#FF6A3A" opacity={0.18 + 0.05 * Math.sin(tt * 20)} />
    <circle cx={150} cy={80 + tt * 40} r={16} fill="#FFE0A0" stroke="#FF6A3A" strokeWidth={6} />
    <path d={`M 150 ${60 + tt * 40} Q 140 ${20 + tt * 30} 160 ${-20 + tt * 20}`} stroke="#D9D6CC" strokeWidth={10} fill="none" opacity={0.6} />
  </g>
);

const BOX: Partial<Record<SceneObject['kind'], [number, number]>> = {
  missileboat: [640, 270],
  missile: [360, 120],
  oiltanks: [900, 460],
  cargo: [760, 340],
  trench: [640, 244],
  boulder: [320, 260],
  sheep: [200, 150],
  burst: [400, 420],
  flare: [300, 600],
  radio: [360, 300],
  warnscreen: [920, 520],
  console: [760, 330],
  phone: [240, 200],
  satellite: [560, 320],
  sunclouds: [1080, 420],
  radar: [440, 440],
  storybook: [560, 380],
  chains: [300, 520],
  desk: [600, 360],
  doves: [600, 900],
  wire: [1000, 300],
  mushroom: [700, 1000],
  train: [900, 320],
  rubble: [700, 300],
  ointment: [160, 120],
  parachute: [200, 360],
  submarine: [900, 300],
  destroyer: [760, 340],
  depthcharge: [400, 900],
  torpedo: [800, 180],
  thermometer: [200, 620],
  globe: [700, 700],
  plane: [520, 220],
  leaflets: [900, 1200],
  bush: [420, 260],
  books: [520, 520],
  letter: [520, 420],
  bicycle: [480, 300],
  rocket: [220, 720],
  church: [560, 560],
  palm: [300, 560],
  glowcloud: [800, 500],
  moon: [700, 700],
  lander: [340, 300],
  newspaper: [560, 700],
  planet: [500, 500],
  ship: [600, 420],
  cannon: [300, 210],
  potatoes: [520, 170],
  cabin: [420, 330],
  flag: [220, 300],
  grave: [260, 310],
  bottle: [90, 220],
  island: [600, 220],
  smoke: [300, 300],
  coin: [160, 160],
  fence: [400, 140],
};

export const ObjectView: React.FC<{o: SceneObject; t: number; sceneStart: number; at?: number; fire?: number; idx: number}> = ({o, t, sceneStart, at, fire, idx}) => {
  const {fps} = useVideoConfig();
  const appear = at ?? sceneStart;
  if (t < appear) return null;
  const local = t - appear;
  const enter = o.enter ?? (at !== undefined ? 'pop' : 'none');
  const s = enter === 'none' ? 1 : spring({frame: Math.round(local * fps) - idx * 2, fps, config: {damping: 12, stiffness: 160}});
  let dx = 0;
  let dy = 0;
  let sc = 1;
  if (enter === 'pop') sc = s;
  if (enter === 'drop') dy = interpolate(s, [0, 1], [-1400, 0]);
  if (enter === 'rise') dy = interpolate(s, [0, 1], [500, 0]);
  if (enter === 'slide-left') dx = interpolate(s, [0, 1], [-1200, 0]);
  if (enter === 'slide-right') dx = interpolate(s, [0, 1], [1200, 0]);
  dx += (o.drift ?? 0) * (t - sceneStart);
  dy += (o.fall ?? 0) * (t - sceneStart);
  if (o.bob) dy += Math.sin(t * 2.2 + idx) * 8;
  const rot = o.bob ? Math.sin(t * 1.7 + idx) * 1.5 : 0;
  const [w, h] = BOX[o.kind] ?? BOX2[o.kind] ?? BOX3[o.kind] ?? BOX4[o.kind] ?? BOX5[o.kind] ?? [300, 300];
  const scale = (o.scale ?? 1) * sc;
  const flip = o.facing === 'left' ? `translate(${w} 0) scale(-1 1)` : '';
  const tt = t - sceneStart;
  let body: React.ReactNode = null;
  switch (o.kind) {
    case 'ship':
      body = <Ship variant={o.variant} t={t} fire={fire} />;
      break;
    case 'cannon':
      body = <Cannon t={t} fire={fire} />;
      break;
    case 'potatoes':
      body = <Potatoes t={tt} />;
      break;
    case 'cabin':
      body = <Cabin />;
      break;
    case 'flag':
      body = <Flag variant={o.variant} t={t} />;
      break;
    case 'grave':
      body = <Grave text={o.text} />;
      break;
    case 'bottle':
      body = <Bottle />;
      break;
    case 'coin':
      body = <Coin text={o.text} t={tt} />;
      break;
    case 'fence':
      body = <Fence />;
      break;
    case 'island':
      body = <Island t={tt} />;
      break;
    case 'bicycle':
      body = <Bicycle variant={o.variant} t={tt} moving={(o.drift ?? 0) !== 0 || enter.startsWith('slide')} />;
      break;
    case 'rocket':
      body = <Rocket t={t} fire={fire} />;
      break;
    case 'church':
      body = <Church />;
      break;
    case 'palm':
      body = <Palm t={t} idx={idx} />;
      break;
    case 'glowcloud':
      body = <GlowCloud tt={local} />;
      break;
    case 'moon':
      body = <Moon />;
      break;
    case 'lander':
      body = <Lander t={t} fire={fire} us={o.variant === 'us'} />;
      break;
    case 'newspaper':
      body = o.variant === 'telegram' ? <Telegram text={o.text} /> : o.variant === 'order' ? <Telegram text={o.text} header="ORDERS" /> : o.variant === 'news' ? <Telegram text={o.text} header="NEWS" /> : o.variant?.startsWith('header:') ? <Telegram text={o.text} header={o.variant.slice(7)} /> : <Newspaper text={o.text} />;
      break;
    case 'planet':
      body = <Planet t={tt} />;
      break;
    case 'plane':
      body = <Plane t={t} />;
      break;
    case 'leaflets':
      body = <Leaflets tt={local} />;
      break;
    case 'bush':
      body = <Bush t={t} idx={idx} />;
      break;
    case 'books':
      body = <Books />;
      break;
    case 'letter':
      body = <Letter />;
      break;
    case 'submarine':
      body = <Submarine t={t} surfaced={o.variant === 'surfaced'} />;
      break;
    case 'destroyer':
      body = <Destroyer t={t} fire={fire} text={o.text} variant={o.variant} sinkAfter={o.sinkAfter} idx={idx + Math.round(sceneStart * 10) * 100} />;
      break;
    case 'depthcharge':
      body = <DepthCharge tt={local} burst={fire !== undefined ? Math.max(0.3, fire - appear) : 0.9} />;
      break;
    case 'torpedo':
      body = <Torpedo t={t} fire={fire} />;
      break;
    case 'thermometer':
      body = <Thermometer tt={local} text={o.text} />;
      break;
    case 'globe':
      body = <Globe t={t} fire={fire} />;
      break;
    case 'mushroom':
      body = <Mushroom tt={local} far={o.variant === 'far'} />;
      break;
    case 'train':
      body = <Train t={t} night={o.variant === 'night'} />;
      break;
    case 'rubble':
      body = <Rubble />;
      break;
    case 'ointment':
      body = <Ointment />;
      break;
    case 'parachute':
      body = <Parachute tt={local} />;
      break;
    case 'radio':
      body = <Radio t={t} on={o.variant === 'on' || (fire !== undefined && t >= fire)} dead={o.variant === 'dead'} />;
      break;
    case 'storybook':
      body = <Storybook t={t} text={o.text} dim={o.variant === 'dim'} />;
      break;
    case 'chains':
      body = <Chains t={t} />;
      break;
    case 'desk':
      body = <Desk t={t} />;
      break;
    case 'doves':
      body = <Doves tt={local} />;
      break;
    case 'wire':
      body = <Wire />;
      break;
    case 'trench':
      body = <Trench />;
      break;
    case 'boulder':
      body = <Boulder />;
      break;
    case 'sheep':
      body = <Sheep t={t} idx={idx} />;
      break;
    case 'burst':
      body = <Burst t={t} fire={fire} />;
      break;
    case 'flare':
      body = <Flare tt={local} />;
      break;
    case 'missileboat':
      body = <MissileBoat t={t} fire={fire} text={o.text} idx={idx} />;
      break;
    case 'missile':
      body = <MissileShape t={t} />;
      break;
    case 'oiltanks':
      body = <OilTanks t={t} fire={fire} />;
      break;
    case 'cargo':
      body = <Cargo t={t} fire={fire} />;
      break;
    case 'warnscreen':
      body = <WarnScreen t={t} fire={fire} text={o.text} off={o.variant === 'off'} />;
      break;
    case 'console':
      body = <Console t={t} alarm={o.variant === 'alarm'} />;
      break;
    case 'phone':
      body = <Phone t={t} fire={fire} lifted={o.variant === 'lifted'} />;
      break;
    case 'satellite':
      body = <Satellite t={t} fire={fire} />;
      break;
    case 'sunclouds':
      body = <SunClouds t={t} fire={fire} />;
      break;
    case 'radar':
      body = <Radar t={t} />;
      break;
    default:
      body = renderObject2(o, {t, tt, local, fire, idx});
      break;
    case 'smoke':
      body = (
        <g>
          {Array.from({length: 6}, (_, i) => (
            <circle key={i} cx={150 + (random(`sm${i}`) - 0.5) * 160} cy={240 - i * 34 - tt * 20} r={40 + i * 8} fill="#D9D6CC" opacity={0.6} />
          ))}
        </g>
      );
      break;
  }
  return (
    <svg
      width={w * scale}
      height={h * scale}
      viewBox={`0 0 ${w} ${h}`}
      style={{position: 'absolute', left: o.x - (w * scale) / 2 + dx, top: o.y - h * scale + dy, overflow: 'visible', transform: `rotate(${rot}deg)`, transformOrigin: 'bottom center'}}
    >
      <g transform={flip}>{body}</g>
    </svg>
  );
};


const HEAD = '"Lilita One", "Arial Black", sans-serif';

/** Big wall display of the Oko early-warning system. Before fire: green polar map, "STANDBY".
 *  From fireOnWord: flashes red with `text` (| = new line), e.g. "LAUNCH". variant 'off' = dark. Box 920 x 520. */
const WarnScreen: React.FC<{t: number; fire?: number; text?: string; off?: boolean}> = ({t, fire, text, off}) => {
  const lit = !off && fire !== undefined && t >= fire;
  const k = lit ? t - fire! : 0;
  const flash = lit ? (Math.sin(k * 7) > -0.3 ? 1 : 0.55) : 0;
  const lines = (text ?? 'LAUNCH').split('|');
  return (
    <g>
      {lit && <rect x={-60} y={-60} width={1040} height={640} rx={40} fill="#FF2A1A" opacity={0.18 * flash} />}
      <rect x={0} y={0} width={920} height={520} rx={22} fill="#2A2E30" {...S} strokeWidth={8} />
      <rect x={30} y={30} width={860} height={420} rx={12} fill={off ? '#101614' : '#0F2A1E'} stroke={INK} strokeWidth={5} />
      {!off && (
        <g opacity={lit ? 0.35 : 0.9} fill="none" stroke="#5FD38A" strokeWidth={3}>
          {/* polar map: rings + meridians + two land masses */}
          <circle cx={460} cy={240} r={180} />
          <circle cx={460} cy={240} r={110} opacity={0.6} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line key={i} x1={460} y1={240} x2={460 + Math.cos((i * Math.PI) / 3) * 200} y2={240 + Math.sin((i * Math.PI) / 3) * 200} opacity={0.5} />
          ))}
          <path d="M 300 330 Q 340 270 420 300 Q 430 360 380 400 Q 320 400 300 330 Z" fill="#1E5A3A" />
          <path d="M 500 90 Q 620 70 660 160 Q 640 220 560 200 Q 500 170 500 90 Z" fill="#1E5A3A" />
          <text x={340} y={430} fill="#5FD38A" stroke="none" fontFamily={HEAD} fontSize={22}>USA</text>
          <text x={590} y={70} fill="#5FD38A" stroke="none" fontFamily={HEAD} fontSize={22}>USSR</text>
          {/* scan line */}
          <line x1={30} x2={890} y1={30 + ((t * 120) % 420)} y2={30 + ((t * 120) % 420)} stroke="#9AF0B4" opacity={0.35} />
        </g>
      )}
      {!off && !lit && (
        <text x={460} y={480 - 60} textAnchor="middle" fill="#5FD38A" fontFamily={HEAD} fontSize={30} opacity={0.8}>OKO · STANDBY</text>
      )}
      {lit && (
        <g>
          <rect x={30} y={30} width={860} height={420} rx={12} fill="#D7261C" opacity={0.85 * flash} />
          {lines.map((l, i) => (
            <text key={i} x={460} y={240 + (i - (lines.length - 1) / 2) * 130 + 50} textAnchor="middle" fill="#FFF1D6" stroke={INK} strokeWidth={6} paintOrder="stroke"
              fontFamily={HEAD} fontSize={lines.length > 1 ? 120 : 170} opacity={flash}>{l}</text>
          ))}
        </g>
      )}
      {/* frame bolts */}
      {[[18, 18], [902, 18], [18, 502], [902, 502]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill="#5C6660" stroke={INK} strokeWidth={3} />)}
    </g>
  );
};

/** Operator's console: sloped panel with switches, blinking lights and two small round scopes. variant 'alarm' = lights go red. Box 760 x 330. */
const Console: React.FC<{t: number; alarm?: boolean}> = ({t, alarm}) => (
  <g>
    <path d="M 40 110 L 720 110 L 760 330 L 0 330 Z" fill="#6E7A70" {...S} />
    <path d="M 60 20 L 700 20 L 720 110 L 40 110 Z" fill="#8A968A" {...S} />
    {Array.from({length: 14}, (_, i) => {
      const on = Math.sin(t * (3 + (i % 4)) + i * 2.1) > 0;
      return <rect key={i} x={90 + i * 42} y={44} width={24} height={20} rx={4} fill={alarm ? (on ? '#FF4A3A' : '#6A1E1A') : on ? (i % 3 ? '#7BE08A' : '#F2C14E') : '#2C3A30'} stroke={INK} strokeWidth={3} />;
    })}
    {[180, 580].map((cx, i) => (
      <g key={i}>
        <circle cx={cx} cy={200} r={56} fill="#0F2A1E" stroke={INK} strokeWidth={6} />
        <line x1={cx} y1={200} x2={cx + Math.cos(t * 2 + i) * 50} y2={200 + Math.sin(t * 2 + i) * 50} stroke="#5FD38A" strokeWidth={4} />
      </g>
    ))}
    {Array.from({length: 6}, (_, i) => (
      <g key={i}>
        <rect x={290 + i * 34} y={170} width={18} height={44} rx={4} fill="#2A2E30" stroke={INK} strokeWidth={3} />
        <rect x={290 + i * 34} y={i % 2 ? 170 : 192} width={18} height={22} rx={4} fill="#E4DFD0" stroke={INK} strokeWidth={3} />
      </g>
    ))}
    <rect x={300} y={250} width={180} height={40} rx={8} fill={alarm ? '#D7261C' : '#3A3E48'} stroke={INK} strokeWidth={4} />
  </g>
);

/** Desk telephone (cream, rotary dial). From fireOnWord it rings (shakes, ring lines). variant 'lifted' = handset raised off the cradle. Box 240 x 200. */
const Phone: React.FC<{t: number; fire?: number; lifted?: boolean}> = ({t, fire, lifted}) => {
  const ring = !lifted && fire !== undefined && t >= fire && t - fire < 2.5;
  const sh = ring ? Math.sin(t * 60) * 4 : 0;
  return (
    <g transform={`translate(${sh} 0)`}>
      <path d="M 20 200 L 50 90 L 190 90 L 220 200 Z" fill="#E9DFC6" {...S} />
      <circle cx={120} cy={150} r={38} fill="#F6F0E0" stroke={INK} strokeWidth={5} />
      {Array.from({length: 8}, (_, i) => (
        <circle key={i} cx={120 + Math.cos(i * 0.75 - 1) * 26} cy={150 + Math.sin(i * 0.75 - 1) * 26} r={5} fill={INK} />
      ))}
      <g transform={lifted ? 'translate(60 -120) rotate(-28 120 60)' : ''}>
        <path d="M 10 70 Q 10 40 40 40 L 200 40 Q 230 40 230 70 L 230 90 L 190 90 L 180 70 L 60 70 L 50 90 L 10 90 Z" fill="#B8382E" {...S} />
      </g>
      {lifted && <path d="M 30 150 Q -20 80 60 20" fill="none" stroke={INK} strokeWidth={4} strokeDasharray="8 6" />}
      {ring &&
        [0, 1].map((i) => (
          <g key={i} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.8}>
            <line x1={i ? 250 : -10} y1={40} x2={i ? 290 : -50} y2={10} />
            <line x1={i ? 260 : -20} y1={80} x2={i ? 300 : -60} y2={80} />
          </g>
        ))}
    </g>
  );
};

/** Oko early-warning satellite: gold body, two solar wings, a telescope. From fireOnWord the lens glints. Box 560 x 320. */
const Satellite: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const g = fire !== undefined && t >= fire ? 0.6 + 0.4 * Math.sin((t - fire) * 9) : 0;
  return (
    <g transform={`rotate(${Math.sin(t * 0.6) * 3} 280 160)`}>
      {[20, 380].map((x, i) => (
        <g key={i}>
          <rect x={x} y={110} width={160} height={90} fill="#2F4F8A" {...S} strokeWidth={5} />
          {[1, 2, 3].map((k) => <line key={k} x1={x + k * 40} y1={110} x2={x + k * 40} y2={200} stroke="#8FB0E0" strokeWidth={3} />)}
          <line x1={x} y1={155} x2={x + 160} y2={155} stroke="#8FB0E0" strokeWidth={3} />
        </g>
      ))}
      <line x1={180} y1={155} x2={210} y2={155} stroke={INK} strokeWidth={6} />
      <line x1={350} y1={155} x2={380} y2={155} stroke={INK} strokeWidth={6} />
      <rect x={210} y={90} width={140} height={130} rx={10} fill="#D9A93C" {...S} />
      <path d="M 210 120 L 350 120 M 210 190 L 350 190" stroke="#A8802A" strokeWidth={4} />
      <rect x={250} y={220} width={60} height={60} fill="#5C6660" {...S} strokeWidth={5} />
      <ellipse cx={280} cy={286} rx={30} ry={10} fill={g ? '#FFF6C8' : '#1A2030'} stroke={INK} strokeWidth={4} />
      {g > 0 && <circle cx={280} cy={290} r={60 * g} fill="#FFF1A8" opacity={0.5 * g} />}
      <text x={280} y={168} textAnchor="middle" fontFamily={HEAD} fontSize={30} fill={INK}>OKO</text>
    </g>
  );
};

/** High-altitude cloud tops lit by a low sun; from fireOnWord bright glints flare on them like rocket plumes. Box 1080 x 420. */
const SunClouds: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const on = fire !== undefined && t >= fire;
  const pts = [[220, 150], [430, 110], [610, 170], [790, 120], [930, 180]];
  return (
    <g>
      {[0, 1, 2].map((r) => (
        <path key={r} d={`M -20 ${420 - r * 70} ${Array.from({length: 9}, (_, i) => `Q ${i * 140 + 50 + Math.sin(t * 0.5 + i + r) * 10} ${300 - r * 80 - (i % 2) * 50} ${i * 140 + 120} ${330 - r * 70}`).join(' ')} L 1100 ${420 - r * 70} Z`}
          fill={['#F3E4CF', '#FBEFDE', '#FFF8EC'][r]} {...S} strokeWidth={5} />
      ))}
      {on &&
        pts.map(([x, y], i) => {
          const k = Math.max(0, Math.min(1, (t - fire! - i * 0.18) * 3));
          const tw = 0.75 + 0.25 * Math.sin(t * 11 + i * 2);
          return (
            <g key={i} opacity={k}>
              <line x1={x} y1={y} x2={540 + (x - 540) * 0.08} y2={-420} stroke="#FFE27A" strokeWidth={10} opacity={0.55 * k} strokeLinecap="round" />
              <circle cx={x} cy={y} r={46 * tw} fill="#FFE27A" opacity={0.45} />
              <path d={`M ${x} ${y - 40 * tw} L ${x + 9} ${y - 9} L ${x + 40 * tw} ${y} L ${x + 9} ${y + 9} L ${x} ${y + 40 * tw} L ${x - 9} ${y + 9} L ${x - 40 * tw} ${y} L ${x - 9} ${y - 9} Z`} fill="#FFFBEA" stroke={INK} strokeWidth={3} />
            </g>
          );
        })}
    </g>
  );
};

/** Ground radar scope: green screen, range rings, rotating sweep with afterglow, and nothing on it. Box 440 x 440. */
const Radar: React.FC<{t: number}> = ({t}) => {
  const a = t * 2.4;
  return (
    <g>
      <rect x={0} y={0} width={440} height={440} rx={30} fill="#3A4440" {...S} />
      <circle cx={220} cy={220} r={180} fill="#0B2418" stroke={INK} strokeWidth={6} />
      {[60, 120, 180].map((r) => <circle key={r} cx={220} cy={220} r={r} fill="none" stroke="#2F8A55" strokeWidth={3} />)}
      <line x1={40} y1={220} x2={400} y2={220} stroke="#2F8A55" strokeWidth={2} />
      <line x1={220} y1={40} x2={220} y2={400} stroke="#2F8A55" strokeWidth={2} />
      {Array.from({length: 10}, (_, i) => {
        const b = a - i * 0.07;
        return <path key={i} d={`M 220 220 L ${220 + Math.cos(b) * 178} ${220 + Math.sin(b) * 178} A 178 178 0 0 0 ${220 + Math.cos(b - 0.07) * 178} ${220 + Math.sin(b - 0.07) * 178} Z`} fill="#5FF09A" opacity={0.5 * (1 - i / 10)} />;
      })}
      <line x1={220} y1={220} x2={220 + Math.cos(a) * 178} y2={220 + Math.sin(a) * 178} stroke="#C8FFD8" strokeWidth={5} />
    </g>
  );
};
