import {EndCard} from './Overlays';
import React from 'react';
import {AbsoluteFill, interpolate, random, spring, useVideoConfig} from 'remotion';
import {Pawn} from './Pawn';
import {BackgroundLayer} from './Backgrounds';
import {DressingLayer} from './Dressing';
import {MapView} from './MapView';
import {ObjectView} from './Objects';
import {HistoryStamp, ImpactFrame, Punch, TapeLabel} from './Overlays';
import type {CharacterSpec, Crowd, Placement, ResolvedScene, Word} from '../lib/types';

const PAWN_SIZE = 420;

/** Lip flap from word timing: open while a word is being spoken, varying per syllable-ish beat. */
export function mouthFor(words: Word[], t: number): number {
  for (const w of words) {
    if (t >= w.start && t < w.end) {
      const phase = (t - w.start) * 11;
      return 0.25 + 0.75 * Math.abs(Math.sin(phase * Math.PI * 0.5 + w.start));
    }
  }
  return 0;
}

const Character: React.FC<{p: Placement; spec: CharacterSpec; scene: ResolvedScene; t: number; idx: number}> = ({p, spec, scene, t, idx}) => {
  const {fps} = useVideoConfig();
  const appearAt = scene.t[`char:${idx}`];
  if (appearAt !== undefined && t < appearAt) return null;
  const local = t - scene.start;
  const enter = p.enter ?? 'none';
  const sinceIn = appearAt !== undefined ? t - appearAt : local;
  const s = enter === 'none' ? 1 : spring({frame: Math.round(sinceIn * fps) - (appearAt !== undefined ? 0 : idx * 3), fps, config: {damping: 12, stiffness: 170}});
  let dx = 0;
  let dy = 0;
  let sc = 1;
  if (enter === 'slide-left') dx = interpolate(s, [0, 1], [-900, 0]);
  if (enter === 'slide-right') dx = interpolate(s, [0, 1], [900, 0]);
  if (enter === 'drop') dy = interpolate(s, [0, 1], [-1400, 0]);
  if (enter === 'pop') sc = s;
  // Expression timeline: base expression, then each react cue in time order. The face morphs
  // from the previous expression over MORPH seconds so every change reads on screen.
  const MORPH = 0.25;
  const cues = (p.react ? (Array.isArray(p.react) ? p.react : [p.react]) : [])
    .map((r, k) => ({r, at: scene.t[`react:${idx}:${k}`] ?? scene.t[`react:${idx}`]}))
    .filter((c) => c.at !== undefined)
    .sort((a, b) => a.at! - b.at!);
  let expression = p.expression ?? 'neutral';
  let prevExpression = expression;
  let pose = p.pose;
  let tears = p.tears;
  let sweat = p.sweat;
  let anger = p.anger;
  let lastAt: number | undefined;
  let lastPop = true;
  for (const c of cues) {
    if (t < c.at!) break;
    prevExpression = expression;
    expression = c.r.expression;
    if (c.r.pose) pose = c.r.pose;
    if (c.r.tears !== undefined) tears = c.r.tears;
    if (c.r.sweat !== undefined) sweat = c.r.sweat;
    if (c.r.anger !== undefined) anger = c.r.anger;
    lastAt = c.at;
    lastPop = c.r.pop !== false;
  }
  const morph = lastAt === undefined ? 1 : Math.min(1, (t - lastAt) / MORPH);
  // squash on reaction
  const rs = lastAt !== undefined && lastPop ? spring({frame: Math.round((t - lastAt) * fps), fps, config: {damping: 7, stiffness: 400}}) : 1;
  const squash = lastAt !== undefined && lastPop ? interpolate(rs, [0, 1], [1.12, 1]) : 1;
  const scale = (p.scale ?? 1) * sc;
  const size = PAWN_SIZE * scale * (spec.height ?? 1);
  const w = (200 / 300) * size;
  const h = (330 / 300) * size;
  return (
    <div style={{position: 'absolute', left: p.x - w / 2 + dx, top: p.y - h * (326 / 330) + dy, transform: `scale(${1 / squash}, ${squash})`, transformOrigin: 'bottom center', filter: p.frozen ? 'saturate(0.25) brightness(1.12) hue-rotate(-10deg)' : undefined}}>
      {p.frozen && (
        <svg width={w} height={h} viewBox="0 0 200 330" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 2}}>
          <path d="M 40 40 Q 100 -14 160 40 Q 140 30 120 40 Q 100 26 80 40 Q 60 30 40 40 Z" fill="#F4F8FF" stroke="#1E2340" strokeWidth={4} />
          <path d="M 30 150 q 10 -6 20 0 M 150 150 q 10 -6 20 0" stroke="#F4F8FF" strokeWidth={8} strokeLinecap="round" />
        </svg>
      )}
      <Pawn
        spec={{...spec, height: 1}}
        size={size}
        expression={expression}
        fromExpression={prevExpression}
        morph={morph}
        pose={pose}
        facing={p.facing}
        t={local}
        seed={idx * 13 + 5}
        walk={p.walk}
        sweat={sweat}
        tears={tears}
        anger={anger}
        ghost={p.ghost}
        bandage={p.bandage}
        mouthOpen={p.talking ? mouthFor(scene.words, t) : 0}
      />
    </div>
  );
};

