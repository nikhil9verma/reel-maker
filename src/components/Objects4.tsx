import React from 'react';
import {INK, palette} from '../brand/theme';
import type {SceneObject} from '../lib/types';
import {renderObject5} from './Objects5';

/**
 * Set pieces for the Punjab history batch (5 Dec 2026): Duleep Singh, Saragarhi, Komagata Maru,
 * Udham Singh, Bhagat Singh, the Radcliffe Line. Same brand rules: ink outline, flat fill,
 * one shadow tone, anchor at bottom centre of the local box.
 */

const S = {stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const HEAD = '"Lilita One", "Arial Black", sans-serif';
const TYPE = '"Special Elite", "Courier New", monospace';
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export const BOX4: Record<string, [number, number]> = {
  diamond: [300, 300],
  throne: [460, 520],
  fortpost: [520, 700],
  heliograph: [260, 420],
  chamber: [1080, 520],
  punjabmap: [1000, 1000],
  bagh: [1080, 620],
  gunbook: [320, 220],
  gallery: [1080, 260],
};

/** The Koh-i-Noor: faceted gem on a red cushion, sparkles. variant 'cut' = smaller oval brilliant. Box 300 x 300. */
const Diamond: React.FC<{t: number; cut?: boolean}> = ({t, cut}) => {
  const s = cut ? 0.72 : 1;
  const tw = (k: number) => 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + k));
  return (
    <g>
      <path d="M 30 290 Q 30 230 150 230 Q 270 230 270 290 Z" fill="#B0303A" {...S} />
      <g transform={`translate(150 170) scale(${s}) translate(-150 -170)`}>
        <path d="M 70 130 L 110 80 L 190 80 L 230 130 L 150 250 Z" fill="#DDEFF7" {...S} />
        <path d="M 70 130 L 230 130 M 110 80 L 130 130 L 150 250 M 190 80 L 170 130 L 150 250 M 130 130 L 150 80 L 170 130" fill="none" stroke={INK} strokeWidth={3} />
        <path d="M 110 80 L 130 130 L 70 130 Z" fill="#B8DCEC" />
        <path d="M 170 130 L 230 130 L 150 250 Z" fill="#A6CFE2" />
      </g>
      {[[60, 70, 0], [250, 90, 1.5], [220, 30, 3], [80, 20, 4.4]].map(([x, y, k]) => (
        <path key={k} d={`M ${x} ${y - 16} L ${x + 4} ${y - 4} L ${x + 16} ${y} L ${x + 4} ${y + 4} L ${x} ${y + 16} L ${x - 4} ${y + 4} L ${x - 16} ${y} L ${x - 4} ${y - 4} Z`} fill="#FFF6C8" opacity={tw(k)} />
      ))}
    </g>
  );
};

/** Golden throne of the Sikh Empire (lotus base, scalloped back). Box 460 x 520. */
const Throne: React.FC = () => (
  <g>
    <path d="M 60 500 L 400 500 L 370 440 L 90 440 Z" fill="#C9A23A" {...S} />
    <path d="M 100 440 Q 60 380 120 360 L 340 360 Q 400 380 360 440 Z" fill="#E2BE52" {...S} />
    <path d="M 120 360 L 120 120 Q 230 20 340 120 L 340 360 Z" fill="#E2BE52" {...S} />
    <path d="M 160 340 L 160 150 Q 230 80 300 150 L 300 340 Z" fill="#B0303A" stroke={INK} strokeWidth={4} />
    {[140, 190, 240, 290, 330].map((x) => <circle key={x} cx={x} cy={470} r={10} fill="#F2D77A" stroke={INK} strokeWidth={3} />)}
    <circle cx={230} cy={70} r={18} fill="#F2D77A" stroke={INK} strokeWidth={4} />
  </g>
);

/** Saragarhi: stone signal post with a tower and a flag. variant 'breached' = broken wall + smoke.
 *  fireOnWord = breach happens. Box 520 x 700. */
const FortPost: React.FC<{t: number; fire?: number; breached?: boolean}> = ({t, fire, breached}) => {
  const br = breached || (fire !== undefined && t >= fire);
  const k = fire !== undefined && t >= fire ? clamp((t - fire) / 0.4) : 1;
  return (
    <g>
      <path d="M 20 690 L 500 690 L 470 400 L 50 400 Z" fill="#B8A07A" {...S} />
      <path d="M 50 400 L 50 370 L 90 370 L 90 400 M 130 400 L 130 370 L 170 370 L 170 400 M 350 400 L 350 370 L 390 370 L 390 400 M 430 400 L 430 370 L 470 370 L 470 400" fill="#B8A07A" {...S} />
      <path d="M 190 400 L 190 120 L 330 120 L 330 400 Z" fill="#C9B28A" {...S} />
      <path d="M 180 120 L 180 90 L 210 90 L 210 120 M 245 120 L 245 90 L 275 90 L 275 120 M 310 120 L 310 90 L 340 90 L 340 120" fill="#C9B28A" {...S} />
      <rect x={240} y={200} width={40} height={60} fill={INK} />
      <path d="M 260 90 L 260 10" stroke={INK} strokeWidth={6} />
      <path d={`M 260 12 L ${330 + 6 * Math.sin(t * 6)} 28 L 260 46 Z`} fill="#E8A030" stroke={INK} strokeWidth={4} />
      {[80, 140, 380, 440].map((x) => <rect key={x} x={x - 8} y={460} width={16} height={30} fill={INK} />)}
      {[[70, 560], [160, 610], [300, 540], [420, 600], [240, 650]].map(([x, y], i) => (
        <path key={i} d={`M ${x} ${y} h 60`} stroke="#9A845E" strokeWidth={4} />
      ))}
      {br && (
        <g opacity={k}>
          <path d="M 330 690 L 350 560 L 390 600 L 420 520 L 460 580 L 480 690 Z" fill="#6E5A3E" {...S} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={400 + 30 * i} cy={500 - ((t * 60 + i * 50) % 160)} r={34 + 8 * i} fill="#8A8A8A" opacity={0.55} />
          ))}
        </g>
      )}
    </g>
  );
};

