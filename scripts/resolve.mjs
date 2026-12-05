#!/usr/bin/env node
/**
 * storyboard.json + words.json  ->  timeline.json
 * Maps each scene's narration onto TTS word timestamps and turns every
 * onWord / at cue into absolute seconds. Also adds automatic SFX for brand beats.
 *
 * Usage: node scripts/resolve.mjs <reelId>
 */
import fs from 'node:fs';
import path from 'node:path';
import {args, norm, publicDir, readJson, reelDir, tokens, writeJson} from './lib.mjs';

const AUTO_SFX = {
  transition: {whip: 'whoosh-fast', ink: 'swoosh-ink', flash: 'riser-short'},
  stamp: 'stamp',
  punch: 'pop',
  impact: 'impact-boom',
  label: 'tape-rip',
  route: 'scribble',
  marker: 'blip',
  react: 'boing-soft',
  fire: 'cannon',
};

export function resolve(id, {showSafeArea = false, write = true, warn = console.warn, words: wordsOverride} = {}) {
  const dir = reelDir(id);
  const sb = readJson(path.join(dir, 'storyboard.json'));
  const words = wordsOverride ?? readJson(path.join(dir, 'words.json'));
  const fps = sb.fps ?? 30;

  // 1. assign words to scenes by token count, checking text as we go
  let k = 0;
  const sceneWords = sb.scenes.map((s) => {
    const toks = tokens(s.narration);
    const ws = words.slice(k, k + toks.length);
    toks.forEach((tok, j) => {
      if (ws[j] && norm(ws[j].text) !== norm(tok)) warn(`[resolve] scene ${s.id}: expected "${tok}" got "${ws[j].text}"`);
    });
    k += toks.length;
    return ws;
  });
  if (k !== words.length) warn(`[resolve] narration has ${k} words but TTS returned ${words.length}`);

  // 2. scene boundaries: a scene starts just before its first word
  const LEAD = 0.12;
  const starts = sceneWords.map((ws, i) => (i === 0 ? 0 : Math.max(0, (ws[0]?.start ?? 0) - LEAD)));
  const lastWord = words[words.length - 1];
  const tail = sb.scenes[sb.scenes.length - 1].pauseAfter ?? 0.9;
  const duration = Math.round(((lastWord?.end ?? 1) + tail) * fps) / fps;

  const sfx = [];
  const auto = sb.autoSfx !== false;
  const scenes = sb.scenes.map((s, i) => {
    const start = starts[i];
    const end = i + 1 < starts.length ? starts[i + 1] : duration;
    const ws = sceneWords[i];
    const find = (word) => {
      if (!word) return undefined;
      // "word#2" = the second occurrence of the word in this scene
      const [base, nth] = String(word).split('#');
      const n = norm(base);
      const k = Math.max(1, Number(nth) || 1);
      const exact = ws.filter((x) => norm(x.text) === n);
      const w = exact[k - 1] ?? ws.filter((x) => norm(x.text).startsWith(n))[k - 1];
      if (!w) warn(`[resolve] scene ${s.id}: onWord "${word}" not found`);
      return w?.start;
    };
    const when = (cue, dflt = 0.15) => find(cue?.onWord) ?? (cue?.at !== undefined ? start + cue.at : start + dflt);
    const t = {};
    (s.labels ?? []).forEach((l, j) => (t[`label:${j}`] = when(l)));
    if (s.stamp) t.stamp = when(s.stamp);
    if (s.punch) t.punch = when(s.punch);
    if (s.endCard) t.endcard = when(s.endCard);
    if (s.whiteoutOnWord) t.whiteout = find(s.whiteoutOnWord);
    (s.map?.routes ?? []).forEach((r, j) => (t[`route:${j}`] = when(r, 0.3 + j * 0.6)));
    (s.map?.markers ?? []).forEach((m, j) => (t[`marker:${j}`] = when(m, 0.2 + j * 0.4)));
    (s.characters ?? []).forEach((c, j) => {
      if (c.onWord || c.at !== undefined) t[`char:${j}`] = when(c);
      if (!c.react) return;
      const list = Array.isArray(c.react) ? c.react : [c.react];
      list.forEach((r, k) => (t[`react:${j}:${k}`] = when(r, ((end - start) * (k + 1)) / (list.length + 1))));
    });
    (s.objects ?? []).forEach((o, j) => {
      if (o.onWord || o.at !== undefined) t[`obj:${j}`] = when(o);
      if (o.fireOnWord || o.fireAt !== undefined) t[`fire:${j}`] = find(o.fireOnWord) ?? start + (o.fireAt ?? 0);
    });
    if (s.impactOnWord) t.impact = find(s.impactOnWord);
    if (s.camera?.shakeOnWord || s.camera?.shakeAt !== undefined) t.shake = find(s.camera.shakeOnWord) ?? start + (s.camera.shakeAt ?? 0);
    if (t.impact !== undefined && t.shake === undefined) t.shake = t.impact;

    for (const c of s.sfx ?? []) sfx.push({file: c.sfx, at: when(c, 0), gainDb: c.gainDb ?? 0, ...(c.dur ? {dur: c.dur} : {})});
    if (auto) {
      const tr = s.transition;
      if (i > 0 && tr && AUTO_SFX.transition[tr]) sfx.push({file: AUTO_SFX.transition[tr], at: Math.max(0, start - 0.05), gainDb: -4});
      if (t.stamp !== undefined) sfx.push({file: AUTO_SFX.stamp, at: t.stamp, gainDb: 0});
      if (t.punch !== undefined) sfx.push({file: AUTO_SFX.punch, at: t.punch, gainDb: -3});
      if (t.impact !== undefined) sfx.push({file: AUTO_SFX.impact, at: t.impact, gainDb: 0});
      Object.keys(t).forEach((key) => {
        if (key.startsWith('label:')) sfx.push({file: AUTO_SFX.label, at: t[key], gainDb: -8});
        if (key.startsWith('route:')) sfx.push({file: AUTO_SFX.route, at: t[key], gainDb: -8});
        if (key.startsWith('marker:')) sfx.push({file: AUTO_SFX.marker, at: t[key], gainDb: -8});
        if (key.startsWith('fire:') && ['cannon', 'ship'].includes((s.objects ?? [])[Number(key.slice(5))]?.kind)) sfx.push({file: AUTO_SFX.fire, at: t[key], gainDb: -5});
        if (key.startsWith('react:')) sfx.push({file: AUTO_SFX.react, at: t[key], gainDb: -9});
      });
    }

    const background = {...s.background};
    if (background.kind === 'image' && !background.src) {
      const f = `reels/${id}/bg-${s.id}.png`;
      if (fs.existsSync(path.join(publicDir(id), `bg-${s.id}.png`))) background.src = f;
      else {
        warn(`[resolve] scene ${s.id}: image background missing, using "${background.fallback ?? 'sky'}" (run npm run images -- ${id})`);
        Object.assign(background, {kind: background.fallback ?? 'sky'});
      }
    }
    return {...s, background, start, end, words: ws, t};
  });

  const byId = Object.fromEntries(scenes.map((s) => [s.id, s]));
  const score = (sb.score ?? []).map((c) => {
    const a = byId[c.from];
    const b = byId[c.to ?? c.from];
    if (!a || !b) throw new Error(`[resolve] score cue ${c.track}: unknown scene ${c.from}/${c.to}`);
    return {...c, start: Math.max(0, a.start + (c.shift ?? 0)), end: b.end + (c.endShift ?? 0)};
  });
  const mix = path.join(publicDir(id), 'mix.wav');
  const timeline = {
    id,
    fps,
    duration,
    words,
    keywords: sb.keywords ?? [],
    keywordsAlt: sb.keywordsAlt ?? [],
    cast: sb.cast,
    scenes,
    sfx: sfx.sort((a, b) => a.at - b.at),
    music: sb.music,
    scoreLufs: sb.scoreLufs,
    score,
    audio: fs.existsSync(mix) ? `reels/${id}/mix.wav` : undefined,
    showSafeArea,
    ...(sb.watermark !== undefined ? {watermark: sb.watermark} : {}),
  };
  if (write) writeJson(path.join(dir, 'timeline.json'), timeline);
  return timeline;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = args();
  const id = a._[0];
  if (!id) throw new Error('usage: resolve.mjs <reelId> [--safe]');
  const tl = resolve(id, {showSafeArea: !!a.safe});
  console.log(`[resolve] ${id}: ${tl.scenes.length} scenes, ${tl.duration.toFixed(2)} s, ${tl.sfx.length} sfx cues`);
}
