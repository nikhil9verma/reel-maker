import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {INK, palette} from '../brand/theme';
import type {Background} from '../lib/types';

/** Flat layered backgrounds in the brand palette (ink outline, flat fill, one shadow tone). */
export const BackgroundLayer: React.FC<{bg: Background; t: number}> = ({bg, t}) => {
  switch (bg.kind) {
    case 'image':
      return (
        <AbsoluteFill style={{background: palette.parchment}}>
          {bg.src && <Img src={staticFile(bg.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />}
        </AbsoluteFill>
      );
    case 'parchment':
      return <Parchment />;
    case 'flat':
      return <AbsoluteFill style={{background: bg.color ?? palette.paper}} />;
    case 'interior':
      return <Interior bg={bg} />;
    case 'sea':
      if (bg.color === 'night' || bg.color === 'fire')
        return <Landscape sky={bg.color === 'fire' ? '#8A3A2A' : '#24305A'} skyTop={palette.night} ground={bg.ground ?? '#173450'} t={t} sea night fire={bg.color === 'fire'} sun="#F4EFD8" />;
      return <Landscape sky={palette.sky} ground={bg.ground ?? palette.sea} t={t} sea sun="#FFF1C2" />;
    case 'sunset':
      return <Landscape sky={palette.skyWarm} skyTop="#E9866B" ground={bg.ground ?? palette.sand} t={t} sun="#FFE08A" />;
    case 'night':
      return <Landscape sky="#2C3566" skyTop={palette.night} ground={bg.ground ?? '#3B4A3A'} t={t} night sun="#F4EFD8" />;
    case 'space':
      return <Space t={t} />;
    case 'lunar':
      return <Space t={t} lunar />;
    case 'jungle':
      return <Jungle t={t} dark={bg.color === 'night'} />;
    case 'underwater':
      return <Underwater t={t} deep={bg.color === 'deep'} />;
    case 'subinterior':
      return <SubInterior t={t} calm={bg.color === 'calm'} />;
    case 'town':
      return <Town t={t} mode={bg.color === 'ruins' ? 'ruins' : bg.color === 'night' ? 'night' : bg.color === 'rubble' ? 'rubble' : bg.color === 'evening' ? 'evening' : 'day'} />;
    case 'office':
      return <Office t={t} cal={bg.color} />;
    case 'tunnel':
      return <Tunnel t={t} />;
    case 'paris':
      return <Paris t={t} mode={bg.color === 'night' ? 'night' : bg.color === 'dusk' ? 'dusk' : 'day'} />;
    case 'cell':
      return <Cell t={t} dark={bg.color === 'dark'} />;
    case 'study':
      return <Study t={t} />;
    case 'snow':
      return <Snow t={t} mode={(bg.color as 'dawn' | 'night' | 'blizzard' | 'day') ?? 'day'} />;
    case 'bunker':
      return <Bunker t={t} alarm={bg.color === 'alarm'} />;
    case 'sky':
    default:
      return <Landscape sky={bg.color ?? palette.sky} ground={bg.ground ?? palette.sand} t={t} sun="#FFF1C2" />;
  }
};

const Parchment: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, ${palette.paper} 0%, ${palette.parchment} 55%, ${palette.parchmentDark} 100%)`}}>
    <svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.35, mixBlendMode: 'multiply'}}>
      <filter id="fibres">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.05" numOctaves="3" seed={7} />
        <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.42  0 0 0 0 0.25  0 0 0 0.9 -0.25" />
      </filter>
      <rect width={1080} height={1920} filter="url(#fibres)" />
    </svg>
  </AbsoluteFill>
);

const Interior: React.FC<{bg: Background}> = ({bg}) => (
  <AbsoluteFill style={{background: bg.color ?? '#C9A77C'}}>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={i * 240 - 40} y={0} width={120} height={1300} fill={palette.shadow} opacity={0.25} />
      ))}
      <rect x={0} y={1300} width={1080} height={620} fill={bg.ground ?? '#8A5B3A'} stroke={INK} strokeWidth={6} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <line key={i} x1={i * 180} y1={1300} x2={i * 180 - 120} y2={1920} stroke={INK} strokeWidth={3} opacity={0.3} />
      ))}
    </svg>
  </AbsoluteFill>
);

const Landscape: React.FC<{sky: string; skyTop?: string; ground: string; t: number; sea?: boolean; night?: boolean; fire?: boolean; sun: string}> = ({sky, skyTop, ground, t, sea, night, fire, sun}) => {
  const horizon = 1250;
  const top = skyTop ?? sky;
  return (
    <AbsoluteFill style={{background: `linear-gradient(${top}, ${sky} 70%)`}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {night &&
          Array.from({length: 40}, (_, i) => (
            <circle key={i} cx={(i * 263) % 1080} cy={(i * 137) % 900 + 120} r={2 + (i % 3)} fill="#FFF7D6" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />
          ))}
        {!fire && <circle cx={760} cy={520} r={night ? 90 : 120} fill={sun} opacity={night && sea ? 0.55 : 0.95} />}
        {fire && <ellipse cx={540} cy={1230} rx={760} ry={300} fill="#FF7A2A" opacity={0.35 + 0.08 * Math.sin(t * 7)} />}
        {!night &&
          [0, 1, 2].map((i) => {
            const x = ((i * 410 + t * 18) % 1500) - 250;
            return (
              <g key={i} transform={`translate(${x} ${300 + i * 170})`} opacity={0.9}>
                <ellipse cx={0} cy={0} rx={110} ry={36} fill="#FFFFFF" />
                <ellipse cx={-50} cy={-22} rx={60} ry={34} fill="#FFFFFF" />
                <ellipse cx={40} cy={-26} rx={54} ry={30} fill="#FFFFFF" />
              </g>
            );
          })}
        {/* distant hills */}
        <path d={`M 0 ${horizon - 80} Q 200 ${horizon - 220} 420 ${horizon - 90} T 820 ${horizon - 120} T 1080 ${horizon - 70} L 1080 ${horizon} L 0 ${horizon} Z`} fill={night ? '#2A3350' : '#9DB8A8'} opacity={0.8} />
        {sea ? (
          <g>
            <rect x={0} y={horizon} width={1080} height={1920 - horizon} fill={ground} />
            {Array.from({length: 9}, (_, row) => (
              <path
                key={row}
                d={Array.from({length: 14}, (_, k) => {
                  const x0 = k * 90 - 90 + ((t * 40 * (row % 2 ? 1 : -1)) % 90);
                  return `M ${x0} ${horizon + 60 + row * 80} q 22 -16 45 0 q 22 16 45 0`;
                }).join(' ')}
                fill="none"
                stroke={night ? (fire ? '#C8643A' : '#3E6A92') : palette.seaDark}
                strokeWidth={6}
                strokeLinecap="round"
                opacity={0.6}
              />
            ))}
          </g>
        ) : (
          <g>
            <path d={`M 0 ${horizon} Q 540 ${horizon - 40} 1080 ${horizon} L 1080 1920 L 0 1920 Z`} fill={ground} stroke={INK} strokeWidth={6} />
            {Array.from({length: 18}, (_, i) => (
              <path key={i} d={`M ${(i * 211) % 1080} ${horizon + 80 + ((i * 97) % 600)} q 10 -16 20 0`} fill="none" stroke={INK} strokeWidth={4} opacity={0.25} />
            ))}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

const Space: React.FC<{t: number; lunar?: boolean}> = ({t, lunar}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 35%, #263063 0%, ${palette.night} 55%, #0E1230 100%)`}}>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {Array.from({length: 90}, (_, i) => (
        <circle key={i} cx={(i * 263 + (i % 7) * 31) % 1080} cy={(i * 457) % 1900} r={1.5 + (i % 3)} fill="#FFF7D6" opacity={0.45 + 0.45 * Math.sin(t * 1.5 + i)} />
      ))}
      {lunar && (
        <g>
          <circle cx={820} cy={420} r={70} fill="#2F7FA6" stroke={INK} strokeWidth={6} />
          <path d="M 790 380 q 30 -20 50 10 q -10 30 -40 20 Z M 840 440 q 20 0 20 20 q -20 10 -30 -5 Z" fill="#8DBF6A" />
          <path d="M 0 1180 Q 300 1120 560 1170 T 1080 1150 L 1080 1920 L 0 1920 Z" fill="#BDB9AD" stroke={INK} strokeWidth={6} />
          {[[180, 1350, 70], [700, 1280, 50], [480, 1600, 110], [900, 1520, 60], [120, 1750, 50]].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.32} fill="#A39E91" stroke={INK} strokeWidth={4} />
          ))}
        </g>
      )}
    </svg>
  </AbsoluteFill>
);