/** Heliograph: round mirror on a tripod; from fireOnWord it flashes (bright rays). Box 260 x 420. */
const Heliograph: React.FC<{t: number; fire?: number}> = ({t, fire}) => {
  const on = fire !== undefined && t >= fire;
  const flash = on ? (Math.sin(t * 9) > 0.2 ? 1 : 0.15) : 0;
  return (
    <g>
      <path d="M 130 220 L 50 410 M 130 220 L 210 410 M 130 220 L 130 410" stroke={INK} strokeWidth={8} />
      <circle cx={130} cy={150} r={80} fill="#C9D6DE" {...S} />
      <circle cx={130} cy={150} r={56} fill="#EAF4F8" stroke={INK} strokeWidth={4} />
      {flash > 0 && (
        <g opacity={flash}>
          <circle cx={130} cy={150} r={70} fill="#FFF6C8" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const a = (i / 8) * Math.PI * 2;
            return <path key={i} d={`M ${130 + 80 * Math.cos(a)} ${150 + 80 * Math.sin(a)} L ${130 + 130 * Math.cos(a)} ${150 + 130 * Math.sin(a)}`} stroke="#FFE27A" strokeWidth={10} />;
          })}
        </g>
      )}
    </g>
  );
};

/** Central Legislative Assembly: curved wooden benches, Speaker's chair. variant 'empty' (default) | 'full' (heads).
 *  fireOnWord = bomb smoke on the benches. Box 1080 x 520. */
const Chamber: React.FC<{t: number; fire?: number; full?: boolean}> = ({t, fire, full}) => {
  const k = fire !== undefined && t >= fire ? t - fire : -1;
  return (
    <g>
      <rect x={470} y={20} width={140} height={200} rx={20} fill="#6A3E24" {...S} />
      <rect x={500} y={50} width={80} height={110} fill="#2F6B45" stroke={INK} strokeWidth={4} />
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <path d={`M ${20 + r * 40} ${260 + r * 90} Q 540 ${200 + r * 90} ${1060 - r * 40} ${260 + r * 90} L ${1060 - r * 40} ${320 + r * 90} Q 540 ${260 + r * 90} ${20 + r * 40} ${320 + r * 90} Z`} fill={r % 2 ? '#7A4A2A' : '#8A5A3A'} {...S} />
          {full && [150, 300, 450, 630, 780, 930].map((x) => <circle key={x} cx={x} cy={240 + r * 90 + (Math.abs(540 - x) / 540) * 30} r={22} fill="#E8C29A" stroke={INK} strokeWidth={3} />)}
        </g>
      ))}
      {k >= 0 && k < 4 && (
        <g opacity={clamp(1 - (k - 2) / 2)}>
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={300 + i * 60} cy={300 - k * 40 - i * 20} r={50 + k * 30 + i * 8} fill="#9A9A9A" opacity={0.6} />
          ))}
          {k < 0.4 && <circle cx={330} cy={320} r={80 + k * 300} fill="#FFD27A" opacity={1 - k / 0.4} />}
        </g>
      )}
    </g>
  );
};

/** Visitors' gallery rail (railing + drapes) seen from below; characters stand behind it. Box 1080 x 260. */
const Gallery: React.FC = () => (
  <g>
    <rect x={0} y={120} width={1080} height={140} fill="#6A3E24" {...S} />
    <rect x={0} y={100} width={1080} height={26} fill="#8A5A3A" {...S} />
    {Array.from({length: 18}, (_, i) => <rect key={i} x={20 + i * 60} y={126} width={14} height={120} fill="#4A2A18" />)}
  </g>
);

/** Ink map of Punjab: five rivers, Lahore and Amritsar. fireOnWord draws the red partition line (variant 'drawn' = already drawn).
 *  text = "LEFT|RIGHT" side labels shown once the line is drawn (e.g. "PAKISTAN|INDIA"). Box 1000 x 1000. */
