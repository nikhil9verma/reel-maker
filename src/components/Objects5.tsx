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
  slate: [460, 340],
  taxi: [620, 300],
  sickbed: [560, 300],
  bakery: [760, 640],
  curry: [420, 220],
  howdah: [720, 820],
  watertap: [320, 460],
  pour: [360, 900],
  sack: [320, 90],
  blackboard: [560, 380],
  tank: [1080, 440],
  constitution: [420, 480],
  degrees: [560, 300],
  plaster: [340, 300],
  hockey: [120, 420],
  pvc: [300, 520],
  capitol: [1000, 560],
  openhand: [300, 480],
  statemap: [1000, 1000],
  tent: [520, 360],
  clubs: [520, 300],
  mvc: [300, 520],
  tamasha: [1080, 760],
  stone: [160, 110],
  medals: [420, 380],
  carrier: [1000, 380],
  ashoka: [300, 540],
  pistol: [240, 150],
  sigwaves: [600, 520],
  airliner: [1000, 340],
  parliament: [1000, 460],
  mc: [300, 520],
  seats: [1000, 360],
  elephant: [720, 620],
  gopuram: [640, 900],
  redpaper: [460, 600],
  fruitbasket: [380, 280],
  cradle: [560, 320],
  hillfort: [1060, 620],
  portrait: [380, 500],
  steamtrain: [1060, 380],
  durbar: [1000, 620],
  capitalmap: [900, 1000],
  imperialcrown: [320, 320],
  proclamation: [420, 520],
  ambassador: [760, 360],
  spiderhole: [640, 520],
  ironGate: [600, 460],
  cash: [360, 200],
  bigdoors: [640, 720],
  jet: [520, 220],
  polartent: [420, 460],
  dogsled: [900, 260],
  runway: [1080, 200],
  puzzlemap: [900, 1000],
  unitystatue: [360, 1000],
  charpoy: [560, 260],
  armortank: [600, 300],
  signtable: [640, 320],
  clock30: [300, 340],
  flyer: [900, 300],
  ironsafe: [360, 360],
  gallows: [460, 760],
  dustletters: [700, 300],
  rover: [520, 300],
  carolbook: [360, 460],
  gavel: [300, 200],
  noticeboard: [560, 640],
  postcard: [460, 300],
  factory: [900, 520],
  bulbs: [800, 420],
  reactor: [460, 620],
  turbine: [520, 360],
  chalkwall: [760, 560],
  brickhall: [640, 420],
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


/** A forearm in a white plaster cast with a sling (Somnath Sharma's broken hand). Box 340 x 300. */
const Plaster: React.FC<{t: number}> = ({t}) => (
  <g transform={`rotate(${Math.sin(t * 2) * 2} 170 150)`}>
    <path d="M 20 40 Q 170 300 320 40" fill="none" stroke="#C9C3B4" strokeWidth={26} strokeLinecap="round" />
    <path d="M 20 40 Q 170 300 320 40" fill="none" stroke={INK} strokeWidth={4} strokeDasharray="2 0" opacity={0.0} />
    <rect x={70} y={120} width={190} height={74} rx={30} fill="#F4F1EA" {...S} />
    {[110, 150, 190, 230].map((x) => <path key={x} d={`M ${x} 126 l -10 62`} stroke="#D8D2C2" strokeWidth={4} />)}
    <ellipse cx={278} cy={156} rx={30} ry={26} fill="#B98058" {...S} />
    <path d="M 290 136 q 18 -6 22 8 M 296 156 q 18 -2 18 12" fill="none" stroke={INK} strokeWidth={5} />
  </g>
);

/** Field hockey stick standing upright. Box 120 x 420. */
const Hockey: React.FC = () => (
  <g>
    <rect x={50} y={10} width={20} height={340} rx={6} fill="#C9A23A" {...S} />
    <rect x={50} y={10} width={20} height={90} rx={6} fill="#2B2B33" stroke={INK} strokeWidth={4} />
    <path d="M 50 340 Q 40 410 100 405 Q 112 380 70 350 Z" fill="#C9A23A" {...S} />
  </g>
);

/** Param Vir Chakra: bronze disc with four vajras round a central emblem, purple ribbon. fire = shine. Box 300 x 520. */
const Pvc: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const g = fire !== undefined && t >= fire ? clamp((t - fire) / 0.6) : 0;
  return (
    <g>
      {g > 0 && <circle cx={150} cy={360} r={150 + Math.sin(t * 3) * 8} fill={palette.gold} opacity={0.3 * g} />}
      <path d="M 70 10 L 230 10 L 210 200 L 90 200 Z" fill="#6B3FA0" {...S} />
      <rect x={110} y={196} width={80} height={30} rx={6} fill="#B07A3A" {...S} />
      <circle cx={150} cy={360} r={130} fill="#B87A3A" {...S} />
      <circle cx={150} cy={360} r={100} fill="none" stroke="#8A5524" strokeWidth={5} />
      {[0, 90, 180, 270].map((a) => (
        <g key={a} transform={`rotate(${a} 150 360)`}>
          <path d="M 150 270 L 162 300 L 150 330 L 138 300 Z" fill="#D9A05A" stroke={INK} strokeWidth={4} />
          <path d="M 142 286 L 158 286 M 142 314 L 158 314" stroke={INK} strokeWidth={3} />
        </g>
      ))}
      <circle cx={150} cy={360} r={26} fill="#D9A05A" stroke={INK} strokeWidth={4} />
      <circle cx={150} cy={360} r={9} fill="#8A5524" />
    </g>
  );
};


/** Chandigarh's Capitol: the Assembly (brise-soleil grid, curved tower, pyramid) and the Open Hand on its mast.
 *  fireOnWord draws a red dashed line down the middle; text "LEFT|RIGHT" labels the halves after it. Box 1000 x 560. */
const Capitol: React.FC<{t: number; fire?: number; text?: string}> = ({t, fire, text}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 0.9) : 0;
  const [l, r] = (text ?? '|').split('|');
  const sway = Math.sin(t * 0.8) * 6;
  return (
    <g>
      <rect x={60} y={300} width={760} height={240} fill="#D8D2C4" {...S} />
      {Array.from({length: 13}, (_, i) => <path key={i} d={`M ${100 + i * 56} 320 V 520`} stroke="#9A9486" strokeWidth={5} />)}
      {[360, 420, 480].map((y) => <path key={y} d={`M 70 ${y} H 810`} stroke="#9A9486" strokeWidth={5} />)}
      <path d="M 40 300 Q 440 250 840 300 L 840 320 L 40 320 Z" fill="#C4BDAE" {...S} />
      <path d="M 310 300 Q 340 230 316 170 L 424 150 Q 404 230 430 300 Z" fill="#E6E0D2" {...S} />
      <path d="M 300 176 L 440 146" stroke={INK} strokeWidth={8} />
      {[110, 230, 590, 710].map((x) => <path key={x} d={`M ${x} 540 V 430`} stroke={INK} strokeWidth={8} />)}
      <path d="M 80 430 Q 160 380 240 420 Q 280 440 300 400 L 300 440 L 80 440 Z" fill="#B8B0A0" {...S} />
      <path d="M 560 400 Q 600 440 640 420 Q 720 380 790 430 L 790 440 L 560 440 Z" fill="#B8B0A0" {...S} />
      <path d="M 560 300 L 620 200 L 680 300 Z" fill="#E6E0D2" {...S} />
      <rect x={380} y={430} width={120} height={110} fill="#3A3E44" {...S} />
      <path d="M 900 540 V 200" stroke={INK} strokeWidth={10} />
      <g transform={`rotate(${sway} 900 200)`}>
        <path d="M 850 200 L 850 120 Q 850 100 866 100 L 866 70 Q 866 56 880 56 Q 894 56 894 70 L 894 60 Q 894 46 908 46 Q 922 46 922 62 L 922 76 Q 922 64 936 64 Q 950 64 950 80 L 950 200 Z" fill="#E6E0D2" {...S} />
      </g>
      {k > 0 && <path d="M 440 0 L 440 560" stroke={palette.stampRed} strokeWidth={12} strokeDasharray="34 22" opacity={k} />}
      {k >= 1 && l && <text x={240} y={250} textAnchor="middle" fontFamily={HEAD} fontSize={58} fill="#2F6B45" stroke={INK} strokeWidth={2}>{l}</text>}
      {k >= 1 && r && <text x={660} y={250} textAnchor="middle" fontFamily={HEAD} fontSize={58} fill="#C8643A" stroke={INK} strokeWidth={2}>{r}</text>}
    </g>
  );
};

/** The Open Hand monument alone: a big raised palm on a mast that turns in the wind. Box 300 x 480. */
const OpenHand: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d="M 150 480 V 230" stroke={INK} strokeWidth={14} />
    <g transform={`rotate(${Math.sin(t * 0.8) * 7} 150 230)`}>
      <path d="M 60 240 L 60 110 Q 60 86 84 86 L 84 50 Q 84 26 108 26 Q 132 26 132 50 L 132 34 Q 132 10 156 10 Q 180 10 180 34 L 180 54 Q 180 32 204 32 Q 228 32 228 56 L 228 130 Q 250 110 268 124 Q 282 136 266 160 L 228 240 Z" fill="#E6E0D2" {...S} />
    </g>
  </g>
);

/** 1966 Punjab map: one state outline, fireOnWord draws the new borders and reveals PUNJAB / HARYANA / HIMACHAL,
 *  with Chandigarh starred where they meet. variant 'drawn' = already split. Box 1000 x 1000. */
const StateMap: React.FC<{t: number; fire?: number; drawn?: boolean}> = ({t, fire, drawn}) => {
  const k = drawn ? 1 : fire !== undefined && t >= fire ? clamp((t - fire) / 1.4) : 0;
  const OUT = 'M 140 200 L 460 90 L 720 120 L 900 300 L 880 560 L 760 860 L 520 940 L 300 820 L 120 560 Z';
  const f = (c: string, base: string) => (k >= 1 ? c : base);
  return (
    <g>
      <path d={OUT} fill="#EAD9B4" {...S} />
      {k > 0 && <path d="M 140 200 L 460 90 L 720 120 L 900 300 L 620 420 L 520 380 Z" fill={f('#CFE0EA', '#EAD9B4')} opacity={k} />}
      {k > 0 && <path d="M 520 380 L 620 420 L 900 300 L 880 560 L 760 860 L 520 940 L 560 600 Z" fill={f('#F0C9A0', '#EAD9B4')} opacity={k} />}
      {k > 0 && <path d="M 140 200 L 520 380 L 560 600 L 520 940 L 300 820 L 120 560 Z" fill={f('#BFD9A8', '#EAD9B4')} opacity={k} />}
      <path d={OUT} fill="none" {...S} />
      {k > 0 && <path d="M 140 200 L 520 380 L 620 420 L 900 300 M 520 380 L 560 600 L 520 940" fill="none" stroke={palette.stampRed} strokeWidth={10} strokeDasharray={`${1500 * k} 1500`} />}
      {k >= 1 && (
        <g fontFamily={HEAD} fontSize={56} stroke={INK} strokeWidth={2}>
          <text x={320} y={600} textAnchor="middle" fill="#2F6B45">PUNJAB</text>
          <text x={720} y={640} textAnchor="middle" fill="#C8643A">HARYANA</text>
          <text x={560} y={250} textAnchor="middle" fill="#3E6A8A">HIMACHAL</text>
        </g>
      )}
      <path d="M 540 360 l 12 26 l 28 4 l -20 20 l 5 28 l -25 -13 l -25 13 l 5 -28 l -20 -20 l 28 -4 Z" fill="#E2BE52" {...S} transform={`rotate(${Math.sin(t * 2) * 4} 540 400)`} />
      <text x={600} y={470} fontFamily={HEAD} fontSize={40} fill={INK}>CHANDIGARH</text>
    </g>
  );
};

/** Army tent post on a rocky shelf, red star on the flap. Box 520 x 360. */
const Tent: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d="M 20 350 L 500 350" stroke={INK} strokeWidth={6} />
    <path d="M 60 340 L 260 60 L 460 340 Z" fill="#5E6E4A" {...S} />
    <path d="M 260 60 L 300 340 L 220 340 Z" fill="#3E4A32" {...S} />
    <path d="M 260 60 L 260 20" stroke={INK} strokeWidth={6} />
    <path d={`M 260 22 L ${300 + Math.sin(t * 3) * 6} 34 L 260 46 Z`} fill="#C8323A" {...S} />
    <path d="M 150 200 l 10 22 l 24 2 l -18 16 l 6 24 l -22 -13 l -22 13 l 6 -24 l -18 -16 l 24 -2 Z" fill="#C8323A" stroke={INK} strokeWidth={3} />
  </g>
);

/** Pile of improvised weapons: wooden clubs and iron rods wrapped in barbed wire. fireOnWord lifts them a little. Box 520 x 300. */
const Clubs: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 0.3) : 0;
  const wire = (x1: number, y1: number, x2: number, y2: number) => {
    const n = 9;
    return Array.from({length: n}, (_, i) => {
      const x = x1 + ((x2 - x1) * (i + 0.5)) / n, y = y1 + ((y2 - y1) * (i + 0.5)) / n;
      return <path key={i} d={`M ${x - 10} ${y - 12} L ${x + 10} ${y + 12} M ${x + 10} ${y - 12} L ${x - 10} ${y + 12}`} stroke="#9AA0A8" strokeWidth={4} />;
    });
  };
  return (
    <g transform={`translate(0 ${-30 * k})`}>
      <path d="M 40 270 L 300 60" stroke="#7A4E2A" strokeWidth={30} strokeLinecap="round" />
      <path d="M 40 270 L 300 60" stroke={INK} strokeWidth={36} strokeLinecap="round" opacity={0.25} />
      <path d="M 200 280 L 470 90" stroke="#5A5E66" strokeWidth={18} strokeLinecap="round" />
      {wire(220, 266, 450, 104)}
      <path d="M 120 290 L 420 250" stroke="#8A5E3A" strokeWidth={26} strokeLinecap="round" />
      <ellipse cx={460} cy={270} rx={50} ry={30} fill="#8A8F94" {...S} />
      <ellipse cx={60} cy={210} rx={36} ry={24} fill="#7A7F84" {...S} />
    </g>
  );
};

/** Maha Vir Chakra: a five-pointed silver star with a central emblem on a half-white, half-orange ribbon. fireOnWord adds a glint. Box 300 x 520. */
const Mvc: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const g = fire !== undefined && t >= fire ? clamp(1 - Math.abs(t - fire - 0.4) / 0.4) : 0;
  return (
    <g>
      <path d="M 90 0 L 210 0 L 210 200 L 150 240 L 90 200 Z" fill="#F4F1EA" {...S} />
      <path d="M 150 0 L 210 0 L 210 200 L 150 240 Z" fill="#E8822A" />
      <path d="M 90 0 L 210 0 L 210 200 L 150 240 L 90 200 Z" fill="none" {...S} />
      <path d="M 150 240 l 34 82 l 88 6 l -68 56 l 22 86 l -76 -48 l -76 48 l 22 -86 l -68 -56 l 88 -6 Z" fill="#C9CDD3" {...S} />
      <circle cx={150} cy={390} r={40} fill="#E2BE52" {...S} />
      <path d="M 130 390 L 150 365 L 170 390 L 150 415 Z" fill="#B8862A" stroke={INK} strokeWidth={3} />
      {g > 0 && <path d="M 220 300 l 10 30 l 30 10 l -30 10 l -10 30 l -10 -30 l -30 -10 l 30 -10 Z" fill="#FFFFFF" opacity={g} />}
    </g>
  );
};

