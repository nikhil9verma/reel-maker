import React from 'react';
import {random} from 'remotion';
import {INK, palette} from '../brand/theme';
import type {SceneObject} from '../lib/types';
import {renderObject4} from './Objects4';

/**
 * Set pieces added for the six-reel batch of 5 Dec 2026 (Violet Jessop, Wojtek, Dashrath Manjhi,
 * the 1518 dancing plague, the Emu War, Phineas Gage). Same brand rules as Objects.tsx: ink outline,
 * flat fill, one shadow tone, anchor at bottom centre of the local box.
 */

const S = {stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const HEAD = '"Lilita One", "Arial Black", sans-serif';
const TYPE = '"Special Elite", "Courier New", monospace';
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export const BOX3: Record<string, [number, number]> = {
  liner: [1000, 440],
  iceberg: [520, 560],
  mine: [220, 220],
  lewisgun: [440, 260],
  truck: [560, 320],
  wheat: [1080, 300],
  pond: [760, 180],
  ridge: [1080, 760],
  hut: [380, 320],
  goat: [180, 150],
  detour: [1000, 760],
  rainfall: [1080, 1400],
  stage: [760, 240],
  chapel: [420, 520],
  redshoes: [260, 130],
  cart: [640, 340],
  blasthole: [640, 360],
  rod: [80, 760],
  skull: [340, 460],
  brainmap: [640, 640],
  badge: [440, 440],
  abbey: [1080, 640],
  crates: [340, 220],
  zoo: [1000, 520],
  idcard: [620, 400],
  medievalhouses: [1080, 900],
  rails: [1080, 260],
  shellburst: [400, 400],
  toothbrush: [320, 120],
  baby: [200, 160],
};

/* ---------------- Violet Jessop ---------------- */

/** Olympic-class four-funnel liner, side view. variant: olympic (day) | titanic (night, lit portholes)
 *  | britannic (white hospital ship, green band, red crosses) | carpathia (one funnel) | troop (grey, one funnel).
 *  fireOnWord = hit (list + sparks); sinkAfter s later it slides under. text = hull name. Box 1000 x 440. */
const Liner: React.FC<{t: number; fire?: number; sinkAfter?: number; variant?: string; text?: string; idx: number}> = ({t, fire, sinkAfter, variant = 'olympic', text, idx}) => {
  const hit = fire !== undefined && t >= fire;
  const k = hit ? t - fire! : 0;
  const sink = sinkAfter !== undefined && k > sinkAfter ? clamp((k - sinkAfter) / 4) : 0;
  const tilt = hit ? clamp(k / 2) * 4 + sink * 14 : 0;
  const hosp = variant === 'britannic';
  const night = variant === 'titanic';
  const one = variant === 'carpathia' || variant === 'troop';
  const hull = hosp ? '#F4F1EA' : variant === 'troop' ? '#6E747A' : '#22252C';
  const upper = hosp ? '#F4F1EA' : '#EDE4CC';
  const funnel = variant === 'carpathia' ? '#C8643A' : variant === 'troop' ? '#55595E' : '#D9A441';
  const funnels = one ? [500] : [330, 450, 570, 690];
  const id = `liner-${idx}`;
  return (
    <g>
      <defs>
        <clipPath id={id}><rect x={-300} y={-600} width={1600} height={980} /></clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(0 ${sink * 520}) rotate(${tilt} 300 380)`}>
          {/* smoke */}
          {!hit && funnels.slice(0, one ? 1 : 3).map((x, i) => (
            <g key={x} opacity={0.6}>
              {[0, 1, 2].map((j) => (
                <circle key={j} cx={x - 20 - j * 50 - ((t * 30 + i * 13) % 50)} cy={70 - j * 26} r={22 + j * 9} fill={night ? '#3A3E52' : '#D9D6CC'} />
              ))}
            </g>
          ))}
          {/* funnels */}
          {funnels.map((x) => (
            <g key={x}>
              <path d={`M ${x - 26} 210 L ${x - 20} 90 L ${x + 24} 90 L ${x + 30} 210 Z`} fill={funnel} {...S} strokeWidth={5} />
              <rect x={x - 22} y={88} width={48} height={22} fill={INK} />
            </g>
          ))}
          {/* masts */}
          <path d="M 170 260 L 180 60 M 830 260 L 820 60" stroke={INK} strokeWidth={6} />
          <path d="M 180 70 L 820 70" stroke={INK} strokeWidth={2} opacity={0.5} />
          {/* superstructure */}
          <path d="M 220 210 L 800 210 L 800 270 L 220 270 Z" fill={upper} {...S} strokeWidth={5} />
          <path d="M 260 170 L 760 170 L 760 210 L 260 210 Z" fill={upper} {...S} strokeWidth={5} />
          {Array.from({length: 22}, (_, i) => (
            <rect key={i} x={240 + i * 25} y={228} width={12} height={14} rx={3} fill={night ? '#FFD27A' : '#7FA7C9'} stroke={INK} strokeWidth={2} />
          ))}
          {/* hull */}
          <path d="M 40 270 L 960 270 L 900 400 L 110 400 Z" fill={hull} {...S} />
          {hosp && <path d="M 60 315 L 945 315" stroke="#2F8A4E" strokeWidth={16} />}
          {!hosp && <path d="M 92 365 L 925 365" stroke="#A8322A" strokeWidth={14} opacity={0.9} />}
          {Array.from({length: 30}, (_, i) => (
            <circle key={i} cx={110 + i * 27} cy={292} r={5} fill={night ? '#FFD27A' : hosp ? '#5A6E7A' : '#C9C3B4'} />
          ))}
          {hosp && [240, 520, 780].map((x) => (
            <g key={x}>
              <rect x={x - 12} y={322} width={24} height={60} fill="#C8323A" />
              <rect x={x - 30} y={340} width={60} height={24} fill="#C8323A" />
            </g>
          ))}
          {text && <text x={130} y={hosp ? 300 : 352} fontFamily={HEAD} fontSize={30} fill={hosp ? INK : '#EDE4CC'}>{text}</text>}
          {/* hit sparks / breach */}
          {hit && k < 2.5 && (
            <g transform={`translate(${variant === 'britannic' ? 230 : 160} 330)`} opacity={1 - k / 2.5}>
              {Array.from({length: 10}, (_, i) => {
                const a = (i / 10) * Math.PI * 2;
                const r = 30 + k * 120;
                return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r * 0.6} r={9 - k * 3} fill={i % 2 ? '#FFD27A' : '#F2F2F2'} />;
              })}
            </g>
          )}
          {hit && <path d="M 150 300 l 20 30 l -14 24 l 24 34" fill="none" stroke="#FF7A2A" strokeWidth={6} />}
        </g>
      </g>
      {/* waterline foam */}
      <path d={`M 20 400 ${Array.from({length: 12}, (_, i) => `q 40 ${-14 + Math.sin(t * 3 + i) * 4} 80 0`).join(' ')}`} fill="none" stroke="#F4F1EA" strokeWidth={8} opacity={0.8} />
    </g>
  );
};

/** Iceberg with a big hidden underwater mass (darker). Box 520 x 560. */
const Iceberg: React.FC<{t: number}> = ({t}) => (
  <g transform={`translate(0 ${Math.sin(t * 1.2) * 4})`}>
    <path d="M 40 330 L 120 560 L 420 560 L 500 330 Z" fill="#6E9CC0" opacity={0.45} />
    <path d="M 30 330 L 110 160 L 180 210 L 260 40 L 330 170 L 400 120 L 490 330 Z" fill="#EAF6FB" {...S} />
    <path d="M 260 40 L 290 330 M 180 210 L 160 330 M 400 120 L 380 330" stroke="#A8CBE0" strokeWidth={8} />
    <path d="M 10 330 H 510" stroke="#F4F1EA" strokeWidth={8} />
  </g>
);

/** Spiked naval mine bobbing in the water; from fireOnWord a white-orange blast. Box 220 x 220. */
const Mine: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire !== undefined && t >= fire ? t - fire : -1;
  if (k > 0.25)
    return (
      <g opacity={clamp(1.6 - k)}>
        {Array.from({length: 12}, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <path key={i} d={`M 110 110 L ${110 + Math.cos(a) * (90 + k * 160)} ${110 + Math.sin(a) * (90 + k * 160)}`} stroke={i % 2 ? '#FFD27A' : '#FF7A2A'} strokeWidth={18} strokeLinecap="round" />;
        })}
        <circle cx={110} cy={110} r={70 + k * 60} fill="#FFF1C2" opacity={0.8} />
      </g>
    );
  return (
    <g transform={`translate(0 ${Math.sin(t * 2) * 6})`}>
      {Array.from({length: 8}, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <path key={i} d={`M ${110 + Math.cos(a) * 60} ${110 + Math.sin(a) * 60} L ${110 + Math.cos(a) * 92} ${110 + Math.sin(a) * 92}`} stroke={INK} strokeWidth={12} strokeLinecap="round" />;
      })}
      <circle cx={110} cy={110} r={64} fill="#3A3E44" {...S} />
      <circle cx={88} cy={88} r={14} fill="#6E747A" />
    </g>
  );
};

/** Big wooden toothbrush, for the punchline. Box 320 x 120. */
const Toothbrush: React.FC<{t: number}> = ({t}) => (
  <g transform={`rotate(${Math.sin(t * 3) * 4} 160 60)`}>
    <rect x={20} y={50} width={220} height={28} rx={14} fill="#C9A77C" {...S} strokeWidth={5} />
    <rect x={230} y={46} width={80} height={34} rx={8} fill="#EDE4CC" {...S} strokeWidth={5} />
    {Array.from({length: 7}, (_, i) => (
      <rect key={i} x={236 + i * 10} y={18} width={7} height={30} fill="#F4F1EA" stroke={INK} strokeWidth={2.5} />
    ))}
    {t % 1.4 < 0.7 && <path d="M 300 10 l 10 -10 M 312 22 l 14 -4" stroke={palette.gold} strokeWidth={5} strokeLinecap="round" />}
  </g>
);

/** Swaddled baby (bundle) for a lap. Box 200 x 160. */
const Baby: React.FC<{t: number}> = ({t}) => (
  <g transform={`rotate(${Math.sin(t * 2) * 2} 100 120)`}>
    <ellipse cx={100} cy={110} rx={90} ry={46} fill="#EDE4CC" {...S} />
    <path d="M 30 100 Q 100 140 170 96" fill="none" stroke="#C9C3B4" strokeWidth={5} />
    <circle cx={50} cy={84} r={34} fill="#F2CBA8" {...S} strokeWidth={5} />
    <path d="M 36 82 q 6 -5 12 0 M 54 80 q 6 -5 12 0" fill="none" stroke={INK} strokeWidth={4} />
    <path d="M 42 98 q 8 6 16 0" fill="none" stroke={INK} strokeWidth={4} />
    <path d="M 22 66 Q 50 34 84 70 Q 54 60 22 66 Z" fill="#EDE4CC" {...S} strokeWidth={5} />
  </g>
);

/* ---------------- Emu War ---------------- */

/** Lewis machine gun on a bipod/tripod. From fireOnWord muzzle flashes and ejected cases; variant 'jammed'
 *  = smoke puff and a red "?" from fireOnWord instead. Box 440 x 260. */
const LewisGun: React.FC<{t: number; fire?: number; jammed?: boolean}> = ({t, fire, jammed}) => {
  const k = fire !== undefined && t >= fire ? t - fire : -1;
  const firing = k >= 0 && !(jammed && k > 0.5);
  const flash = firing && Math.floor(t * 16) % 2 === 0;
  return (
    <g transform={firing ? `translate(${Math.sin(t * 60) * 3} 0)` : ''}>
      <path d="M 150 170 L 90 255 M 170 170 L 230 255 M 160 170 L 160 255" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <rect x={60} y={120} width={300} height={42} rx={14} fill="#4A4E44" {...S} />
      <rect x={100} y={108} width={160} height={66} rx={20} fill="#3A3E34" {...S} strokeWidth={5} />
      {Array.from({length: 7}, (_, i) => <path key={i} d={`M ${110 + i * 22} 112 V 170`} stroke="#5E6456" strokeWidth={6} />)}
      <ellipse cx={190} cy={96} rx={70} ry={18} fill="#2A2E26" {...S} strokeWidth={5} />
      <rect x={360} y={132} width={70} height={16} rx={6} fill="#2A2E26" {...S} strokeWidth={4} />
      <path d="M 60 140 L 10 170 L 20 190 L 70 160 Z" fill="#7A5A3A" {...S} strokeWidth={5} />
      {flash && <path d="M 430 140 l 40 -24 l -14 24 l 44 0 l -44 8 l 18 22 Z" fill="#FFD27A" stroke="#FF7A2A" strokeWidth={4} />}
      {firing && Array.from({length: 3}, (_, i) => {
        const p = (t * 3 + i / 3) % 1;
        return <rect key={i} x={200 + p * 40} y={170 + p * 80 - Math.sin(p * 3) * 50} width={8} height={16} rx={2} fill={palette.gold} stroke={INK} strokeWidth={2} />;
      })}
      {jammed && k > 0.5 && (
        <g>
          {[0, 1, 2].map((i) => <circle key={i} cx={300 + i * 20} cy={100 - i * 30 - ((k * 20) % 30)} r={18 + i * 6} fill="#D9D6CC" opacity={0.7} />)}
          <text x={380} y={80} fontFamily={HEAD} fontSize={90} fill={palette.stampRed} stroke={INK} strokeWidth={4}>?</text>
        </g>
      )}
    </g>
  );
};

/** 1930s flatbed truck with a gun on the back; wheels spin, body bounces. Box 560 x 320. */
const Truck: React.FC<{t: number}> = ({t}) => {
  const b = Math.abs(Math.sin(t * 14)) * 8;
  return (
    <g>
      <g transform={`translate(0 ${-b})`}>
        <rect x={40} y={150} width={300} height={70} fill="#7A5A3A" {...S} />
        <path d="M 340 220 L 340 110 L 430 110 L 470 160 L 520 170 L 520 220 Z" fill="#3F6B4A" {...S} />
        <rect x={360} y={124} width={56} height={40} rx={6} fill="#BFE3F0" stroke={INK} strokeWidth={4} />
        <rect x={150} y={96} width={170} height={28} rx={10} fill="#3A3E34" {...S} strokeWidth={5} />
        <path d="M 200 124 L 190 150 M 260 124 L 270 150" stroke={INK} strokeWidth={8} />
      </g>
      {[110, 440].map((x) => (
        <g key={x} transform={`rotate(${t * 720} ${x} 250)`}>
          <circle cx={x} cy={250} r={52} fill="#2A2420" {...S} />
          <circle cx={x} cy={250} r={20} fill="#C9C3B4" stroke={INK} strokeWidth={4} />
          <path d={`M ${x - 40} 250 H ${x + 40} M ${x} 210 V 290`} stroke="#6E747A" strokeWidth={5} />
        </g>
      ))}
      {Array.from({length: 5}, (_, i) => (
        <circle key={i} cx={20 - i * 30 - ((t * 200) % 30)} cy={280 - i * 12} r={20 + i * 6} fill="#D9B07A" opacity={0.6 - i * 0.1} />
      ))}
    </g>
  );
};

/** Golden wheat strip that sways; variant 'eaten' leaves gaps and flattened stalks. Box 1080 x 300. */
const Wheat: React.FC<{t: number; eaten?: boolean}> = ({t, eaten}) => (
  <g>
    <rect x={0} y={200} width={1080} height={100} fill="#B8863A" />
    {Array.from({length: 54}, (_, i) => {
      const x = i * 20 + (random(`wh${i}`) - 0.5) * 10;
      const gone = eaten && random(`we${i}`) < 0.55;
      const h = 150 + random(`wy${i}`) * 60;
      const sway = Math.sin(t * 2 + i * 0.4) * 8;
      if (gone) return <path key={i} d={`M ${x} 290 l 24 -8`} stroke="#9A7A3A" strokeWidth={5} />;
      return (
        <g key={i}>
          <path d={`M ${x} 300 Q ${x + sway / 2} ${300 - h / 2} ${x + sway} ${300 - h}`} fill="none" stroke="#A8823A" strokeWidth={4} />
          <ellipse cx={x + sway} cy={300 - h} rx={7} ry={20} fill="#E8C060" stroke={INK} strokeWidth={2.5} transform={`rotate(${sway} ${x + sway} ${300 - h})`} />
        </g>
      );
    })}
  </g>
);

/** Farm dam / water hole. Box 760 x 180. */
const Pond: React.FC<{t: number}> = ({t}) => (
  <g>
    <ellipse cx={380} cy={110} rx={370} ry={66} fill="#B08A5A" {...S} />
    <ellipse cx={380} cy={110} rx={320} ry={48} fill="#6FA6C2" stroke={INK} strokeWidth={4} />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${200 + i * 140 + Math.sin(t + i) * 10} ${100 + i * 8} q 20 -8 40 0`} stroke="#EAF6FB" strokeWidth={5} fill="none" />)}
  </g>
);