const PunjabMap: React.FC<{t: number; fire?: number; text?: string; drawn?: boolean}> = ({t, fire, text, drawn}) => {
  const k = drawn ? 1 : fire !== undefined && t >= fire ? clamp((t - fire) / 1.6) : 0;
  const [l, r] = (text ?? '|').split('|');
  const LEN = 1100;
  return (
    <g>
      <path d="M 120 120 L 520 60 L 760 140 L 900 360 L 860 640 L 700 900 L 380 960 L 160 820 L 80 520 Z" fill="#EAD9B4" {...S} />
      {[
        'M 300 80 Q 260 300 300 520 Q 330 700 280 940',
        'M 420 70 Q 380 300 420 520 Q 450 700 400 950',
        'M 560 80 Q 520 300 540 520 Q 560 700 500 930',
        'M 680 120 Q 640 320 640 520 Q 640 700 560 920',
        'M 820 250 Q 760 420 720 600 Q 680 760 620 910',
      ].map((d, i) => <path key={i} d={d} fill="none" stroke="#5A8AB0" strokeWidth={6} opacity={0.75} />)}
      <circle cx={470} cy={520} r={16} fill={INK} />
      <text x={440} y={570} textAnchor="end" fontFamily={HEAD} fontSize={44} fill={INK}>LAHORE</text>
      <circle cx={600} cy={440} r={16} fill={INK} />
      <text x={630} y={430} fontFamily={HEAD} fontSize={44} fill={INK}>AMRITSAR</text>
      {k > 0 && (
        <path d="M 640 110 Q 520 260 560 400 Q 590 470 520 560 Q 460 680 520 800 Q 560 880 500 970" fill="none" stroke={palette.stampRed} strokeWidth={12} strokeDasharray={`${LEN * k} ${LEN}`} />
      )}
      {k >= 1 && l && <text x={220} y={300} fontFamily={HEAD} fontSize={54} fill="#2F6B45" stroke={INK} strokeWidth={2}>{l}</text>}
      {k >= 1 && r && <text x={680} y={760} fontFamily={HEAD} fontSize={54} fill="#C8643A" stroke={INK} strokeWidth={2}>{r}</text>}
    </g>
  );
};

/** Jallianwala Bagh: high brick walls all round, one narrow lane out, the well. variant 'blocked' puts troops'
 *  rifles across the lane. Box 1080 x 620. */
const Bagh: React.FC<{blocked?: boolean}> = ({blocked}) => (
  <g>
    <rect x={0} y={60} width={1080} height={300} fill="#A65A3E" {...S} />
    {Array.from({length: 8}, (_, r) => <path key={r} d={`M 0 ${90 + r * 36} H 1080`} stroke="#7A3E2A" strokeWidth={3} />)}
    <rect x={480} y={120} width={120} height={240} fill="#3A2A1A" {...S} />
    {blocked && [500, 540, 580].map((x) => <path key={x} d={`M ${x} 200 L ${x + 4} 340`} stroke={INK} strokeWidth={10} />)}
    <ellipse cx={880} cy={520} rx={120} ry={40} fill="#6E747A" {...S} />
    <path d="M 760 520 L 760 580 Q 880 620 1000 580 L 1000 520" fill="#8A8F94" {...S} />
    <path d="M 0 360 L 1080 360" stroke={INK} strokeWidth={6} />
  </g>
);

/** A book opened to show the revolver hidden in its cut-out pages. Box 320 x 220. */
const GunBook: React.FC = () => (
  <g>
    <path d="M 10 200 L 160 180 L 310 200 L 310 60 L 160 40 L 10 60 Z" fill="#F4F1EA" {...S} />
    <path d="M 160 40 L 160 180" stroke={INK} strokeWidth={4} />
    <rect x={180} y={70} width={110} height={90} fill="#C9B28A" stroke={INK} strokeWidth={4} />
    <path d="M 190 100 L 270 100 L 270 118 L 220 118 L 210 150 L 192 150 L 200 118 L 190 118 Z" fill="#3A3E44" stroke={INK} strokeWidth={3} />
    {[70, 90, 110, 130, 150].map((y) => <path key={y} d={`M 30 ${y} L 140 ${y - 6}`} stroke="#9A9A9A" strokeWidth={4} />)}
  </g>
);

export function renderObject4(o: SceneObject, p: {t: number; fire?: number}): React.ReactNode {
  const {t, fire} = p;
  switch (o.kind as string) {
    case 'diamond':
      return <Diamond t={t} cut={o.variant === 'cut'} />;
    case 'throne':
      return <Throne />;
    case 'fortpost':
      return <FortPost t={t} fire={fire} breached={o.variant === 'breached'} />;
    case 'heliograph':
      return <Heliograph t={t} fire={fire} />;
    case 'chamber':
      return <Chamber t={t} fire={fire} full={o.variant === 'full'} />;
    case 'gallery':
      return <Gallery />;
    case 'punjabmap':
      return <PunjabMap t={t} fire={fire} text={o.text} drawn={o.variant === 'drawn'} />;
    case 'bagh':
      return <Bagh blocked={o.variant === 'blocked'} />;
    case 'gunbook':
      return <GunBook />;
    default:
      return renderObject5(o, p);
  }
}