/** Dense jungle: canopy overhead, trunk silhouettes, light shafts, dark undergrowth floor. color "night" = moonlit. */
const Jungle: React.FC<{t: number; dark?: boolean}> = ({t, dark}) => {
  const horizon = 1250;
  const c = dark
    ? {top: '#0F1A22', mid: '#1C2E33', far: '#22383A', trunk: '#16242A', floor: '#1E2B22', leaf1: '#1F3A2C', leaf2: '#2A4A34', shaft: '#9FB8C8'}
    : {top: '#2F5A3A', mid: '#7FA77A', far: '#5E8A5E', trunk: '#4E5F45', floor: '#4F6B3A', leaf1: '#3E7D3A', leaf2: '#5A9A45', shaft: '#FFF1C2'};
  return (
    <AbsoluteFill style={{background: `linear-gradient(${c.top}, ${c.mid} 75%)`}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* light shafts */}
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${260 + i * 260} 0 L ${340 + i * 260} 0 L ${200 + i * 300} ${horizon} L ${60 + i * 300} ${horizon} Z`} fill={c.shaft} opacity={0.08 + 0.04 * Math.sin(t * 0.8 + i)} />
        ))}
        {/* far trunks */}
        {[60, 230, 470, 690, 900, 1030].map((x, i) => (
          <rect key={i} x={x} y={0} width={34 + (i % 3) * 10} height={horizon} fill={c.far} opacity={0.7} />
        ))}
        {/* near trunks with vines */}
        {[20, 980].map((x, i) => (
          <g key={i}>
            <rect x={x - 40} y={0} width={110} height={horizon + 40} fill={c.trunk} stroke={INK} strokeWidth={5} />
            <path d={`M ${x + 10} 0 q 30 200 -10 420 q -30 200 20 520`} fill="none" stroke={c.leaf1} strokeWidth={10} strokeLinecap="round" />
          </g>
        ))}
        {/* hanging vines */}
        {[180, 400, 640, 820].map((x, i) => {
          const sw = Math.sin(t * 0.9 + i) * 10;
          return <path key={i} d={`M ${x} 0 q ${sw} ${180 + i * 30} ${sw * 0.5} ${320 + i * 60}`} fill="none" stroke={c.leaf1} strokeWidth={6} strokeLinecap="round" />;
        })}
        {/* canopy */}
        {Array.from({length: 14}, (_, i) => (
          <ellipse key={i} cx={(i * 97) % 1160 - 40} cy={40 + (i % 3) * 70} rx={150} ry={90} fill={i % 2 ? c.leaf1 : c.leaf2} stroke={INK} strokeWidth={4} />
        ))}
        {/* floor */}
        <path d={`M 0 ${horizon} Q 540 ${horizon - 30} 1080 ${horizon} L 1080 1920 L 0 1920 Z`} fill={c.floor} stroke={INK} strokeWidth={6} />
        {Array.from({length: 16}, (_, i) => (
          <path key={i} d={`M ${(i * 211) % 1080} ${horizon + 80 + ((i * 97) % 600)} q 14 -26 28 0 q 10 -20 22 0`} fill="none" stroke={INK} strokeWidth={4} opacity={0.25} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** Open sea from below: light rays from the surface, drifting bubbles, dark depths. color "deep" = darker, no surface. */
const Underwater: React.FC<{t: number; deep?: boolean}> = ({t, deep}) => {
  const top = deep ? '#123B5A' : '#3A8DB8';
  const mid = deep ? '#0B2238' : '#1F5C7E';
  const bot = deep ? '#050F1E' : '#0D2A44';
  return (
    <AbsoluteFill style={{background: `linear-gradient(${top}, ${mid} 45%, ${bot})`}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {!deep && (
          <path
            d={Array.from({length: 13}, (_, k) => `M ${k * 90 - 90 + ((t * 30) % 90)} 70 q 22 -14 45 0 q 22 14 45 0`).join(' ')}
            fill="none"
            stroke="#BFE3F0"
            strokeWidth={6}
            strokeLinecap="round"
            opacity={0.5}
          />
        )}
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            d={`M ${120 + i * 210} 0 L ${200 + i * 210} 0 L ${80 + i * 240 + Math.sin(t * 0.6 + i) * 40} 1500 L ${-20 + i * 240 + Math.sin(t * 0.6 + i) * 40} 1500 Z`}
            fill="#DFF3FA"
            opacity={(deep ? 0.035 : 0.07) + 0.03 * Math.sin(t * 0.9 + i * 1.7)}
          />
        ))}
        {Array.from({length: 26}, (_, i) => {
          const x = (i * 211 + 37) % 1080;
          const y = 1920 - (((t * (40 + (i % 5) * 14) + i * 173) % 2100));
          return <circle key={i} cx={x + Math.sin(t * 2 + i) * 10} cy={y} r={4 + (i % 4) * 3} fill="none" stroke="#BFE3F0" strokeWidth={3} opacity={0.45} />;
        })}
        <path d="M 0 1780 Q 200 1700 420 1760 T 820 1740 T 1080 1720 L 1080 1920 L 0 1920 Z" fill="#06121F" opacity={deep ? 0.9 : 0.6} />
      </svg>
    </AbsoluteFill>
  );
};

/** Inside a diesel submarine: hull ribs, pipes, valves, gauges, a pulsing red emergency lamp. color "calm" = lamp steady, lights up. */
const SubInterior: React.FC<{t: number; calm?: boolean}> = ({t, calm}) => {
  const pulse = calm ? 0.25 : 0.45 + 0.35 * Math.max(0, Math.sin(t * 4.2));
  return (
    <AbsoluteFill style={{background: calm ? 'linear-gradient(#5B6474, #3A414E)' : 'linear-gradient(#4A2A2E, #2A1A20)'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* curved hull ribs */}
        {[-60, 220, 500, 780, 1060].map((x, i) => (
          <path key={i} d={`M ${x} 0 Q ${x + 60} 650 ${x} 1300`} fill="none" stroke="#1B1418" strokeWidth={46} opacity={0.55} />
        ))}
        {/* pipes */}
        {[150, 205, 1180].map((y, i) => (
          <g key={i}>
            <rect x={-10} y={y} width={1100} height={34} rx={17} fill={i === 2 ? '#6B5A48' : '#7A6A5A'} stroke={INK} strokeWidth={5} />
            {[180, 470, 760].map((x) => (
              <rect key={x} x={x} y={y - 6} width={26} height={46} rx={6} fill="#5A4A3E" stroke={INK} strokeWidth={4} />
            ))}
          </g>
        ))}
        {/* valve wheels */}
        {[[160, 520], [930, 640]].map(([x, y], i) => (
          <g key={i} transform={`rotate(${i * 30} ${x} ${y})`}>
            <circle cx={x} cy={y} r={54} fill="none" stroke="#B0463C" strokeWidth={14} />
            <circle cx={x} cy={y} r={54} fill="none" stroke={INK} strokeWidth={4} />
            {[0, 1, 2].map((k) => (
              <path key={k} d={`M ${x} ${y} L ${x + Math.cos((k * 2 * Math.PI) / 3) * 54} ${y + Math.sin((k * 2 * Math.PI) / 3) * 54}`} stroke="#B0463C" strokeWidth={10} />
            ))}
            <circle cx={x} cy={y} r={12} fill="#5A4A3E" stroke={INK} strokeWidth={4} />
          </g>
        ))}
        {/* gauges */}
        {[[330, 420], [430, 470], [700, 430]].map(([x, y], i) => {
          const a = calm ? -40 : 30 + Math.sin(t * 7 + i) * 8;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={44} fill="#F1EEE6" stroke={INK} strokeWidth={6} />
              <path d={`M ${x} ${y} L ${x + Math.cos(((a - 90) * Math.PI) / 180) * 34} ${y + Math.sin(((a - 90) * Math.PI) / 180) * 34}`} stroke="#D7372B" strokeWidth={5} strokeLinecap="round" />
              <circle cx={x} cy={y} r={6} fill={INK} />
            </g>
          );
        })}
        {/* emergency lamp */}
        <rect x={500} y={240} width={80} height={30} fill="#3A2E2A" stroke={INK} strokeWidth={5} />
        <path d="M 510 270 Q 540 330 570 270 Z" fill={calm ? '#F2E6C2' : '#FF3B2F'} stroke={INK} strokeWidth={5} />
        <circle cx={540} cy={290} r={420} fill={calm ? '#F2E6C2' : '#FF2A1A'} opacity={pulse * 0.28} />
        {/* deck */}
        <rect x={0} y={1300} width={1080} height={620} fill={calm ? '#2E333C' : '#2A1E22'} stroke={INK} strokeWidth={6} />
        {Array.from({length: 12}, (_, i) => (
          <line key={i} x1={i * 100} y1={1300} x2={i * 100 - 60} y2={1920} stroke="#000" strokeWidth={3} opacity={0.3} />
        ))}
      </svg>
      {!calm && <AbsoluteFill style={{background: '#FF2A1A', opacity: pulse * 0.12, mixBlendMode: 'screen'}} />}
    </AbsoluteFill>
  );
};

/** One 1940s Japanese wooden house with a tiled roof. Local box ~ w x h, bottom at y=0. */
const House: React.FC<{x: number; w: number; h: number; wall: string; roof: string; broken?: boolean; burning?: number}> = ({x, w, h, wall, roof, broken, burning = 0}) => {
  const r = h * 0.38;
  return (
    <g transform={`translate(${x} 0)`}>
      {broken ? (
        <path d={`M 0 0 L 0 ${-h * 0.55} L ${w * 0.25} ${-h * 0.7} L ${w * 0.45} ${-h * 0.42} L ${w * 0.7} ${-h * 0.6} L ${w} ${-h * 0.3} L ${w} 0 Z`} fill={wall} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      ) : (
        <>
          <rect x={0} y={-h + r} width={w} height={h - r} fill={wall} stroke={INK} strokeWidth={5} />
          {[0.18, 0.5].map((k) => (
            <rect key={k} x={w * k} y={-h + r + (h - r) * 0.2} width={w * 0.24} height={(h - r) * 0.42} fill="#E8D9B0" stroke={INK} strokeWidth={4} />
          ))}
          <path d={`M ${w * 0.5} ${-h + r} L ${w * 0.5} ${-h + r + (h - r) * 0.62}`} stroke={INK} strokeWidth={3} />
          <path d={`M ${-w * 0.1} ${-h + r} Q ${w * 0.1} ${-h + r * 0.35} ${w * 0.2} ${-h + r * 0.1} L ${w * 0.8} ${-h + r * 0.1} Q ${w * 0.9} ${-h + r * 0.35} ${w * 1.1} ${-h + r} Z`} fill={roof} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {[0.25, 0.4, 0.55, 0.7].map((k) => (
            <path key={k} d={`M ${w * k} ${-h + r * 0.15} L ${w * k - w * 0.02} ${-h + r}`} stroke={INK} strokeWidth={2.5} opacity={0.5} />
          ))}
        </>
      )}
      {burning > 0 && (
        <g opacity={burning}>
          {[0.2, 0.5, 0.8].map((k, i) => (
            <path key={k} d={`M ${w * k - 30} ${-h * 0.5} Q ${w * k} ${-h * 0.5 - 120 - Math.sin(burning * 9 + i) * 20} ${w * k + 30} ${-h * 0.5} Z`} fill="#FF8A3A" stroke={INK} strokeWidth={3} />
          ))}
        </g>
      )}
    </g>
  );
};

/** Hiroshima / Nagasaki street, 1945. day | ruins (red sky, burnt shells) | night (dark, glowing fires) | rubble (dusty daylight after the blast). */
const Town: React.FC<{t: number; mode: 'day' | 'ruins' | 'night' | 'rubble' | 'evening'}> = ({t, mode}) => {
  const horizon = 1300;
  const sky = {day: 'linear-gradient(#9FD3EA, #E6F2EE 75%)', ruins: 'linear-gradient(#5A1E1A, #C8502C 60%, #F09A4A)', night: 'linear-gradient(#0E1230, #3A1E2A 70%, #7A2E22)', rubble: 'linear-gradient(#8C8478, #D9C7A8 75%)', evening: 'linear-gradient(#262C5A, #8A4E78 55%, #F2A060 85%)'}[mode];
  const broken = mode !== 'day' && mode !== 'evening';
  const wall = {day: '#C9A27A', ruins: '#4A3530', night: '#2A2030', rubble: '#8A7A66', evening: '#8A6656'}[mode];
  const roof = {day: '#4A5568', ruins: '#2A2228', night: '#1A1622', rubble: '#5A5048', evening: '#2C3046'}[mode];
  const ground = {day: '#B9A27E', ruins: '#5A3A2E', night: '#2A1E26', rubble: '#9A8A70', evening: '#6E5E58'}[mode];
  const far = {day: '#A9C4B8', ruins: '#7A2A22', night: '#241A2E', rubble: '#A89C88', evening: '#5A4A6E'}[mode];
  return (
    <AbsoluteFill style={{background: sky}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {mode === 'day' && <circle cx={820} cy={420} r={95} fill="#FFF1C2" />}
        {mode === 'day' &&
          [0, 1].map((i) => {
            const x = ((i * 520 + t * 14) % 1500) - 250;
            return (
              <g key={i} transform={`translate(${x} ${300 + i * 200})`} opacity={0.9}>
                <ellipse cx={0} cy={0} rx={110} ry={34} fill="#FFFFFF" />
                <ellipse cx={-46} cy={-20} rx={58} ry={32} fill="#FFFFFF" />
              </g>
            );
          })}
        {mode === 'evening' && <circle cx={760} cy={1080} r={120} fill="#FFD08A" opacity={0.8} />}
        {(mode === 'night' || mode === 'evening') &&
          Array.from({length: 26}, (_, i) => <circle key={i} cx={(i * 263) % 1080} cy={(i * 137) % 700 + 120} r={2 + (i % 3)} fill="#FFE8C8" opacity={0.3 + 0.3 * Math.sin(t * 2 + i)} />)}
        {/* hills */}
        <path d={`M 0 ${horizon - 170} Q 220 ${horizon - 330} 470 ${horizon - 190} T 860 ${horizon - 230} T 1080 ${horizon - 160} L 1080 ${horizon} L 0 ${horizon} Z`} fill={far} opacity={0.85} />
        {/* smoke columns over the ruined city */}
        {broken &&
          [140, 520, 900].map((x, i) => (
            <g key={x} opacity={mode === 'rubble' ? 0.35 : 0.6}>
              {Array.from({length: 6}, (_, k) => (
                <circle key={k} cx={x + Math.sin(t * 0.8 + k + i) * 30 + k * 12} cy={horizon - 220 - k * 120 - ((t * 30) % 120)} r={50 + k * 16} fill={mode === 'night' ? '#3A2A30' : '#4A3A36'} />
              ))}
            </g>
          ))}
        {/* far row of houses */}
        <g transform={`translate(0 ${horizon - 60})`} opacity={0.75}>
          {[-40, 200, 430, 660, 890].map((x, i) => (
            <House key={x} x={x} w={200} h={180 + (i % 2) * 40} wall={wall} roof={roof} broken={broken && i % 2 === 0} />
          ))}
        </g>
        {/* ground / street */}
        <rect x={0} y={horizon - 60} width={1080} height={1920 - horizon + 60} fill={ground} stroke={INK} strokeWidth={6} />
        {/* near houses at the sides */}
        <g transform={`translate(0 ${horizon + 20})`}>
          <House x={-120} w={330} h={420} wall={wall} roof={roof} broken={broken} burning={mode === 'night' ? 0.8 + 0.2 * Math.sin(t * 7) : mode === 'ruins' ? 0.6 + 0.2 * Math.sin(t * 6) : 0} />
          <House x={870} w={330} h={380} wall={wall} roof={roof} broken={broken} burning={mode === 'night' ? 0.8 + 0.2 * Math.sin(t * 6 + 1) : mode === 'ruins' ? 0.6 + 0.2 * Math.sin(t * 7) : 0} />
        </g>
        {/* utility pole */}
        <g transform={broken ? 'rotate(14 300 1330)' : undefined}>
          <rect x={290} y={760} width={20} height={570} fill={mode === 'day' ? '#6B4A30' : '#2A1E1E'} stroke={INK} strokeWidth={4} />
          <rect x={250} y={800} width={100} height={14} fill={mode === 'day' ? '#6B4A30' : '#2A1E1E'} stroke={INK} strokeWidth={4} />
          {!broken && <path d="M 250 806 Q 640 860 1080 790 M 0 830 Q 130 850 250 806" fill="none" stroke={INK} strokeWidth={3} />}
        </g>
        {/* street texture */}
        {Array.from({length: 14}, (_, i) => (
          <path key={i} d={`M ${(i * 211) % 1080} ${horizon + 120 + ((i * 97) % 480)} q 14 -10 28 0`} fill="none" stroke={INK} strokeWidth={4} opacity={0.2} />
        ))}
        {broken &&
          Array.from({length: 9}, (_, i) => (
            <rect key={i} x={(i * 173) % 1000} y={horizon + 200 + ((i * 131) % 380)} width={40 + (i % 3) * 20} height={16} rx={4} fill={roof} transform={`rotate(${(i * 37) % 60 - 30} ${(i * 173) % 1000} ${horizon + 200 + ((i * 131) % 380)})`} stroke={INK} strokeWidth={3} />
          ))}
      </svg>
      {mode === 'night' && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 85%, rgba(255,120,40,0.25), transparent 60%)'}} />}
    </AbsoluteFill>
  );
};

/** Mitsubishi design office in Nagasaki: plaster wall, a big window onto the hills, drafting board. */
const Office: React.FC<{t: number; cal?: string}> = ({t, cal}) => (
  <AbsoluteFill style={{background: '#D8C9A8'}}>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {/* wood panelling */}
      <rect x={0} y={980} width={1080} height={320} fill="#9A6B44" stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1={i * 200 + 40} y1={980} x2={i * 200 + 40} y2={1300} stroke={INK} strokeWidth={3} opacity={0.4} />
      ))}
      {/* window */}
      <rect x={300} y={330} width={480} height={520} fill="#9FD3EA" stroke={INK} strokeWidth={8} />
      <path d="M 300 700 Q 420 600 540 690 T 780 660 L 780 850 L 300 850 Z" fill="#8DAF8A" stroke={INK} strokeWidth={4} />
      <path d="M 300 780 Q 480 740 780 770 L 780 850 L 300 850 Z" fill="#6A8E78" />
      <ellipse cx={460 + Math.sin(t * 0.3) * 20} cy={430} rx={70} ry={22} fill="#FFFFFF" opacity={0.9} />
      <path d="M 540 330 L 540 850 M 300 590 L 780 590" stroke={INK} strokeWidth={8} />
      <rect x={280} y={850} width={520} height={26} fill="#7A5236" stroke={INK} strokeWidth={5} />
      {/* calendar */}
      <rect x={860} y={420} width={150} height={190} fill="#FBF6EA" stroke={INK} strokeWidth={5} />
      <rect x={860} y={420} width={150} height={46} fill="#D7372B" stroke={INK} strokeWidth={5} />
      <text x={935} y={560} fontFamily={'"Lilita One", "Arial Black", sans-serif'} fontSize={84} fill={INK} textAnchor="middle">{cal ? cal.split('|')[1] : '9'}</text>
      <text x={935} y={456} fontFamily={'"Lilita One", "Arial Black", sans-serif'} fontSize={30} fill="#FFFFFF" textAnchor="middle">{cal ? cal.split('|')[0] : 'AUG'}</text>
      {/* floor */}
      <rect x={0} y={1300} width={1080} height={620} fill="#6E4A32" stroke={INK} strokeWidth={6} />
      {Array.from({length: 8}, (_, i) => (
        <line key={i} x1={0} y1={1340 + i * 75} x2={1080} y2={1340 + i * 75} stroke={INK} strokeWidth={3} opacity={0.25} />
      ))}
    </svg>
  </AbsoluteFill>
);

/** Air-raid tunnel shelter cut into a hillside: dark arch, a little light at the mouth. */
const Tunnel: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: '#2A2420'}}>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <path d="M 40 1300 L 40 600 Q 540 60 1040 600 L 1040 1300 Z" fill="#4A3E34" stroke={INK} strokeWidth={8} />
      <path d="M 180 1300 L 180 720 Q 540 320 900 720 L 900 1300 Z" fill="#1A1614" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M ${60 + i * 25} ${1300 - i * 10} L ${60 + i * 25} ${620 - i * 20}`} stroke="#3A3028" strokeWidth={14} opacity={0.6} />
      ))}
      <circle cx={540} cy={620} r={260} fill="#F2D49A" opacity={0.12 + 0.03 * Math.sin(t * 3)} />
      <rect x={0} y={1300} width={1080} height={620} fill="#3A3028" stroke={INK} strokeWidth={6} />
      {Array.from({length: 10}, (_, i) => (
        <ellipse key={i} cx={(i * 197) % 1080} cy={1360 + ((i * 83) % 500)} rx={30 + (i % 3) * 14} ry={12} fill="#2A2420" />
      ))}
    </svg>
  </AbsoluteFill>
);