/** Travelling Tamasha theatre: a canvas tent stage with red curtains, oil lamps on the front edge and a dholki.
 *  variant 'open' pulls the curtains back. Box 1080 x 760. */
const Tamasha: React.FC<{t: number; open?: boolean}> = ({t, open}) => {
  const c = open ? 0.35 : 0.5;
  return (
    <g>
      <path d="M 40 160 Q 540 20 1040 160 L 1040 200 L 40 200 Z" fill="#E8D6A8" {...S} />
      {[140, 340, 540, 740, 940].map((x) => <path key={x} d={`M ${x} 120 Q ${x + 50} 170 ${x + 100} 120`} fill="none" stroke="#C8323A" strokeWidth={8} />)}
      <rect x={60} y={200} width={960} height={420} fill="#3A2A1A" {...S} />
      <path d={`M 60 200 L ${60 + 960 * c} 200 Q ${40 + 960 * c} 420 ${60 + 960 * c - 60} 620 L 60 620 Z`} fill="#B0303A" {...S} />
      <path d={`M 1020 200 L ${1020 - 960 * c} 200 Q ${1040 - 960 * c} 420 ${1020 - 960 * c + 60} 620 L 1020 620 Z`} fill="#B0303A" {...S} />
      <rect x={20} y={620} width={1040} height={110} fill="#8A5E3A" {...S} />
      {[140, 400, 680, 940].map((x, i) => (
        <g key={x}>
          <path d={`M ${x - 22} 620 L ${x + 22} 620 L ${x + 14} 600 L ${x - 14} 600 Z`} fill="#B8862A" stroke={INK} strokeWidth={4} />
          <ellipse cx={x} cy={584 + Math.sin(t * 9 + i) * 3} rx={9} ry={16} fill="#F4C04A" />
        </g>
      ))}
      <g transform="translate(820 700)">
        <rect x={-70} y={-40} width={140} height={70} rx={30} fill="#7A3E2A" {...S} />
        <path d="M -70 -5 H 70" stroke="#E2BE52" strokeWidth={6} />
      </g>
    </g>
  );
};

/** A sharp flat river stone with a glint. Box 160 x 110. */
const Stone: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d="M 10 100 L 30 40 L 90 10 L 150 50 L 140 100 Z" fill="#8A8F94" {...S} />
    <path d="M 30 40 L 90 10 L 100 60 Z" fill="#A8ADB2" />
    <path d="M 120 30 l 4 10 l 10 4 l -10 4 l -4 10 l -4 -10 l -10 -4 l 10 -4 Z" fill="#FFFFFF" opacity={0.5 + 0.5 * Math.sin(t * 4)} />
  </g>
);

/** Two gold medals on blue ribbons, side by side, glinting. Box 420 x 380. */
const Medals: React.FC<{t: number}> = ({t}) => (
  <g>
    {[110, 310].map((x, i) => (
      <g key={x} transform={`rotate(${(i ? 1 : -1) * 6} ${x} 200)`}>
        <path d={`M ${x - 50} 0 L ${x + 50} 0 L ${x + 30} 170 L ${x - 30} 170 Z`} fill="#2F4A8A" {...S} />
        <path d={`M ${x} 0 L ${x} 170`} stroke="#E2BE52" strokeWidth={8} />
        <circle cx={x} cy={260} r={90} fill="#E2BE52" {...S} />
        <circle cx={x} cy={260} r={62} fill="none" stroke="#B8862A" strokeWidth={6} />
        <path d={`M ${x} 222 l 11 24 l 26 3 l -20 17 l 6 26 l -23 -13 l -23 13 l 6 -26 l -20 -17 l 26 -3 Z`} fill="#B8862A" />
        <path d={`M ${x + 40} 200 l 5 14 l 14 5 l -14 5 l -5 14 l -5 -14 l -14 -5 l 14 -5 Z`} fill="#FFFFFF" opacity={0.5 + 0.5 * Math.sin(t * 3 + i * 2)} />
      </g>
    ))}
  </g>
);


/** Aircraft carrier, side view, bow to the right: flat deck, island with mast, parked jets.
 *  variant 'ghost' draws it as a flickering, dashed, see-through decoy. Box 1000 x 380. */
const Carrier: React.FC<{t: number; ghost?: boolean}> = ({t, ghost}) => {
  const op = ghost ? 0.45 + 0.15 * Math.sin(t * 7) + 0.1 * Math.sin(t * 17) : 1;
  const st = ghost ? {stroke: '#DDEBFF', strokeWidth: 5, strokeDasharray: '18 12', strokeLinejoin: 'round' as const} : S;
  const hull = ghost ? 'rgba(200,225,255,0.18)' : '#5E6878';
  const deck = ghost ? 'rgba(200,225,255,0.10)' : '#7A8494';
  return (
    <g opacity={op}>
      <path d="M 20 210 L 980 210 L 930 340 L 90 340 Z" fill={hull} {...st} />
      <rect x={0} y={180} width={1000} height={32} fill={deck} {...st} />
      <path d="M 620 180 L 620 90 L 720 90 L 740 180 Z" fill={hull} {...st} />
      <path d="M 670 90 L 670 20 M 650 44 L 690 44" stroke={ghost ? '#DDEBFF' : INK} strokeWidth={6} />
      {[140, 300, 450].map((x) => (
        <path key={x} d={`M ${x} 178 L ${x + 90} 178 L ${x + 70} 160 L ${x + 40} 160 L ${x + 30} 140 L ${x + 20} 160 Z`} fill={ghost ? 'none' : '#9AA4B2'} {...st} strokeWidth={4} />
      ))}
      {!ghost && <text x={500} y={290} textAnchor="middle" fontFamily={HEAD} fontSize={44} fill="#E4E8EE">R11</text>}
      {ghost && <text x={500} y={290} textAnchor="middle" fontFamily={HEAD} fontSize={44} fill="#DDEBFF" opacity={0.8}>?</text>}
    </g>
  );
};

/** Ashoka Chakra medal: round gilt medal with the 24-spoke wheel inside a lotus wreath, on a green ribbon with a saffron stripe.
 *  fireOnWord adds a glint. Box 300 x 540. */
const Ashoka: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const g = fire !== undefined && t >= fire ? clamp(1 - Math.abs(t - fire - 0.4) / 0.4) : 0;
  return (
    <g>
      <path d="M 90 0 L 210 0 L 210 200 L 150 240 L 90 200 Z" fill="#2E7D4A" {...S} />
      <rect x={140} y={0} width={20} height={230} fill="#E8822A" />
      <path d="M 90 0 L 210 0 L 210 200 L 150 240 L 90 200 Z" fill="none" {...S} />
      <circle cx={150} cy={380} r={140} fill="#E2BE52" {...S} />
      <circle cx={150} cy={380} r={112} fill="none" stroke="#B8862A" strokeWidth={10} strokeDasharray="20 10" />
      <circle cx={150} cy={380} r={70} fill="none" stroke="#22397A" strokeWidth={8} />
      {Array.from({length: 24}, (_, i) => {
        const a = (i / 24) * Math.PI * 2 + t * 0.4;
        return <path key={i} d={`M ${150} ${380} L ${150 + Math.cos(a) * 66} ${380 + Math.sin(a) * 66}`} stroke="#22397A" strokeWidth={4} />;
      })}
      <circle cx={150} cy={380} r={12} fill="#22397A" />
      {g > 0 && <path d="M 230 300 l 10 30 l 30 10 l -30 10 l -10 30 l -10 -30 l -30 -10 l 30 -10 Z" fill="#FFFFFF" opacity={g} />}
    </g>
  );
};

/** A 9 mm pistol, muzzle to the right. fireOnWord shows a muzzle flash. Box 240 x 150. */
const Pistol: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const f = fire !== undefined && t >= fire && t < fire + 0.35 ? 1 - (t - fire) / 0.35 : 0;
  return (
    <g>
      <path d="M 20 20 L 190 20 L 190 62 L 90 62 L 70 140 L 22 140 L 40 62 L 20 62 Z" fill="#2C2E33" {...S} />
      <path d="M 84 62 Q 100 96 120 62" fill="none" stroke={INK} strokeWidth={5} />
      <path d="M 30 32 H 180" stroke="#5A5E66" strokeWidth={5} />
      {f > 0 && <path d="M 196 41 l 30 -26 l -6 20 l 22 4 l -22 8 l 8 24 l -32 -18 Z" fill="#FFD27A" stroke="#E8822A" strokeWidth={4} opacity={f} />}
    </g>
  );
};

/** Radio signal: a short mast pulsing concentric arcs upward (fake radio traffic). Box 600 x 520. */
const SigWaves: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d="M 300 520 L 300 380 M 270 520 L 300 400 L 330 520" stroke={INK} strokeWidth={8} fill="none" />
    <circle cx={300} cy={372} r={14} fill="#C8323A" {...S} strokeWidth={4} />
    {Array.from({length: 4}, (_, i) => {
      const k = ((t * 0.9 + i / 4) % 1);
      const r = 40 + k * 260;
      return <path key={i} d={`M ${300 - r} ${372 - r * 0.2} Q 300 ${372 - r * 1.25} ${300 + r} ${372 - r * 0.2}`} fill="none" stroke="#F4C04A" strokeWidth={10 - k * 6} opacity={1 - k} strokeLinecap="round" />;
    })}
  </g>
);

/** Airliner (A300-style) in profile, nose to the right, white with a red cheatline and tail.
 *  text paints a short label on the fuselage (e.g. "IC 814"). Box 1000 x 340. */
const Airliner: React.FC<{t: number; text?: string}> = ({t, text}) => (
  <g>
    <path d="M 60 200 Q 40 150 120 140 L 860 140 Q 980 150 990 200 Q 980 250 860 256 L 120 256 Q 60 250 60 200 Z" fill="#F4F1EA" {...S} />
    <path d="M 70 214 L 980 214" stroke="#C8323A" strokeWidth={14} />
    <path d="M 80 140 L 40 20 L 140 20 L 230 140 Z" fill="#C8323A" {...S} />
    <path d="M 420 230 L 300 330 L 380 330 L 560 236 Z" fill="#D8D4CA" {...S} />
    <ellipse cx={470} cy={292} rx={50} ry={22} fill="#9AA0A8" {...S} strokeWidth={4} />
    {Array.from({length: 14}, (_, i) => <rect key={i} x={200 + i * 44} y={166} width={20} height={22} rx={8} fill="#5E7FA8" stroke={INK} strokeWidth={3} />)}
    <path d="M 900 168 Q 950 168 972 194 L 900 194 Z" fill="#5E7FA8" stroke={INK} strokeWidth={3} />
    {text && <text x={160} y={118} fontFamily={HEAD} fontSize={44} fill="#F4F1EA" stroke={INK} strokeWidth={2}>{text}</text>}
    <circle cx={110} cy={70} r={6} fill="#FF5A5A" opacity={0.5 + 0.5 * Math.sin(t * 8)} />
  </g>
);

/** Parliament House, New Delhi: a long circular colonnade under a low red-sandstone base. fireOnWord adds smoke and a flash. Box 1000 x 460. */
const Parliament: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 0.5) : 0;
  return (
    <g>
      <path d="M 20 440 L 980 440 L 940 360 L 60 360 Z" fill="#B0674A" {...S} />
      <path d="M 80 360 L 80 190 L 920 190 L 920 360 Z" fill="#E8D6B4" {...S} />
      {Array.from({length: 22}, (_, i) => <rect key={i} x={100 + i * 37} y={200} width={16} height={150} fill="#F4ECD8" stroke={INK} strokeWidth={3} />)}
      <path d="M 60 190 L 940 190 L 900 150 L 100 150 Z" fill="#C8A47A" {...S} />
      <path d="M 420 150 Q 500 70 580 150 Z" fill="#C8A47A" {...S} />
      <path d="M 500 92 L 500 40" stroke={INK} strokeWidth={5} />
      <path d="M 500 40 L 540 50 L 500 60 Z" fill="#E8822A" stroke={INK} strokeWidth={3} />
      {k > 0 && [0, 1, 2].map((i) => (
        <circle key={i} cx={260 + i * 220} cy={300 - k * (120 + i * 30) - ((t * 20) % 40)} r={40 + k * 50} fill="#5A5248" opacity={0.6 * k} />
      ))}
      {k > 0 && k < 1 && <circle cx={480} cy={330} r={60 + k * 120} fill="#FFD27A" opacity={1 - k} />}
    </g>
  );
};

/** Military Cross: a silver cross pattée on a white-purple-white ribbon. fireOnWord adds a glint. Box 300 x 520. */
const MilitaryCross: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const g = fire !== undefined && t >= fire ? clamp(1 - Math.abs(t - fire - 0.4) / 0.4) : 0;
  return (
    <g>
      <path d="M 90 0 L 210 0 L 210 200 L 90 200 Z" fill="#F4F1EA" {...S} />
      <rect x={120} y={0} width={60} height={200} fill="#6B3E8A" />
      <path d="M 90 0 L 210 0 L 210 200 L 90 200 Z" fill="none" {...S} />
      <path d="M 130 220 L 170 220 L 160 300 L 240 290 L 240 330 L 160 320 L 170 400 L 130 400 L 140 320 L 60 330 L 60 290 L 140 300 Z" fill="#C9CDD3" {...S} />
      <circle cx={150} cy={310} r={18} fill="#A8ADB2" stroke={INK} strokeWidth={3} />
      {g > 0 && <path d="M 230 250 l 10 30 l 30 10 l -30 10 l -10 30 l -10 -30 l -30 -10 l 30 -10 Z" fill="#FFFFFF" opacity={g} />}
    </g>
  );
};

/** Rows of airline seats seen from the aisle, with headrest covers. Box 1000 x 360. */
const Seats: React.FC = () => (
  <g>
    {[0, 1, 2].map((r) => (
      <g key={r} transform={`translate(${r * 40} ${r * 30})`}>
        {[0, 1, 2, 3, 4, 5].map((c) => (
          <g key={c}>
            <rect x={40 + c * 150} y={60} width={110} height={220} rx={26} fill={r === 2 ? '#2F4A8A' : '#3E5A9A'} {...S} strokeWidth={5} />
            <rect x={58 + c * 150} y={74} width={74} height={40} rx={10} fill="#F4F1EA" stroke={INK} strokeWidth={3} />
          </g>
        ))}
      </g>
    ))}
  </g>
);


