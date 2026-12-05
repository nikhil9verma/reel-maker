import React from 'react';
import {INK, palette} from '../brand/theme';
import type {SceneObject} from '../lib/types';

/**
 * Set pieces for the Ambedkar reel (6 Dec 2026): school water tap, the peon's pour, the gunny sack,
 * blackboard, the Chavdar tank at Mahad, the Constitution and the degree scrolls.
 * Brand rules: ink outline, flat fill, one shadow tone, anchor at bottom centre of the local box.
 */

const S = {stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const HEAD = '"Lilita One", "Arial Black", sans-serif';
const CHALK = '"Special Elite", "Courier New", monospace';
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const WATER = '#7EC3E0';

export const BOX5: Record<string, [number, number]> = {
  watertap: [320, 460],
  pour: [360, 900],
  sack: [320, 90],
  blackboard: [560, 380],
  tank: [1080, 440],
  constitution: [420, 480],
  degrees: [560, 300],
};

/** School water tap on a pipe over a stone basin, dripping. fireOnWord pops a red "no entry" ring over it. Box 320 x 460. */
const WaterTap: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 0.25) : 0;
  const drop = (t * 1.4) % 1;
  return (
    <g>
      <rect x={130} y={0} width={34} height={180} fill="#8A8F94" {...S} />
      <path d="M 120 170 L 220 170 L 220 206 L 150 206 L 150 230 L 120 230 Z" fill="#C9A23A" {...S} />
      <rect x={176} y={140} width={22} height={34} rx={6} fill="#E2BE52" {...S} />
      <path d={`M 135 ${236 + drop * 120} q 9 16 0 22 q -9 -6 0 -22 Z`} fill={WATER} stroke={INK} strokeWidth={3} opacity={1 - drop * 0.6} />
      <path d="M 20 380 L 300 380 L 280 450 L 40 450 Z" fill="#A8A29A" {...S} />
      <ellipse cx={160} cy={384} rx={120} ry={18} fill="#6FA6C2" stroke={INK} strokeWidth={4} />
      {k > 0 && (
        <g transform={`translate(150 200) scale(${0.6 + 0.4 * k + Math.sin(t * 6) * 0.02})`} opacity={k}>
          <circle r={120} fill="none" stroke={palette.stampRed} strokeWidth={22} />
          <path d="M -84 -84 L 84 84" stroke={palette.stampRed} strokeWidth={22} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/** A brass lota tipped high up, pouring a thin stream that falls ~800 px into cupped hands at the box bottom.
 *  From fireOnWord the stream stops (no peon, no water). Box 360 x 900. */
const Pour: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const stop = fire !== undefined && t >= fire ? clamp((t - fire) / 0.5) : 0;
  const top = 150 + stop * 760;
  return (
    <g>
      {stop < 1 && (
        <g>
          <path d={`M 196 ${top} Q 192 520 186 880`} stroke={WATER} strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d={`M 196 ${top} Q 192 520 186 880`} stroke="#DFF2FA" strokeWidth={4} fill="none" strokeDasharray="30 50" strokeDashoffset={-t * 400} />
          {[0, 1, 2, 3].map((i) => {
            const a = (t * 2 + i / 4) % 1;
            return <circle key={i} cx={186 + (i % 2 ? 1 : -1) * a * 50} cy={880 - Math.sin(a * Math.PI) * 40} r={6} fill={WATER} opacity={1 - a} />;
          })}
        </g>
      )}
      <g transform={`rotate(${-35 + stop * 35} 150 110)`}>
        <ellipse cx={150} cy={120} rx={70} ry={60} fill="#D9A43A" {...S} />
        <path d="M 110 66 L 190 66 L 180 40 L 120 40 Z" fill="#E2BE52" {...S} />
        <path d="M 120 120 Q 150 140 180 120" stroke="#F2D77A" strokeWidth={6} fill="none" />
      </g>
    </g>
  );
};

/** Gunny sack folded as a floor mat. Box 320 x 90. */
const Sack: React.FC = () => (
  <g>
    <path d="M 10 80 L 30 20 L 300 14 L 312 78 Z" fill="#B89A6A" {...S} />
    {[60, 110, 160, 210, 260].map((x) => <path key={x} d={`M ${x} 20 L ${x + 4} 78`} stroke="#8A6E44" strokeWidth={3} />)}
    {[38, 58].map((y) => <path key={y} d={`M 26 ${y} L 304 ${y - 4}`} stroke="#8A6E44" strokeWidth={3} />)}
  </g>
);

/** Classroom blackboard on a wooden frame; text lines split by "|" in chalk. Box 560 x 380. */
const Blackboard: React.FC<{text?: string}> = ({text}) => (
  <g>
    <rect x={20} y={20} width={520} height={300} rx={8} fill="#8A5A3A" {...S} />
    <rect x={44} y={44} width={472} height={252} fill="#2F4A3E" stroke={INK} strokeWidth={4} />
    <path d="M 100 320 L 80 376 M 460 320 L 480 376" stroke={INK} strokeWidth={8} />
    {(text ?? 'A B C|1 2 3').split('|').map((l, i) => (
      <text key={i} x={280} y={120 + i * 70} textAnchor="middle" fontFamily={CHALK} fontSize={52} fill="#EDEDE4" opacity={0.9}>{l}</text>
    ))}
  </g>
);

/** The Chavdar tank at Mahad: stone-stepped public water tank. fireOnWord sends ripples out from the centre
 *  (someone drinks) and a soft sparkle. Box 1080 x 440. */
const Tank: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire !== undefined && t >= fire ? t - fire : -1;
  return (
    <g>
      <path d="M 0 140 L 1080 140 L 1080 440 L 0 440 Z" fill="#B8A88A" {...S} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${40 + i * 50} ${160 + i * 40} L ${1040 - i * 50} ${160 + i * 40}`} stroke="#8A7A5E" strokeWidth={6} />
      ))}
      <path d="M 170 290 L 910 290 L 880 420 L 200 420 Z" fill="#5E9EBE" {...S} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${260 + i * 160 + Math.sin(t * 1.5 + i) * 14} ${330 + (i % 2) * 40} q 24 -8 48 0`} stroke="#DFF2FA" strokeWidth={5} fill="none" />)}
      {k >= 0 &&
        [0, 0.5, 1].map((d) => {
          const a = clamp((k - d) / 1.6);
          return a > 0 && a < 1 ? <ellipse key={d} cx={540} cy={352} rx={40 + a * 300} ry={10 + a * 50} fill="none" stroke="#FFFFFF" strokeWidth={6 * (1 - a) + 1} opacity={1 - a} /> : null;
        })}
    </g>
  );
};

