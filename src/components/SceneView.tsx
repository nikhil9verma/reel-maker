import React from 'react';
import {AbsoluteFill, interpolate, random, spring, useVideoConfig} from 'remotion';
import {Pawn} from './Pawn';
import {BackgroundLayer} from './Backgrounds';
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
  const local = t - scene.start;
  const enter = p.enter ?? 'none';
  const s = enter === 'none' ? 1 : spring({frame: Math.round(local * fps) - idx * 3, fps, config: {damping: 12, stiffness: 170}});
  let dx = 0;
  let dy = 0;
  let sc = 1;
  if (enter === 'slide-left') dx = interpolate(s, [0, 1], [-900, 0]);
  if (enter === 'slide-right') dx = interpolate(s, [0, 1], [900, 0]);
  if (enter === 'drop') dy = interpolate(s, [0, 1], [-1400, 0]);
  if (enter === 'pop') sc = s;
  const reactAt = scene.t[`react:${idx}`];
  const reacted = p.react && reactAt !== undefined && t >= reactAt;
  const expression = reacted ? p.react!.expression : p.expression;
  const pose = reacted && p.react!.pose ? p.react!.pose : p.pose;
  // squash on reaction
  const rs = reacted ? spring({frame: Math.round((t - reactAt!) * fps), fps, config: {damping: 7, stiffness: 400}}) : 1;
  const squash = reacted ? interpolate(rs, [0, 1], [1.15, 1]) : 1;
  const scale = (p.scale ?? 1) * sc;
  const size = PAWN_SIZE * scale * (spec.height ?? 1);
  const w = (200 / 300) * size;
  const h = (330 / 300) * size;
  return (
    <div style={{position: 'absolute', left: p.x - w / 2 + dx, top: p.y - h * (326 / 330) + dy, transform: `scale(${1 / squash}, ${squash})`, transformOrigin: 'bottom center'}}>
      <Pawn
        spec={{...spec, height: 1}}
        size={size}
        expression={expression}
        pose={pose}
        facing={p.facing}
        t={local}
        seed={idx * 13 + 5}
        walk={p.walk}
        sweat={p.sweat}
        tears={p.tears}
        anger={p.anger}
        ghost={p.ghost}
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
      </AbsoluteFill>
      {(scene.labels ?? []).map((l, i) => (
        <TapeLabel key={i} kicker={l.kicker} title={l.title} at={scene.t[`label:${i}`]} hold={l.hold} x={l.x} y={l.y} tilt={l.tilt} />
      ))}
      {scene.stamp && <HistoryStamp text={scene.stamp.text} sub={scene.stamp.sub} at={scene.t.stamp} x={scene.stamp.x} y={scene.stamp.y} />}
      {scene.punch && <Punch text={scene.punch.text} at={scene.t.punch} color={scene.punch.color} y={scene.punch.y} />}
      {scene.t.impact !== undefined && <ImpactFrame at={scene.t.impact} />}
    </AbsoluteFill>
  );
};
