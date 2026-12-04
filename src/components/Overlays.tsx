import React from 'react';
import {AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {fonts, palette, SAFE, WATERMARK} from '../brand/theme';

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};

/** Torn masking-tape label with a typewriter kicker. Brand replacement for name/location chips. */
export const TapeLabel: React.FC<{kicker?: string; title: string; at: number; hold?: number; x?: number; y?: number; tilt?: number}> = ({
  kicker,
  title,
  at,
  hold = 2.4,
  x = 120,
  y = 330,
  tilt = -3,
}) => {
  const {frame, fps, t} = useT();
  if (t < at || t > at + hold + 0.4) return null;
  const s = spring({frame: frame - Math.round(at * fps), fps, config: {damping: 13, stiffness: 260}});
  const out = interpolate(t, [at + hold, at + hold + 0.3], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tear = 'polygon(0% 8%, 3% 0%, 7% 6%, 12% 1%, 18% 7%, 25% 0%, 33% 6%, 41% 1%, 50% 7%, 58% 0%, 66% 6%, 74% 1%, 82% 7%, 90% 0%, 96% 6%, 100% 2%, 100% 92%, 96% 100%, 90% 94%, 83% 100%, 76% 93%, 68% 100%, 60% 94%, 52% 100%, 44% 93%, 36% 100%, 28% 94%, 20% 100%, 12% 93%, 6% 100%, 0% 94%)';
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        maxWidth: SAFE.width - SAFE.right - x - 20,
        transform: `rotate(${tilt}deg) translateX(${interpolate(s, [0, 1], [-60, 0])}px) scaleX(${interpolate(s, [0, 1], [0.2, 1])})`,
        transformOrigin: 'left center',
        opacity: out,
        filter: `drop-shadow(6px 8px 0 ${palette.shadow})`,
      }}
    >
      <div style={{background: palette.parchment, clipPath: tear, padding: '18px 34px 16px 30px', borderLeft: `14px solid ${palette.stampRed}`}}>
        {kicker && <div style={{fontFamily: fonts.typewriter, fontSize: 32, color: palette.inkSoft, letterSpacing: 3}}>{kicker.toUpperCase()}</div>}
        <div style={{fontFamily: fonts.title, fontSize: 70, color: palette.ink, lineHeight: 1}}>{title.toUpperCase()}</div>
      </div>
    </div>
  );
};

/** Signature beat: the red "history stamp" slams a date/fact onto the frame. */
export const HistoryStamp: React.FC<{text: string; sub?: string; at: number; x?: number; y?: number}> = ({text, sub, at, x = 470, y = 560}) => {
  const {frame, fps, t} = useT();
  if (t < at) return null;
  const local = frame - Math.round(at * fps);
  const s = spring({frame: local, fps, config: {damping: 9, stiffness: 400, mass: 0.7}});
  const scale = interpolate(s, [0, 1], [2.6, 1]);
  const opacity = interpolate(local, [0, 3], [0, 0.95], {extrapolateRight: 'clamp'});
  const speck = Array.from({length: 14}, (_, i) => ({
    x: (random(`sx${i}${text}`) - 0.5) * 520,
    y: (random(`sy${i}${text}`) - 0.5) * 240,
    r: 3 + random(`sr${i}${text}`) * 7,
  }));
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(-8deg) scale(${scale})`, opacity}}>
      <div
        style={{
          border: `12px solid ${palette.stampRed}`,
          outline: `4px solid ${palette.stampRed}`,
          outlineOffset: 8,
          borderRadius: 18,
          padding: '10px 42px',
          color: palette.stampRed,
          fontFamily: fonts.title,
          textAlign: 'center',
          mixBlendMode: 'multiply',
          maskImage: 'radial-gradient(circle at 30% 40%, black 60%, rgba(0,0,0,0.75) 75%, black 90%)',
        }}
      >
        <div style={{fontSize: 150, lineHeight: 1}}>{text}</div>
        {sub && <div style={{fontFamily: fonts.typewriter, fontSize: 40, letterSpacing: 6}}>{sub.toUpperCase()}</div>}
      </div>
      {local < 12 &&
        speck.map((p, i) => (
          <div key={i} style={{position: 'absolute', left: '50%', top: '50%', width: p.r * 2, height: p.r * 2, borderRadius: '50%', background: palette.stampRed, transform: `translate(${p.x * s}px, ${p.y * s}px)`, opacity: 1 - local / 12}} />
        ))}
    </div>
  );
};

/** Big single-word punch in the middle of the frame. */
export const Punch: React.FC<{text: string; at: number; color?: string; hold?: number; y?: number}> = ({text, at, color = palette.accent, hold = 1.1, y = 810}) => {
  const {frame, fps, t} = useT();
  if (t < at || t > at + hold) return null;
  const s = spring({frame: frame - Math.round(at * fps), fps, config: {damping: 8, stiffness: 320}});
  const out = interpolate(t, [at + hold - 0.2, at + hold], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingRight: SAFE.right - SAFE.left}}>
      <div
        style={{
          fontFamily: fonts.title,
          fontSize: Math.min(190, Math.round(1400 / Math.max(1, text.length))),
          color,
          WebkitTextStroke: `18px ${palette.ink}`,
          paintOrder: 'stroke fill',
          transform: `scale(${interpolate(s, [0, 1], [0.3, 1])}) rotate(${interpolate(s, [0, 1], [-14, -4])}deg)`,
          opacity: out,
          textShadow: `0 12px 0 ${palette.ink}`,
          marginTop: (y - 960) * 2,
        }}
      >
        {text.toUpperCase()}
      </div>
    </AbsoluteFill>
  );
};

/** Impact frame: 2-frame ink flash plus radial speed lines. */
export const ImpactFrame: React.FC<{at: number}> = ({at}) => {
  const {frame, fps} = useT();
  const local = frame - Math.round(at * fps);
  if (local < 0 || local > 10) return null;
  const lines = Array.from({length: 26}, (_, i) => i);
  return (
    <AbsoluteFill>
      {local < 2 && <AbsoluteFill style={{background: local === 0 ? palette.white : palette.ink, opacity: 0.85}} />}
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: 1 - local / 10}}>
        {lines.map((i) => {
          const a = (i / lines.length) * Math.PI * 2 + random(`a${i}`) * 0.2;
          const r1 = 380 + random(`r${i}`) * 160;
          return (
            <line key={i} x1={540 + Math.cos(a) * r1} y1={860 + Math.sin(a) * r1} x2={540 + Math.cos(a) * 1500} y2={860 + Math.sin(a) * 1500} stroke={palette.ink} strokeWidth={6 + random(`w${i}`) * 10} />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Paper grain + vignette that sits on every frame: part of the brand look. */
export const PaperGrain: React.FC = () => {
  const {frame} = useT();
  const seed = Math.floor(frame / 3) % 4;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.09, mixBlendMode: 'multiply'}}>
        <filter id={`grain${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} />
          <feColorMatrix values="0 0 0 0 0.12  0 0 0 0 0.14  0 0 0 0 0.25  0 0 0 1.4 -0.2" />
        </filter>
        <rect width={1080} height={1920} filter={`url(#grain${seed})`} />
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(30,35,64,0.38) 100%)'}} />
    </AbsoluteFill>
  );
};