/** Paris rooftops with the Eiffel Tower: zinc roofs, chimney pots, dormer windows. night = blackout, occupied city. */
const Paris: React.FC<{t: number; mode: 'day' | 'night' | 'dusk'}> = ({t, mode}) => {
  const horizon = 1300;
  const sky = {day: 'linear-gradient(#A9D2E6, #F1EBDD 78%)', dusk: 'linear-gradient(#3A3560, #C46A5A 65%, #F2B27A)', night: 'linear-gradient(#0B0F26, #1D2450 70%, #33305A)'}[mode];
  const roof = {day: '#6F7C8E', dusk: '#3E3A58', night: '#1A1D33'}[mode];
  const wall = {day: '#E6D3AE', dusk: '#8A6A6A', night: '#2B2A40'}[mode];
  const tower = {day: '#8A6E52', dusk: '#4A3A5A', night: '#2A2E52'}[mode];
  const ground = {day: '#A8998A', dusk: '#4A4058', night: '#1C1A2C'}[mode];
  const lit = mode === 'night' ? '#F6C76A' : mode === 'dusk' ? '#F8D58A' : '#9FC3D8';
  const bld = [
    {x: -60, w: 200, h: 420},
    {x: 640, w: 230, h: 400},
    {x: 850, w: 260, h: 450},
  ];
  return (
    <AbsoluteFill style={{background: sky}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {mode !== 'day' && Array.from({length: 30}, (_, i) => <circle key={i} cx={(i * 263) % 1080} cy={(i * 131) % 760 + 100} r={1.5 + (i % 3)} fill="#FFF3D8" opacity={(mode === 'night' ? 0.35 : 0.15) + 0.25 * Math.sin(t * 2 + i)} />)}
        {mode === 'night' && <circle cx={820} cy={330} r={70} fill="#F4EFD8" opacity={0.9} />}
        {mode === 'night' && <circle cx={846} cy={312} r={62} fill="#0F1430" />}
        {mode === 'day' && <circle cx={830} cy={380} r={90} fill="#FFF1C2" />}
        {/* searchlights over the occupied city */}
        {mode === 'night' && [0, 1].map((i) => {
          const a = Math.sin(t * 0.5 + i * 2.2) * 22 + (i ? 18 : -18);
          return <polygon key={i} points="0,0 -60,-1100 60,-1100" fill="#DDE6FF" opacity={0.08} transform={`translate(${i ? 900 : 160} ${horizon - 120}) rotate(${a})`} />;
        })}
        {/* far skyline */}
        <path d={`M 0 ${horizon - 140} L 60 ${horizon - 190} L 120 ${horizon - 160} L 200 ${horizon - 220} L 300 ${horizon - 170} L 380 ${horizon - 210} L 520 ${horizon - 180} L 640 ${horizon - 230} L 760 ${horizon - 190} L 880 ${horizon - 220} L 1000 ${horizon - 170} L 1080 ${horizon - 200} L 1080 ${horizon} L 0 ${horizon} Z`} fill={roof} opacity={0.55} />
        {/* Eiffel Tower */}
        <g transform={`translate(380 ${horizon - 10}) scale(1.4)`} fill={tower} stroke={INK} strokeWidth={5} strokeLinejoin="round">
          <path d="M -120 0 Q -60 -170 -30 -380 L -12 -640 L 0 -720 L 12 -640 L 30 -380 Q 60 -170 120 0 L 80 0 Q 40 -90 0 -95 Q -40 -90 -80 0 Z" />
          <rect x={-62} y={-200} width={124} height={22} />
          <rect x={-38} y={-400} width={76} height={18} />
          <path d="M -30 -380 L 30 -200 M 30 -380 L -30 -200 M -14 -620 L 14 -420 M 14 -620 L -14 -420" fill="none" strokeWidth={3} opacity={0.7} />
          {mode === 'night' && <circle cx={0} cy={-724} r={6} fill="#D7372B" opacity={0.6 + 0.4 * Math.sin(t * 4)} stroke="none" />}
        </g>
        {/* Haussmann buildings with mansard roofs */}
        {bld.map((b, i) => (
          <g key={i} transform={`translate(${b.x} ${horizon + 40 - b.h})`}>
            <rect x={0} y={90} width={b.w} height={b.h - 90} fill={wall} stroke={INK} strokeWidth={6} />
            <path d={`M -10 92 L 20 0 L ${b.w - 20} 0 L ${b.w + 10} 92 Z`} fill={roof} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <rect x={b.w * 0.25} y={-40} width={26} height={44} fill={roof} stroke={INK} strokeWidth={4} />
            <rect x={b.w * 0.6} y={-30} width={22} height={34} fill={roof} stroke={INK} strokeWidth={4} />
            {[0, 1].map((r) =>
              [0, 1, 2].map((c) => {
                const on = mode === 'day' ? true : (i * 3 + r * 5 + c * 7) % 4 === 0;
                return <rect key={`${r}${c}`} x={22 + c * ((b.w - 60) / 3)} y={130 + r * 110} width={(b.w - 100) / 3} height={70} fill={on ? lit : '#0E1024'} opacity={on && mode !== 'day' ? 0.85 + 0.1 * Math.sin(t * 3 + i + c) : 1} stroke={INK} strokeWidth={4} />;
              }),
            )}
            <rect x={10} y={300} width={b.w - 20} height={10} fill={INK} opacity={0.6} />
          </g>
        ))}
        {/* cobbled street */}
        <rect x={0} y={horizon} width={1080} height={620} fill={ground} stroke={INK} strokeWidth={6} />
        {Array.from({length: 40}, (_, i) => (
          <ellipse key={i} cx={(i * 137) % 1080} cy={horizon + 60 + ((i * 89) % 540)} rx={26} ry={10} fill="none" stroke={INK} strokeWidth={3} opacity={0.18} />
        ))}
        {/* street lamp */}
        <g transform="translate(980 0)">
          <rect x={-8} y={horizon - 420} width={16} height={430} fill="#2A2A3A" stroke={INK} strokeWidth={4} />
          <path d={`M -34 ${horizon - 470} L 34 ${horizon - 470} L 22 ${horizon - 420} L -22 ${horizon - 420} Z`} fill={mode === 'day' ? '#E8E2C8' : '#FFD98A'} stroke={INK} strokeWidth={4} />
          {mode !== 'day' && <circle cx={0} cy={horizon - 445} r={110} fill="#FFD98A" opacity={0.12} />}
        </g>
      </svg>
      {mode === 'night' && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 100%, rgba(10,12,30,0) 30%, rgba(5,6,18,0.55) 100%)'}} />}
    </AbsoluteFill>
  );
};

/** Prison cell: stone blocks, a high barred window with a shaft of light, a chain ring in the wall. */
const Cell: React.FC<{t: number; dark?: boolean}> = ({t, dark}) => {
  const stone = dark ? '#2E2C36' : '#5A5664';
  const stone2 = dark ? '#26242E' : '#4C4856';
  return (
    <AbsoluteFill style={{background: stone}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {Array.from({length: 14}, (_, r) =>
          Array.from({length: 6}, (_, c) => (
            <rect key={`${r}-${c}`} x={c * 200 - (r % 2) * 100} y={r * 95} width={196} height={91} rx={8} fill={(r + c) % 3 === 0 ? stone2 : stone} stroke={INK} strokeWidth={3} opacity={0.9} />
          )),
        )}
        {/* window */}
        <rect x={600} y={330} width={260} height={220} fill={dark ? '#1A2450' : '#BFD8EA'} stroke={INK} strokeWidth={10} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={630 + i * 60} y={330} width={14} height={220} fill="#2A2A33" stroke={INK} strokeWidth={3} />
        ))}
        <rect x={600} y={430} width={260} height={12} fill="#2A2A33" stroke={INK} strokeWidth={3} />
        {/* light shaft */}
        <polygon points="600,550 860,550 640,1600 160,1600" fill={dark ? '#7A8AD0' : '#FFF1C8'} opacity={(dark ? 0.08 : 0.16) + 0.02 * Math.sin(t * 1.5)} />
        {/* dust in the light */}
        {Array.from({length: 14}, (_, i) => (
          <circle key={i} cx={420 + ((i * 97 + t * 8) % 300)} cy={700 + ((i * 151 + t * 14) % 800)} r={3} fill="#FFF6DC" opacity={dark ? 0.15 : 0.35} />
        ))}
        {/* wall ring */}
        <circle cx={250} cy={1010} r={28} fill="none" stroke="#3A3A44" strokeWidth={12} />
        <rect x={236} y={960} width={28} height={30} fill="#3A3A44" stroke={INK} strokeWidth={3} />
        {/* floor */}
        <rect x={0} y={1300} width={1080} height={620} fill={dark ? '#1E1C24' : '#3A3640'} stroke={INK} strokeWidth={6} />
        {Array.from({length: 7}, (_, i) => (
          <line key={i} x1={i * 180} y1={1300} x2={i * 180 - 140} y2={1920} stroke={INK} strokeWidth={3} opacity={0.3} />
        ))}
        {/* straw */}
        {Array.from({length: 16}, (_, i) => (
          <line key={i} x1={700 + (i * 23) % 260} y1={1330 + (i * 17) % 40} x2={740 + (i * 31) % 260} y2={1320 + (i * 13) % 40} stroke="#B89A52" strokeWidth={4} opacity={0.7} />
        ))}
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, transparent 35%, rgba(5,5,15,0.6) 100%)'}} />
    </AbsoluteFill>
  );
};