/* ---------------- Dashrath Manjhi ---------------- */

/** Rocky quartzite ridge across the frame. variant: 'whole' | 'cut' (a narrow notch half way) | 'road' (full
 *  110 m gap with a road through). From fireOnWord the rock cracks and the two halves part. Box 1080 x 760. */
const Ridge: React.FC<{t: number; fire?: number; variant?: string}> = ({t, fire, variant = 'whole'}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 1.4) : 0;
  const open = variant === 'road' ? 1 : k;
  const notch = variant === 'cut' ? 1 : 0;
  const gap = open * 150;
  const rock = (side: -1 | 1) => (
    <g transform={`translate(${side * gap} 0)`}>
      <path
        d={side < 0 ? 'M -40 760 L -40 330 L 80 210 L 190 250 L 300 90 L 420 160 L 530 120 L 540 760 Z' : 'M 540 760 L 540 120 L 640 60 L 760 180 L 880 130 L 980 260 L 1120 220 L 1120 760 Z'}
        fill="#B5714A"
        {...S}
      />
      <path d={side < 0 ? 'M 90 300 L 150 380 M 300 140 L 260 300 L 330 420 M 420 220 L 470 360' : 'M 640 120 L 620 300 L 680 420 M 880 200 L 840 360 M 760 260 L 800 380'} fill="none" stroke="#8A4E32" strokeWidth={8} />
      <path d={side < 0 ? 'M -40 520 Q 250 470 540 540 L 540 760 L -40 760 Z' : 'M 540 540 Q 830 470 1120 520 L 1120 760 L 540 760 Z'} fill="#9A5A3A" opacity={0.6} />
    </g>
  );
  return (
    <g>
      {open > 0 && <path d={`M ${540 - gap} 760 L ${540 - gap * 0.7} 420 L ${540 + gap * 0.7} 420 L ${540 + gap} 760 Z`} fill="#D9B07A" />}
      {rock(-1)}
      {rock(1)}
      {gap === 0 && <path d="M 532 128 L 548 128 L 548 754 L 532 754 Z" fill="#B5714A" />}
      {gap === 0 && <path d="M 532 520 L 548 520 L 548 754 L 532 754 Z" fill="#9A5A3A" opacity={0.6} />}
      {notch > 0 && open === 0 && (
        <g>
          <path d="M 490 104 L 516 754 L 566 754 L 592 96 Z" fill="#6E3A22" {...S} strokeWidth={5} />
          <path d="M 520 754 L 530 300 L 552 300 L 562 754 Z" fill="#C9A77C" opacity={0.7} />
          {[0, 1, 2].map((i) => <rect key={i} x={470 + i * 50} y={720 - (i % 2) * 14} width={26} height={20} fill="#8A4E32" stroke={INK} strokeWidth={3} />)}
        </g>
      )}
      {k > 0 && k < 1 && Array.from({length: 8}, (_, i) => (
        <rect key={i} x={540 + (random(`rb${i}`) - 0.5) * 200} y={300 + k * 300 + random(`rc${i}`) * 100} width={18} height={14} fill="#8A4E32" stroke={INK} strokeWidth={3} />
      ))}
      {fire !== undefined && t >= fire && k < 0.15 && <path d="M 540 80 L 520 200 L 556 300 L 524 420 L 548 520" fill="none" stroke="#FFF1C2" strokeWidth={10} />}
      {variant === 'road' && <path d="M 455 760 L 500 430 L 580 430 L 625 760 Z" fill="#C9A77C" stroke={INK} strokeWidth={4} />}
    </g>
  );
};