/** Temple elephant (faces left): grey, painted forehead (namam), red-gold caparison, trunk sways. fireOnWord = trunk lashes out with a dust burst. Box 720 x 620. */
const Elephant: React.FC<{t: number; fire?: number; rut?: boolean}> = ({t, fire, rut}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 0.3) : 0;
  const back = fire !== undefined && t >= fire ? clamp(1 - (t - fire - 0.3) / 0.8) : 0;
  const sway = Math.sin(t * 2.2) * 8 * (1 - k);
  const lash = k * back * 70;
  const G = '#8E949B', GD = '#6E747B';
  return (
    <g transform="translate(720 0) scale(-1 1)">
      <rect x={150} y={420} width={70} height={190} rx={16} fill={GD} {...S} />
      <rect x={430} y={420} width={70} height={190} rx={16} fill={GD} {...S} />
      <ellipse cx={360} cy={360} rx={270} ry={170} fill={G} {...S} />
      <rect x={220} y={440} width={72} height={175} rx={16} fill={G} {...S} />
      <rect x={500} y={440} width={72} height={175} rx={16} fill={G} {...S} />
      <path d="M 220 230 Q 360 200 470 240 L 460 420 Q 340 450 230 420 Z" fill="#B8322E" {...S} />
      <path d="M 232 400 Q 345 430 456 400" fill="none" stroke="#E2BE52" strokeWidth={10} />
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={260 + i * 45} cy={424} r={9} fill="#E2BE52" stroke={INK} strokeWidth={3} />)}
      <path d="M 90 120 q 120 -40 120 120 q -20 120 -110 90 Z" fill={GD} {...S} />
      <ellipse cx={600} cy={230} rx={110} ry={120} fill={G} {...S} />
      <path d="M 520 140 q -90 30 -70 150 q 40 70 100 20 Z" fill={GD} {...S} />
      <g transform={`rotate(${sway - lash} 650 300)`}>
        <path d="M 640 290 Q 700 380 690 470 Q 686 540 650 560 Q 630 566 636 546 Q 660 520 652 470 Q 640 400 600 330 Z" fill={G} {...S} />
      </g>
      <path d="M 640 330 q 40 30 56 10" fill="#F4F1EA" {...S} strokeWidth={5} />
      <circle cx={640} cy={210} r={9} fill={INK} />
      <path d="M 590 120 L 600 200 M 610 118 L 610 200 M 630 120 L 620 200" stroke="#F4F1EA" strokeWidth={7} strokeLinecap="round" />
      <path d="M 610 128 L 610 196" stroke="#C8323A" strokeWidth={6} strokeLinecap="round" />
      {rut && <path d="M 662 226 q 8 30 -2 60" fill="none" stroke="#3A3430" strokeWidth={8} strokeLinecap="round" opacity={0.8} />}
      {k > 0 && back > 0 && [0, 1, 2, 3].map((i) => (
        <circle key={i} cx={700 - i * 40 + k * 20} cy={560 - i * 18} r={20 + k * 30} fill="#C9B08A" opacity={0.7 * back} />
      ))}
    </g>
  );
};

/** South Indian temple gopuram: tiered tower with painted bands and kalasam finials. Box 640 x 900. */
const Gopuram: React.FC<{t: number}> = ({t}) => {
  const tiers = [0, 1, 2, 3, 4, 5];
  const cols = ['#E8D6B4', '#E8822A', '#E8D6B4', '#4E8F7A', '#E8D6B4', '#C8323A'];
  return (
    <g>
      <rect x={60} y={700} width={520} height={200} fill="#E8D6B4" {...S} />
      <path d="M 250 900 L 250 780 Q 320 720 390 780 L 390 900 Z" fill="#3A2A20" {...S} />
      {tiers.map((i) => {
        const w = 500 - i * 66, y = 700 - (i + 1) * 92;
        return (
          <g key={i}>
            <rect x={320 - w / 2} y={y} width={w} height={92} fill={cols[i]} {...S} />
            {Array.from({length: Math.max(2, 7 - i)}, (_, j) => (
              <rect key={j} x={320 - w / 2 + 18 + j * ((w - 50) / Math.max(1, 6 - i))} y={y + 22} width={20} height={48} rx={8} fill="#F4F1EA" stroke={INK} strokeWidth={3} />
            ))}
          </g>
        );
      })}
      <path d="M 170 148 Q 320 40 470 148 Z" fill="#E8822A" {...S} />
      {[230, 320, 410].map((x) => <path key={x} d={`M ${x} ${100 + (x === 320 ? -30 : 0)} q -14 -30 0 -50 q 14 20 0 50 Z`} fill="#E2BE52" {...S} strokeWidth={4} />)}
      <circle cx={320} cy={60 + Math.sin(t * 3) * 2} r={0} />
    </g>
  );
};

/** Bharati's weekly "India", printed on red paper. Box 460 x 600. */
const RedPaper: React.FC<{t: number; text?: string}> = ({text}) => (
  <g>
    <rect x={10} y={10} width={440} height={580} fill="#C8323A" {...S} />
    <text x={230} y={100} textAnchor="middle" fontFamily={HEAD} fontSize={78} fill="#FBF6EA" stroke={INK} strokeWidth={3}>{text ?? 'INDIA'}</text>
    <path d="M 40 130 H 420 M 40 142 H 420" stroke={INK} strokeWidth={4} />
    <rect x={40} y={170} width={180} height={150} fill="#9E2228" stroke={INK} strokeWidth={4} />
    <path d="M 60 300 L 110 220 L 150 270 L 175 240 L 200 300 Z" fill="#F4E7C8" stroke={INK} strokeWidth={3} />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M 245 ${185 + i * 24} H ${400 - (i % 3) * 30}`} stroke="#3A1416" strokeWidth={8} strokeLinecap="round" />)}
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={'b' + i} d={`M 45 ${360 + i * 26} H ${415 - (i % 4) * 40}`} stroke="#3A1416" strokeWidth={8} strokeLinecap="round" />)}
  </g>
);

/** Woven fruit basket heaped with leaves; variant 'prince' shows a sleeping baby's face peeking out. Box 380 x 280. */
const FruitBasket: React.FC<{t: number; prince?: boolean}> = ({t, prince}) => (
  <g>
    <path d="M 40 110 Q 190 -10 340 110" fill="none" stroke="#8A5A2E" strokeWidth={14} strokeLinecap="round" />
    <path d="M 40 110 Q 190 -10 340 110" fill="none" stroke={INK} strokeWidth={4} />
    {prince && (
      <g>
        <circle cx={190} cy={112} r={44} fill="#E0B48A" {...S} />
        <path d="M 168 112 q 8 6 16 0 M 198 112 q 8 6 16 0" fill="none" stroke={INK} strokeWidth={4} />
        <path d="M 150 92 Q 190 56 230 92 Z" fill="#E2BE52" {...S} strokeWidth={4} />
      </g>
    )}
    {[60, 110, 160, 220, 270, 320].map((x, i) => (
      <path key={x} d={`M ${x} 128 q ${i % 2 ? 30 : -30} -50 ${i % 2 ? 50 : -10} -${60 + (i % 3) * 10} q -10 50 -${i % 2 ? 50 : -10} 60 Z`} fill={i % 2 ? '#4E8F4A' : '#6FAE5A'} {...S} strokeWidth={4} transform={`rotate(${Math.sin(t * 2 + i) * 3} ${x} 128)`} />
    ))}
    {[120, 250].map((x) => <circle key={x} cx={x} cy={120} r={26} fill="#E8822A" {...S} strokeWidth={4} />)}
    <path d="M 30 120 L 350 120 L 320 270 L 60 270 Z" fill="#C8924A" {...S} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${40 + i * 4} ${150 + i * 32} H ${340 - i * 4}`} stroke="#8A5A2E" strokeWidth={6} />)}
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={'v' + i} d={`M ${80 + i * 38} 124 L ${86 + i * 34} 266`} stroke="#8A5A2E" strokeWidth={4} />)}
  </g>
);

/** Royal bed with carved posts and a blanket over a small sleeping child. Box 560 x 320. */
const Cradle: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={30} y={40} width={26} height={260} rx={8} fill="#8A5A2E" {...S} />
    <rect x={504} y={40} width={26} height={260} rx={8} fill="#8A5A2E" {...S} />
    <circle cx={43} cy={34} r={20} fill="#E2BE52" {...S} strokeWidth={4} />
    <circle cx={517} cy={34} r={20} fill="#E2BE52" {...S} strokeWidth={4} />
    <rect x={40} y={170} width={480} height={70} rx={14} fill="#8A5A2E" {...S} />
    <rect x={56} y={140} width={448} height={40} rx={16} fill="#F4F1EA" {...S} strokeWidth={5} />
    <ellipse cx={120} cy={138} rx={58} ry={26} fill="#FBF6EA" {...S} strokeWidth={4} />
    <path d={`M 150 150 Q 300 ${96 + Math.sin(t * 1.6) * 3} 460 150 Z`} fill="#6B3E8A" {...S} strokeWidth={5} />
    <path d="M 170 146 Q 300 112 440 146" fill="none" stroke="#E2BE52" strokeWidth={5} />
    <circle cx={140} cy={122} r={26} fill="#E0B48A" {...S} strokeWidth={4} />
    <path d="M 128 122 q 6 5 12 0" fill="none" stroke={INK} strokeWidth={3} />
  </g>
);

/** Rajput hill fort: crenellated walls snaking over a rocky hill, a palace block and a saffron flag. Box 1060 x 620. */
const HillFort: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d="M 0 620 Q 120 380 330 330 Q 560 270 760 320 Q 960 380 1060 620 Z" fill="#9C8A6A" {...S} />
    <path d="M 60 470 L 60 400 L 980 400 L 980 470" fill="none" />
    <path d="M 80 430 Q 280 300 520 300 Q 780 300 980 430 L 980 470 Q 780 350 520 350 Q 280 350 80 470 Z" fill="#D8B88A" {...S} />
    {Array.from({length: 18}, (_, i) => {
      const x = 110 + i * 48; const y = 330 - Math.sin((i / 17) * Math.PI) * 30 + (i < 3 || i > 15 ? 60 : 0);
      return <rect key={i} x={x} y={y - 22} width={26} height={24} fill="#D8B88A" stroke={INK} strokeWidth={4} />;
    })}
    <rect x={400} y={150} width={240} height={170} fill="#E8D6B4" {...S} />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${430 + i * 70} 310 L ${430 + i * 70} 250 Q ${455 + i * 70} 220 ${480 + i * 70} 250 L ${480 + i * 70} 310 Z`} fill="#5A4A3A" stroke={INK} strokeWidth={4} />)}
    {[0, 1, 2].map((i) => <path key={'c' + i} d={`M ${400 + i * 100} 150 Q ${440 + i * 100} 100 ${480 + i * 100} 150 Z`} fill="#E8D6B4" {...S} strokeWidth={4} />)}
    <rect x={420} y={180} width={200} height={20} fill="#C8924A" stroke={INK} strokeWidth={3} />
    <path d="M 520 110 L 520 30" stroke={INK} strokeWidth={6} />
    <path d={`M 520 30 L ${600 + Math.sin(t * 4) * 8} ${48 + Math.sin(t * 4) * 4} L 520 66 Z`} fill="#E8822A" stroke={INK} strokeWidth={4} />
  </g>
);

/** Garlanded portrait on an easel-frame; variant 'bharati' draws a turbaned, moustached poet. Box 380 x 500. */
const Portrait: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={30} y={20} width={320} height={400} fill="#8A5A2E" {...S} />
    <rect x={60} y={50} width={260} height={340} fill="#F4E7C8" stroke={INK} strokeWidth={4} />
    <path d="M 90 390 Q 190 250 290 390 Z" fill="#F4F1EA" {...S} strokeWidth={4} />
    <circle cx={190} cy={210} r={70} fill="#B98058" {...S} strokeWidth={5} />
    <path d="M 110 180 Q 120 100 190 100 Q 270 100 270 180 Q 240 150 190 156 Q 140 150 110 180 Z" fill="#F4F1EA" {...S} strokeWidth={5} />
    <path d="M 150 238 q 20 18 40 0 q 20 18 40 0" fill="#1A1620" stroke={INK} strokeWidth={4} />
    <circle cx={165} cy={205} r={6} fill={INK} />
    <circle cx={215} cy={205} r={6} fill={INK} />
    <path d="M 182 178 L 182 196 M 190 176 L 190 196 M 198 178 L 198 196" stroke="#C8323A" strokeWidth={4} />
    <path d={`M 40 40 Q 190 ${300 + Math.sin(t * 1.5) * 4} 340 40`} fill="none" stroke="#E2BE52" strokeWidth={22} strokeDasharray="2 20" strokeLinecap="round" />
    <path d={`M 40 40 Q 190 ${300 + Math.sin(t * 1.5) * 4} 340 40`} fill="none" stroke="#E8822A" strokeWidth={14} strokeDasharray="2 22" strokeDashoffset={11} strokeLinecap="round" />
    <path d="M 120 420 L 80 500 M 260 420 L 300 500" stroke={INK} strokeWidth={8} />
  </g>
);

/** 1853-style steam train: tall bell funnel, brass dome, green engine with a name plate (`text`), two open carriages with passengers' heads. Smoke puffs; wheels turn. Box 1060 x 380. */
const SteamTrain: React.FC<{t: number; text?: string}> = ({t, text}) => (
  <g>
    {[0, 1, 2, 3, 4].map((i) => {
      const p = (t * 0.8 + i * 0.2) % 1;
      return <circle key={i} cx={905 - p * 520} cy={40 - p * 140} r={26 + p * 50} fill="#E4E0D6" stroke={INK} strokeWidth={3} opacity={0.85 * (1 - p)} />;
    })}
    {[0, 1].map((c) => (
      <g key={c} transform={`translate(${c * 300} 0)`}>
        <rect x={20} y={200} width={270} height={100} rx={8} fill={c ? '#8A3A2A' : '#A8562E'} {...S} />
        <path d="M 10 200 L 300 200" stroke={INK} strokeWidth={8} />
        {[0, 1, 2, 3].map((h) => (
          <g key={h}>
            <circle cx={60 + h * 60} cy={185} r={22} fill={['#C69068', '#B98058', '#D2A47A', '#A87048'][(h + c) % 4]} stroke={INK} strokeWidth={4} />
            <path d={`M ${40 + h * 60} 176 Q ${60 + h * 60} ${150 - (h % 2) * 6} ${80 + h * 60} 176 Z`} fill={['#F4F1EA', '#2E2E36', '#E8822A', '#4E8F7A'][(h + c * 2) % 4]} stroke={INK} strokeWidth={3} />
          </g>
        ))}
        {[70, 240].map((x) => (
          <g key={x} transform={`rotate(${t * 360} ${x} 320)`}>
            <circle cx={x} cy={320} r={34} fill="#3A3A44" {...S} />
            <path d={`M ${x - 30} 320 H ${x + 30} M ${x} 290 V 350`} stroke="#8A93A6" strokeWidth={4} />
          </g>
        ))}
      </g>
    ))}
    <rect x={630} y={130} width={110} height={170} fill="#2F6B45" {...S} />
    <rect x={645} y={150} width={60} height={50} rx={6} fill="#BFE3F0" stroke={INK} strokeWidth={4} />
    <path d="M 620 130 L 750 130 L 740 110 L 630 110 Z" fill="#1F4B30" {...S} strokeWidth={4} />
    <rect x={740} y={190} width={240} height={110} rx={50} fill="#2F6B45" {...S} />
    <path d="M 790 190 V 300 M 870 190 V 300" stroke="#E2BE52" strokeWidth={6} />
    <path d="M 820 190 Q 820 150 850 150 Q 880 150 880 190 Z" fill="#E2BE52" {...S} strokeWidth={4} />
    <path d="M 900 190 L 910 90 L 880 50 L 960 50 L 930 90 L 940 190 Z" fill="#2A2A33" {...S} />
    <path d="M 975 300 L 1040 300 L 990 250 Z" fill="#8A93A6" {...S} strokeWidth={4} />
    <circle cx={985} cy={230} r={14} fill="#FFE8A8" stroke={INK} strokeWidth={3} />
    {text && (
      <g>
        <rect x={760} y={226} width={200} height={44} rx={8} fill="#E2BE52" stroke={INK} strokeWidth={4} />
        <text x={860} y={258} textAnchor="middle" fontFamily={HEAD} fontSize={30} fill={INK}>{text}</text>
      </g>
    )}
    {[680, 800, 920].map((x, i) => (
      <g key={x} transform={`rotate(${t * 420 + i * 30} ${x} 318)`}>
        <circle cx={x} cy={318} r={i === 1 ? 48 : 36} fill="#3A3A44" {...S} />
        <path d={`M ${x - 30} 318 H ${x + 30} M ${x} 288 V 348`} stroke="#8A93A6" strokeWidth={4} />
      </g>
    ))}
    <rect x={0} y={360} width={1060} height={14} fill="#5A4A3E" />
  </g>
);

/** The 1911 Durbar dais: a raised scarlet platform under a golden domed canopy with two thrones. Box 1000 x 620. */
const Durbar: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d="M 40 620 L 960 620 L 900 470 L 100 470 Z" fill="#B8322E" {...S} />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${100 + i * 20} ${510 + i * 36} H ${900 - i * 20}`} stroke="#8A1F2A" strokeWidth={6} />)}
    {[180, 820].map((x) => <rect key={x} x={x - 14} y={180} width={28} height={290} fill="#E2BE52" {...S} strokeWidth={5} />)}
    <path d="M 130 190 L 870 190 L 820 140 L 180 140 Z" fill="#E2BE52" {...S} />
    <path d="M 330 140 Q 500 -10 670 140 Z" fill="#E2BE52" {...S} />
    <path d="M 500 40 L 500 -10" stroke={INK} strokeWidth={6} />
    <circle cx={500} cy={-16} r={12} fill="#E2BE52" stroke={INK} strokeWidth={4} />
    {Array.from({length: 12}, (_, i) => <path key={i} d={`M ${150 + i * 60} 190 q 30 ${26 + Math.sin(t * 2 + i) * 3} 60 0`} fill="#C8323A" stroke={INK} strokeWidth={3} />)}
    {[400, 600].map((x) => (
      <g key={x}>
        <path d={`M ${x - 60} 470 L ${x - 60} 330 Q ${x} 270 ${x + 60} 330 L ${x + 60} 470 Z`} fill="#E2BE52" {...S} strokeWidth={5} />
        <rect x={x - 46} y={360} width={92} height={90} rx={10} fill="#6B3E8A" stroke={INK} strokeWidth={4} />
      </g>
    ))}
  </g>
);