/** Debug overlay: Instagram UI zones. */
export const SafeAreaGuide: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: SAFE.top, background: 'rgba(255,0,0,0.25)'}} />
    <div style={{position: 'absolute', left: 0, bottom: 0, width: 1080, height: SAFE.bottom, background: 'rgba(255,0,0,0.25)'}} />
    <div style={{position: 'absolute', right: 0, top: SAFE.top, width: SAFE.right, height: 1920 - SAFE.top - SAFE.bottom, background: 'rgba(255,128,0,0.25)'}} />
    <div style={{position: 'absolute', left: 0, top: (1920 - 1350) / 2, width: 1080, height: 1350, border: '4px dashed rgba(0,160,255,0.8)'}} />
    <div style={{position: 'absolute', left: 0, top: (1920 - 1080) / 2, width: 1080, height: 1080, border: '4px dashed rgba(0,255,120,0.8)'}} />
  </AbsoluteFill>
);

/** Channel watermark, always on top (see WATERMARK in theme.ts). */
export const Watermark: React.FC<{text?: string}> = ({text = WATERMARK.text}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div
      style={{
        position: 'absolute', left: WATERMARK.x, top: WATERMARK.y, fontFamily: fonts.body, fontWeight: 700,
        fontSize: WATERMARK.size, letterSpacing: 0.5, color: palette.white, opacity: WATERMARK.opacity,
        textShadow: '0 2px 6px rgba(30,35,64,0.75), 0 0 2px rgba(30,35,64,0.9)',
      }}
    >
      {text}
    </div>
  </AbsoluteFill>
);

/** Closing title card (e.g. "Happy Navy Day"): springs in and stays to the end, gold title on an ink banner. */
export const EndCard: React.FC<{title: string; sub?: string; at: number}> = ({title, sub, at}) => {
  const {frame, fps, t} = useT();
  if (t < at) return null;
  const local = frame - Math.round(at * fps);
  const s = spring({frame: local, fps, config: {damping: 10, stiffness: 180}});
  const glow = 0.5 + 0.5 * Math.sin(t * 3);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 300}}>
      <div style={{transform: `scale(${interpolate(s, [0, 1], [0.4, 1])}) rotate(${interpolate(s, [0, 1], [-10, -3])}deg)`, opacity: Math.min(1, local / 4), textAlign: 'center'}}>
        <div
          style={{
            background: palette.ink,
            borderRadius: 26,
            padding: '26px 54px 34px',
            boxShadow: `0 0 ${40 + glow * 30}px rgba(242,179,61,${0.35 + glow * 0.25}), 0 14px 0 rgba(0,0,0,0.35)`,
            border: `6px solid ${palette.gold}`,
          }}
        >
          {sub && <div style={{fontFamily: fonts.typewriter, fontSize: 40, letterSpacing: 8, color: palette.paper, marginBottom: 6}}>{sub.toUpperCase()}</div>}
          {title.split('|').map((line, i) => (
            <div key={i} style={{fontFamily: fonts.title, fontSize: 150, lineHeight: 1.02, color: palette.gold, WebkitTextStroke: `6px ${palette.ink}`, paintOrder: 'stroke fill', textShadow: '0 8px 0 #000'}}>
              {line.toUpperCase()}
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