/** Mud hut with a thatched roof. Box 380 x 320. */
const Hut: React.FC = () => (
  <g>
    <rect x={50} y={140} width={280} height={170} fill="#C9935E" {...S} />
    <rect x={160} y={200} width={64} height={110} rx={30} fill="#5A3E2A" {...S} strokeWidth={5} />
    <path d="M 20 160 L 190 30 L 360 160 Z" fill="#D9B060" {...S} />
    {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${50 + i * 35} 160 L ${110 + i * 18} 70`} stroke="#A8823A" strokeWidth={4} />)}
    <path d="M 0 310 H 380" stroke={INK} strokeWidth={6} />
  </g>
);

/** Small goat. Box 180 x 150. */
const Goat: React.FC<{t: number; idx: number}> = ({t, idx}) => (
  <g transform={`translate(0 ${Math.abs(Math.sin(t * 3 + idx)) * -3})`}>
    {[50, 70, 120, 140].map((x) => <rect key={x} x={x} y={100} width={10} height={44} fill="#6E5A44" stroke={INK} strokeWidth={3} />)}
    <ellipse cx={95} cy={92} rx={65} ry={34} fill="#EDE4CC" {...S} strokeWidth={5} />
    <ellipse cx={160} cy={58} rx={22} ry={18} fill="#EDE4CC" {...S} strokeWidth={5} />
    <path d="M 152 40 q -8 -24 8 -32 M 166 40 q 4 -26 18 -26" fill="none" stroke="#6E5A44" strokeWidth={6} />
    <circle cx={166} cy={56} r={3.5} fill={INK} />
    <path d="M 172 74 l -2 14" stroke="#C9C3B4" strokeWidth={6} />
    <path d="M 30 80 l -14 -12" stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </g>
);

/** Two routes from VILLAGE to TOWN: the long road around the ridge (red, drawn first) and, with
 *  variant 'short', the straight path through it (green, drawn from fireOnWord). text = "long|short" labels. Box 1000 x 760. */
const Detour: React.FC<{t: number; tt: number; fire?: number; variant?: string; text?: string}> = ({t, tt, fire, variant, text}) => {
  const [longL, shortL] = (text ?? '55 KM|15 KM').split('|');
  const longK = clamp(tt / 1.8);
  const shortK = variant === 'short' && fire !== undefined && t >= fire ? clamp((t - fire) / 1.2) : 0;
  const longPath = 'M 140 520 C 140 120, 860 120, 860 520';
  return (
    <g>
      <rect x={0} y={0} width={1000} height={760} rx={30} fill="#F2E3C4" {...S} />
      {/* ridge */}
      <path d="M 300 760 L 360 400 L 420 470 L 480 330 L 540 420 L 600 360 L 700 760 Z" fill="#B5714A" {...S} strokeWidth={5} />
      <path d={longPath} fill="none" stroke="#C8323A" strokeWidth={14} strokeDasharray="1400" strokeDashoffset={1400 * (1 - longK)} strokeLinecap="round" />
      {shortK > 0 && <path d="M 140 520 L 860 520" fill="none" stroke="#2F8A4E" strokeWidth={16} strokeDasharray="720" strokeDashoffset={720 * (1 - shortK)} strokeLinecap="round" />}
      {[[140, 'VILLAGE'], [860, 'TOWN']].map(([x, l]) => (
        <g key={l as string}>
          <circle cx={x as number} cy={520} r={26} fill={palette.gold} {...S} strokeWidth={5} />
          <text x={x as number} y={600} textAnchor="middle" fontFamily={HEAD} fontSize={44} fill={INK}>{l}</text>
        </g>
      ))}
      {longK > 0.6 && <text x={500} y={150} textAnchor="middle" fontFamily={HEAD} fontSize={64} fill="#C8323A" stroke={INK} strokeWidth={2}>{longL}</text>}
      {shortK > 0.5 && <text x={500} y={680} textAnchor="middle" fontFamily={HEAD} fontSize={64} fill="#2F8A4E" stroke={INK} strokeWidth={2}>{shortL}</text>}
    </g>
  );
};

/** Slanting monsoon rain over the whole frame. Box 1080 x 1400. */
const Rainfall: React.FC<{t: number}> = ({t}) => (
  <g opacity={0.7}>
    {Array.from({length: 90}, (_, i) => {
      const x = (random(`rx${i}`) * 1300 - 100 + t * 200) % 1300 - 100;
      const y = (random(`ry${i}`) * 1400 + t * 1400) % 1400;
      return <path key={i} d={`M ${x} ${y} l -18 60`} stroke="#BFE3F0" strokeWidth={4} strokeLinecap="round" />;
    })}
  </g>
);

/* ---------------- Dancing plague ---------------- */

/** Wooden dance platform with bunting. Box 760 x 240. */
const Stage: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={20} y={110} width={720} height={40} fill="#A8754A" {...S} />
    {[60, 240, 520, 700].map((x) => <rect key={x} x={x - 14} y={150} width={28} height={90} fill="#7A5A3A" {...S} strokeWidth={5} />)}
    {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${20 + i * 80} 130 H ${100 + i * 80}`} stroke="#7A5A3A" strokeWidth={3} />)}
    <path d={`M 20 20 Q 380 ${70 + Math.sin(t * 2) * 6} 740 20`} fill="none" stroke={INK} strokeWidth={4} />
    {Array.from({length: 10}, (_, i) => {
      const x = 60 + i * 68;
      const y = 26 + Math.sin((i / 9) * Math.PI) * 44 + Math.sin(t * 2) * 5 * Math.sin((i / 9) * Math.PI);
      return <path key={i} d={`M ${x - 18} ${y} L ${x + 18} ${y} L ${x} ${y + 34} Z`} fill={[palette.stampRed, palette.gold, '#2F6B45'][i % 3]} stroke={INK} strokeWidth={3} />;
    })}
  </g>
);