/** Stylised map of India: Calcutta and Delhi dots; fireOnWord draws an arrow from Calcutta to Delhi and makes Delhi glow. Box 900 x 1000. */
const CapitalMap: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 0.9) : 0;
  const D = [330, 300], C = [640, 520];
  const mx = C[0] + (D[0] - C[0]) * k, my = C[1] + (D[1] - C[1]) * k;
  return (
    <g>
      <path d="M 300 40 L 380 60 L 420 140 L 400 200 L 470 250 L 560 290 L 640 330 L 720 300 L 820 280 L 860 330 L 780 380 L 720 440 L 660 500 L 600 560 L 560 640 L 520 720 L 480 820 L 430 960 L 400 960 L 360 840 L 320 720 L 270 600 L 200 560 L 120 520 L 80 470 L 150 430 L 180 360 L 230 300 L 240 220 L 260 120 Z" fill="#E8D6B4" {...S} />
      <circle cx={C[0]} cy={C[1]} r={18} fill={k > 0.9 ? '#8A93A6' : '#C8323A'} stroke={INK} strokeWidth={4} />
      <text x={C[0] + 30} y={C[1] + 12} fontFamily={HEAD} fontSize={44} fill={INK}>CALCUTTA</text>
      <circle cx={D[0]} cy={D[1]} r={18 + (k >= 1 ? 6 + Math.sin(t * 6) * 4 : 0)} fill={k >= 1 ? '#E2BE52' : '#8A93A6'} stroke={INK} strokeWidth={4} />
      <text x={D[0] - 30} y={D[1] - 30} textAnchor="end" fontFamily={HEAD} fontSize={44} fill={INK}>DELHI</text>
      {k > 0 && (
        <g>
          <path d={`M ${C[0]} ${C[1]} L ${mx} ${my}`} stroke="#C8323A" strokeWidth={12} strokeDasharray="24 14" strokeLinecap="round" />
          <circle cx={mx} cy={my} r={16} fill="#C8323A" stroke={INK} strokeWidth={4} />
        </g>
      )}
    </g>
  );
};

/** The Imperial Crown of India: gold arches, velvet cap, gems that sparkle. Box 320 x 320. */
const ImperialCrown: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={40} y={250} width={240} height={50} rx={10} fill="#E2BE52" {...S} />
    <path d="M 60 250 Q 70 110 160 90 Q 250 110 260 250 Z" fill="#6B3E8A" {...S} />
    {[80, 120, 160, 200, 240].map((x) => <path key={x} d={`M ${x} 250 Q ${x + (160 - x) * 0.6} 100 160 80`} fill="none" stroke="#E2BE52" strokeWidth={14} strokeLinecap="round" />)}
    {[80, 120, 160, 200, 240].map((x) => <path key={'o' + x} d={`M ${x} 250 Q ${x + (160 - x) * 0.6} 100 160 80`} fill="none" stroke={INK} strokeWidth={3} />)}
    <path d="M 150 80 L 150 30 M 130 50 L 170 50" stroke="#E2BE52" strokeWidth={14} strokeLinecap="round" />
    <rect x={145} y={36} width={10} height={20} fill="#3FA06A" />
    {[70, 110, 160, 210, 250].map((x, i) => <circle key={x} cx={x} cy={275} r={11} fill={['#3FA06A', '#C8323A', '#4E7FD8', '#C8323A', '#3FA06A'][i]} stroke={INK} strokeWidth={3} />)}
    {[0, 1, 2].map((i) => {
      const g = (Math.sin(t * 4 + i * 2.1) + 1) / 2;
      return <path key={i} d={`M ${90 + i * 70} ${150 + (i % 2) * 40} l 8 22 l 22 8 l -22 8 l -8 22 l -8 -22 l -22 -8 l 22 -8 Z`} fill="#FFFFFF" opacity={g} />;
    })}
  </g>
);

/** Royal proclamation scroll with a red seal and the words `text`. Box 420 x 520. */
const Proclamation: React.FC<{t: number; text?: string}> = ({text}) => (
  <g>
    <rect x={40} y={40} width={340} height={440} fill="#F4E7C8" {...S} />
    <rect x={20} y={20} width={380} height={40} rx={20} fill="#D8B88A" {...S} />
    <rect x={20} y={460} width={380} height={40} rx={20} fill="#D8B88A" {...S} />
    <text x={210} y={130} textAnchor="middle" fontFamily={CHALK} fontSize={34} fill={INK}>PROCLAMATION</text>
    {(text ?? '').split('|').map((l, i) => <text key={i} x={210} y={210 + i * 56} textAnchor="middle" fontFamily={HEAD} fontSize={44} fill="#8A1F2A">{l}</text>)}
    {[0, 1, 2].map((i) => <path key={i} d={`M 80 ${340 + i * 30} H ${340 - i * 40}`} stroke="#8A7A66" strokeWidth={6} strokeLinecap="round" />)}
    <circle cx={320} cy={420} r={30} fill="#C8323A" stroke={INK} strokeWidth={4} />
  </g>
);