/** Warm writing room at night: desk lamp glow, bookshelf, window with a crescent moon. */
const Study: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: '#7A5A48'}}>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {/* wallpaper stripes */}
      {Array.from({length: 12}, (_, i) => (
        <rect key={i} x={i * 90} y={0} width={45} height={1300} fill="#6E5040" opacity={0.6} />
      ))}
      {/* window */}
      <rect x={110} y={330} width={340} height={440} rx={170} fill="#1E2552" stroke={INK} strokeWidth={10} />
      <circle cx={330} cy={470} r={46} fill="#F4EFD8" />
      <circle cx={350} cy={456} r={42} fill="#1E2552" />
      {Array.from({length: 7}, (_, i) => <circle key={i} cx={150 + (i * 47) % 260} cy={560 + (i * 61) % 160} r={3} fill="#FFF3D8" opacity={0.5 + 0.4 * Math.sin(t * 2 + i)} />)}
      <path d="M 280 330 L 280 770 M 110 560 L 450 560" stroke={INK} strokeWidth={8} />
      {/* bookshelf */}
      <rect x={640} y={260} width={330} height={760} fill="#5A3A28" stroke={INK} strokeWidth={8} />
      {[0, 1, 2, 3].map((r) => (
        <g key={r}>
          <rect x={640} y={420 + r * 180} width={330} height={16} fill="#3E2818" stroke={INK} strokeWidth={4} />
          {Array.from({length: 8}, (_, c) => (
            <rect key={c} x={660 + c * 37} y={290 + r * 180 + ((c * 7) % 20)} width={30} height={128 - ((c * 7) % 20)} fill={['#C8323A', '#3D6FD8', '#E7A93A', '#3E9C5A', '#7B45C2', '#F1EEE6'][(c + r) % 6]} stroke={INK} strokeWidth={3} />
          ))}
        </g>
      ))}
      {/* lamp glow */}
      <circle cx={540} cy={1050} r={520} fill="#FFD98A" opacity={0.16 + 0.015 * Math.sin(t * 5)} />
      {/* floor */}
      <rect x={0} y={1300} width={1080} height={620} fill="#4A3024" stroke={INK} strokeWidth={6} />
      {Array.from({length: 8}, (_, i) => (
        <line key={i} x1={0} y1={1340 + i * 75} x2={1080} y2={1340 + i * 75} stroke={INK} strokeWidth={3} opacity={0.25} />
      ))}
    </svg>
  </AbsoluteFill>
);