/** Small hillside chapel of Saint Vitus, candles glowing. Box 420 x 520. */
const Chapel: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d="M 0 520 Q 210 380 420 520 Z" fill="#7A9A5A" {...S} />
    <rect x={90} y={250} width={240} height={220} fill="#E2C890" {...S} />
    <path d="M 70 260 L 210 140 L 350 260 Z" fill="#A8322A" {...S} />
    <rect x={190} y={60} width={40} height={100} fill="#E2C890" {...S} strokeWidth={5} />
    <path d="M 210 20 V 70 M 192 38 H 228" stroke={INK} strokeWidth={8} />
    <path d="M 175 470 V 380 Q 210 340 245 380 V 470 Z" fill="#3A2A1A" {...S} strokeWidth={5} />
    <circle cx={210} cy={420} r={26 + Math.sin(t * 6) * 3} fill="#FFD27A" opacity={0.6} />
    <text x={210} y={300} textAnchor="middle" fontFamily={HEAD} fontSize={28} fill={INK}>ST. VITUS</text>
  </g>
);

/** Pair of red shoes with crosses painted on. Box 260 x 130. */
const RedShoes: React.FC = () => (
  <g>
    {[0, 1].map((i) => (
      <g key={i} transform={`translate(${i * 120} ${i * 10})`}>
        <path d="M 10 100 Q 10 50 50 50 L 80 50 Q 120 60 120 100 Z" fill="#C8323A" {...S} strokeWidth={5} />
        <path d="M 60 62 V 90 M 48 74 H 72" stroke={palette.gold} strokeWidth={5} />
      </g>
    ))}
  </g>
);