/** White Ambassador car with a red beacon on the roof (flashes) and a windscreen sticker (`text`). Faces right. Box 760 x 360. */
const Ambassador: React.FC<{t: number; text?: string}> = ({t, text}) => {
  const on = Math.sin(t * 14) > 0;
  return (
    <g>
      <ellipse cx={380} cy={350} rx={360} ry={12} fill="#000" opacity={0.18} />
      <path d="M 30 300 L 30 220 Q 40 190 120 185 L 210 180 L 280 100 Q 300 85 340 85 L 480 85 Q 520 85 540 105 L 610 180 L 690 190 Q 740 200 740 240 L 740 300 Z" fill="#F4F1EA" {...S} />
      <path d="M 300 110 L 360 110 L 360 180 L 245 180 Z" fill="#BFE3F0" stroke={INK} strokeWidth={5} />
      <path d="M 385 110 L 500 110 Q 515 110 525 125 L 575 180 L 385 180 Z" fill="#BFE3F0" stroke={INK} strokeWidth={5} />
      <path d="M 30 240 H 740" stroke="#C9C3B4" strokeWidth={6} />
      <rect x={700} y={215} width={40} height={24} rx={6} fill="#FFE8A8" stroke={INK} strokeWidth={4} />
      <rect x={20} y={265} width={60} height={18} rx={6} fill="#8A93A6" stroke={INK} strokeWidth={4} />
      <rect x={690} y={265} width={60} height={18} rx={6} fill="#8A93A6" stroke={INK} strokeWidth={4} />
      <rect x={395} y={50} width={60} height={38} rx={14} fill={on ? '#FF3B30' : '#A8221E'} {...S} strokeWidth={5} />
      {on && <circle cx={425} cy={62} r={70} fill="#FF3B30" opacity={0.22} />}
      {text && (
        <g>
          <rect x={400} y={125} width={150} height={40} rx={4} fill="#E2BE52" stroke={INK} strokeWidth={3} />
          <text x={475} y={152} textAnchor="middle" fontFamily={HEAD} fontSize={20} fill={INK}>{text}</text>
        </g>
      )}
      {[170, 600].map((x) => (
        <g key={x} transform={`rotate(${t * 300} ${x} 300)`}>
          <circle cx={x} cy={300} r={52} fill="#2A2A33" {...S} />
          <circle cx={x} cy={300} r={22} fill="#C9C3B4" stroke={INK} strokeWidth={4} />
          <path d={`M ${x - 18} 300 H ${x + 18}`} stroke={INK} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

/** A narrow hidden hole in the ground. Default: seen at ground level (dark opening in a dirt ring, lid on top). variant 'cut' shows a cut-away of the ground with the deep shaft. variant 'covered' puts a rug and bricks on the lid. fireOnWord lifts the lid away and two raised hands rise out. Box 640 x 520. */
const SpiderHole: React.FC<{t: number; fire?: number; covered?: boolean; cut?: boolean}> = ({t, fire, covered, cut}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 0.5) : 0;
  const h = fire !== undefined && t >= fire + 0.4 ? clamp((t - fire - 0.4) / 0.6) : 0;
  const top = cut ? 120 : 470;
  const hands = h > 0 && (
    <g transform={`translate(0 ${(1 - h) * 160 + (cut ? 0 : 300)})`}>
      {[285, 355].map((x, i) => (
        <g key={x}>
          <rect x={x - 16} y={90} width={32} height={cut ? 120 : 90} fill="#C9946A" stroke={INK} strokeWidth={5} />
          <ellipse cx={x} cy={84} rx={26} ry={30} fill="#C9946A" stroke={INK} strokeWidth={5} />
          {[-14, -5, 4, 13].map((d) => <path key={d} d={`M ${x + d} 70 V ${50 + Math.abs(d) * 0.6}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />)}
          <path d={`M ${x - 18} ${100 + i * 6} H ${x + 18}`} stroke="#8A5E3A" strokeWidth={3} />
        </g>
      ))}
    </g>
  );
  return (
    <g>
      {cut ? (
        <g>
          <rect x={0} y={120} width={640} height={400} fill="#9A7A52" {...S} />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${20 + i * 150} ${200 + (i % 2) * 120} q 40 -10 80 0`} stroke="#7A5E3A" strokeWidth={6} fill="none" />)}
          <rect x={250} y={120} width={140} height={360} fill="#2A1E16" stroke={INK} strokeWidth={6} />
          <ellipse cx={320} cy={470} rx={60} ry={10} fill="#1A120C" />
          {hands}
        </g>
      ) : (
        <g>
          <ellipse cx={320} cy={480} rx={300} ry={40} fill="#8A6A44" {...S} />
          <ellipse cx={320} cy={476} rx={110} ry={22} fill="#1A120C" stroke={INK} strokeWidth={5} />
          <g clipPath="none">{hands}</g>
          <path d="M 200 476 Q 320 520 440 476 L 440 500 Q 320 530 200 500 Z" fill="#8A6A44" />
        </g>
      )}
      <g transform={`translate(${k * 260} ${-k * 120}) rotate(${k * 24} 320 ${top})`}>
        <rect x={230} y={top - 20} width={180} height={28} rx={4} fill="#6A5A48" {...S} />
        {covered && (
          <g>
            <path d={`M 150 ${top - 30} L 490 ${top - 30} L 500 ${top - 12} L 140 ${top - 12} Z`} fill="#B8322E" stroke={INK} strokeWidth={5} />
            <path d={`M 170 ${top - 21} H 470`} stroke="#E2BE52" strokeWidth={5} strokeDasharray="14 10" />
            {[200, 300, 400].map((x, i) => <rect key={x} x={x} y={top - 68 - (i % 2) * 6} width={70} height={38} fill="#B8623E" stroke={INK} strokeWidth={4} />)}
          </g>
        )}
      </g>
    </g>
  );
};

/** Iron gate between two stone pillars. Open at first; fireOnWord swings it shut with a red flash. Box 600 x 460. */
const IronGate: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 0.35) : 0;
  const w = 20 + 180 * k;
  return (
    <g>
      {[0, 520].map((x) => (
        <g key={x}>
          <rect x={x} y={40} width={80} height={420} fill="#D8CDB8" {...S} />
          <rect x={x - 10} y={20} width={100} height={30} fill="#B8AE98" {...S} strokeWidth={5} />
        </g>
      ))}
      {[0, 1].map((side) => {
        const x0 = side ? 520 : 80;
        const dir = side ? -1 : 1;
        return (
          <g key={side}>
            <path d={`M ${x0} 100 H ${x0 + dir * w} M ${x0} 430 H ${x0 + dir * w}`} stroke="#3A3A44" strokeWidth={12} />
            {Array.from({length: 6}, (_, i) => <path key={i} d={`M ${x0 + dir * (w * (i + 1)) / 6} 80 V 440`} stroke="#3A3A44" strokeWidth={9} strokeLinecap="round" />)}
          </g>
        );
      })}
      {k > 0 && k < 1 && <rect x={0} y={0} width={600} height={460} fill="#C8323A" opacity={0.25 * (1 - k)} />}
    </g>
  );
};

/** Stacks of banded US dollar bundles. Box 360 x 200. */
const Cash: React.FC<{t: number}> = ({t}) => (
  <g>
    {[[20, 120], [130, 120], [240, 120], [75, 60], [185, 60], [130, 0]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y + Math.sin(t * 2 + i) * 1.5})`}>
        <rect x={0} y={10} width={100} height={66} rx={6} fill="#7FB07A" {...S} strokeWidth={4} />
        <rect x={40} y={10} width={20} height={66} fill="#E8E4DA" stroke={INK} strokeWidth={3} />
        <text x={20} y={52} textAnchor="middle" fontFamily={HEAD} fontSize={26} fill="#2F5A2C">$</text>
      </g>
    ))}
  </g>
);

/** Tall wooden double doors with brass studs. Open a crack at first; fireOnWord slams them shut. Box 640 x 720. */
const BigDoors: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 0.3) : 0;
  const gap = 140 * (1 - k);
  const shake = k > 0 && k < 1 ? 0 : fire !== undefined && t >= fire && t < fire + 0.5 ? Math.sin(t * 80) * 4 : 0;
  return (
    <g transform={`translate(${shake} 0)`}>
      <path d="M 0 720 L 0 120 Q 320 -60 640 120 L 640 720 Z" fill="#D8CDB8" {...S} />
      <path d="M 50 720 L 50 150 Q 320 10 590 150 L 590 720 Z" fill="#1A1620" stroke={INK} strokeWidth={6} />
      {[0, 1].map((side) => {
        const x = side ? 320 + gap / 2 : 50;
        const w = 270 - gap / 2;
        return (
          <g key={side}>
            <rect x={x} y={160} width={w} height={560} fill="#7A4A2A" {...S} />
            {[0, 1, 2].map((r) => <rect key={r} x={x + 24} y={200 + r * 170} width={Math.max(0, w - 48)} height={130} fill="#8E5A34" stroke={INK} strokeWidth={4} />)}
            {[0, 1, 2, 3].map((r) => <circle key={r} cx={side ? x + 30 : x + w - 30} cy={260 + r * 120} r={8} fill="#E2BE52" stroke={INK} strokeWidth={3} />)}
          </g>
        );
      })}
    </g>
  );
};

/** Swept-wing jet fighter seen side-on, nose right. variant 'sabre' = silver F-86 with green tail band; default = small camouflage Folland Gnat with an IAF roundel. fireOnWord sets it smoking and burning. Box 520 x 220. */
const Jet: React.FC<{t: number; fire?: number; sabre?: boolean}> = ({t, fire, sabre}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 0.3) : 0;
  const body = sabre ? '#C9CED6' : '#7A8A5A';
  const dark = sabre ? '#8A93A6' : '#55603E';
  const sc = sabre ? 1 : 0.82;
  return (
    <g transform={`translate(${sabre ? 0 : 46} ${sabre ? 0 : 30}) scale(${sc})`}>
      {k > 0 && [0, 1, 2, 3, 4].map((i) => {
        const p = (t * 1.6 + i * 0.2) % 1;
        return <circle key={i} cx={60 - p * 260} cy={110 - p * 40} r={18 + p * 40} fill="#4A4A52" opacity={0.7 * (1 - p) * k} />;
      })}
      <path d={`M 40 110 Q 40 ${sabre ? 80 : 86} 120 86 L 420 80 Q 500 90 510 110 Q 500 130 420 136 L 120 134 Q 40 134 40 110 Z`} fill={body} {...S} />
      <path d="M 70 90 L 20 10 L 80 10 L 150 88 Z" fill={dark} {...S} strokeWidth={5} />
      <path d="M 200 120 L 120 210 L 190 210 L 300 124 Z" fill={dark} {...S} strokeWidth={5} />
      <path d="M 330 86 Q 360 50 410 70 L 420 84 Z" fill="#BFE3F0" {...S} strokeWidth={4} />
      {sabre ? (
        <g>
          <ellipse cx={500} cy={110} rx={14} ry={20} fill="#2A2A33" stroke={INK} strokeWidth={4} />
          <rect x={34} y={20} width={44} height={22} fill="#2F7A3E" stroke={INK} strokeWidth={3} />
        </g>
      ) : (
        <g>
          {[[150, 104, 0], [260, 116, 1]].map(([x, y, i]) => <path key={i} d={`M ${x} ${y} q 30 -12 60 0`} stroke="#9AA67A" strokeWidth={10} fill="none" />)}
          <circle cx={230} cy={110} r={18} fill="#FF9933" stroke={INK} strokeWidth={3} />
          <circle cx={230} cy={110} r={12} fill="#FFFFFF" />
          <circle cx={230} cy={110} r={6} fill="#138808" />
        </g>
      )}
      {k > 0 && (
        <g opacity={k}>
          {[0, 1, 2].map((i) => <path key={i} d={`M ${170 + i * 40} 90 q ${10 + Math.sin(t * 20 + i) * 8} ${-30 - i * 6} 0 ${-50 - i * 8} q -12 20 -20 40 Z`} fill={i % 2 ? '#FFB300' : '#E8461E'} stroke={INK} strokeWidth={3} />)}
        </g>
      )}
    </g>
  );
};

/** Small polar tent (dark canvas cone) with a flag on top (`variant` passed to the pennant colour: 'no' = Norway red). fireOnWord pulls a letter out of the door flap. Box 420 x 460. */
const PolarTent: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 0.6) : 0;
  const wave = Math.sin(t * 5) * 6;
  return (
    <g>
      <path d="M 210 100 L 210 20" stroke={INK} strokeWidth={6} />
      <path d={`M 210 22 L 300 ${30 + wave} L 300 ${80 + wave} L 210 76 Z`} fill="#BA0C2F" stroke={INK} strokeWidth={4} />
      <path d={`M 236 22 L 236 76 M 210 46 L 300 ${52 + wave}`} stroke="#FFFFFF" strokeWidth={9} />
      <path d={`M 236 22 L 236 76 M 210 46 L 300 ${52 + wave}`} stroke="#00205B" strokeWidth={4} />
      <path d="M 210 100 L 40 440 L 380 440 Z" fill="#6A5A48" {...S} />
      <path d="M 210 100 L 150 440 M 210 100 L 270 440" stroke="#4A3E30" strokeWidth={5} />
      <path d="M 210 260 L 170 440 L 250 440 Z" fill="#2A2018" stroke={INK} strokeWidth={4} />
      <ellipse cx={210} cy={446} rx={210} ry={16} fill="#EEF3F7" stroke={INK} strokeWidth={4} />
      {k > 0 && (
        <g transform={`translate(${210 + k * 60} ${400 - k * 140}) rotate(${-8 * k})`} opacity={k}>
          <rect x={-50} y={-34} width={100} height={68} fill="#F4E7C8" stroke={INK} strokeWidth={4} />
          <path d="M -50 -34 L 0 6 L 50 -34" fill="none" stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={10} r={10} fill="#C8323A" stroke={INK} strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

/** Sledge pulled by a team of huskies, running right. Box 900 x 260. */
const DogSled: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d="M 20 200 L 260 200 Q 290 200 296 180" fill="none" stroke="#8A5E3A" strokeWidth={10} strokeLinecap="round" />
    <rect x={40} y={120} width={210} height={70} rx={8} fill="#C9A86A" {...S} />
    <path d="M 60 120 L 90 80 L 200 80 L 230 120" fill="#7A8A9A" {...S} strokeWidth={4} />
    <path d="M 250 160 L 840 140" stroke={INK} strokeWidth={4} />
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const x = 330 + i * 92 + (i % 2) * 6;
      const b = Math.sin(t * 14 + i * 1.3) * 6;
      return (
        <g key={i} transform={`translate(${x} ${150 + b})`}>
          <ellipse cx={0} cy={0} rx={38} ry={20} fill={i % 2 ? '#E8E4DA' : '#8A8F94'} stroke={INK} strokeWidth={4} />
          <circle cx={34} cy={-18} r={16} fill={i % 2 ? '#E8E4DA' : '#8A8F94'} stroke={INK} strokeWidth={4} />
          <path d="M 28 -34 l 4 -12 l 8 10 M 40 -32 l 6 -10 l 4 12" fill="#5A5248" stroke={INK} strokeWidth={3} />
          <circle cx={40} cy={-20} r={3} fill={INK} />
          <path d={`M -26 14 l ${-6 + b} 26 M -10 16 l ${6 - b} 26 M 14 16 l ${-6 - b} 26 M 26 14 l ${6 + b} 26`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d="M -36 -6 q -20 -20 -10 -30" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    })}
  </g>
);

/** Airfield runway strip with dashed centre line and a control tower. fireOnWord throws up bomb bursts and dust along it. Box 1080 x 200. */
const Runway: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire !== undefined && t >= fire ? t - fire : -1;
  return (
    <g>
      <rect x={860} y={20} width={60} height={140} fill="#D8CDB8" {...S} strokeWidth={4} />
      <rect x={840} y={0} width={100} height={40} rx={6} fill="#7EC3E0" {...S} strokeWidth={4} />
      <path d="M 0 150 L 1080 150 L 1080 200 L 0 200 Z" fill="#5A5E62" {...S} />
      <path d="M 20 175 H 1060" stroke="#F4F1EA" strokeWidth={6} strokeDasharray="40 30" />
      {k >= 0 && [0, 1, 2].map((i) => {
        const p = clamp((k - i * 0.35) / 1.2);
        if (p <= 0) return null;
        return (
          <g key={i} transform={`translate(${200 + i * 300} 160)`} opacity={1 - p * 0.6}>
            <circle r={40 + p * 110} fill="#C9B48A" opacity={0.75} />
            <circle r={(40 + p * 110) * 0.6} cy={-20} fill="#E8D6B4" opacity={0.8} />
            {p < 0.3 && <circle r={60} fill="#FFB300" stroke={INK} strokeWidth={4} />}
          </g>
        );
      })}
    </g>
  );
};

const INDIA_OUTLINE = 'M 300 40 L 380 60 L 420 140 L 400 200 L 470 250 L 560 290 L 640 330 L 720 300 L 820 280 L 860 330 L 780 380 L 720 440 L 660 500 L 600 560 L 560 640 L 520 720 L 480 820 L 430 960 L 400 960 L 360 840 L 320 720 L 270 600 L 200 560 L 120 520 L 80 470 L 150 430 L 180 360 L 230 300 L 240 220 L 260 120 Z';

/** India as a patchwork of princely pieces. Default: many coloured pieces with seams; fireOnWord fuses them into one saffron country.
 *  variant 'redraw': starts as one country; fireOnWord draws new state borders and lights up ANDHRA on the south-east coast. Box 900 x 1000. */
const PuzzleMap: React.FC<{t: number; fire?: number; redraw?: boolean}> = ({t, fire, redraw}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 1.2) : 0;
  const cols = ['#E8A87C', '#C8D6A0', '#E2BE52', '#9FC3D8', '#D89AB0', '#B8A0D8', '#F0D8A0', '#A8D0B0', '#E89A7A', '#C0C8E0'];
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < 10; r++) for (let c = 0; c < 9; c++) {
    const x = c * 100 + ((r * 37) % 23), y = r * 100 + ((c * 53) % 29);
    const col = cols[(r * 7 + c * 3) % cols.length];
    const fill = redraw ? '#E8C27A' : col;
    cells.push(<path key={`${r}-${c}`} d={`M ${x - 10} ${y - 8} L ${x + 104} ${y - 2} L ${x + 98} ${y + 106} L ${x - 4} ${y + 100} Z`} fill={fill} opacity={redraw ? 1 : 1 - k} stroke={INK} strokeWidth={redraw ? 0 : 4 * (1 - k)} strokeDasharray="10 6" />);
  }
  const borders = ['M 240 220 L 520 300', 'M 180 420 L 640 420', 'M 300 560 L 600 560', 'M 380 300 L 360 840', 'M 560 290 L 640 500', 'M 260 650 L 540 700'];
  return (
    <g>
      <defs><clipPath id="indclip"><path d={INDIA_OUTLINE} /></clipPath></defs>
      <path d={INDIA_OUTLINE} fill={redraw ? '#E8C27A' : '#F0A040'} />
      <g clipPath="url(#indclip)">{cells}</g>
      {redraw && k > 0 && (
        <g clipPath="url(#indclip)">
          {borders.map((d, i) => <path key={i} d={d} stroke="#8A1F2A" strokeWidth={8} strokeDasharray="20 12" fill="none" pathLength={1} strokeDashoffset={0} opacity={clamp(k * 1.5 - i * 0.12)} />)}
          <path d="M 470 610 L 600 560 L 560 690 L 500 720 Z" fill="#C8323A" opacity={0.75 * k} />
        </g>
      )}
      <path d={INDIA_OUTLINE} fill="none" {...S} strokeWidth={8} />
      {redraw && k > 0.6 && <text x={610} y={660} fontFamily={HEAD} fontSize={52} fill="#8A1F2A" stroke="#FFFFFF" strokeWidth={8} paintOrder="stroke">ANDHRA</text>}
      {!redraw && k >= 1 && <circle cx={360} cy={420} r={20 + Math.sin(t * 5) * 4} fill="#138808" stroke={INK} strokeWidth={4} />}
    </g>
  );
};

/** A towering bronze statue of a man in a shawl and dhoti on a stepped base (Statue of Unity style, simplified). Box 360 x 1000. */
const UnityStatue: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d="M 20 1000 L 340 1000 L 320 930 L 40 930 Z" fill="#B8AE98" {...S} />
    <path d="M 60 930 L 300 930 L 285 880 L 75 880 Z" fill="#D8CDB8" {...S} />
    <path d="M 120 880 L 130 560 L 230 560 L 240 880 Z" fill="#8A5E3A" {...S} />
    <path d="M 100 600 Q 90 360 180 300 Q 270 360 260 600 Z" fill="#9A6A42" {...S} />
    <path d="M 110 380 Q 180 470 250 380 L 255 560 Q 180 600 105 560 Z" fill="#7A4E2E" {...S} strokeWidth={5} />
    <path d="M 120 430 L 90 640 M 240 430 L 270 640" stroke={INK} strokeWidth={6} />
    <ellipse cx={180} cy={250} rx={52} ry={60} fill="#9A6A42" {...S} />
    <path d="M 158 272 Q 180 268 202 272" stroke={INK} strokeWidth={5} fill="none" />
    <path d="M 146 228 L 172 234 M 214 228 L 188 234" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <circle cx={161} cy={244} r={5} fill={INK} />
    <circle cx={199} cy={244} r={5} fill={INK} />
    <path d="M 176 246 L 172 262 L 182 262" stroke={INK} strokeWidth={3} fill="none" />
    <path d="M 132 300 Q 180 330 228 300" stroke="#7A4E2E" strokeWidth={10} fill="none" />
    <path d="M 0 0" />
    {[0, 1, 2].map((i) => <circle key={i} cx={60 + i * 120} cy={120 + Math.sin(t * 2 + i) * 6} r={4} fill="#FFFFFF" opacity={0.6} />)}
  </g>
);

/** A simple charpoy (rope cot) with a thin white sheet and pillow. Box 560 x 260. */
const Charpoy: React.FC<{t: number}> = () => (
  <g>
    {[40, 520].map((x) => <rect key={x} x={x - 14} y={120} width={28} height={140} fill="#8A5E3A" {...S} strokeWidth={5} />)}
    <rect x={20} y={100} width={520} height={40} rx={8} fill="#A8784A" {...S} />
    <path d="M 40 110 L 520 130 M 40 130 L 520 110" stroke="#D8B88A" strokeWidth={4} />
    <rect x={40} y={78} width={480} height={30} rx={8} fill="#F4F1EA" {...S} strokeWidth={4} />
    <rect x={40} y={56} width={110} height={36} rx={14} fill="#FFFFFF" {...S} strokeWidth={4} />
  </g>
);


/** Battle tank facing right. Default: Indian Centurion (olive) with a name plate (`text`, e.g. FAMAGUSTA); variant 'patton' = sand-grey enemy Patton. fireOnWord sets it burning (flames + black smoke). Box 600 x 300. */
const ArmorTank: React.FC<{t: number; fire?: number; patton?: boolean; text?: string}> = ({t, fire, patton, text}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 0.3) : 0;
  const body = patton ? '#B8AE8A' : '#6E7A4A';
  const dark = patton ? '#8A8064' : '#4E5834';
  const bob = Math.sin(t * 9) * 1.5;
  return (
    <g>
      {k > 0 && [0, 1, 2, 3, 4].map((i) => {
        const p = (t * 0.9 + i * 0.2) % 1;
        return <circle key={i} cx={250 - p * 60} cy={90 - p * 220} r={22 + p * 50} fill="#3A3A40" opacity={0.65 * (1 - p) * k} />;
      })}
      <g transform={`translate(0 ${bob})`}>
        <rect x={30} y={190} width={500} height={90} rx={45} fill="#3A3A3A" {...S} />
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={85 + i * 78} cy={235} r={28} fill="#5A5A5A" stroke={INK} strokeWidth={5} />)}
        <path d="M 20 196 L 60 140 L 500 140 L 550 196 Z" fill={body} {...S} />
        <path d="M 150 140 Q 160 70 260 64 L 360 64 Q 420 70 430 140 Z" fill={dark} {...S} />
        <rect x={420} y={88} width={170} height={20} rx={6} fill={dark} {...S} strokeWidth={5} />
        <rect x={570} y={82} width={28} height={32} rx={4} fill={dark} {...S} strokeWidth={4} />
        <rect x={240} y={44} width={44} height={24} rx={6} fill={dark} {...S} strokeWidth={4} />
        {!patton && (
          <g>
            <circle cx={200} cy={110} r={16} fill="#FF9933" stroke={INK} strokeWidth={3} />
            <circle cx={200} cy={110} r={10} fill="#FFFFFF" />
            <circle cx={200} cy={110} r={5} fill="#138808" />
          </g>
        )}
        {text && (
          <g>
            <rect x={110} y={150} width={340} height={36} rx={6} fill="#F4F1EA" stroke={INK} strokeWidth={4} />
            <text x={280} y={178} textAnchor="middle" fontFamily={HEAD} fontSize={28} fill={INK}>{text}</text>
          </g>
        )}
      </g>
      {k > 0 && (
        <g opacity={k}>
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${200 + i * 50} 140 q ${12 + Math.sin(t * 18 + i) * 10} ${-40 - i * 8} 0 ${-70 - i * 10} q -16 26 -26 52 Z`} fill={i % 2 ? '#FFB300' : '#E8461E'} stroke={INK} strokeWidth={3} />)}
        </g>
      )}
    </g>
  );
};