/** High Himalayan pass: jagged white peaks, a snowy ridge line, falling snow. dawn = cold pink light; night; blizzard = heavy snow, low contrast. */
const Snow: React.FC<{t: number; mode: 'day' | 'dawn' | 'night' | 'blizzard'}> = ({t, mode}) => {
  const horizon = 1300;
  const sky = {day: 'linear-gradient(#7FA8C9, #D9E6EE 80%)', dawn: 'linear-gradient(#2A2E5A, #8A6A8E 55%, #F0B49A 85%)', night: 'linear-gradient(#070A1E, #1A2246 75%)', blizzard: 'linear-gradient(#9AA6B4, #D6DDE4 80%)'}[mode];
  const far = {day: '#B8C8D8', dawn: '#7A6E92', night: '#2A3256', blizzard: '#B8C2CC'}[mode];
  const mid = {day: '#E8EEF4', dawn: '#C9B6C8', night: '#46507A', blizzard: '#D8DEE4'}[mode];
  const rock = {day: '#6E7A88', dawn: '#4A4560', night: '#1E2440', blizzard: '#8A94A0'}[mode];
  const ground = {day: '#F2F6FA', dawn: '#D9CCD8', night: '#5A6488', blizzard: '#E6EAEE'}[mode];
  const flakes = mode === 'blizzard' ? 90 : mode === 'night' ? 40 : 50;
  const wind = mode === 'blizzard' ? 160 : 40;
  return (
    <AbsoluteFill style={{background: sky}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {mode === 'night' && Array.from({length: 30}, (_, i) => <circle key={i} cx={(i * 263) % 1080} cy={(i * 131) % 700 + 100} r={1.5 + (i % 3)} fill="#FFF3D8" opacity={0.3 + 0.3 * Math.sin(t * 2 + i)} />)}
        {/* far range */}
        <path d={`M 0 ${horizon - 380} L 120 ${horizon - 560} L 230 ${horizon - 420} L 380 ${horizon - 720} L 520 ${horizon - 470} L 660 ${horizon - 640} L 800 ${horizon - 430} L 930 ${horizon - 600} L 1080 ${horizon - 400} L 1080 ${horizon} L 0 ${horizon} Z`} fill={far} stroke={INK} strokeWidth={4} strokeLinejoin="round" opacity={0.9} />
        {/* snow caps on far range */}
        <path d={`M 330 ${horizon - 630} L 380 ${horizon - 720} L 430 ${horizon - 630} L 405 ${horizon - 650} L 380 ${horizon - 615} L 355 ${horizon - 650} Z M 620 ${horizon - 580} L 660 ${horizon - 640} L 700 ${horizon - 580} L 680 ${horizon - 595} L 660 ${horizon - 570} L 640 ${horizon - 595} Z`} fill="#FFFFFF" opacity={mode === 'night' ? 0.5 : 0.95} />
        {/* mid ridge with rock bands */}
        <path d={`M 0 ${horizon - 170} L 160 ${horizon - 300} L 300 ${horizon - 220} L 470 ${horizon - 340} L 640 ${horizon - 230} L 820 ${horizon - 320} L 1080 ${horizon - 200} L 1080 ${horizon} L 0 ${horizon} Z`} fill={mid} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {[[150, -270], [470, -310], [820, -290]].map(([x, y], i) => (
          <path key={i} d={`M ${x - 60} ${horizon + y + 60} L ${x} ${horizon + y} L ${x + 50} ${horizon + y + 50} L ${x + 10} ${horizon + y + 40} Z`} fill={rock} opacity={0.8} />
        ))}
        {/* foreground snowfield */}
        <path d={`M 0 ${horizon - 30} Q 300 ${horizon - 80} 600 ${horizon - 40} T 1080 ${horizon - 50} L 1080 1920 L 0 1920 Z`} fill={ground} stroke={INK} strokeWidth={6} />
        {Array.from({length: 12}, (_, i) => (
          <path key={i} d={`M ${(i * 211) % 1080} ${horizon + 80 + ((i * 97) % 480)} q 30 -12 60 0`} fill="none" stroke={rock} strokeWidth={4} opacity={0.25} />
        ))}
        {/* falling snow */}
        {Array.from({length: flakes}, (_, i) => {
          const sp = 60 + (i % 5) * 25;
          const y = ((i * 173 + t * sp) % 2000) - 40;
          const x = ((i * 97 + t * wind * (0.6 + (i % 3) * 0.2) + Math.sin(t + i) * 20) % 1180) - 50;
          return <circle key={i} cx={x} cy={y} r={2 + (i % 4)} fill="#FFFFFF" opacity={0.75} />;
        })}
      </svg>
      {mode === 'blizzard' && <AbsoluteFill style={{background: 'rgba(235,240,245,0.25)'}} />}
    </AbsoluteFill>
  );
};


/** Soviet early-warning command bunker (Serpukhov-15, 1983): concrete walls, banks of indicator
 *  lights, cable trays, a low ceiling lamp. color 'alarm' = red siren pulse over everything. */
const Bunker: React.FC<{t: number; alarm?: boolean}> = ({t, alarm}) => {
  const pulse = alarm ? 0.5 + 0.5 * Math.max(0, Math.sin(t * 5.2)) : 0;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#3E4A4A, #2A3234)'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* concrete wall panels */}
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={i * 270 + 6} y={120} width={258} height={1180} fill="#46524F" stroke="#1E2426" strokeWidth={4} opacity={0.7} />
        ))}
        {/* cable tray */}
        <rect x={-10} y={110} width={1100} height={30} fill="#5C6660" stroke={INK} strokeWidth={5} />
        {/* indicator banks on the side walls */}
        {[[40, 860], [800, 860]].map(([x0, y0], b) => (
          <g key={b}>
            <rect x={x0} y={y0} width={240} height={300} rx={10} fill="#5E6B64" stroke={INK} strokeWidth={6} />
            {Array.from({length: 24}, (_, i) => {
              const cx = x0 + 34 + (i % 6) * 34;
              const cy = y0 + 40 + Math.floor(i / 6) * 60;
              const on = Math.sin(t * (2 + (i % 5)) + i * 1.3 + b) > 0.2;
              const col = alarm ? (on ? '#FF4A3A' : '#5A1E1A') : on ? (i % 4 === 0 ? '#F2C14E' : '#7BE08A') : '#2C3A30';
              return <circle key={i} cx={cx} cy={cy} r={11} fill={col} stroke={INK} strokeWidth={3} />;
            })}
          </g>
        ))}
        {/* ceiling lamp */}
        <rect x={500} y={0} width={80} height={60} fill="#2A2E30" stroke={INK} strokeWidth={5} />
        <path d="M 470 60 L 610 60 L 580 100 L 500 100 Z" fill={alarm ? '#FF3B2F' : '#F2E6C2'} stroke={INK} strokeWidth={5} />
        <circle cx={540} cy={110} r={460} fill={alarm ? '#FF2A1A' : '#F2E6C2'} opacity={alarm ? pulse * 0.22 : 0.08} />
        {/* floor */}
        <rect x={0} y={1300} width={1080} height={620} fill="#2A3032" stroke={INK} strokeWidth={6} />
        {Array.from({length: 9}, (_, i) => (
          <line key={i} x1={i * 135} y1={1300} x2={i * 135 - 80} y2={1920} stroke="#000" strokeWidth={3} opacity={0.3} />
        ))}
      </svg>
      {alarm && <AbsoluteFill style={{background: '#FF2A1A', opacity: pulse * 0.14, mixBlendMode: 'screen'}} />}
    </AbsoluteFill>
  );
};