/** Ox cart (two-wheeled, plank bed). Wheels turn while it drifts. Box 640 x 340. */
const Cart: React.FC<{t: number}> = ({t}) => (
  <g>
    {/* ox */}
    <g transform={`translate(0 ${Math.abs(Math.sin(t * 5)) * -4})`}>
      {[60, 90, 170, 200].map((x, i) => <rect key={x} x={x} y={240} width={20} height={80} fill="#6B4A2E" stroke={INK} strokeWidth={4} transform={`rotate(${Math.sin(t * 5 + i) * 6} ${x + 10} 240)`} />)}
      <ellipse cx={135} cy={220} rx={110} ry={60} fill="#8A6A4A" {...S} />
      <ellipse cx={30} cy={190} rx={46} ry={38} fill="#8A6A4A" {...S} />
      <path d="M 10 160 q -30 -30 -10 -50 M 50 160 q 30 -30 10 -50" fill="none" stroke="#EDE4CC" strokeWidth={10} strokeLinecap="round" />
      <circle cx={20} cy={186} r={5} fill={INK} />
      <ellipse cx={4} cy={206} rx={16} ry={12} fill="#C9A77C" stroke={INK} strokeWidth={4} />
    </g>
    <path d="M 220 200 L 330 230" stroke="#6B4A2E" strokeWidth={14} />
    <path d="M 300 160 L 620 160 L 600 240 L 320 240 Z" fill="#A8754A" {...S} />
    {Array.from({length: 4}, (_, i) => <path key={i} d={`M ${320 + i * 75} 165 V 236`} stroke="#7A5A3A" strokeWidth={4} />)}
    <g transform={`rotate(${t * 180} 460 270)`}>
      <circle cx={460} cy={270} r={62} fill="#7A5A3A" {...S} />
      {[0, 45, 90, 135].map((a) => <path key={a} d="M 400 270 H 520" stroke={INK} strokeWidth={6} transform={`rotate(${a} 460 270)`} />)}
      <circle cx={460} cy={270} r={14} fill="#3A2A1A" />
    </g>
  </g>
);