/** The Constitution of India: a big dark-blue bound book with a gold title. variant 'open' shows two pages, text = "HEAD|line"
 *  on the right page. fireOnWord adds a warm gold glow. Box 420 x 480. */
const Constitution: React.FC<{t: number; fire?: number; open?: boolean; text?: string}> = ({t, fire, open, text}) => {
  const g = fire !== undefined && t >= fire ? clamp((t - fire) / 0.6) : 0;
  const [head, line] = (text ?? 'ARTICLE|').split('|');
  return (
    <g>
      {g > 0 && <circle cx={210} cy={250} r={230 + Math.sin(t * 3) * 10} fill={palette.gold} opacity={0.28 * g} />}
      {open ? (
        <g>
          <path d="M 10 440 L 210 410 L 410 440 L 410 120 L 210 90 L 10 120 Z" fill="#1F2E5A" {...S} />
          <path d="M 24 424 L 206 398 L 206 104 L 24 132 Z" fill={palette.paper} stroke={INK} strokeWidth={4} />
          <path d="M 396 424 L 214 398 L 214 104 L 396 132 Z" fill={palette.paper} stroke={INK} strokeWidth={4} />
          {[160, 200, 240, 280, 320, 360].map((y) => <path key={y} d={`M 50 ${y} L 186 ${y - 14}`} stroke="#B9B2A0" strokeWidth={4} />)}
          <text x={305} y={190} textAnchor="middle" fontFamily={HEAD} fontSize={34} fill={palette.stampRed}>{head}</text>
          {(line ?? '').split(' ').reduce<string[]>((acc, w) => {
            const last = acc[acc.length - 1];
            if (last !== undefined && (last + ' ' + w).length <= 12) acc[acc.length - 1] = last + ' ' + w; else acc.push(w);
            return acc;
          }, []).map((l, i) => (
            <text key={i} x={305} y={250 + i * 40} textAnchor="middle" fontFamily={HEAD} fontSize={30} fill={INK}>{l}</text>
          ))}
        </g>
      ) : (
        <g>
          <rect x={70} y={40} width={300} height={420} rx={10} fill="#E8E0CC" {...S} />
          <rect x={50} y={30} width={300} height={420} rx={10} fill="#1F2E5A" {...S} />
          <rect x={80} y={70} width={240} height={340} rx={6} fill="none" stroke={palette.gold} strokeWidth={5} />
          <circle cx={200} cy={170} r={36} fill="none" stroke={palette.gold} strokeWidth={5} />
          {Array.from({length: 12}, (_, i) => (
            <path key={i} d={`M 200 170 L ${200 + 34 * Math.cos((i * Math.PI) / 6)} ${170 + 34 * Math.sin((i * Math.PI) / 6)}`} stroke={palette.gold} strokeWidth={3} />
          ))}
          <text x={200} y={270} textAnchor="middle" fontFamily={HEAD} fontSize={34} fill={palette.gold}>CONSTITUTION</text>
          <text x={200} y={312} textAnchor="middle" fontFamily={HEAD} fontSize={30} fill={palette.gold}>OF INDIA</text>
        </g>
      )}
    </g>
  );
};

