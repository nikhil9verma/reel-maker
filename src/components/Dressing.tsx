import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {INK} from '../brand/theme';
import DRESSING from '../brand/dressing.json';
import type {Background} from '../lib/types';

/**
 * Set dressing: detail layers that make a background read as a real place (trees on the horizon,
 * grass and stones on the ground, rain, snow, birds, picture frames, scattered papers...).
 * Packs and per-background defaults live in src/brand/dressing.json, which scripts/qa_sync.mjs
 * also reads. 'back' packs draw behind objects and characters, 'front' packs over them.
 * Nothing here draws text or numbers: every date and number on screen comes from the storyboard.
 */
type Pack = keyof typeof DRESSING.layers;
export function dressingFor(bg: Background): string[] {
  if (bg.dressing === 'none') return [];
  const base: string[] = Array.isArray(bg.dressing) ? bg.dressing : ((DRESSING.defaults as Record<string, string[]>)[bg.kind] ?? []);
  return [...base, ...(bg.addDressing ?? [])];
}

const isDark = (bg: Background) => bg.kind === 'night' || bg.kind === 'space' || /night|dark|fire/.test(bg.color ?? '') || (bg.kind === 'jungle' && bg.color === 'night');
const HORIZON = 1250;
const S = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

export const DressingLayer: React.FC<{bg: Background; t: number; layer: 'back' | 'front'; seed?: string}> = ({bg, t, layer, seed = 's'}) => {
  const packs = dressingFor(bg).filter((p) => (DRESSING.layers as Record<string, string>)[p] === layer);
  if (!packs.length) return null;
  const dark = isDark(bg);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible'}}>
        {packs.map((p) => (
          <g key={p}>{draw(p as Pack, {t, dark, bg, seed})}</g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

type Ctx = {t: number; dark: boolean; bg: Background; seed: string};
const R = (seed: string, k: string | number) => random(`${seed}-${k}`);

function draw(p: Pack, c: Ctx): React.ReactNode {
  const {t, dark, seed} = c;
  switch (p) {
    case 'trees': {
      const leaf = dark ? ['#1E3326', '#24402E'] : ['#5E8F5A', '#4C7C4C', '#6FA066'];
      const trunk = dark ? '#1A2420' : '#6B4A30';
      const spots = [
        {x: 70, s: 1.25, pine: false},
        {x: 210, s: 0.8, pine: true},
        {x: 330, s: 0.5, pine: false},
        {x: 470, s: 0.38, pine: true},
        {x: 640, s: 0.42, pine: false},
        {x: 780, s: 0.6, pine: true},
        {x: 900, s: 0.95, pine: false},
        {x: 1030, s: 1.15, pine: true},
      ];
      return spots.map((sp, i) => {
        const sway = Math.sin(t * 0.8 + i) * 2;
        const x = sp.x + (R(seed, `tx${i}`) - 0.5) * 30;
        const y = HORIZON + 8 - (1 - sp.s) * 30;
        const fill = leaf[i % leaf.length];
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${sp.s}) rotate(${sway})`} opacity={sp.s < 0.55 ? 0.8 : 1}>
            <rect x={-12} y={-90} width={24} height={92} fill={trunk} {...S} />
            {sp.pine ? (
              <path d="M 0 -330 L 70 -190 L 40 -190 L 95 -80 L -95 -80 L -40 -190 L -70 -190 Z" fill={fill} {...S} />
            ) : (
              <g fill={fill} {...S}>
                <circle cx={-48} cy={-130} r={62} />
                <circle cx={48} cy={-140} r={64} />
                <circle cx={0} cy={-200} r={74} />
                <path d="M -20 -170 q 20 -20 40 0" fill="none" stroke={dark ? '#2E4E38' : '#8CC07E'} strokeWidth={8} />
              </g>
            )}
          </g>
        );
      });
    }
    case 'palms':
      return [100, 960, 820].map((x, i) => {
        const s = [1.1, 1.0, 0.55][i];
        const sw = Math.sin(t * 0.9 + i) * 3;
        return (
          <g key={i} transform={`translate(${x} ${HORIZON + 10}) scale(${s})`}>
            <path d={`M 0 0 Q ${10 + sw} -160 ${30 + sw} -330`} fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" />
            <path d={`M 0 0 Q ${10 + sw} -160 ${30 + sw} -330`} fill="none" stroke={dark ? '#3A3024' : '#8A6A44'} strokeWidth={16} strokeLinecap="round" />
            {[-150, -110, -60, -20, 30].map((a, k) => (
              <path key={k} d="M 0 0 Q 70 -40 150 10 Q 70 -10 0 0 Z" transform={`translate(${30 + sw} -330) rotate(${a + sw * 2})`} fill={dark ? '#1F3A28' : '#4E8E46'} {...S} strokeWidth={4} />
            ))}
          </g>
        );
      });
    case 'canopy': {
      // forest seen from above: a carpet of crowns to the horizon, with a winding river
      const rows = 9;
      const out: React.ReactNode[] = [];
      for (let r = 0; r < rows; r++) {
        const y = HORIZON - 60 + r * r * 9 + r * 40;
        const rad = 40 + r * 14;
        for (let k = -1; k < 1080 / (rad * 1.3) + 1; k++) {
          const x = k * rad * 1.3 + (r % 2) * rad * 0.65 + (R(seed, `c${r}${k}`) - 0.5) * 20;
          const col = dark ? ['#13261B', '#1A3022', '#203A2A'][(k + r) % 3] : ['#3E7A3A', '#4E8E46', '#5FA052', '#356E34'][(k + r) % 4];
          out.push(<circle key={`${r}-${k}`} cx={x} cy={y} r={rad} fill={col} stroke={INK} strokeWidth={r < 3 ? 2 : 4} />);
        }
      }
      out.push(
        <path key="river" d={`M 380 ${HORIZON - 40} C 300 1400, 700 1500, 520 1700 S 300 1880, 420 1960`} fill="none" stroke={dark ? '#2A3E5A' : '#8EC3D6'} strokeWidth={34} opacity={0.85} strokeLinecap="round" />,
      );
      return out;
    }
    case 'grass': {
      const blade = dark ? '#2C4430' : '#3F6B34';
      const flower = ['#F2D25A', '#F4F0E6', '#E58A8A'];
      const out: React.ReactNode[] = [];
      for (let i = 0; i < 46; i++) {
        const y = HORIZON + 40 + Math.pow(R(seed, `gy${i}`), 1.4) * 640;
        const x = R(seed, `gx${i}`) * 1080;
        const s = 0.5 + ((y - HORIZON) / 640) * 1.3;
        const sw = Math.sin(t * 1.6 + i) * 3 * s;
        out.push(
          <path key={`g${i}`} d={`M ${x - 12 * s} ${y} q ${sw} ${-22 * s} ${-6 * s} ${-38 * s} M ${x} ${y} q ${sw} ${-30 * s} ${4 * s} ${-50 * s} M ${x + 12 * s} ${y} q ${sw} ${-20 * s} ${14 * s} ${-34 * s}`} fill="none" stroke={blade} strokeWidth={5 * Math.min(1.4, s)} strokeLinecap="round" />,
        );
        if (!dark && i % 4 === 0) out.push(<circle key={`f${i}`} cx={x + 18 * s} cy={y - 26 * s} r={6 * s} fill={flower[i % 3]} stroke={INK} strokeWidth={2} />);
        if (i % 6 === 3) out.push(<ellipse key={`p${i}`} cx={x + 40} cy={y + 4} rx={16 * s} ry={8 * s} fill={dark ? '#3A4038' : '#A49A86'} stroke={INK} strokeWidth={3} />);
      }
      return out;
    }
    case 'rocks':
      return [
        {x: 120, y: HORIZON + 70, s: 1.1},
        {x: 960, y: HORIZON + 90, s: 1.3},
        {x: 820, y: HORIZON + 30, s: 0.6},
      ].map((r, i) => (
        <g key={i} transform={`translate(${r.x} ${r.y}) scale(${r.s})`}>
          <path d="M -90 0 Q -100 -60 -40 -90 Q 20 -120 70 -70 Q 110 -30 90 0 Z" fill={dark ? '#3A4048' : '#9C9488'} {...S} />
          <path d="M -40 -60 q 20 -16 50 -10" fill="none" stroke={dark ? '#58606A' : '#C4BCAE'} strokeWidth={8} strokeLinecap="round" />
        </g>
      ));
    case 'poles': {
      const xs = [880, 700, 590, 520];
      const sc = [1, 0.62, 0.42, 0.3];
      const pts = xs.map((x, i) => ({x, top: HORIZON + 30 - 420 * sc[i], base: HORIZON + 30 - (1 - sc[i]) * 40}));
      return (
        <g>
          {pts.slice(1).map((p2, i) => {
            const p1 = pts[i];
            return [0, 1].map((k) => (
              <path key={`${i}${k}`} d={`M ${p1.x} ${p1.top + 20 * sc[i] + k * 26 * sc[i]} Q ${(p1.x + p2.x) / 2} ${(p1.top + p2.top) / 2 + 40 * sc[i] + k * 20} ${p2.x} ${p2.top + 20 * sc[i + 1] + k * 26 * sc[i + 1]}`} fill="none" stroke={INK} strokeWidth={2.5} opacity={0.7} />
            ));
          })}
          {pts.map((p, i) => (
            <g key={i}>
              <rect x={p.x - 7 * sc[i]} y={p.top} width={14 * sc[i]} height={p.base - p.top} fill={dark ? '#2A2622' : '#6B4A30'} stroke={INK} strokeWidth={3} />
              <rect x={p.x - 50 * sc[i]} y={p.top + 18 * sc[i]} width={100 * sc[i]} height={10 * sc[i]} fill={dark ? '#2A2622' : '#6B4A30'} stroke={INK} strokeWidth={3} />
            </g>
          ))}
        </g>
      );
    }
    case 'skyline': {
      const col = dark ? '#1C2238' : '#8C96A8';
      const out: React.ReactNode[] = [];
      let x = -20;
      let i = 0;
      while (x < 1100) {
        const w = 50 + R(seed, `w${i}`) * 70;
        const h = 90 + R(seed, `h${i}`) * 200;
        out.push(<rect key={`b${i}`} x={x} y={HORIZON - h} width={w} height={h + 4} fill={col} opacity={0.75} />);
        for (let k = 0; k < 6; k++)
          if (R(seed, `l${i}${k}`) > 0.55) out.push(<rect key={`l${i}${k}`} x={x + 10 + (k % 2) * (w / 2)} y={HORIZON - h + 20 + Math.floor(k / 2) * 40} width={10} height={14} fill={dark ? '#F6C76A' : '#C8D4E0'} opacity={0.8} />);
        x += w + 6;
        i++;
      }
      return out;
    }
    case 'dunes':
      return (
        <g>
          <path d={`M 0 ${HORIZON + 40} Q 260 ${HORIZON - 40} 520 ${HORIZON + 50} T 1080 ${HORIZON + 20} L 1080 1920 L 0 1920 Z`} fill={dark ? '#5A4A3A' : '#E2C08A'} {...S} />
          <path d={`M 0 ${HORIZON + 260} Q 360 ${HORIZON + 150} 760 ${HORIZON + 280} T 1080 ${HORIZON + 230} L 1080 1920 L 0 1920 Z`} fill={dark ? '#4A3C2E' : '#D4AC70'} {...S} />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M ${120 + i * 210} ${HORIZON + 380 + (i % 2) * 120} q 30 -10 60 0`} fill="none" stroke={INK} strokeWidth={3} opacity={0.35} />
          ))}
          {[160, 900].map((x, i) => (
            <g key={i} transform={`translate(${x} ${HORIZON + 200 + i * 60})`}>
              {[-30, 0, 30].map((a) => (
                <path key={a} d="M 0 0 q 6 -30 0 -52" transform={`rotate(${a})`} fill="none" stroke={dark ? '#3A4A2A' : '#7A8A4A'} strokeWidth={6} strokeLinecap="round" />
              ))}
            </g>
          ))}
        </g>
      );
    case 'smoke-far':
      return [160, 780, 960].map((x, i) => (
        <g key={i} opacity={0.55}>
          {[0, 1, 2, 3, 4].map((k) => {
            const ph = (t * 0.35 + k / 5 + i * 0.3) % 1;
            return <circle key={k} cx={x + ph * 80 + Math.sin(ph * 6 + i) * 14} cy={HORIZON - 20 - ph * 520} r={26 + ph * 60} fill={dark ? '#4A4A52' : '#8A847C'} opacity={1 - ph} />;
          })}
        </g>
      ));
    case 'ice-floes':
      return [
        [60, 1330, 1.0],
        [820, 1380, 1.2],
        [380, 1560, 0.8],
        [980, 1700, 0.9],
        [140, 1780, 1.1],
      ].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x + Math.sin(t * 0.4 + i) * 8} ${y}) scale(${s})`}>
          <path d="M -90 0 L -60 -24 L 30 -30 L 100 -10 L 80 12 L -40 16 Z" fill="#F1F6FB" {...S} strokeWidth={4} />
          <path d="M -40 -6 L 50 -10" stroke="#C6D8E8" strokeWidth={6} strokeLinecap="round" />
        </g>
      ));
    case 'frames':
      return (
        <g>
          <g transform="translate(70 300) rotate(-2)">
            <rect x={0} y={0} width={170} height={210} fill="#7A5236" {...S} />
            <rect x={18} y={18} width={134} height={174} fill={dark ? '#3A4A5A' : '#B8D0C0'} stroke={INK} strokeWidth={3} />
            <path d="M 18 150 Q 60 100 100 140 T 152 120 L 152 192 L 18 192 Z" fill={dark ? '#2A3A2E' : '#7FA77A'} />
          </g>
          <g transform="translate(150 720)">
            <circle cx={0} cy={0} r={62} fill="#FBF6EA" {...S} />
            {Array.from({length: 12}, (_, k) => (
              <line key={k} x1={0} y1={-50} x2={0} y2={-42} stroke={INK} strokeWidth={4} transform={`rotate(${k * 30})`} />
            ))}
            <line x1={0} y1={0} x2={0} y2={-38} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${t * 6})`} />
            <line x1={0} y1={0} x2={26} y2={0} stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${t * 0.5 - 40})`} />
          </g>
        </g>
      );
    case 'lamp': {
      const sw = Math.sin(t * 1.1) * 2;
      return (
        <g transform={`translate(880 0) rotate(${sw})`}>
          <polygon points="-40,250 40,250 230,1250 -230,1250" fill="#FFF1C2" opacity={0.08} />
          <line x1={0} y1={0} x2={0} y2={190} stroke={INK} strokeWidth={4} />
          <path d="M -60 250 L -36 190 L 36 190 L 60 250 Z" fill="#2E5A4A" {...S} />
          <ellipse cx={0} cy={252} rx={22} ry={10} fill="#FFE9A8" />
        </g>
      );
    }
    case 'papers':
      return (
        <g>
          <g transform="translate(40 980)">
            <rect x={0} y={0} width={170} height={320} fill="#7E8A84" {...S} />
            {[0, 1, 2].map((k) => (
              <g key={k}>
                <rect x={16} y={18 + k * 100} width={138} height={84} fill="#93A098" stroke={INK} strokeWidth={3} />
                <rect x={66} y={50 + k * 100} width={38} height={10} rx={4} fill={INK} />
              </g>
            ))}
          </g>
          {[
            [330, 1470, -14],
            [690, 1540, 18],
            [880, 1420, -6],
            [470, 1690, 8],
          ].map(([x, y, a], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
              <rect x={-50} y={-34} width={100} height={68} fill="#F6F0E0" stroke={INK} strokeWidth={3} />
              {[0, 1, 2].map((k) => (
                <line key={k} x1={-36} y1={-16 + k * 16} x2={30 - k * 10} y2={-16 + k * 16} stroke={INK} strokeWidth={3} opacity={0.4} />
              ))}
            </g>
          ))}
        </g>
      );
    case 'seaweed':
      return [60, 200, 860, 1010].map((x, i) => (
        <path key={i} d={`M ${x} 1920 q ${20 + Math.sin(t + i) * 30} -160 0 -320 q ${-20 + Math.sin(t * 1.2 + i) * 30} -140 ${10} -280`} fill="none" stroke={['#2E6A4A', '#3E7A4A'][i % 2]} strokeWidth={22} strokeLinecap="round" />
      ));
    case 'ink-vignette':
      return (
        <g opacity={0.55}>
          {[
            [70, 260, 46],
            [1010, 300, 30],
            [60, 1700, 38],
          ].map(([x, y, r], i) => (
            <g key={i} fill="#5A4630">
              <circle cx={x} cy={y} r={r} opacity={0.45} />
              {[0, 1, 2, 3, 4].map((k) => (
                <circle key={k} cx={x + Math.cos(k * 1.3 + i) * r * 1.8} cy={y + Math.sin(k * 1.3 + i) * r * 1.8} r={r * 0.18} opacity={0.5} />
              ))}
            </g>
          ))}
          <g transform="translate(930 1720)" fill="none" stroke="#5A4630" strokeWidth={3}>
            <circle r={90} />
            <circle r={70} strokeDasharray="6 8" />
            <path d="M 0 -120 L 14 0 L 0 120 L -14 0 Z" fill="#5A4630" opacity={0.6} />
            <path d="M -120 0 L 0 14 L 120 0 L 0 -14 Z" fill="#5A4630" opacity={0.35} />
          </g>
          <ellipse cx={200} cy={1520} rx={70} ry={60} fill="none" stroke="#7A5A36" strokeWidth={6} opacity={0.35} />
        </g>
      );
    case 'debris-light':
      return [
        [90, 1500, 0.9],
        [990, 1560, 1],
      ].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <rect x={-50} y={-70} width={100} height={70} fill="#9A6B44" {...S} strokeWidth={4} />
          <path d="M -50 -35 L 50 -35 M 0 -70 L 0 0" stroke={INK} strokeWidth={3} />
          <ellipse cx={80} cy={-6} rx={18} ry={9} fill="#8A847C" stroke={INK} strokeWidth={3} />
        </g>
      ));
    case 'birds':
    case 'gulls': {
      if (dark) return null; // no birds or gulls at night
      const col = p === 'gulls' ? '#F4F4F0' : INK;
      return [0, 1, 2, 3, 4].map((i) => {
        const x = ((i * 230 + t * (40 + i * 8)) % 1300) - 110;
        const y = 280 + ((i * 137) % 420) + Math.sin(t * 2 + i) * 10;
        const flap = Math.sin(t * 9 + i * 2) * 10;
        const s = 0.7 + (i % 3) * 0.25;
        return (
          <path key={i} d={`M ${-26 * s} ${-flap * s * 0.5} Q ${-12 * s} ${(-12 - flap) * s * 0.5} 0 0 Q ${12 * s} ${(-12 - flap) * s * 0.5} ${26 * s} ${-flap * s * 0.5}`} transform={`translate(${x} ${y})`} fill="none" stroke={col} strokeWidth={p === 'gulls' ? 6 : 5} strokeLinecap="round" style={p === 'gulls' ? {filter: 'drop-shadow(0 0 1px #1E2340)'} : undefined} />
        );
      });
    }
    case 'ferns':
      return [
        [-30, 1760, -20, 1.5],
        [1110, 1780, 200, 1.4],
        [40, 1900, 10, 1.1],
      ].map(([x, y, a, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a + Math.sin(t * 1.1 + i) * 3}) scale(${s})`}>
          <path d="M 0 0 Q 120 -200 300 -340" fill="none" stroke={c.dark ? '#1E3A28' : '#2E6A34'} strokeWidth={10} strokeLinecap="round" />
          {Array.from({length: 9}, (_, k) => {
            const u = (k + 1) / 10;
            const px = 300 * u * (1 - 0.2 * u);
            const py = -340 * u * u * 0.9 - 40 * u;
            return (
              <g key={k}>
                <path d={`M ${px} ${py} q -20 -60 -70 -80 q 40 30 70 80`} fill={c.dark ? '#24452E' : '#4E9A46'} stroke={INK} strokeWidth={3} />
                <path d={`M ${px} ${py} q 60 -10 90 -50 q -40 10 -90 50`} fill={c.dark ? '#1E3A28' : '#3E8A3E'} stroke={INK} strokeWidth={3} />
              </g>
            );
          })}
        </g>
      ));
    case 'vines':
      return [40, 1040].map((x, i) => (
        <g key={i}>
          <path d={`M ${x} -10 q ${30 + Math.sin(t + i) * 10} 220 ${-10} 520`} fill="none" stroke={c.dark ? '#1E3A28' : '#3E6A34'} strokeWidth={9} strokeLinecap="round" />
          {[1, 2, 3, 4, 5].map((k) => (
            <ellipse key={k} cx={x + Math.sin(k + i) * 20} cy={k * 95} rx={30} ry={14} transform={`rotate(${k % 2 ? 30 : -30} ${x + Math.sin(k + i) * 20} ${k * 95})`} fill={c.dark ? '#24452E' : '#5A9A45'} stroke={INK} strokeWidth={3} />
          ))}
        </g>
      ));
    case 'rain':
      return Array.from({length: 110}, (_, i) => {
        const x0 = R(seed, `rx${i}`) * 1300 - 100;
        const ph = (t * 1.6 + R(seed, `rp${i}`)) % 1;
        const y = ph * 2100 - 100;
        const x = x0 - ph * 260;
        return <line key={i} x1={x} y1={y} x2={x - 16} y2={y + 64} stroke="#CFE0F4" strokeWidth={3} opacity={0.45} strokeLinecap="round" />;
      });
    case 'snowfall':
      return Array.from({length: 80}, (_, i) => {
        const ph = (t * (0.08 + R(seed, `sv${i}`) * 0.06) + R(seed, `sp${i}`)) % 1;
        const x = R(seed, `sx${i}`) * 1080 + Math.sin(t * 1.3 + i) * 24;
        return <circle key={i} cx={x} cy={ph * 2000 - 40} r={3 + (i % 4) * 2} fill="#FFFFFF" opacity={0.85} />;
      });
    case 'fog':
      return [0, 1, 2].map((i) => (
        <ellipse key={i} cx={((t * (14 + i * 6) + i * 400) % 1600) - 260} cy={HORIZON - 80 + i * 110} rx={620} ry={70} fill={c.dark ? '#8A94B0' : '#F4F4F0'} opacity={0.18} />
      ));
    case 'fireflies':
      return Array.from({length: 16}, (_, i) => {
        const x = R(seed, `fx${i}`) * 1080 + Math.sin(t * 0.7 + i) * 30;
        const y = HORIZON - 260 + R(seed, `fy${i}`) * 560 + Math.cos(t * 0.9 + i) * 20;
        const a = 0.35 + 0.65 * Math.max(0, Math.sin(t * 2.4 + i * 1.7));
        return <circle key={i} cx={x} cy={y} r={5} fill="#F8F0A0" opacity={a} style={{filter: 'drop-shadow(0 0 6px #F8F0A0)'}} />;
      });
    case 'motes':
      return Array.from({length: 26}, (_, i) => {
        const ph = (t * 0.04 + R(seed, `mp${i}`)) % 1;
        const x = R(seed, `mx${i}`) * 1080 + Math.sin(t * 0.5 + i) * 30;
        return <circle key={i} cx={x} cy={1400 - ph * 1300} r={2 + (i % 3)} fill={c.dark ? '#C8D0E8' : '#FFF4D0'} opacity={0.35} />;
      });
    case 'embers':
      return Array.from({length: 34}, (_, i) => {
        const ph = (t * (0.25 + R(seed, `ev${i}`) * 0.2) + R(seed, `ep${i}`)) % 1;
        const x = R(seed, `ex${i}`) * 1080 + Math.sin(t * 2 + i) * 30 * ph;
        return <circle key={i} cx={x} cy={1700 - ph * 1500} r={3 + (i % 3)} fill={i % 3 ? '#FF9A3A' : '#FFD25A'} opacity={1 - ph} />;
      });
    case 'bubbles':
      return Array.from({length: 22}, (_, i) => {
        const ph = (t * (0.12 + R(seed, `bv${i}`) * 0.1) + R(seed, `bp${i}`)) % 1;
        const x = R(seed, `bx${i}`) * 1080 + Math.sin(t * 2 + i) * 12;
        return <circle key={i} cx={x} cy={1900 - ph * 1900} r={5 + (i % 4) * 3} fill="none" stroke="#DDF2FA" strokeWidth={3} opacity={0.6} />;
      });
    case 'sandbags':
      return [0, 1].map((side) => (
        <g key={side} transform={side ? 'translate(1080 0) scale(-1 1)' : undefined}>
          {[0, 1, 2].map((row) =>
            Array.from({length: 4 - row}, (_, k) => <rect key={`${row}${k}`} x={-30 + k * 92 + row * 46} y={1820 - row * 52} width={96} height={56} rx={26} fill="#B8A27A" {...S} strokeWidth={4} />),
          )}
        </g>
      ));
    case 'barbed':
      return (
        <g>
          {[30, 330, 760, 1050].map((x) => (
            <path key={x} d={`M ${x} 1640 L ${x + 6} 1540`} stroke="#5A4630" strokeWidth={12} strokeLinecap="round" />
          ))}
          {[0, 1].map((k) => (
            <path key={k} d={`M 0 ${1560 + k * 34} Q 270 ${1590 + k * 34} 540 ${1566 + k * 34} T 1080 ${1572 + k * 34}`} fill="none" stroke={INK} strokeWidth={3} />
          ))}
          {Array.from({length: 18}, (_, i) => (
            <path key={i} d={`M ${i * 62 + 10} ${1568 + (i % 2) * 34} l 10 -10 m -10 0 l 10 10`} stroke={INK} strokeWidth={3} />
          ))}
        </g>
      );
    case 'waves-fg':
      return [0, 1].map((row) => (
        <path
          key={row}
          d={`M -100 ${1760 + row * 90} ` + Array.from({length: 10}, (_, k) => `q 70 ${-50 - row * 10} 140 0`).join(' ') + ` L 1300 1920 L -100 1920 Z`}
          transform={`translate(${((t * (30 + row * 20)) % 140) - 70} 0)`}
          fill={c.dark ? (row ? '#14283E' : '#1C3450') : row ? '#2F6F98' : '#3F86B0'}
          stroke={INK}
          strokeWidth={4}
        />
      ));
    case 'debris':
      return [
        [100, 1760, -12],
        [960, 1800, 16],
        [760, 1880, -4],
      ].map(([x, y, a], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
          <path d="M -110 0 L -70 -60 L 10 -70 L 90 -30 L 120 0 Z" fill="#7A746C" {...S} strokeWidth={4} />
          <rect x={-150} y={-30} width={180} height={18} fill="#8A5B3A" stroke={INK} strokeWidth={3} transform="rotate(-18)" />
        </g>
      ));
    default:
      return null;
  }
}