/** Small wooden table with a white paper on it (paper title = `text`). fireOnWord: a pen line signs the paper. Box 640 x 320. */
const SignTable: React.FC<{t: number; fire?: number; text?: string}> = ({t, fire, text}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 0.8) : 0;
  return (
    <g>
      <rect x={60} y={150} width={24} height={170} fill="#7A4E2E" {...S} strokeWidth={5} />
      <rect x={556} y={150} width={24} height={170} fill="#7A4E2E" {...S} strokeWidth={5} />
      <rect x={20} y={120} width={600} height={40} rx={6} fill="#A8784A" {...S} />
      <path d="M 210 124 L 230 40 L 430 40 L 410 124 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} />
      <text x={320} y={68} textAnchor="middle" fontFamily={CHALK} fontSize={18} fill={INK}>{text ?? 'INSTRUMENT OF SURRENDER'}</text>
      {[80, 92, 104].map((y) => <path key={y} d={`M ${246 - (y - 80) * 0.2} ${y} L ${400 - (y - 80) * 0.2} ${y}`} stroke="#9A9A9A" strokeWidth={3} />)}
      {k > 0 && <path d={`M 300 116 q 12 -14 24 0 t 24 0 t 24 0`} stroke="#1F3A8A" strokeWidth={4} fill="none" strokeDasharray={120} strokeDashoffset={120 * (1 - k)} />}
    </g>
  );
};

/** Wall clock whose red sweep fills a 30-minute sector after fireOnWord. Box 300 x 340. */
const Clock30: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 3) : 0;
  const a = -Math.PI / 2 + k * Math.PI;
  const x = 150 + 110 * Math.cos(a), y = 170 + 110 * Math.sin(a);
  return (
    <g>
      <circle cx={150} cy={170} r={140} fill="#F4F1EA" {...S} strokeWidth={8} />
      {k > 0 && <path d={`M 150 170 L 150 60 A 110 110 0 0 1 ${x} ${y} Z`} fill="#E8461E" opacity={0.55} />}
      {Array.from({length: 12}).map((_, i) => {
        const b = (i / 12) * Math.PI * 2;
        return <path key={i} d={`M ${150 + 118 * Math.cos(b)} ${170 + 118 * Math.sin(b)} L ${150 + 130 * Math.cos(b)} ${170 + 130 * Math.sin(b)}`} stroke={INK} strokeWidth={6} />;
      })}
      <path d={`M 150 170 L ${150 + 95 * Math.cos(a)} ${170 + 95 * Math.sin(a)}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d="M 150 170 L 150 100" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <circle cx={150} cy={170} r={10} fill={INK} />
    </g>
  );
};


/** 1903 Wright Flyer: cloth biplane (sand wings, wooden struts), canard elevator at the front (right), twin pusher props, pilot lying on the lower wing. fireOnWord: a gust tumbles it (spins and drops). Box 900 x 300. */
const Flyer: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire !== undefined && t >= fire ? (t - fire) : -1;
  const rot = k >= 0 ? Math.min(k, 1.6) * 260 : Math.sin(t * 3) * 2;
  const dy = k >= 0 ? Math.min(k, 1.6) * 40 : 0;
  const pr = t * 40;
  const WING = '#E8DCB8', WOOD = '#8A5E3A';
  return (
    <g transform={`translate(0 ${dy}) rotate(${rot} 450 150)`}>
      <rect x={120} y={60} width={600} height={22} rx={8} fill={WING} {...S} strokeWidth={5} />
      <rect x={120} y={190} width={600} height={22} rx={8} fill={WING} {...S} strokeWidth={5} />
      {[160, 260, 360, 480, 580, 680].map((x) => <path key={x} d={`M ${x} 82 L ${x} 190`} stroke={WOOD} strokeWidth={6} />)}
      <path d="M 720 136 L 850 136 M 720 160 L 850 150" stroke={WOOD} strokeWidth={5} />
      <rect x={820} y={110} width={70} height={16} rx={5} fill={WING} {...S} strokeWidth={4} />
      <rect x={820} y={150} width={70} height={16} rx={5} fill={WING} {...S} strokeWidth={4} />
      <path d="M 120 136 L 20 136" stroke={WOOD} strokeWidth={5} />
      <rect x={10} y={100} width={18} height={80} rx={4} fill={WING} {...S} strokeWidth={4} />
      {[210, 520].map((x) => <ellipse key={x} cx={x - 70} cy={136} rx={10} ry={46 * Math.abs(Math.cos(pr + x))} fill="#5A3A22" stroke={INK} strokeWidth={3} />)}
      <rect x={420} y={150} width={80} height={36} rx={6} fill="#4A4A52" {...S} strokeWidth={4} />
      <ellipse cx={560} cy={180} rx={46} ry={14} fill="#3E4A5E" stroke={INK} strokeWidth={4} />
      <circle cx={608} cy={172} r={14} fill="#E0B48A" stroke={INK} strokeWidth={4} />
      <path d="M 596 162 Q 608 152 620 162" stroke="#2A2A33" strokeWidth={6} fill="none" />
    </g>
  );
};

/** Iron railway safe. fireOnWord: door bursts open, coins and notes spill out. Box 360 x 360. */
const IronSafe: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 0.4) : 0;
  return (
    <g>
      <rect x={30} y={60} width={300} height={290} rx={14} fill="#4E5A62" {...S} />
      <rect x={60} y={90} width={240} height={230} rx={8} fill={k > 0 ? '#1E2228' : '#5E6A72'} stroke={INK} strokeWidth={5} />
      {k > 0 && [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={110 + i * 28} cy={300 - (i % 2) * 20 + Math.sin(t * 6 + i) * 3} r={14} fill="#E2BE52" stroke={INK} strokeWidth={3} />)}
      {k > 0 && <rect x={100} y={250} width={90} height={40} rx={4} fill="#8AB87A" stroke={INK} strokeWidth={3} transform={`rotate(-12 145 270)`} />}
      <g>
        <rect x={60 - k * 150} y={90} width={240 - k * 180} height={230} rx={8} fill="#6E7A82" stroke={INK} strokeWidth={5} />
        {k < 0.5 && (
          <g>
            <circle cx={180} cy={205} r={44} fill="#8A949C" stroke={INK} strokeWidth={5} />
            <path d={`M 180 205 L ${180 + 34 * Math.cos(t)} ${205 + 34 * Math.sin(t)}`} stroke={INK} strokeWidth={5} />
            <rect x={256} y={180} width={20} height={50} rx={4} fill="#C9A86A" stroke={INK} strokeWidth={4} />
          </g>
        )}
      </g>
    </g>
  );
};

/** Bare wooden gallows with an empty rope, seen at dusk (no figure). Box 460 x 760. */
const Gallows: React.FC<{t: number}> = ({t}) => {
  const sw = Math.sin(t * 1.4) * 4;
  return (
    <g>
      <rect x={60} y={60} width={34} height={700} fill="#6A4A2E" {...S} />
      <rect x={60} y={60} width={360} height={34} fill="#6A4A2E" {...S} />
      <path d="M 94 160 L 190 94" stroke="#6A4A2E" strokeWidth={22} />
      <path d={`M 360 94 L ${360 + sw} 330`} stroke="#C9A86A" strokeWidth={8} />
      <ellipse cx={360 + sw} cy={370} rx={30} ry={42} fill="none" stroke="#C9A86A" strokeWidth={9} />
      <rect x={20} y={730} width={420} height={30} fill="#5A3A22" {...S} />
    </g>
  );
};


/** Grey lunar dust patch with letters traced in it and boot prints around. fireOnWord traces the letters one by one
 *  (text, default "TDC"). Without fire the letters are already there. Box 700 x 300. */
const DustLetters: React.FC<{t: number; fire?: number; text?: string}> = ({t, fire, text}) => {
  const word = (text ?? 'TDC').toUpperCase();
  const prog = fire === undefined ? 1 : clamp((t - fire) / 2.4);
  const n = word.length;
  return (
    <g>
      <ellipse cx={350} cy={190} rx={340} ry={105} fill="#B5B1A5" {...S} />
      <ellipse cx={350} cy={196} rx={300} ry={80} fill="#C9C5B9" />
      {[[70, 120], [120, 250], [600, 110], [640, 240], [560, 270]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${i * 25 - 30})`}>
          <rect x={-16} y={-9} width={32} height={18} rx={6} fill="#9C988C" />
          {[-10, -3, 4, 11].map((dx) => <line key={dx} x1={dx} y1={-7} x2={dx} y2={7} stroke="#7F7B70" strokeWidth={3} />)}
        </g>
      ))}
      {word.split('').map((ch, i) => {
        const a = clamp(prog * n - i);
        return (
          <text key={i} x={350 + (i - (n - 1) / 2) * 150} y={240} textAnchor="middle" fontFamily={HEAD} fontSize={150}
            fill="#8C887C" stroke="#6E6A60" strokeWidth={4} opacity={a} style={{filter: 'drop-shadow(0 -3px 0 #E4E0D4)'}}>{ch}</text>
        );
      })}
    </g>
  );
};

/** Apollo lunar rover: open frame, wire-mesh wheels, antenna dish. Box 520 x 300. */
const Rover: React.FC<{t: number}> = ({t}) => {
  const bob = Math.sin(t * 6) * 2;
  return (
    <g transform={`translate(0 ${bob})`}>
      <line x1={410} y1={140} x2={410} y2={40} stroke={INK} strokeWidth={6} />
      <path d="M 370 40 Q 410 0 450 40 Z" fill="#E8E4DA" {...S} />
      <rect x={60} y={150} width={400} height={50} rx={8} fill="#C9C3B4" {...S} />
      <rect x={140} y={110} width={90} height={44} rx={6} fill="#4A5A7A" {...S} />
      <rect x={260} y={110} width={90} height={44} rx={6} fill="#4A5A7A" {...S} />
      <rect x={90} y={160} width={60} height={20} fill="#C8A24A" stroke={INK} strokeWidth={4} />
      {[120, 400].map((x) => (
        <g key={x}>
          <path d={`M ${x - 70} 210 Q ${x} 150 ${x + 70} 210`} fill="#D8D2C2" {...S} />
          <circle cx={x} cy={240} r={56} fill="#8A8678" {...S} />
          <circle cx={x} cy={240} r={30} fill="#5A5850" stroke={INK} strokeWidth={4} />
          {[0, 45, 90, 135].map((a) => <line key={a} x1={x} y1={240} x2={x + 52 * Math.cos((a + t * 90) * Math.PI / 180)} y2={240 + 52 * Math.sin((a + t * 90) * Math.PI / 180)} stroke="#6A675C" strokeWidth={3} />)}
        </g>
      ))}
    </g>
  );
};

/** First edition of A Christmas Carol: red cloth, gold edges and gilt wreath. variant 'pirate' = a cheap grey penny
 *  paper copy. fireOnWord flies off a few gold sparkles. text = title. Box 360 x 460. */
