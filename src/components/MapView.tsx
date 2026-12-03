import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {fonts, INK, palette} from '../brand/theme';
import type {MapSpec} from '../lib/types';

/** Parchment + ink-wash map with self-drawing dotted routes and pulsing markers. */
export const MapView: React.FC<{map: MapSpec; times: Record<string, number>}> = ({map, times}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs>
          <filter id="inkwash">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed={3} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="14" />
          </filter>
          <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={palette.stampRed} />
          </marker>
        </defs>
        {/* sea wash */}
        <rect width={1080} height={1920} fill="#9CC3C9" opacity={0.35} />
        {map.land.map((l, i) => (
          <g key={i}>
            <path d={l.d} fill={l.fill ?? palette.parchmentDark} stroke={INK} strokeWidth={5} filter="url(#inkwash)" />
          </g>
        ))}
        {(map.routes ?? []).map((r, i) => {
          const at = times[`route:${i}`] ?? 0;
          const dur = r.duration ?? 1.2;
          const p = interpolate(t, [at, at + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          if (p <= 0) return null;
          const d = r.points.map((pt, k) => `${k ? 'L' : 'M'} ${pt[0]} ${pt[1]}`).join(' ');
          const len = r.points.reduce((acc, pt, k) => (k ? acc + Math.hypot(pt[0] - r.points[k - 1][0], pt[1] - r.points[k - 1][1]) : 0), 0);
          return (
            <g key={i}>
              <mask id={`m${i}`}>
                <path d={d} stroke="white" strokeWidth={40} fill="none" strokeDasharray={len} strokeDashoffset={len * (1 - p)} strokeLinecap="round" strokeLinejoin="round" />
              </mask>
              <path
                d={d}
                mask={`url(#m${i})`}
                stroke={r.color ?? palette.stampRed}
                strokeWidth={14}
                fill="none"
                strokeDasharray={r.dashed === false ? undefined : '2 26'}
                strokeLinecap="round"
                strokeLinejoin="round"
                markerEnd={p > 0.97 ? 'url(#arrow)' : undefined}
              />
            </g>
          );
        })}
      </svg>
      {map.land
        .filter((l) => l.label && l.labelAt)
        .map((l, i) => (
          <div key={i} style={{position: 'absolute', left: l.labelAt![0], top: l.labelAt![1], transform: 'translate(-50%,-50%)', fontFamily: fonts.typewriter, fontSize: 40, color: palette.inkSoft, letterSpacing: 4}}>
            {l.label!.toUpperCase()}
          </div>
        ))}
      {(map.markers ?? []).map((m, i) => {
        const at = times[`marker:${i}`] ?? 0;
        if (t < at) return null;
        const s = spring({frame: frame - Math.round(at * fps), fps, config: {damping: 9, stiffness: 260}});
        const pulse = 1 + 0.25 * ((t * 1.5) % 1);
        return (
          <div key={i} style={{position: 'absolute', left: m.x, top: m.y, transform: `translate(-50%,-50%) scale(${s})`}}>
            <div style={{position: 'absolute', left: -30, top: -30, width: 60, height: 60, borderRadius: 30, border: `5px solid ${m.color ?? palette.stampRed}`, transform: `scale(${pulse})`, opacity: 2 - pulse * 1.6}} />
            <div style={{width: 30, height: 30, borderRadius: 15, background: m.color ?? palette.stampRed, border: `5px solid ${INK}`, marginLeft: -15, marginTop: -15}} />
            <div style={{position: 'absolute', left: 30, top: -30, whiteSpace: 'nowrap', fontFamily: fonts.title, fontSize: 52, color: INK, WebkitTextStroke: `10px ${palette.paper}`, paintOrder: 'stroke fill'}}>{m.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