/** Half-timbered Strasbourg houses with the cathedral's single spire behind. Box 1080 x 900. */
const MedievalHouses: React.FC<{t: number; night?: boolean}> = ({night}) => {
  const houses = [[0, 300, '#E9C9A0'], [280, 240, '#D9A07A'], [540, 290, '#EDE0C0'], [840, 260, '#E2B08A']] as const;
  return (
    <g>
      {/* cathedral spire */}
      <g fill={night ? '#6A4A5A' : '#C98A7A'} {...S} strokeWidth={5}>
        <rect x={470} y={160} width={140} height={600} />
        <path d="M 490 160 L 540 0 L 590 160 Z" />
        {Array.from({length: 6}, (_, i) => <rect key={i} x={500} y={200 + i * 90} width={80} height={50} rx={30} fill={night ? '#3A2A3A' : '#8A5A5A'} strokeWidth={3} />)}
      </g>
      {houses.map(([x, w, c], i) => (
        <g key={i}>
          <rect x={x} y={420} width={w} height={480} fill={night ? '#7A6A6A' : c} {...S} />
          <path d={`M ${x - 10} 430 L ${x + w / 2} ${250 + (i % 2) * 40} L ${x + w + 10} 430 Z`} fill={night ? '#4A2A2A' : '#A8483A'} {...S} />
          {/* timber frame */}
          <path d={`M ${x} 560 H ${x + w} M ${x} 700 H ${x + w} M ${x + w / 3} 420 V 900 M ${x + (2 * w) / 3} 420 V 900 M ${x} 420 L ${x + w / 3} 560 M ${x + w} 420 L ${x + (2 * w) / 3} 560 M ${x} 700 L ${x + w / 3} 560`} stroke="#5A3A2A" strokeWidth={10} fill="none" />
          {[0, 1].map((r) => [0, 1, 2].map((cIdx) => (
            <rect key={`${r}${cIdx}`} x={x + 18 + (cIdx * w) / 3} y={600 + r * 140 - 140} width={w / 3 - 36} height={60} fill={night ? '#FFD27A' : '#7FA7C9'} stroke={INK} strokeWidth={4} opacity={night && (r + cIdx + i) % 2 ? 0.4 : 1} />
          )))}
        </g>
      ))}
    </g>
  );
};

/* ---------------- Phineas Gage ---------------- */

/** Rock face with a drilled hole; from fireOnWord a blast flash and flying rock. Box 640 x 360. */
const BlastHole: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire !== undefined && t >= fire ? t - fire : -1;
  return (
    <g>
      <path d="M 0 360 L 40 120 L 180 60 L 360 90 L 520 40 L 640 150 L 640 360 Z" fill="#8A8A86" {...S} />
      <path d="M 120 200 L 200 260 M 420 140 L 470 230 M 520 120 L 580 200" stroke="#6E6E6A" strokeWidth={8} />
      <ellipse cx={320} cy={110} rx={26} ry={10} fill={INK} />
      {k >= 0 && k < 1.6 && (
        <g opacity={1 - k / 1.6}>
          <circle cx={320} cy={100} r={60 + k * 260} fill="#FFF1C2" opacity={0.7} />
          {Array.from({length: 10}, (_, i) => {
            const a = -Math.PI * (0.1 + 0.8 * (i / 9));
            return <rect key={i} x={320 + Math.cos(a) * k * 400} y={100 + Math.sin(a) * k * 400 + k * k * 200} width={20} height={16} fill="#6E6E6A" stroke={INK} strokeWidth={3} />;
          })}
        </g>
      )}
    </g>
  );
};

/** The tamping iron: 1.1 m, pointed at one end. Spins if variant 'flying'. Box 80 x 760. */
const Rod: React.FC<{t: number; flying?: boolean}> = ({t, flying}) => (
  <g transform={flying ? `rotate(${t * 90} 40 380)` : ''}>
    <path d="M 26 740 L 26 60 L 40 0 L 54 60 L 54 740 Z" fill="#6E747A" {...S} />
    <path d="M 34 700 V 80" stroke="#B8BCC0" strokeWidth={5} />
  </g>
);

/** Museum display: skull with the exit hole on top and the rod beside it, on a plinth. Box 340 x 460. */
const Skull: React.FC = () => (
  <g>
    <rect x={20} y={380} width={300} height={80} fill="#5A3E2A" {...S} />
    <text x={170} y={432} textAnchor="middle" fontFamily={TYPE} fontSize={26} fill="#EDE4CC">P. GAGE</text>
    <path d="M 90 380 L 90 320 Q 40 300 50 220 Q 60 120 170 116 Q 280 120 290 220 Q 300 300 250 320 L 250 380 Z" fill="#EDE4CC" {...S} />
    <ellipse cx={130} cy={250} rx={30} ry={34} fill={INK} />
    <ellipse cx={210} cy={250} rx={30} ry={34} fill={INK} />
    <path d="M 170 280 l -12 26 h 24 Z" fill={INK} />
    {[120, 145, 170, 195, 220].map((x) => <rect key={x} x={x - 9} y={330} width={18} height={30} fill="#F4F1EA" stroke={INK} strokeWidth={3} />)}
    <ellipse cx={150} cy={140} rx={22} ry={12} fill="#3A2A1A" />
    <path d="M 150 130 L 168 150 M 140 132 L 128 150" stroke="#9A8A6A" strokeWidth={4} />
  </g>
);

