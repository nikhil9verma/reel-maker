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

const Landscape: React.FC<{sky: string; skyTop?: string; ground: string; t: number; sea?: boolean; night?: boolean; sun: string}> = ({sky, skyTop, ground, t, sea, night, sun}) => {
  const horizon = 1250;
  const top = skyTop ?? sky;
  return (
    <AbsoluteFill style={{background: `linear-gradient(${top}, ${sky} 70%)`}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {night &&
          Array.from({length: 40}, (_, i) => (
            <circle key={i} cx={(i * 263) % 1080} cy={(i * 137) % 900 + 120} r={2 + (i % 3)} fill="#FFF7D6" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />
          ))}
        <circle cx={760} cy={520} r={night ? 90 : 120} fill={sun} opacity={0.95} />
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
                stroke={palette.seaDark}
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