const CarolBook: React.FC<{t: number; fire?: number; text?: string; pirate?: boolean}> = ({t, fire, text, pirate}) => {
  const lines = (text ?? (pirate ? "PARLEY'S|1 PENNY" : 'A CHRISTMAS|CAROL')).split('|');
  const sp = fire === undefined ? -1 : clamp((t - fire) / 1.2);
  const cover = pirate ? '#CFCBBE' : '#A3262C';
  const ink = pirate ? '#4A4A44' : '#E9C46A';
  return (
    <g>
      <rect x={52} y={42} width={276} height={400} rx={10} fill={pirate ? '#BDB8AA' : '#E9C46A'} {...S} />
      <rect x={30} y={30} width={280} height={400} rx={12} fill={cover} {...S} />
      <rect x={30} y={30} width={34} height={400} fill={pirate ? '#B5B0A2' : '#7E1C22'} stroke={INK} strokeWidth={5} />
      {!pirate && <rect x={82} y={62} width={208} height={336} rx={8} fill="none" stroke={ink} strokeWidth={5} />}
      {!pirate && <circle cx={186} cy={300} r={44} fill="none" stroke="#3F8A4A" strokeWidth={14} />}
      {!pirate && <circle cx={186} cy={258} r={9} fill="#C8323A" />}
      {lines.map((l, i) => (
        <text key={i} x={186} y={140 + i * 56} textAnchor="middle" fontFamily={pirate ? CHALK : HEAD} fontSize={pirate ? 30 : 34} fill={ink}>{l}</text>
      ))}
      {pirate && [300, 330, 360].map((y) => <line key={y} x1={90} y1={y} x2={280} y2={y} stroke="#8A867A" strokeWidth={4} />)}
      {sp >= 0 && sp < 1 && [0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} transform={`translate(${186 + Math.cos(i) * 200 * sp} ${230 - Math.sin(i * 1.7) * 200 * sp}) scale(${1 - sp})`}
          d="M 0 -18 L 5 -5 L 18 0 L 5 5 L 0 18 L -5 5 L -18 0 L -5 -5 Z" fill="#FFE08A" stroke={INK} strokeWidth={3} />
      ))}
    </g>
  );
};

/** Judge's gavel on its sound block. fireOnWord strikes it once. Box 300 x 200. */
const Gavel: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const d = fire === undefined ? 9 : t - fire;
  const ang = d >= 0 && d < 0.5 ? -40 + 40 * clamp(d / 0.15) + (d > 0.15 ? -20 * Math.sin((d - 0.15) * 9) * clamp(1 - d * 2) : 0) : -10;
  return (
    <g>
      <ellipse cx={150} cy={175} rx={110} ry={22} fill="#5A3A22" {...S} />
      <g transform={`rotate(${ang} 270 120)`}>
        <line x1={270} y1={120} x2={130} y2={120} stroke="#7A4E2C" strokeWidth={16} strokeLinecap="round" />
        <rect x={80} y={80} width={60} height={80} rx={10} fill="#6A3F22" {...S} />
      </g>
      {d >= 0.15 && d < 0.6 && <circle cx={150} cy={165} r={40 + 120 * (d - 0.15)} fill="none" stroke="#FFF1B8" strokeWidth={6} opacity={1 - (d - 0.15) * 2} />}
    </g>
  );
};

/** Cork notice board with a pinned job advert. text = 'HEADER|line|line|LAST LINE'. fireOnWord rings the last line in red.
 *  Box 560 x 640. */
const NoticeBoard: React.FC<{t: number; fire?: number; text?: string}> = ({t, fire, text}) => {
  const lines = (text ?? 'WANTED: ENGINEERS|young, bright|hardworking|LADY CANDIDATES NEED NOT APPLY').split('|');
  const k = fire === undefined ? -1 : clamp((t - fire) / 0.6);
  const last = lines.length - 1;
  return (
    <g>
      <rect x={10} y={10} width={540} height={620} rx={14} fill="#8A5A32" {...S} />
      <rect x={34} y={34} width={492} height={572} rx={6} fill="#C9935A" />
      {[[70, 90], [470, 120], [90, 560], [460, 540]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="#9A6A3A" />)}
      <rect x={70} y={70} width={420} height={500} fill="#F4F1EA" {...S} transform="rotate(-2 280 320)" />
      <circle cx={280} cy={80} r={14} fill="#C8323A" {...S} strokeWidth={4} />
      <g transform="rotate(-2 280 320)">
        <text x={280} y={160} textAnchor="middle" fontFamily={HEAD} fontSize={40} fill="#1F2A44">{lines[0]}</text>
        {lines.slice(1, last).map((l, i) => (
          <text key={i} x={280} y={240 + i * 50} textAnchor="middle" fontFamily={CHALK} fontSize={30} fill="#3A3A40">{l}</text>
        ))}
        {[0, 1].map((i) => <line key={i} x1={110} y1={360 + i * 34} x2={450} y2={360 + i * 34} stroke="#B8B2A4" strokeWidth={5} />)}
        <text x={280} y={500} textAnchor="middle" fontFamily={CHALK} fontSize={22} fill="#3A3A40">{lines[last]}</text>
        {k >= 0 && <ellipse cx={280} cy={492} rx={200} ry={30} fill="none" stroke="#C8323A" strokeWidth={7} strokeDasharray={`${1300 * k} 1300`} />}
      </g>
    </g>
  );
};

/** Indian inland postcard (pale yellow) with handwriting. text = address line. fireOnWord stamps a red postmark.
 *  Box 460 x 300. */
const Postcard: React.FC<{t: number; fire?: number; text?: string}> = ({t, fire, text}) => {
  const k = fire === undefined ? -1 : t - fire;
  return (
    <g>
      <rect x={10} y={10} width={440} height={280} rx={8} fill="#F2E2A0" {...S} />
      <line x1={260} y1={40} x2={260} y2={260} stroke="#B89A4A" strokeWidth={4} />
      {[70, 110, 150, 190, 230].map((y, i) => (
        <path key={y} d={`M 36 ${y} q 30 -10 60 0 t 60 0 t 60 0 t ${40 + (i % 2) * 10} 0`} fill="none" stroke="#2F3E8A" strokeWidth={4} opacity={0.85} />
      ))}
      <rect x={370} y={30} width={60} height={70} fill="#E07A3A" stroke={INK} strokeWidth={4} />
      <text x={355} y={170} textAnchor="middle" fontFamily={CHALK} fontSize={24} fill="#2F3E8A">{text ?? 'J.R.D. TATA'}</text>
      <text x={355} y={205} textAnchor="middle" fontFamily={CHALK} fontSize={20} fill="#2F3E8A">BOMBAY</text>
      {k >= 0 && (
        <g transform={`translate(330 70) scale(${k < 0.15 ? 1.6 - 4 * k : 1})`} opacity={clamp(k * 6)}>
          <circle r={44} fill="none" stroke="#C8323A" strokeWidth={6} />
          <text y={8} textAnchor="middle" fontFamily={HEAD} fontSize={20} fill="#C8323A">1974</text>
        </g>
      )}
    </g>
  );
};

/** Truck factory shop floor: a lorry chassis on a line, a gantry crane and gears. Box 900 x 520. */
const Factory: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={20} y={60} width={24} height={460} fill="#5A6470" {...S} />
    <rect x={856} y={60} width={24} height={460} fill="#5A6470" {...S} />
    <rect x={20} y={50} width={860} height={30} fill="#E2A43A" {...S} />
    <line x1={420 + Math.sin(t) * 120} y1={80} x2={420 + Math.sin(t) * 120} y2={220} stroke={INK} strokeWidth={5} />
    <path d={`M ${400 + Math.sin(t) * 120} 220 h 40 v 20 h -40 Z`} fill="#8A8678" {...S} />
    {[[150, 200, 60], [260, 160, 40]].map(([x, y, r], i) => (
      <g key={i} transform={`rotate(${(i ? -1 : 1) * t * 40} ${x} ${y})`}>
        <circle cx={x} cy={y} r={r} fill="#8A97A6" {...S} />
        {[0, 60, 120, 180, 240, 300].map((a) => <rect key={a} x={x - 8} y={y - r - 14} width={16} height={18} fill="#8A97A6" stroke={INK} strokeWidth={4} transform={`rotate(${a} ${x} ${y})`} />)}
        <circle cx={x} cy={y} r={r * 0.3} fill="#5A6470" stroke={INK} strokeWidth={4} />
      </g>
    ))}
    <rect x={380} y={330} width={420} height={70} rx={8} fill="#3F6AA6" {...S} />
    <rect x={380} y={260} width={130} height={80} rx={8} fill="#3F6AA6" {...S} />
    <rect x={400} y={276} width={80} height={40} rx={4} fill="#BFE0F0" stroke={INK} strokeWidth={4} />
    {[440, 720].map((x) => <circle key={x} cx={x} cy={410} r={34} fill="#2A2A33" {...S} />)}
    <rect x={20} y={450} width={860} height={70} fill="#6A6A70" {...S} />
    {Array.from({length: 9}, (_, i) => <circle key={i} cx={60 + i * 100 - ((t * 60) % 100)} cy={485} r={16} fill="#4A4A50" />)}
  </g>
);

/** Four light bulbs on a slack wire. fireOnWord makes them glow one after another (gold halo). Box 800 x 420. */
const Bulbs: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire === undefined ? -1 : t - fire;
  const xs = [130, 310, 490, 670];
  return (
    <g>
      <path d="M 0 40 Q 400 140 800 40" fill="none" stroke={INK} strokeWidth={6} />
      {xs.map((x, i) => {
        const y = 40 + 100 * (1 - ((x - 400) / 400) ** 2) * 0.95;
        const on = clamp((k - i * 0.25) / 0.3);
        const fl = on > 0 ? 0.9 + 0.1 * Math.sin(t * 13 + i) : 0;
        return (
          <g key={i}>
            <line x1={x} y1={y} x2={x} y2={y + 110} stroke={INK} strokeWidth={5} />
            {on > 0 && <circle cx={x} cy={y + 190} r={120} fill="#FFE08A" opacity={0.35 * on * fl} />}
            <rect x={x - 22} y={y + 110} width={44} height={36} fill="#9A9488" {...S} strokeWidth={4} />
            <circle cx={x} cy={y + 190} r={50} fill={on > 0 ? '#FFF1B8' : '#DCE6EA'} {...S} />
            <path d={`M ${x - 14} ${y + 190} q 7 -18 14 0 q 7 18 14 0`} fill="none" stroke={on > 0 ? '#E2A43A' : '#8A8678'} strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );
};

/** EBR-I reactor: a tall steel vessel with pipes and a red-lit control panel. fireOnWord makes the core glow. Box 460 x 620. */
const Reactor: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire === undefined ? 0 : clamp((t - fire) / 2);
  return (
    <g>
      <rect x={120} y={60} width={220} height={520} rx={30} fill="#9AA6B2" {...S} />
      <rect x={150} y={100} width={160} height={90} rx={10} fill="#5A6470" {...S} />
      <circle cx={230} cy={360} r={70} fill="#2A3340" {...S} />
      <circle cx={230} cy={360} r={50} fill="#7ADCEB" opacity={0.25 + 0.6 * k * (0.85 + 0.15 * Math.sin(t * 8))} />
      <text x={230} y={160} textAnchor="middle" fontFamily={HEAD} fontSize={44} fill="#F4F1EA">EBR-I</text>
      <path d="M 340 220 h 90 v 300 M 120 260 h -90 v 260" fill="none" stroke="#6A7682" strokeWidth={22} />
      <rect x={20} y={540} width={420} height={60} fill="#5A6470" {...S} />
      {[60, 110, 360, 410].map((x, i) => <circle key={x} cx={x} cy={570} r={10} fill={i % 2 ? '#C8323A' : '#5BB06A'} opacity={0.6 + 0.4 * Math.sin(t * 4 + i)} />)}
    </g>
  );
};

/** Steam turbine generator with a spinning wheel and steam puffs. Box 520 x 360. */
const Turbine: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={20} y={200} width={480} height={140} rx={20} fill="#3F6A8A" {...S} />
    <g transform={`rotate(${t * 220} 170 190)`}>
      <circle cx={170} cy={190} r={110} fill="#C9C3B4" {...S} />
      {[0, 45, 90, 135].map((a) => <rect key={a} x={160} y={86} width={20} height={208} fill="#8A8678" transform={`rotate(${a} 170 190)`} />)}
      <circle cx={170} cy={190} r={26} fill="#5A6470" stroke={INK} strokeWidth={5} />
    </g>
    <rect x={320} y={130} width={160} height={110} rx={12} fill="#E2A43A" {...S} />
    <path d="M 360 185 l 30 -30 l -10 25 l 30 -5 l -35 35 l 10 -25 Z" fill="#FFF1B8" stroke={INK} strokeWidth={3} />
    {[0, 1, 2].map((i) => {
      const k = (t * 0.7 + i / 3) % 1;
      return <circle key={i} cx={60 + k * 40} cy={150 - k * 140} r={20 + k * 30} fill="#F4F1EA" opacity={0.7 * (1 - k)} />;
    })}
  </g>
);

/** Plain wall with names chalked on it. fireOnWord writes the names one by one. text = 'NAME|NAME|...'.
 *  Box 760 x 560. */
const ChalkWall: React.FC<{t: number; fire?: number; text?: string}> = ({t, fire, text}) => {
  const names = (text ?? '~|~|~|~|~|~|~|~').split('|');
  const k = fire === undefined ? 99 : (t - fire) / 0.35;
  return (
    <g>
      <rect x={10} y={10} width={740} height={540} fill="#4E5A52" {...S} />
      <rect x={40} y={40} width={680} height={480} fill="#3E4A42" />
      <text x={380} y={100} textAnchor="middle" fontFamily={HEAD} fontSize={44} fill="#F4F1EA" opacity={clamp(k)}>DEC 20, 1951</text>
      {names.map((n, i) => n === '~' ? (
        <path key={i} d={`M ${(i % 2 ? 540 : 220) - 90} ${210 + Math.floor(i / 2) * 70} q 25 -22 45 0 t 45 0 t 45 0 t 45 0`} fill="none"
          stroke="#F4F1EA" strokeWidth={5} opacity={clamp(k - 1 - i)} />
      ) : (
        <text key={i} x={i % 2 ? 540 : 220} y={220 + Math.floor(i / 2) * 70} textAnchor="middle" fontFamily={CHALK} fontSize={30}
          fill="#F4F1EA" opacity={clamp(k - 1 - i)} transform={`rotate(${(i % 3) - 1} 380 300)`}>{n}</text>
      ))}
    </g>
  );
};

/** Small flat-roofed brick industrial building with a tall stack (EBR-I). Box 640 x 420. */
const BrickHall: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={470} y={20} width={50} height={200} fill="#9A9488" {...S} />
    <rect x={40} y={140} width={560} height={270} fill="#B5553A" {...S} />
    <rect x={30} y={124} width={580} height={26} fill="#6A6A70" {...S} />
    {Array.from({length: 8}, (_, r) => (
      <line key={r} x1={44} y1={170 + r * 30} x2={596} y2={170 + r * 30} stroke="#8E3E28" strokeWidth={3} />
    ))}
    {[110, 250, 390, 530].map((x) => <rect key={x} x={x - 32} y={190} width={64} height={70} fill="#F4E7B8" stroke={INK} strokeWidth={5} opacity={0.85 + 0.15 * Math.sin(t * 2 + x)} />)}
    <rect x={280} y={300} width={80} height={110} fill="#4A3A2A" {...S} />
  </g>
);