/** Head silhouette with the frontal lobe glowing (from fireOnWord) and the rod's path. Box 640 x 640. */
const BrainMap: React.FC<{t: number; fire?: number; text?: string}> = ({t, fire, text}) => {
  const lit = fire !== undefined && t >= fire;
  const pulse = lit ? 0.6 + 0.3 * Math.sin(t * 5) : 0;
  return (
    <g>
      <path d="M 200 620 L 200 520 Q 90 470 100 330 Q 110 120 320 90 Q 540 80 560 300 Q 570 380 520 420 L 560 470 L 510 500 L 520 560 L 440 580 L 440 620 Z" fill="#E8C29A" {...S} />
      <path d="M 140 300 Q 150 150 320 130 Q 500 120 520 300 Q 500 380 330 380 Q 150 380 140 300 Z" fill="#E8A0A8" stroke={INK} strokeWidth={5} />
      <path d="M 320 140 Q 330 260 320 375 M 220 200 q 30 30 0 70 M 420 200 q -30 40 10 80" fill="none" stroke="#B86A78" strokeWidth={5} />
      {lit && <path d="M 330 140 Q 500 130 520 300 Q 500 370 400 378 Q 410 250 330 140 Z" fill="#FFD27A" opacity={pulse} />}
      <path d="M 470 520 L 420 80" stroke="#6E747A" strokeWidth={12} strokeDasharray="20 14" opacity={0.85} />
      {lit && text && <text x={560} y={210} fontFamily={HEAD} fontSize={44} fill={palette.stampRed} stroke={INK} strokeWidth={2}>{text}</text>}
    </g>
  );
};

/** Railway line under construction: sleepers and rails. Box 1080 x 260. */
const Rails: React.FC = () => (
  <g>
    <rect x={0} y={120} width={1080} height={140} fill="#9A8A6A" />
    {Array.from({length: 14}, (_, i) => <rect key={i} x={i * 80 + 10} y={150} width={50} height={90} fill="#6B4A2E" stroke={INK} strokeWidth={3} />)}
    <path d="M 0 170 H 1080 M 0 220 H 1080" stroke="#4A4E54" strokeWidth={12} />
  </g>
);

/* ---------------- Wojtek ---------------- */

/** 22nd Company badge: a bear carrying an artillery shell, in a ring. Box 440 x 440. */
const Badge: React.FC<{t: number}> = ({t}) => (
  <g transform={`rotate(${Math.sin(t * 1.5) * 3} 220 220)`}>
    <circle cx={220} cy={220} r={200} fill="#F2C14E" {...S} strokeWidth={8} />
    <circle cx={220} cy={220} r={160} fill="#EDE4CC" stroke={INK} strokeWidth={5} />
    <g transform="translate(220 240)">
      <ellipse cx={0} cy={40} rx={70} ry={80} fill="#7A4E2E" {...S} />
      <circle cx={0} cy={-60} r={50} fill="#7A4E2E" {...S} />
      <circle cx={-38} cy={-100} r={18} fill="#7A4E2E" {...S} strokeWidth={5} />
      <circle cx={38} cy={-100} r={18} fill="#7A4E2E" {...S} strokeWidth={5} />
      <ellipse cx={0} cy={-46} rx={22} ry={16} fill="#C9A77C" stroke={INK} strokeWidth={4} />
      <circle cx={-18} cy={-70} r={5} fill={INK} />
      <circle cx={18} cy={-70} r={5} fill={INK} />
      <g transform="rotate(-20)">
        <rect x={-20} y={-30} width={40} height={110} rx={6} fill="#C9A23A" {...S} strokeWidth={5} />
        <path d="M -20 -30 Q 0 -80 20 -30 Z" fill="#8A8A86" {...S} strokeWidth={5} />
      </g>
    </g>
  </g>
);

/** Monte Cassino: the abbey on its mountain, smoke rising. Box 1080 x 640. */
const Abbey: React.FC<{t: number; ruined?: boolean}> = ({t, ruined}) => (
  <g>
    <path d="M -40 640 L 220 300 L 420 160 L 640 160 L 860 330 L 1120 640 Z" fill="#8A8F6A" {...S} />
    <path d="M 220 300 L 300 400 M 860 330 L 760 420" stroke="#6E7454" strokeWidth={8} />
    <g fill={ruined ? '#B8B0A0' : '#E8DFC8'} {...S} strokeWidth={5}>
      <rect x={400} y={70} width={260} height={100} />
      <rect x={500} y={20} width={60} height={60} />
      {!ruined && <path d="M 400 70 L 530 30 L 660 70 Z" fill="#A8483A" />}
      {ruined && <path d="M 400 70 L 440 40 L 470 70 L 520 30 L 560 70 L 610 44 L 660 70" fill="none" />}
    </g>
    {Array.from({length: 7}, (_, i) => <rect key={i} x={414 + i * 36} y={100} width={16} height={28} fill={INK} />)}
    {[0, 1, 2, 3].map((i) => (
      <circle key={i} cx={460 + i * 50 + Math.sin(t + i) * 10} cy={20 - ((t * 30 + i * 40) % 160)} r={30 + ((t * 10 + i * 20) % 30)} fill="#9A968C" opacity={0.55} />
    ))}
  </g>
);