/** Two rolled degree scrolls with red ribbons; text = "LEFT|RIGHT" tags under them. Box 560 x 300. */
const Degrees: React.FC<{t: number; text?: string}> = ({t, text}) => {
  const [a, b] = (text ?? '|').split('|');
  return (
    <g>
      {[[140, a, -8], [420, b, 8]].map(([x, label, r], i) => (
        <g key={i} transform={`rotate(${(r as number) + Math.sin(t * 2 + i) * 2} ${x} 120)`}>
          <rect x={(x as number) - 110} y={90} width={220} height={60} rx={30} fill={palette.paper} {...S} />
          <ellipse cx={(x as number) + 110} cy={120} rx={14} ry={30} fill="#E8E0CC" stroke={INK} strokeWidth={5} />
          <rect x={(x as number) - 14} y={84} width={28} height={72} fill={palette.stampRed} stroke={INK} strokeWidth={4} />
          <path d={`M ${(x as number) - 6} 156 l -16 50 l 16 -10 l 6 14 Z`} fill={palette.stampRed} stroke={INK} strokeWidth={3} />
          <text x={x as number} y={250} textAnchor="middle" fontFamily={HEAD} fontSize={40} fill={INK}>{label as string}</text>
        </g>
      ))}
    </g>
  );
};

export function renderObject5(o: SceneObject, p: {t: number; fire?: number}): React.ReactNode {
  const {t, fire} = p;
  switch (o.kind as string) {
    case 'watertap':
      return <WaterTap t={t} fire={fire} />;
    case 'pour':
      return <Pour t={t} fire={fire} />;
    case 'sack':
      return <Sack />;
    case 'blackboard':
      return <Blackboard text={o.text} />;
    case 'tank':
      return <Tank t={t} fire={fire} />;
    case 'constitution':
      return <Constitution t={t} fire={fire} open={o.variant === 'open'} text={o.text} />;
    case 'degrees':
      return <Degrees t={t} text={o.text} />;
    default:
      return null;
  }
}
