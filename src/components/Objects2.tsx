import React from 'react';
import {random} from 'remotion';
import {INK, palette} from '../brand/theme';
import type {SceneObject} from '../lib/types';
import {renderObject3} from './Objects3';

/**
 * Set pieces added for the seven-reel batch (Christmas Truce, Koepcke, Apollo 13, Hachiko,
 * Shackleton, Eratosthenes, Mansa Musa). Same brand rules as Objects.tsx: ink outline, flat fill,
 * one shadow tone, anchor at bottom centre of the local box.
 */

const S = {stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const HEAD = '"Lilita One", "Arial Black", sans-serif';
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export const BOX2: Record<string, [number, number]> = {
  xmastree: [240, 340],
  notes: [520, 520],
  football: [90, 90],
  gift: [150, 120],
  lightning: [420, 900],
  seat: [300, 300],
  stream: [1080, 300],
  capsule: [760, 320],
  co2filter: [640, 340],
  stationsign: [560, 330],
  pedestal: [380, 200],
  calendar: [300, 360],
  endurance: [780, 600],
  ice: [1080, 280],
  lifeboat: [460, 320],
  wave: [760, 520],
  well: [380, 380],
  gnomon: [520, 520],
  sun: [320, 320],
  diagram: [940, 940],
  pyramids: [960, 380],
  camel: [380, 340],
  goldpile: [420, 220],
  chart: [760, 560],
  mountains: [1080, 520],
  tombs: [520, 260],
  stormclouds: [1080, 560],
};

/* ---------------- Christmas Truce ---------------- */

/** Small fir tree on a trench parapet. Candles light from fireOnWord (or variant 'lit' from the start). Box 240 x 340. */
const XmasTree: React.FC<{t: number; lit: boolean; seed: number}> = ({t, lit, seed}) => {
  const tiers = [[120, 70, 95, 150], [120, 120, 75, 110], [120, 165, 55, 80]];
  const candles = [[70, 245], [170, 245], [95, 190], [150, 190], [120, 140], [55, 290], [185, 290]];
  return (
    <g>
      {lit && <circle cx={120} cy={200} r={150 + Math.sin(t * 3 + seed) * 8} fill="#FFD27A" opacity={0.22} />}
      <rect x={106} y={290} width={28} height={50} fill="#6B4A2E" {...S} strokeWidth={5} />
      {tiers.map(([cx, top, half, hh], i) => (
        <path key={i} d={`M ${cx} ${top} L ${cx + half * 1.25} ${top + hh * 1.45} L ${cx - half * 1.25} ${top + hh * 1.45} Z`} fill={['#2F6B45', '#367A4E', '#3F8A58'][i]} {...S} strokeWidth={5} />
      ))}
      {/* snow on the branches */}
      <path d="M 40 288 q 40 -10 80 -2 q 40 8 80 -2" fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" />
      <path d="M 60 228 q 30 -8 60 -2 q 30 6 60 -2" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
      <path d="M 120 60 l 10 22 l 24 2 l -18 15 l 6 23 l -22 -13 l -22 13 l 6 -23 l -18 -15 l 24 -2 Z" fill={palette.gold} stroke={INK} strokeWidth={4} />
      {candles.map(([x, y], i) => (
        <g key={i}>
          <rect x={x - 5} y={y - 22} width={10} height={22} rx={2} fill="#FFF8E6" stroke={INK} strokeWidth={3} />
          {lit && (
            <g>
              <circle cx={x} cy={y - 32} r={14 + Math.sin(t * 9 + i) * 2} fill="#FFE08A" opacity={0.5} />
              <path d={`M ${x} ${y - 44 + Math.sin(t * 12 + i) * 2} Q ${x + 7} ${y - 32} ${x} ${y - 24} Q ${x - 7} ${y - 32} ${x} ${y - 44}`} fill="#FFB43A" stroke={INK} strokeWidth={2} />
            </g>
          )}
        </g>
      ))}
    </g>
  );
};

/** Music notes floating up and drifting (a song carried across). Box 520 x 520. */
const Notes: React.FC<{tt: number; seed: number}> = ({tt, seed}) => (
  <g>
    {Array.from({length: 7}, (_, i) => {
      const life = (tt * 0.45 + i / 7) % 1;
      const x = 80 + i * 55 + Math.sin(tt * 2 + i * 1.3 + seed) * 30;
      const y = 500 - life * 480;
      const op = life < 0.15 ? life / 0.15 : life > 0.8 ? (1 - life) / 0.2 : 1;
      const dbl = i % 3 === 0;
      return (
        <g key={i} opacity={op} transform={`translate(${x} ${y}) rotate(${Math.sin(tt * 3 + i) * 12})`}>
          {dbl ? (
            <g>
              <ellipse cx={0} cy={0} rx={16} ry={12} fill="#FFF4D6" stroke={INK} strokeWidth={4} transform="rotate(-20)" />
              <ellipse cx={44} cy={-10} rx={16} ry={12} fill="#FFF4D6" stroke={INK} strokeWidth={4} transform="rotate(-20 44 -10)" />
              <path d="M 14 -4 L 14 -66 L 58 -76 L 58 -14" fill="none" stroke={INK} strokeWidth={6} />
            </g>
          ) : (
            <g>
              <ellipse cx={0} cy={0} rx={16} ry={12} fill="#FFF4D6" stroke={INK} strokeWidth={4} transform="rotate(-20)" />
              <path d="M 14 -4 L 14 -62 q 18 8 20 26" fill="none" stroke={INK} strokeWidth={6} />
            </g>
          )}
        </g>
      );
    })}
  </g>
);

/** Old leather football with laces; spins. Box 90 x 90. */
const Football: React.FC<{t: number}> = ({t}) => (
  <g transform={`rotate(${t * 260} 45 45)`}>
    <circle cx={45} cy={45} r={40} fill="#A8683A" {...S} strokeWidth={5} />
    <path d="M 10 35 Q 45 50 80 35 M 12 60 Q 45 72 78 60 M 45 6 Q 35 45 45 84" fill="none" stroke="#6E3F20" strokeWidth={4} />
    <path d="M 38 24 h 14 M 38 32 h 14 M 38 40 h 14" stroke="#F4E6C8" strokeWidth={3} />
  </g>
);

/** Small parcel tied with string (chocolate, cigarettes). Box 150 x 120. */
const Gift: React.FC<{variant?: string}> = ({variant}) => (
  <g>
    <rect x={10} y={30} width={130} height={86} rx={6} fill={variant === 'tin' ? '#C8323A' : '#B98A5A'} {...S} strokeWidth={5} />
    <path d="M 75 30 V 116 M 10 70 H 140" stroke={variant === 'tin' ? palette.gold : '#F4E6C8'} strokeWidth={8} />
    <path d="M 75 30 q -30 -32 -36 -6 q 10 10 36 6 q 30 -32 36 -6 q -10 10 -36 6" fill="none" stroke={INK} strokeWidth={4} />
  </g>
);

/* ---------------- Koepcke ---------------- */

/** Lightning bolt that flashes for ~0.7 s from fireOnWord (nothing before). Box 420 x 900. */
const Lightning: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  if (fire === undefined || t < fire) return null;
  const k = t - fire;
  if (k > 1.1) return null;
  const on = k < 0.12 || (k > 0.22 && k < 0.42) || (k > 0.6 && k < 0.7);
  if (!on) return null;
  const d = 'M 260 0 L 150 330 L 240 330 L 120 620 L 210 620 L 90 900 L 330 540 L 230 540 L 350 280 L 250 280 L 320 0 Z';
  return (
    <g>
      <path d={d} fill="#FFF6B0" opacity={0.35} transform="translate(210 450) scale(1.25) translate(-210 -450)" />
      <path d={d} fill="#FFFBE0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

/** A row of three airliner seats with lap belts. variant 'falling' = tumbles. Box 300 x 300. */
const Seat: React.FC<{t: number; falling: boolean}> = ({t, falling}) => (
  <g transform={falling ? `rotate(${Math.sin(t * 2.2) * 28} 150 150)` : ''}>
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${i * 86} 0)`}>
        <rect x={20} y={40} width={76} height={150} rx={22} fill="#4A6FA5" {...S} strokeWidth={5} />
        <rect x={30} y={20} width={56} height={40} rx={12} fill="#E8E2D0" {...S} strokeWidth={4} />
        <rect x={14} y={180} width={90} height={50} rx={14} fill="#3C5C8A" {...S} strokeWidth={5} />
        <path d="M 24 204 H 96" stroke="#C9C3B4" strokeWidth={6} />
        <rect x={52} y={196} width={16} height={14} rx={3} fill="#D9DFEA" stroke={INK} strokeWidth={3} />
      </g>
    ))}
    <path d="M 60 230 L 50 290 M 240 230 L 250 290" stroke={INK} strokeWidth={10} strokeLinecap="round" />
  </g>
);

/** Jungle stream flowing to the right, with ripples and banks. variant 'night' darker. Box 1080 x 300. */
const Stream: React.FC<{t: number; night?: boolean}> = ({t, night}) => (
  <g>
    <path d="M -40 70 Q 300 30 560 80 Q 820 130 1120 60 L 1120 260 Q 820 300 540 250 Q 260 210 -40 270 Z" fill={night ? '#2C5A6A' : '#4F9AAE'} {...S} />
    {Array.from({length: 12}, (_, i) => {
      const x = ((i * 120 + t * 90) % 1240) - 80;
      const y = 120 + (i % 3) * 40;
      return <path key={i} d={`M ${x} ${y} q 25 -10 50 0`} fill="none" stroke="#CDEEF5" strokeWidth={5} strokeLinecap="round" opacity={0.8} />;
    })}
    <path d="M -40 70 Q 300 30 560 80 Q 820 130 1120 60" fill="none" stroke="#5B7A3A" strokeWidth={18} />
    <path d="M -40 270 Q 260 210 540 250 Q 820 300 1120 260" fill="none" stroke="#4A6A2E" strokeWidth={22} />
  </g>
);

/* ---------------- Apollo 13 ---------------- */

/** Apollo command + service module. From fireOnWord: a blast on the service module, a missing panel and venting gas.
 *  variant 'chutes' = the command module alone under three parachutes. Box 760 x 320. */
const Capsule: React.FC<{t: number; fire?: number; chutes: boolean}> = ({t, fire, chutes}) => {
  if (chutes) {
    const sway = Math.sin(t * 1.4) * 4;
    return (
      <g transform={`rotate(${sway} 380 300)`}>
        {[-1, 0, 1].map((i) => (
          <g key={i}>
            <path d={`M 380 230 L ${380 + i * 150 - 90} -140 M 380 230 L ${380 + i * 150 + 90} -140`} stroke={INK} strokeWidth={3} />
            <path d={`M ${380 + i * 150 - 100} -140 Q ${380 + i * 150} ${-300 + Math.abs(i) * 20} ${380 + i * 150 + 100} -140 Z`} fill="#FFFFFF" {...S} strokeWidth={5} />
            <path d={`M ${380 + i * 150 - 50} -140 Q ${380 + i * 150} -262 ${380 + i * 150 + 50} -140`} fill="#D7372B" stroke={INK} strokeWidth={4} />
          </g>
        ))}
        <path d="M 380 200 L 470 300 L 290 300 Z" fill="#D9D6CC" {...S} />
        <path d="M 300 290 H 460" stroke="#9A968C" strokeWidth={8} />
      </g>
    );
  }
  const hit = fire !== undefined && t >= fire;
  const k = hit ? t - fire! : 0;
  return (
    <g transform={`rotate(${hit ? Math.sin(t * 3) * 3 : Math.sin(t * 0.8) * 1} 380 160)`}>
      {/* nozzle */}
      <path d="M 560 120 L 680 70 L 680 250 L 560 200 Z" fill="#6E6A66" {...S} />
      {/* service module */}
      <rect x={230} y={90} width={330} height={140} fill="#E6E3DA" {...S} />
      {[300, 380, 460].map((x) => <line key={x} x1={x} y1={90} x2={x} y2={230} stroke="#B8B4AA" strokeWidth={4} />)}
      <rect x={250} y={110} width={40} height={24} fill="#C8323A" stroke={INK} strokeWidth={3} />
      <text x={420} y={176} textAnchor="middle" fontFamily={HEAD} fontSize={32} fill="#3A3E48">UNITED STATES</text>
      {/* command module cone */}
      <path d="M 230 90 L 90 140 Q 70 160 90 180 L 230 230 Z" fill="#D9D6CC" {...S} />
      <rect x={150} y={140} width={30} height={22} rx={4} fill="#2A3A5A" stroke={INK} strokeWidth={3} />
      {hit && (
        <g>
          <rect x={330} y={90} width={90} height={70} fill="#2A2420" stroke={INK} strokeWidth={4} />
          {k < 0.5 && <circle cx={375} cy={100} r={60 + k * 300} fill="#FFE27A" opacity={1 - k * 2} />}
          {Array.from({length: 8}, (_, i) => {
            const life = (k * 0.8 + i / 8) % 1;
            return <circle key={i} cx={375 + Math.sin(i * 2.1) * 40 * life} cy={90 - life * 260} r={18 + life * 50} fill="#EDEBE4" opacity={0.75 * (1 - life)} />;
          })}
          {k < 1.2 && Array.from({length: 6}, (_, i) => <rect key={i} x={375 + Math.cos(i) * k * 300} y={90 - Math.sin(i * 1.3 + 0.5) * k * 260} width={22} height={14} fill="#B8B4AA" stroke={INK} strokeWidth={3} transform={`rotate(${k * 400 + i * 50} ${375 + Math.cos(i) * k * 300} ${90 - Math.sin(i * 1.3 + 0.5) * k * 260})`} />)}
        </g>
      )}
    </g>
  );
};

/** The CO2 filter problem: a square canister next to a round socket. variant 'fixed' = the canister wrapped in a plastic
 *  bag, cardboard and grey duct tape, with a hose into the round socket. Box 640 x 340. */
const Co2Filter: React.FC<{t: number; fixed: boolean}> = ({t, fixed}) => (
  <g>
    {/* round socket */}
    <rect x={430} y={150} width={170} height={190} rx={18} fill="#8A928C" {...S} />
    <circle cx={515} cy={230} r={52} fill="#2A2E30" stroke={INK} strokeWidth={6} />
    <circle cx={515} cy={230} r={34} fill="#14181A" />
    {/* square canister */}
    <g transform={fixed ? '' : `translate(0 ${Math.sin(t * 2) * 4})`}>
      <rect x={50} y={120} width={200} height={200} fill="#C9C3B4" {...S} />
      <path d="M 70 140 H 230 M 70 300 H 230" stroke="#9A968C" strokeWidth={6} />
      {Array.from({length: 5}, (_, i) => <line key={i} x1={90 + i * 30} y1={160} x2={90 + i * 30} y2={280} stroke="#8A867C" strokeWidth={5} />)}
    </g>
    {!fixed && <text x={340} y={250} textAnchor="middle" fontFamily={HEAD} fontSize={110} fill="#D7372B" stroke={INK} strokeWidth={6} paintOrder="stroke">≠</text>}
    {fixed && (
      <g>
        <path d="M 30 110 Q 150 60 270 110 L 285 330 Q 150 350 20 330 Z" fill="#DCEBF2" opacity={0.55} stroke={INK} strokeWidth={4} />
        <rect x={40} y={160} width={230} height={34} fill="#9A9AA2" stroke={INK} strokeWidth={4} transform="rotate(-6 155 177)" />
        <rect x={40} y={250} width={230} height={34} fill="#9A9AA2" stroke={INK} strokeWidth={4} transform="rotate(5 155 267)" />
        <path d="M 270 210 C 340 180 380 240 470 230" fill="none" stroke={INK} strokeWidth={40} strokeLinecap="round" />
        <path d="M 270 210 C 340 180 380 240 470 230" fill="none" stroke="#5C6E7A" strokeWidth={28} strokeLinecap="round" />
        <path d="M 160 60 q 20 -30 50 -10 l -10 40 z" fill="#E4DFD0" stroke={INK} strokeWidth={3} />
      </g>
    )}
  </g>
);

/* ---------------- Hachiko ---------------- */

/** Station name board on two posts. `text` = name. Box 560 x 330. */
const StationSign: React.FC<{text?: string}> = ({text}) => (
  <g>
    <rect x={70} y={120} width={22} height={210} fill="#3A3430" {...S} strokeWidth={4} />
    <rect x={468} y={120} width={22} height={210} fill="#3A3430" {...S} strokeWidth={4} />
    <rect x={20} y={20} width={520} height={150} rx={10} fill="#F8F4EA" {...S} />
    <rect x={20} y={128} width={520} height={20} fill="#2E7A4A" />
    <text x={280} y={112} textAnchor="middle" fontFamily={HEAD} fontSize={78} fill={INK}>{text ?? 'SHIBUYA'}</text>
  </g>
);

/** Stone pedestal with a plaque. `text` = plaque. Box 380 x 200. */
const Pedestal: React.FC<{text?: string}> = ({text}) => (
  <g>
    <rect x={20} y={30} width={340} height={40} rx={6} fill="#A8A298" {...S} strokeWidth={5} />
    <rect x={40} y={70} width={300} height={130} fill="#BDB6AA" {...S} strokeWidth={5} />
    <rect x={110} y={100} width={160} height={60} rx={6} fill="#B8863A" stroke={INK} strokeWidth={4} />
    <text x={190} y={142} textAnchor="middle" fontFamily={HEAD} fontSize={30} fill="#3A2A14">{text ?? 'HACHIKO'}</text>
  </g>
);

/** Tear-off calendar that counts from `text` "a|b" (e.g. "1925|1935") over ~3 s after it appears; "a" alone holds still. Box 300 x 360. */
const Calendar: React.FC<{tt: number; text?: string; head?: string}> = ({tt, text, head}) => {
  // no default years: a calendar shows only what the storyboard says (blank page without text)
  const [a, b] = (text ?? '').split('|').map((x) => (x.trim() === '' ? NaN : Number(x)));
  const k = clamp((tt - 0.3) / 2.6);
  const year = Number.isNaN(a) ? '' : Number.isNaN(b) ? a : Math.round(a + (b - a) * k);
  const flip = (tt * 4) % 1;
  return (
    <g>
      <rect x={20} y={40} width={260} height={310} rx={14} fill="#F8F4EA" {...S} />
      <rect x={20} y={40} width={260} height={80} rx={14} fill="#C8323A" {...S} />
      {[90, 210].map((x) => <rect key={x} x={x - 8} y={22} width={16} height={40} rx={6} fill="#5C6660" stroke={INK} strokeWidth={4} />)}
      <text x={150} y={98} textAnchor="middle" fontFamily={HEAD} fontSize={44} fill="#FFF4E2">{head ?? 'YEAR'}</text>
      <text x={150} y={270} textAnchor="middle" fontFamily={HEAD} fontSize={100} fill={INK}>{year}</text>
      {k < 1 && <path d={`M 20 ${120 + flip * 230} L 280 ${120 + flip * 230} L 280 ${120 + flip * 200} Z`} fill="#FFFFFF" stroke={INK} strokeWidth={3} opacity={0.8} />}
    </g>
  );
};

/* ---------------- Shackleton ---------------- */

/** Three-masted barquentine with furled sails, locked in ice. From fireOnWord the ice crushes her: she heels over, the
 *  hull cracks and masts lean; `sinkAfter` s later she slides under. Box 780 x 600. */
const Endurance: React.FC<{t: number; fire?: number; sinkAfter?: number}> = ({t, fire, sinkAfter}) => {
  const hit = fire !== undefined && t >= fire;
  const k = hit ? t - fire! : 0;
  const tilt = hit ? clamp(k / 1.6) * 14 + Math.sin(t * 9) * clamp(1 - k) * 2 : 0;
  const sink = sinkAfter !== undefined && k > sinkAfter ? clamp((k - sinkAfter) / 3) : 0;
  return (
    <g>
      <defs>
        <clipPath id="endur-clip"><rect x={-200} y={-400} width={1200} height={960} /></clipPath>
      </defs>
      <g clipPath="url(#endur-clip)">
        <g transform={`translate(0 ${sink * 520}) rotate(${tilt + sink * 10} 390 520)`}>
          {[200, 390, 580].map((x, i) => (
            <g key={x} transform={hit ? `rotate(${clamp(k / 2) * (i - 1) * 8} ${x} 420)` : ''}>
              <rect x={x - 9} y={40 + i * 10} width={18} height={400} fill="#6B4A2E" {...S} strokeWidth={5} />
              {[110, 200, 290].map((y, j) => (
                <g key={y}>
                  <rect x={x - 90 + j * 12} y={y + i * 10} width={180 - j * 24} height={14} rx={6} fill="#6B4A2E" stroke={INK} strokeWidth={4} />
                  <path d={`M ${x - 80 + j * 12} ${y + 14 + i * 10} Q ${x} ${y + 34 + i * 10} ${x + 80 - j * 12} ${y + 14 + i * 10}`} fill="#EDE4CC" stroke={INK} strokeWidth={4} />
                </g>
              ))}
            </g>
          ))}
          <path d="M 70 420 L 720 420 L 680 540 L 120 540 Z" fill="#2A2420" {...S} />
          <path d="M 90 450 H 705" stroke="#C9A23A" strokeWidth={8} />
          <text x={400} y={512} textAnchor="middle" fontFamily={HEAD} fontSize={36} fill="#EDE4CC">ENDURANCE</text>
          {hit && <path d="M 300 420 l 30 40 l -20 30 l 40 50 M 520 420 l -20 50 l 30 30" fill="none" stroke="#EDE4CC" strokeWidth={6} />}
        </g>
      </g>
      {/* ice hugging the hull */}
      <path d="M 0 520 L 80 470 L 140 530 L 200 490 L 260 540 L 560 545 L 620 480 L 690 530 L 780 470 L 780 600 L 0 600 Z" fill="#E8F4FA" {...S} />
      <path d="M 40 560 L 120 540 M 600 560 L 700 545" stroke="#A8CBE0" strokeWidth={6} />
    </g>
  );
};

/** Jagged pack-ice slabs and pressure ridges. From fireOnWord the slabs push in from both sides. Box 1080 x 280. */
const Ice: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 2.5) : 0;
  const jitter = k > 0 && k < 1 ? Math.sin(t * 40) * 3 : 0;
  return (
    <g>
      <path d={`M ${-40 + k * 90 + jitter} 280 L ${-40 + k * 90} 120 L ${80 + k * 90} 60 L ${160 + k * 90} 140 L ${260 + k * 90} 90 L ${360 + k * 90} 160 L ${420 + k * 90} 280 Z`} fill="#E8F4FA" {...S} />
      <path d={`M ${1120 - k * 90 - jitter} 280 L ${1120 - k * 90} 110 L ${1000 - k * 90} 50 L ${900 - k * 90} 150 L ${800 - k * 90} 80 L ${700 - k * 90} 170 L ${640 - k * 90} 280 Z`} fill="#DCEEF7" {...S} />
      <path d={`M ${80 + k * 90} 60 L ${120 + k * 90} 200 M ${1000 - k * 90} 50 L ${960 - k * 90} 190`} stroke="#A8CBE0" strokeWidth={6} />
      <rect x={-40} y={230} width={1160} height={60} fill="#CFE6F2" {...S} />
    </g>
  );
};

/** Small open whaleboat (the James Caird) with a patched sail and three crew heads; rocks hard. Box 460 x 320. */
const Lifeboat: React.FC<{t: number; storm: boolean}> = ({t, storm}) => (
  <g transform={`rotate(${Math.sin(t * (storm ? 2.6 : 1.4)) * (storm ? 12 : 5)} 230 280)`}>
    <rect x={222} y={30} width={14} height={230} fill="#6B4A2E" stroke={INK} strokeWidth={4} />
    <path d="M 236 40 L 380 230 L 236 230 Z" fill="#E4D8B8" {...S} strokeWidth={5} />
    <path d="M 270 120 h 40 v 30 h -40 z" fill="#CBBF9E" stroke={INK} strokeWidth={3} />
    {[120, 170, 300].map((x, i) => (
      <g key={x}>
        <circle cx={x} cy={218 + Math.sin(t * 3 + i) * 2} r={20} fill="#E8C2A0" stroke={INK} strokeWidth={4} />
        <path d={`M ${x - 22} ${212} Q ${x} ${190} ${x + 22} ${212}`} fill="#3A3E48" stroke={INK} strokeWidth={4} />
      </g>
    ))}
    <path d="M 20 230 L 440 230 Q 420 310 330 312 L 120 312 Q 40 300 20 230 Z" fill="#8A5A34" {...S} />
    <path d="M 40 262 H 420" stroke="#6B4A2E" strokeWidth={5} />
  </g>
);

/** A big curling storm wave that heaves. Box 760 x 520. */
const Wave: React.FC<{t: number}> = ({t}) => {
  const h = Math.sin(t * 1.6) * 20;
  return (
    <g transform={`translate(0 ${h})`}>
      <path d="M 0 520 L 0 300 Q 120 120 360 60 Q 600 20 700 140 Q 620 110 560 170 Q 640 200 640 260 Q 700 380 760 400 L 760 520 Z" fill="#2F5A78" {...S} />
      <path d="M 360 60 Q 600 20 700 140 Q 620 110 560 170" fill="none" stroke="#EAF6FA" strokeWidth={18} strokeLinecap="round" />
      {Array.from({length: 6}, (_, i) => <circle key={i} cx={560 + i * 26 + Math.sin(t * 5 + i) * 6} cy={130 + Math.cos(t * 4 + i) * 10 - i * 4} r={9} fill="#EAF6FA" stroke={INK} strokeWidth={3} />)}
      <path d="M 80 360 q 60 -30 120 0 M 260 420 q 60 -30 120 0" fill="none" stroke="#6FA0BE" strokeWidth={6} />
    </g>
  );
};

/** Snowy mountain range (South Georgia). Box 1080 x 520. */
const Mountains: React.FC = () => (
  <g>
    <path d="M -40 520 L 160 160 L 290 330 L 450 60 L 620 300 L 760 140 L 1120 520 Z" fill="#8A97A8" {...S} />
    <path d="M 160 160 L 210 250 L 180 240 L 140 270 Z M 450 60 L 520 190 L 470 170 L 420 210 L 400 150 Z M 760 140 L 820 220 L 780 210 L 730 240 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -40 520 L 120 400 L 260 470 L 420 380 L 600 480 L 780 400 L 1120 500 L 1120 520 Z" fill="#EEF5FA" {...S} />
  </g>
);

/* ---------------- Eratosthenes ---------------- */

/** Stone well. variant 'sun' = sunlight shining straight down: a beam from above and a bright sun disc in the water. Box 380 x 380. */
const Well: React.FC<{t: number; sun: boolean; fire?: number}> = ({t, sun, fire}) => {
  const on = sun && (fire === undefined || t >= fire);
  const k = fire !== undefined ? clamp((t - fire) / 0.6) : 1;
  return (
    <g>
      {on && <path d={`M 140 -900 L 240 -900 L 250 200 L 130 200 Z`} fill="#FFF1A8" opacity={0.45 * k} />}
      <ellipse cx={190} cy={150} rx={170} ry={50} fill="#5A4A3A" {...S} />
      <ellipse cx={190} cy={150} rx={120} ry={32} fill={on ? '#2A4A6A' : '#1A2A3A'} stroke={INK} strokeWidth={5} />
      {on && <ellipse cx={190} cy={150} rx={44 * k} ry={14 * k} fill="#FFF6C8" stroke="#FFE27A" strokeWidth={4} opacity={0.6 + 0.4 * Math.sin(t * 4)} />}
      <path d="M 20 150 L 20 340 Q 190 400 360 340 L 360 150 Q 190 210 20 150 Z" fill="#C9B48A" {...S} />
      {[0, 1, 2].map((r) => (
        <path key={r} d={`M 20 ${200 + r * 50} Q 190 ${260 + r * 50} 360 ${200 + r * 50}`} fill="none" stroke="#9A8460" strokeWidth={4} />
      ))}
      {[80, 160, 240, 310].map((x, i) => <line key={x} x1={x} y1={190 + (i % 2) * 50 + 40} x2={x} y2={240 + (i % 2) * 50 + 40} stroke="#9A8460" strokeWidth={4} />)}
    </g>
  );
};

/** Upright stick with its shadow on the ground. From fireOnWord an angle arc appears with `text` (e.g. "7°"). Box 520 x 520. */
const Gnomon: React.FC<{t: number; fire?: number; text?: string; noShadow: boolean}> = ({t, fire, text, noShadow}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 0.8) : 0;
  return (
    <g>
      {!noShadow && <path d="M 260 500 L 470 500 L 470 512 L 260 512 Z" fill="#3A3028" opacity={0.55} />}
      {!noShadow && <line x1={260} y1={60} x2={470} y2={506} stroke="#E8B84A" strokeWidth={4} strokeDasharray="14 10" opacity={0.9} />}
      <rect x={250} y={60} width={20} height={450} rx={6} fill="#8B5E34" {...S} strokeWidth={5} />
      <ellipse cx={260} cy={510} rx={60} ry={10} fill="#5A4A3A" opacity={0.6} />
      {k > 0 && (
        <g opacity={k}>
          <path d="M 260 170 A 110 110 0 0 1 306 160" fill="none" stroke="#D7372B" strokeWidth={8} />
          <text x={330} y={150} fontFamily={HEAD} fontSize={70} fill="#D7372B" stroke={INK} strokeWidth={5} paintOrder="stroke">{text ?? '7°'}</text>
        </g>
      )}
    </g>
  );
};

/** Blazing sun with slowly turning rays. Box 320 x 320. */
const Sun: React.FC<{t: number}> = ({t}) => (
  <g>
    <circle cx={160} cy={160} r={150} fill="#FFE27A" opacity={0.25} />
    <g transform={`rotate(${t * 12} 160 160)`}>
      {Array.from({length: 12}, (_, i) => (
        <path key={i} d="M 150 30 L 160 0 L 170 30 Z" fill="#FFC93A" stroke={INK} strokeWidth={4} strokeLinejoin="round" transform={`rotate(${i * 30} 160 160)`} />
      ))}
    </g>
    <circle cx={160} cy={160} r={95} fill="#FFD84A" {...S} />
    <circle cx={130} cy={130} r={22} fill="#FFF1A8" />
  </g>
);

/** Cross-section of the Earth with parallel sun rays, the well at Syene and the stick at Alexandria. From fireOnWord the
 *  two radii and the 7.2° angle at the centre draw in; `text` overrides the angle label. Box 940 x 940. */
const Diagram: React.FC<{t: number; fire?: number; text?: string}> = ({t, fire, text}) => {
  const cx = 470, cy = 560, R = 330;
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 1.2) : 0;
  const a1 = -Math.PI / 2; // Syene, top
  const a2 = a1 - (7.2 * 4 * Math.PI) / 180; // exaggerated x4 so it reads
  const p = (a: number, r = R) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  const [sx, sy] = p(a1);
  const [ax, ay] = p(a2);
  const [ax2, ay2] = p(a2, R + 70);
  return (
    <g>
      {/* sun rays, parallel, from above */}
      {[-180, -60, 60, 180, 280].map((dx, i) => (
        <g key={i} opacity={0.9}>
          <line x1={cx + dx} y1={-60} x2={cx + dx} y2={cy - Math.sqrt(Math.max(0, R * R - dx * dx)) - 6} stroke="#E8B84A" strokeWidth={6} strokeDasharray="20 12" strokeDashoffset={-t * 40} />
        </g>
      ))}
      <circle cx={cx} cy={cy} r={R} fill="#4F86B8" {...S} />
      <path d={`M ${cx - 200} ${cy - 120} q 80 -60 160 -20 q 40 60 -40 110 q -90 10 -120 -90 Z M ${cx + 60} ${cy + 40} q 120 -40 170 40 q -40 100 -140 80 Z`} fill="#7FB069" stroke={INK} strokeWidth={4} />
      {/* well at Syene */}
      <rect x={sx - 18} y={sy - 30} width={36} height={30} fill="#C9B48A" stroke={INK} strokeWidth={4} />
      <text x={sx + 30} y={sy - 40} fontFamily={HEAD} fontSize={34} fill={INK}>SYENE</text>
      {/* stick at Alexandria */}
      <line x1={ax} y1={ay} x2={ax2} y2={ay2} stroke="#8B5E34" strokeWidth={12} strokeLinecap="round" />
      <line x1={ax2} y1={ay2} x2={ax2 + Math.cos(a2 + Math.PI / 2) * -10} y2={ay2} stroke={INK} strokeWidth={2} />
      <text x={ax - 260} y={ay - 50} fontFamily={HEAD} fontSize={34} fill={INK}>ALEXANDRIA</text>
      {k > 0 && (
        <g opacity={k}>
          <line x1={cx} y1={cy} x2={cx + (sx - cx) * k} y2={cy + (sy - cy) * k} stroke="#D7372B" strokeWidth={7} />
          <line x1={cx} y1={cy} x2={cx + (ax - cx) * k} y2={cy + (ay - cy) * k} stroke="#D7372B" strokeWidth={7} />
          <path d={`M ${p(a1, 90)[0]} ${p(a1, 90)[1]} A 90 90 0 0 0 ${p(a2, 90)[0]} ${p(a2, 90)[1]}`} fill="none" stroke="#FFF1A8" strokeWidth={8} />
          <text x={cx - 70} y={cy - 110} textAnchor="end" fontFamily={HEAD} fontSize={60} fill="#FFF1A8" stroke={INK} strokeWidth={6} paintOrder="stroke">{text ?? '7.2°'}</text>
          <circle cx={cx} cy={cy} r={10} fill={INK} />
        </g>
      )}
    </g>
  );
};

/* ---------------- Mansa Musa (and Egypt) ---------------- */

/** Three pyramids in the desert haze. Box 960 x 380. */
const Pyramids: React.FC = () => (
  <g>
    {[[260, 380, 230, 300], [620, 380, 300, 360], [860, 380, 150, 190]].map(([x, b, half, h], i) => (
      <g key={i}>
        <path d={`M ${x - half} ${b} L ${x} ${b - h} L ${x + half} ${b} Z`} fill="#E2C27A" {...S} />
        <path d={`M ${x} ${b - h} L ${x + half} ${b} L ${x + half * 0.2} ${b} Z`} fill="#C9A45A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
    ))}
  </g>
);

/** Camel with saddle bags of gold (variant 'plain' = no gold). Walks in place (legs swing). Box 380 x 340. */
const Camel: React.FC<{t: number; gold: boolean; seed: number}> = ({t, gold, seed}) => {
  const sw = Math.sin(t * 6 + seed) * 10;
  const bob = Math.abs(Math.sin(t * 6 + seed)) * -5;
  return (
    <g transform={`translate(0 ${bob})`}>
      {[110, 150, 250, 290].map((x, i) => (
        <g key={x} transform={`rotate(${(i % 2 ? 1 : -1) * sw} ${x} 220)`}>
          <rect x={x - 10} y={210} width={20} height={125} rx={9} fill="#B8864E" stroke={INK} strokeWidth={5} />
        </g>
      ))}
      <path d="M 70 230 Q 60 150 140 150 Q 170 70 220 140 Q 260 80 300 160 Q 330 200 310 240 Q 200 270 70 230 Z" fill="#C9965A" {...S} />
      <path d="M 300 170 Q 320 110 330 70 Q 340 40 370 44 Q 392 50 380 70 Q 360 76 352 90 Q 340 140 320 200 Z" fill="#C9965A" {...S} />
      <circle cx={362} cy={56} r={4} fill={INK} />
      <path d="M 70 200 q -30 20 -20 60" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <rect x={130} y={130} width={140} height={26} rx={8} fill="#B8382E" stroke={INK} strokeWidth={4} />
      {gold && (
        <g>
          <path d="M 120 150 Q 110 220 150 220 Q 190 220 180 150 Z" fill="#E9B83A" stroke={INK} strokeWidth={5} />
          <path d="M 220 150 Q 210 220 250 220 Q 290 220 280 150 Z" fill="#E9B83A" stroke={INK} strokeWidth={5} />
          <circle cx={150} cy={140 + Math.sin(t * 4) * 2} r={12} fill="#FFE27A" stroke={INK} strokeWidth={3} />
          <circle cx={250} cy={140 + Math.cos(t * 4) * 2} r={12} fill="#FFE27A" stroke={INK} strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

/** A heap of gold coins and bars that glints. Box 420 x 220. */
const GoldPile: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d="M 10 220 Q 80 60 210 40 Q 340 60 410 220 Z" fill="#E9B83A" {...S} />
    {Array.from({length: 16}, (_, i) => {
      const x = 60 + random(`gp${i}`) * 300;
      const y = 200 - random(`gq${i}`) * (140 - Math.abs(x - 210) * 0.5);
      return <ellipse key={i} cx={x} cy={y} rx={20} ry={9} fill="#FFD84A" stroke={INK} strokeWidth={3} />;
    })}
    <rect x={150} y={120} width={90} height={34} rx={4} fill="#F2C14E" stroke={INK} strokeWidth={4} transform="rotate(-12 195 137)" />
    {[0, 1, 2].map((i) => {
      const k = (t * 0.9 + i / 3) % 1;
      const x = 100 + i * 110, y = 90 + i * 20;
      return <path key={i} d={`M ${x} ${y - 24 * k} L ${x + 6} ${y - 6} L ${x + 24 * k} ${y} L ${x + 6} ${y + 6} L ${x} ${y + 24 * k} L ${x - 6} ${y + 6} L ${x - 24 * k} ${y} L ${x - 6} ${y - 6} Z`} fill="#FFFBEA" opacity={1 - k} />;
    })}
  </g>
);

/** Line chart titled with `text` ("GOLD VALUE|CAIRO"). Draws itself; from fireOnWord the line crashes with a red arrow. Box 760 x 560. */
const Chart: React.FC<{t: number; tt: number; fire?: number; text?: string}> = ({t, tt, fire, text}) => {
  const [title, sub] = (text ?? 'VALUE OF GOLD|CAIRO').split('|');
  const pts: [number, number][] = [[80, 260], [160, 240], [240, 250], [320, 230], [400, 238]];
  const crash: [number, number][] = [[460, 330], [520, 420], [600, 440], [680, 450]];
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 1.2) : 0;
  const draw = clamp(tt / 1.0);
  const all = [...pts.slice(0, Math.max(2, Math.ceil(draw * pts.length))), ...crash.slice(0, Math.ceil(k * crash.length))];
  return (
    <g>
      <rect x={0} y={0} width={760} height={560} rx={20} fill="#F8F4EA" {...S} />
      <text x={40} y={80} fontFamily={HEAD} fontSize={52} fill={INK}>{title}</text>
      {sub && <text x={40} y={128} fontFamily={HEAD} fontSize={32} fill="#8A7A5A">{sub}</text>}
      <path d="M 70 170 V 490 H 720" fill="none" stroke={INK} strokeWidth={6} />
      <polyline points={all.map((p) => p.join(',')).join(' ')} fill="none" stroke={k > 0 ? '#D7372B' : '#2E7A4A'} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
      {k >= 1 && <path d="M 650 400 l 50 50 l -70 6 Z" fill="#D7372B" stroke={INK} strokeWidth={4} />}
    </g>
  );
};

/** Row of simple grave crosses in snow (for burying the dead). Box 520 x 260. */
const Tombs: React.FC = () => (
  <g>
    {[80, 220, 360, 480].map((x, i) => (
      <g key={x} transform={`rotate(${(i % 2 ? 3 : -4)} ${x} 250)`}>
        <rect x={x - 9} y={60 + (i % 2) * 20} width={18} height={190 - (i % 2) * 20} fill="#8B6A44" stroke={INK} strokeWidth={4} />
        <rect x={x - 45} y={100 + (i % 2) * 20} width={90} height={18} fill="#8B6A44" stroke={INK} strokeWidth={4} />
      </g>
    ))}
    <path d="M 0 250 Q 260 220 520 250 L 520 260 L 0 260 Z" fill="#F4F8FA" stroke={INK} strokeWidth={4} />
  </g>
);

/** Heavy storm-cloud band across the top of the frame; flickers with light from fireOnWord. Box 1080 x 560. */
const StormClouds: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire !== undefined && t >= fire ? t - fire : -1;
  const flick = k >= 0 && k < 1.1 && (k < 0.12 || (k > 0.22 && k < 0.42) || (k > 0.6 && k < 0.7)) ? 1 : 0;
  return (
    <g>
      {[0, 1, 2].map((r) => (
        <path key={r} d={`M -60 ${-200} L -60 ${380 + r * 70} ${Array.from({length: 8}, (_, i) => `Q ${i * 160 + 20 + Math.sin(t * 0.4 + i + r) * 14} ${470 + r * 60 - (i % 2) * 70} ${i * 160 + 100} ${400 + r * 70}`).join(' ')} L 1140 ${380 + r * 70} L 1140 -200 Z`}
          fill={flick ? ['#B8BCD0', '#9AA0B8', '#7E86A0'][r] : ['#3A3E52', '#2E3246', '#24283A'][r]} {...S} strokeWidth={5} transform={`translate(${Math.sin(t * 0.3 + r) * 20} 0)`} />
      )).reverse()}
    </g>
  );
};

export function renderObject2(o: SceneObject, p: {t: number; tt: number; local: number; fire?: number; idx: number}): React.ReactNode {
  const {t, tt, local, fire, idx} = p;
  switch (o.kind as string) {
    case 'xmastree':
      return <XmasTree t={t} lit={o.variant === 'lit' || (fire !== undefined && t >= fire)} seed={idx} />;
    case 'notes':
      return <Notes tt={local} seed={idx} />;
    case 'football':
      return <Football t={t} />;
    case 'gift':
      return <Gift variant={o.variant} />;
    case 'lightning':
      return <Lightning t={t} fire={fire} />;
    case 'seat':
      return <Seat t={t} falling={o.variant === 'falling'} />;
    case 'stream':
      return <Stream t={t} night={o.variant === 'night'} />;
    case 'capsule':
      return <Capsule t={t} fire={fire} chutes={o.variant === 'chutes'} />;
    case 'co2filter':
      return <Co2Filter t={t} fixed={o.variant === 'fixed'} />;
    case 'stationsign':
      return <StationSign text={o.text} />;
    case 'pedestal':
      return <Pedestal text={o.text} />;
    case 'calendar':
      return <Calendar tt={local} text={o.text} head={o.variant} />;
    case 'endurance':
      return <Endurance t={t} fire={fire} sinkAfter={o.sinkAfter} />;
    case 'ice':
      return <Ice t={t} fire={fire} />;
    case 'lifeboat':
      return <Lifeboat t={t} storm={o.variant === 'storm'} />;
    case 'wave':
      return <Wave t={t + idx} />;
    case 'mountains':
      return <Mountains />;
    case 'well':
      return <Well t={t} sun={o.variant === 'sun'} fire={fire} />;
    case 'gnomon':
      return <Gnomon t={t} fire={fire} text={o.text} noShadow={o.variant === 'noshadow'} />;
    case 'sun':
      return <Sun t={t} />;
    case 'diagram':
      return <Diagram t={t} fire={fire} text={o.text} />;
    case 'pyramids':
      return <Pyramids />;
    case 'camel':
      return <Camel t={t} gold={o.variant !== 'plain'} seed={idx} />;
    case 'goldpile':
      return <GoldPile t={t} />;
    case 'chart':
      return <Chart t={t} tt={tt} fire={fire} text={o.text} />;
    case 'tombs':
      return <Tombs />;
    case 'stormclouds':
      return <StormClouds t={t} fire={fire} />;
    default:
      return renderObject3(o, p);
  }
}