const CrowdView: React.FC<{c: Crowd; spec: CharacterSpec; t: number; local: number}> = ({c, spec, local}) => {
  const items = [];
  const sx = c.spacingX ?? 120;
  const sy = c.spacingY ?? 70;
  const march = c.march ? local * 90 * (c.facing === 'left' ? -1 : 1) : 0;
  for (let r = 0; r < c.rows; r++) {
    for (let k = 0; k < c.cols; k++) {
      const jitter = (random(`${r}-${k}`) - 0.5) * 24;
      const scale = (c.scale ?? 0.5) * (0.85 + r * 0.06);
      const size = PAWN_SIZE * scale * (spec.height ?? 1);
      const x = c.x + k * sx + (r % 2) * (sx / 2) + jitter + march;
      const y = c.y + r * sy;
      items.push(
        <div key={`${r}-${k}`} style={{position: 'absolute', left: x - (size * 2) / 6, top: y - size * 1.087}}>
          <Pawn spec={{...spec, height: 1}} size={size} t={local + k * 0.13 + r * 0.29} seed={r * 31 + k} facing={c.facing} walk={c.march} expression={c.expression} />
        </div>,
      );
    }
  }
  return <>{items}</>;
};

function cameraTransform(scene: ResolvedScene, t: number): string {
  const cam = scene.camera ?? {move: 'drift' as const};
  const dur = Math.max(0.1, scene.end - scene.start);
  const p = Math.min(1, Math.max(0, (t - scene.start) / dur));
  const e = p * p * (3 - 2 * p);
  const amt = cam.amount ?? 1.12;
  const [fx, fy] = cam.focus ?? [540, 900];
  let scale = 1;
  let tx = 0;
  let ty = 0;
  switch (cam.move) {
    case 'push-in':
      scale = 1 + (amt - 1) * e;
      break;
    case 'pull-out':
      scale = amt - (amt - 1) * e;
      break;
    case 'pan-left':
      scale = 1.15;
      tx = interpolate(e, [0, 1], [70, -70]);
      break;
    case 'pan-right':
      scale = 1.15;
      tx = interpolate(e, [0, 1], [-70, 70]);
      break;
    case 'rise':
      scale = 1.1;
      ty = interpolate(e, [0, 1], [60, -60]);
      break;
    case 'drift':
      scale = 1.03 + 0.03 * e;
      tx = Math.sin(t * 0.6) * 8;
      ty = Math.cos(t * 0.5) * 6;
      break;
    default:
      break;
  }
  const shakeAt = scene.t.shake;
  if (shakeAt !== undefined && t >= shakeAt && t < shakeAt + 0.45) {
    const k = 1 - (t - shakeAt) / 0.45;
    tx += Math.sin(t * 90) * 26 * k;
    ty += Math.cos(t * 77) * 20 * k;
  }
  return `translate(${fx}px, ${fy}px) scale(${scale}) translate(${-fx + tx}px, ${-fy + ty}px)`;
}

export const SceneView: React.FC<{scene: ResolvedScene; cast: Record<string, CharacterSpec>; t: number}> = ({scene, cast, t}) => {
  const local = t - scene.start;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: cameraTransform(scene, t)}}>
        <BackgroundLayer bg={scene.background} t={t} />
        <DressingLayer bg={scene.background} t={t} layer="back" seed={scene.id} />
        {scene.map && <MapView map={scene.map} times={scene.t} />}
        {(scene.objects ?? []).map((o, i) =>
          o.behind === false ? null : <ObjectView key={`o${i}`} o={o} t={t} sceneStart={scene.start} at={scene.t[`obj:${i}`]} fire={scene.t[`fire:${i}`]} idx={i} />,
        )}
        {(scene.crowds ?? []).map((c, i) => cast[c.who] && <CrowdView key={i} c={c} spec={cast[c.who]} t={t} local={local} />)}
        {(scene.characters ?? [])
          .map((p, i) => ({p, i}))
          .sort((a, b) => a.p.y - b.p.y)
          .map(({p, i}) => (cast[p.who] ? <Character key={i} p={p} spec={cast[p.who]} scene={scene} t={t} idx={i} /> : null))}
        {(scene.objects ?? []).map((o, i) =>
          o.behind === false ? <ObjectView key={`of${i}`} o={o} t={t} sceneStart={scene.start} at={scene.t[`obj:${i}`]} fire={scene.t[`fire:${i}`]} idx={i} /> : null,
        )}
        <DressingLayer bg={scene.background} t={t} layer="front" seed={scene.id} />
      </AbsoluteFill>
      {(scene.labels ?? []).map((l, i) => (
        <TapeLabel key={i} kicker={l.kicker} title={l.title} at={scene.t[`label:${i}`]} hold={l.hold} x={l.x} y={l.y} tilt={l.tilt} />
      ))}
      {scene.stamp && <HistoryStamp text={scene.stamp.text} sub={scene.stamp.sub} at={scene.t.stamp} x={scene.stamp.x} y={scene.stamp.y} />}
      {scene.punch && <Punch text={scene.punch.text} at={scene.t.punch} color={scene.punch.color} y={scene.punch.y} />}
      {scene.endCard && scene.t.endcard !== undefined && <EndCard title={scene.endCard.title} sub={scene.endCard.sub} at={scene.t.endcard} />}
      {scene.t.impact !== undefined && <ImpactFrame at={scene.t.impact} />}
      {scene.t.whiteout !== undefined && t >= scene.t.whiteout && (
        <AbsoluteFill
          style={{
            background: 'radial-gradient(circle at 50% 35%, #FFFFFF 0%, #FFF8E8 55%, #FFE2B0 100%)',
            opacity: interpolate(t - scene.t.whiteout, [0, 0.08, 0.55, 1.9], [0, 1, 0.95, 0], {extrapolateRight: 'clamp'}),
          }}
        />
      )}
    </AbsoluteFill>
  );
};