/** Stack of wooden crates, stencilled AMMO unless text is given. Box 340 x 220. */
const Crates: React.FC<{text?: string}> = ({text}) => (
  <g>
    {[[10, 120], [170, 120], [90, 20]].map(([x, y], i) => (
      <g key={i}>
        <rect x={x} y={y} width={160} height={100} fill="#7A6A3A" {...S} strokeWidth={5} />
        <path d={`M ${x} ${y + 50} H ${x + 160}`} stroke="#5A4A2A" strokeWidth={5} />
        <text x={x + 80} y={y + 40} textAnchor="middle" fontFamily={TYPE} fontSize={22} fill="#EDE4CC">{text ?? 'AMMO'}</text>
      </g>
    ))}
  </g>
);

/** Zoo enclosure: rocks, fence and a sign (text). Box 1000 x 520. */
const Zoo: React.FC<{text?: string}> = ({text}) => (
  <g>
    <path d="M 60 520 L 120 300 L 260 240 L 360 320 L 380 520 Z" fill="#9A968C" {...S} />
    <rect x={0} y={420} width={1000} height={100} fill="#7A9A5A" />
    {Array.from({length: 21}, (_, i) => <rect key={i} x={i * 50} y={300} width={12} height={220} fill="#4A4E54" stroke={INK} strokeWidth={3} />)}
    <path d="M 0 310 H 1000 M 0 400 H 1000" stroke="#4A4E54" strokeWidth={10} />
    <rect x={620} y={160} width={320} height={110} rx={10} fill="#2F6B45" {...S} />
    <path d="M 700 270 V 330 M 860 270 V 330" stroke={INK} strokeWidth={10} />
    <text x={780} y={232} textAnchor="middle" fontFamily={HEAD} fontSize={48} fill="#EDE4CC">{text ?? 'ZOO'}</text>
  </g>
);

/** Army record card; text lines split by |, first line is the header. Box 620 x 400. */
const IdCard: React.FC<{text?: string; tt: number}> = ({text, tt}) => {
  const lines = (text ?? 'RECORD|NAME').split('|');
  return (
    <g transform={`rotate(-3 310 200)`}>
      <rect x={0} y={0} width={620} height={400} rx={14} fill="#EDE0C0" {...S} />
      <rect x={0} y={0} width={620} height={80} rx={14} fill="#C8323A" {...S} />
      <text x={310} y={56} textAnchor="middle" fontFamily={HEAD} fontSize={40} fill="#F4F1EA">{lines[0]}</text>
      {lines.slice(1).map((l, i) => (
        <text key={i} x={40} y={150 + i * 70} fontFamily={TYPE} fontSize={42} fill={INK} opacity={clamp(tt * 2 - i * 0.6)}>{l}</text>
      ))}
      <circle cx={520} cy={320} r={50} fill="none" stroke="#C8323A" strokeWidth={6} opacity={clamp(tt - 1.2)} />
    </g>
  );
};

/** Exploding artillery shell (dirt + flash), loops every 1.6 s offset by idx. Box 400 x 400. */
const ShellBurst: React.FC<{t: number; idx: number}> = ({t, idx}) => {
  const k = ((t + idx * 0.7) % 1.6) / 1.6;
  return (
    <g opacity={1 - k}>
      <circle cx={200} cy={300} r={40 + k * 140} fill="#FFD27A" opacity={0.7} />
      {Array.from({length: 9}, (_, i) => {
        const a = -Math.PI * (0.1 + 0.8 * (i / 8));
        return <circle key={i} cx={200 + Math.cos(a) * k * 200} cy={300 + Math.sin(a) * k * 260} r={18 - k * 8} fill="#6B4A2E" />;
      })}
      <circle cx={200} cy={300} r={30 + k * 90} fill="#5A5248" opacity={0.6} />
    </g>
  );
};

export function renderObject3(o: SceneObject, p: {t: number; tt: number; local: number; fire?: number; idx: number}): React.ReactNode {
  const {t, tt, fire, idx} = p;
  switch (o.kind as string) {
    case 'liner':
      return <Liner t={t} fire={fire} sinkAfter={o.sinkAfter} variant={o.variant} text={o.text} idx={idx} />;
    case 'iceberg':
      return <Iceberg t={t} />;
    case 'mine':
      return <Mine t={t} fire={fire} />;
    case 'toothbrush':
      return <Toothbrush t={t} />;
    case 'baby':
      return <Baby t={t} />;
    case 'lewisgun':
      return <LewisGun t={t} fire={fire} jammed={o.variant === 'jammed'} />;
    case 'truck':
      return <Truck t={t} />;
    case 'wheat':
      return <Wheat t={t} eaten={o.variant === 'eaten'} />;
    case 'pond':
      return <Pond t={t} />;
    case 'ridge':
      return <Ridge t={t} fire={fire} variant={o.variant} />;
    case 'hut':
      return <Hut />;
    case 'goat':
      return <Goat t={t} idx={idx} />;
    case 'detour':
      return <Detour t={t} tt={tt} fire={fire} variant={o.variant} text={o.text} />;
    case 'rainfall':
      return <Rainfall t={t} />;
    case 'stage':
      return <Stage t={t} />;
    case 'chapel':
      return <Chapel t={t} />;
    case 'redshoes':
      return <RedShoes />;
    case 'cart':
      return <Cart t={t} />;
    case 'medievalhouses':
      return <MedievalHouses t={t} night={o.variant === 'night'} />;
    case 'blasthole':
      return <BlastHole t={t} fire={fire} />;
    case 'rod':
      return <Rod t={t} flying={o.variant === 'flying'} />;
    case 'skull':
      return <Skull />;
    case 'brainmap':
      return <BrainMap t={t} fire={fire} text={o.text} />;
    case 'rails':
      return <Rails />;
    case 'badge':
      return <Badge t={t} />;
    case 'abbey':
      return <Abbey t={t} ruined={o.variant === 'ruined'} />;
    case 'crates':
      return <Crates text={o.text} />;
    case 'zoo':
      return <Zoo text={o.text} />;
    case 'idcard':
      return <IdCard text={o.text} tt={tt} />;
    case 'shellburst':
      return <ShellBurst t={t} idx={idx} />;
    default:
      return renderObject4(o, p);
  }
}