/** School slate in a wooden frame with chalk formulas (text lines split by "|", no digits). fireOnWord = an elbow wipes it clean. Box 460 x 340. */
const Slate: React.FC<{t: number; fire?: number; text?: string}> = ({t, fire, text}) => {
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 1.0) : 0;
  const lines = (text ?? 'Σ 1/n²|π ≈ √…|∞').split('|');
  const ex = 40 + k * 380;
  return (
    <g>
      <rect x={10} y={10} width={440} height={320} rx={14} fill="#A8784A" {...S} />
      <rect x={36} y={36} width={388} height={268} fill="#2E3236" stroke={INK} strokeWidth={4} />
      <clipPath id="slateclip"><rect x={36} y={36} width={388} height={268} /></clipPath>
      <g clipPath="url(#slateclip)">
        {lines.map((l, i) => <text key={i} x={230} y={110 + i * 72} textAnchor="middle" fontFamily={CHALK} fontSize={46} fill="#E8E8E0">{l}</text>)}
        {k > 0 && <rect x={36} y={36} width={ex - 36} height={268} fill="#3A3E42" opacity={0.96} />}
      </g>
      {k > 0 && k < 1 && (
        <g transform={`translate(${ex} ${170 + Math.sin(t * 22) * 40})`}>
          <ellipse rx={46} ry={34} fill="#8A5A3A" {...S} />
          <path d="M 30 -10 L 120 -60" stroke="#F4F1EA" strokeWidth={40} strokeLinecap="round" />
          <path d="M 30 -10 L 120 -60" stroke={INK} strokeWidth={46} strokeLinecap="round" opacity={0.0} />
          {[0, 1, 2].map((i) => <circle key={i} cx={-40 - i * 20} cy={(i - 1) * 30} r={10} fill="#E8E8E0" opacity={0.5} />)}
        </g>
      )}
    </g>
  );
};

/** Old London black taxi cab facing right with a number plate (`text`). Box 620 x 300. */
const Taxi: React.FC<{t: number; text?: string}> = ({t, text}) => {
  const bob = Math.sin(t * 6) * 1.5;
  return (
    <g transform={`translate(0 ${bob})`}>
      <path d="M 40 210 L 40 150 Q 60 120 120 118 L 170 40 Q 180 26 200 26 L 420 26 Q 440 26 450 40 L 500 118 Q 570 122 584 160 L 584 210 Z" fill="#2E2E34" {...S} />
      <rect x={200} y={46} width={100} height={66} rx={6} fill="#BFD8E6" stroke={INK} strokeWidth={4} />
      <rect x={320} y={46} width={110} height={66} rx={6} fill="#BFD8E6" stroke={INK} strokeWidth={4} />
      <rect x={270} y={6} width={70} height={22} rx={4} fill="#F2C94C" stroke={INK} strokeWidth={4} />
      <text x={305} y={23} textAnchor="middle" fontFamily={HEAD} fontSize={14} fill={INK}>TAXI</text>
      <circle cx={560} cy={160} r={14} fill="#F2E6A0" stroke={INK} strokeWidth={4} />
      {[150, 470].map((x) => (
        <g key={x}>
          <circle cx={x} cy={220} r={52} fill={INK} />
          <circle cx={x} cy={220} r={24} fill="#B8B2A4" stroke={INK} strokeWidth={4} />
        </g>
      ))}
      <rect x={250} y={180} width={140} height={46} rx={6} fill="#F4F1EA" stroke={INK} strokeWidth={5} />
      <text x={320} y={216} textAnchor="middle" fontFamily={HEAD} fontSize={34} fill={INK}>{text ?? ''}</text>
    </g>
  );
};

/** Iron hospital bed with white sheets, pillow and a medicine table. Box 560 x 300. */
const SickBed: React.FC<{t: number}> = () => (
  <g>
    <path d="M 30 40 L 30 290 M 530 120 L 530 290" stroke="#5A6470" strokeWidth={14} strokeLinecap="round" />
    <path d="M 30 60 Q 30 30 70 30 L 70 160" fill="none" stroke="#5A6470" strokeWidth={10} />
    <rect x={30} y={160} width={500} height={50} rx={8} fill="#E8E4DA" {...S} />
    <path d="M 120 150 Q 300 110 520 150 L 520 200 L 120 200 Z" fill="#FFFFFF" {...S} strokeWidth={5} />
    <rect x={44} y={118} width={120} height={46} rx={18} fill="#FFFFFF" {...S} strokeWidth={5} />
    <rect x={36} y={206} width={488} height={10} fill="#5A6470" />
  </g>
);

/** Japanese bakery shopfront (Nakamuraya, Tokyo): tiled roof, noren curtains, sign `text`, warm lit window. Box 760 x 640. */
const Bakery: React.FC<{t: number; text?: string}> = ({t, text}) => (
  <g>
    <rect x={60} y={200} width={640} height={430} fill="#E8D6B4" {...S} />
    <path d="M 20 210 L 380 70 L 740 210 Z" fill="#4A5260" {...S} />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${70 + i * 110} 205 L ${120 + i * 104} 160`} stroke="#2E343E" strokeWidth={4} />)}
    <rect x={180} y={230} width={400} height={70} rx={6} fill="#3A2A20" {...S} />
    <text x={380} y={280} textAnchor="middle" fontFamily={HEAD} fontSize={40} fill="#F2C94C">{text ?? 'NAKAMURAYA'}</text>
    <rect x={100} y={340} width={240} height={180} fill="#F6D98A" stroke={INK} strokeWidth={5} opacity={0.9 + Math.sin(t * 3) * 0.05} />
    <path d="M 220 340 L 220 520 M 100 430 L 340 430" stroke={INK} strokeWidth={4} />
    <rect x={420} y={340} width={220} height={290} fill="#3A2A20" {...S} />
    {[0, 1, 2].map((i) => <rect key={i} x={424 + i * 72} y={344} width={68} height={120} fill="#2F3E8A" stroke={INK} strokeWidth={3} />)}
    <circle cx={530} cy={396} r={20} fill="#F4F1EA" />
  </g>
);

/** Plate of Indian curry and rice with rising steam. Box 420 x 220. */
const Curry: React.FC<{t: number}> = ({t}) => (
  <g>
    {[0, 1, 2].map((i) => {
      const p = (t * 0.6 + i * 0.33) % 1;
      return <path key={i} d={`M ${150 + i * 60} ${110 - p * 90} q 14 -16 0 -32 q -14 -16 0 -32`} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.7 * (1 - p)} />;
    })}
    <ellipse cx={210} cy={160} rx={200} ry={56} fill="#F4F1EA" {...S} />
    <ellipse cx={150} cy={148} rx={96} ry={34} fill="#FFFDF4" stroke={INK} strokeWidth={4} />
    <ellipse cx={270} cy={150} rx={100} ry={34} fill="#C9782A" stroke={INK} strokeWidth={4} />
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={235 + i * 22} cy={144 + (i % 2) * 10} r={9} fill="#8A4A1A" />)}
    <circle cx={300} cy={136} r={6} fill="#4E8F3A" />
  </g>
);

/** Ceremonial elephant (faces left) carrying a gold howdah with a gold parasol held over the rider. fireOnWord = a bomb bursts on the howdah, the parasol flies off, smoke rises. Box 720 x 820 (elephant sits in the bottom 620). */
const Howdah: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const k = fire !== undefined && t >= fire ? t - fire : -1;
  const flash = k >= 0 ? clamp(1 - k / 0.5) : 0;
  const fly = k >= 0 ? clamp(k / 1.2) : 0;
  return (
    <g>
      <g transform="translate(0 200)"><Elephant t={t} /></g>
      <g transform="translate(720 0) scale(-1 1)">
        <path d="M 230 400 L 240 300 L 470 300 L 480 400 Z" fill="#E2BE52" {...S} />
        <path d="M 250 300 Q 355 250 460 300" fill="#C8323A" {...S} />
        {[270, 330, 390, 450].map((x) => <circle key={x} cx={x} cy={350} r={10} fill="#C8323A" stroke={INK} strokeWidth={3} />)}
        <g transform={`translate(${380 + fly * 160} ${fly * -160}) rotate(${fly * 120})`} opacity={1 - fly * 0.3}>
          <path d="M 0 300 L 0 140" stroke={INK} strokeWidth={6} />
          <path d="M -90 150 Q 0 70 90 150 Z" fill="#E2BE52" {...S} />
          {[-60, -20, 20, 60].map((x) => <path key={x} d={`M ${x} 150 l 0 16`} stroke="#C8323A" strokeWidth={5} />)}
        </g>
      </g>
      {k >= 0 && [0, 1, 2, 3, 4].map((i) => {
        const p = ((t - fire!) * 0.5 + i * 0.2) % 1;
        return <circle key={i} cx={360 + Math.sin(i * 2) * 60} cy={320 - p * 300} r={40 + p * 70} fill="#5A5A60" opacity={0.6 * (1 - p) * clamp(k * 3)} />;
      })}
      {flash > 0 && (
        <g opacity={flash}>
          <circle cx={360} cy={330} r={60 + (1 - flash) * 200} fill="#F6D98A" />
          <circle cx={360} cy={330} r={40 + (1 - flash) * 120} fill="#FFFFFF" />
          {Array.from({length: 10}, (_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return <path key={i} d={`M ${360 + Math.cos(a) * 80} ${330 + Math.sin(a) * 80} L ${360 + Math.cos(a) * (140 + (1 - flash) * 160)} ${330 + Math.sin(a) * (140 + (1 - flash) * 160)}`} stroke="#E8822A" strokeWidth={10} strokeLinecap="round" />;
          })}
        </g>
      )}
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
    case 'plaster':
      return <Plaster t={t} />;
    case 'hockey':
      return <Hockey />;
    case 'pvc':
      return <Pvc t={t} fire={fire} />;
    case 'capitol':
      return <Capitol t={t} fire={fire} text={o.text} />;
    case 'openhand':
      return <OpenHand t={t} />;
    case 'tent':
      return <Tent t={t} />;
    case 'clubs':
      return <Clubs t={t} fire={fire} />;
    case 'mvc':
      return <Mvc t={t} fire={fire} />;
    case 'tamasha':
      return <Tamasha t={t} open={o.variant === 'open'} />;
    case 'medals':
      return <Medals t={t} />;
    case 'stone':
      return <Stone t={t} />;
    case 'carrier':
      return <Carrier t={t} ghost={o.variant === 'ghost'} />;
    case 'ashoka':
      return <Ashoka t={t} fire={fire} />;
    case 'pistol':
      return <Pistol t={t} fire={fire} />;
    case 'sigwaves':
      return <SigWaves t={t} />;
    case 'airliner':
      return <Airliner t={t} text={o.text} />;
    case 'parliament':
      return <Parliament t={t} fire={fire} />;
    case 'mc':
      return <MilitaryCross t={t} fire={fire} />;
    case 'seats':
      return <Seats />;
    case 'elephant':
      return <Elephant t={t} fire={fire} rut={o.variant === 'rut'} />;
    case 'gopuram':
      return <Gopuram t={t} />;
    case 'redpaper':
      return <RedPaper t={t} text={o.text} />;
    case 'fruitbasket':
      return <FruitBasket t={t} prince={o.variant === 'prince'} />;
    case 'cradle':
      return <Cradle t={t} />;
    case 'hillfort':
      return <HillFort t={t} />;
    case 'portrait':
      return <Portrait t={t} />;
    case 'steamtrain':
      return <SteamTrain t={t} text={o.text} />;
    case 'durbar':
      return <Durbar t={t} />;
    case 'capitalmap':
      return <CapitalMap t={t} fire={fire} />;
    case 'imperialcrown':
      return <ImperialCrown t={t} />;
    case 'proclamation':
      return <Proclamation t={t} text={o.text} />;
    case 'ambassador':
      return <Ambassador t={t} text={o.text} />;
    case 'spiderhole':
      return <SpiderHole t={t} fire={fire} covered={o.variant === 'covered'} cut={o.variant === 'cut'} />;
    case 'ironGate':
      return <IronGate t={t} fire={fire} />;
    case 'cash':
      return <Cash t={t} />;
    case 'bigdoors':
      return <BigDoors t={t} fire={fire} />;
    case 'jet':
      return <Jet t={t} fire={fire} sabre={o.variant === 'sabre'} />;
    case 'polartent':
      return <PolarTent t={t} fire={fire} />;
    case 'dogsled':
      return <DogSled t={t} />;
    case 'runway':
      return <Runway t={t} fire={fire} />;
    case 'puzzlemap':
      return <PuzzleMap t={t} fire={fire} redraw={o.variant === 'redraw'} />;
    case 'unitystatue':
      return <UnityStatue t={t} />;
    case 'charpoy':
      return <Charpoy t={t} />;
    case 'armortank':
      return <ArmorTank t={t} fire={fire} patton={o.variant === 'patton'} text={o.text} />;
    case 'signtable':
      return <SignTable t={t} fire={fire} text={o.text} />;
    case 'clock30':
      return <Clock30 t={t} fire={fire} />;
    case 'flyer':
      return <Flyer t={t} fire={fire} />;
    case 'ironsafe':
      return <IronSafe t={t} fire={fire} />;
    case 'gallows':
      return <Gallows t={t} />;
    case 'dustletters':
      return <DustLetters t={t} fire={fire} text={o.text} />;
    case 'rover':
      return <Rover t={t} />;
    case 'carolbook':
      return <CarolBook t={t} fire={fire} text={o.text} pirate={o.variant === 'pirate'} />;
    case 'gavel':
      return <Gavel t={t} fire={fire} />;
    case 'noticeboard':
      return <NoticeBoard t={t} fire={fire} text={o.text} />;
    case 'postcard':
      return <Postcard t={t} fire={fire} text={o.text} />;
    case 'factory':
      return <Factory t={t} />;
    case 'bulbs':
      return <Bulbs t={t} fire={fire} />;
    case 'reactor':
      return <Reactor t={t} fire={fire} />;
    case 'turbine':
      return <Turbine t={t} />;
    case 'brickhall':
      return <BrickHall t={t} />;
    case 'chalkwall':
      return <ChalkWall t={t} fire={fire} text={o.text} />;
    case 'slate':
      return <Slate t={t} fire={fire} text={o.text} />;
    case 'taxi':
      return <Taxi t={t} text={o.text} />;
    case 'sickbed':
      return <SickBed t={t} />;
    case 'bakery':
      return <Bakery t={t} text={o.text} />;
    case 'curry':
      return <Curry t={t} />;
    case 'howdah':
      return <Howdah t={t} fire={fire} />;
    case 'statemap':
      return <StateMap t={t} fire={fire} drawn={o.variant === 'drawn'} />;
    default:
      return null;
  }
}
