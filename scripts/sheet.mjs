#!/usr/bin/env node
// Fast storyboard QA without a full render: resolve the timeline, render one half-res still per scene
// (at `pos` of the scene, default 0.75) and tile them into out/<id>/sheet.jpg.
//   node scripts/sheet.mjs <id> [pos] [--only sceneId,sceneId]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve} from './resolve.mjs';
const [,, id, posArg, flag, only] = process.argv;
const pos = Number(posArg ?? 0.75);
const tl = resolve(id, {});
const browserExecutable = process.env.REMOTION_BROWSER ?? fs.readdirSync('/opt/pw-browsers').filter((d) => /^chromium_headless_shell-\d/.test(d)).map((d) => `/opt/pw-browsers/${d}/chrome-headless-shell-linux64/chrome-headless-shell`)[0];
const serveUrl = await bundle({entryPoint: process.cwd() + '/src/index.ts'});
const inputProps = {timeline: tl, muted: true};
const composition = await selectComposition({serveUrl, id: 'Reel', inputProps, browserExecutable});
const dir = `out/${id}/sheet`;
fs.rmSync(dir, {recursive: true, force: true});
fs.mkdirSync(dir, {recursive: true});
const keep = flag === '--only' ? only.split(',') : null;
let n = 0;
for (const s of tl.scenes) {
  if (keep && !keep.includes(s.id)) continue;
  const f = Math.min(Math.round((s.start + (s.end - s.start) * pos) * tl.fps), Math.round(tl.duration * tl.fps) - 1);
  await renderStill({composition, serveUrl, output: `${dir}/${String(n++).padStart(2, '0')}.jpg`, frame: f, inputProps, imageFormat: 'jpeg', scale: Number(process.env.SHEET_SCALE ?? 0.25), browserExecutable});
}
execFileSync('ffmpeg', ['-y', '-v', 'error', '-pattern_type', 'glob', '-i', `${dir}/*.jpg`, '-vf', `tile=6x${Math.ceil(n / 6)}:padding=4`, '-frames:v', '1', `out/${id}/sheet.jpg`]);
console.log(`out/${id}/sheet.jpg (${n} scenes, ${tl.duration.toFixed(1)} s)`);
