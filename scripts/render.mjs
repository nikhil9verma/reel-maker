#!/usr/bin/env node
/**
 * One command from storyboard to finished reel:
 *   voice -> images -> resolve -> mix -> render video -> mux -> QA frames
 *
 * usage: node scripts/render.mjs <reelId> [--provider gemini|elevenlabs|kokoro|espeak] [--skip-voice] [--skip-images] [--no-qa] [--strict]
 *                                [--safe] (draw Instagram UI zones) [--frames 0-89] (partial render)
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {args, outDir, publicDir, reelDir, ROOT} from './lib.mjs';
import {resolve} from './resolve.mjs';
import {qaSync} from './qa_sync.mjs';

const a = args();
const id = a._[0];
if (!id) throw new Error('usage: render.mjs <reelId> [...flags]');
const sh = (cmd, argv) => execFileSync(cmd, argv, {stdio: 'inherit', cwd: ROOT});
const step = (s) => console.log(`\n=== ${s} ===`);

const BROWSER =
  process.env.REMOTION_BROWSER ||
  ['/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'].find((p) => fs.existsSync(p));

const words = path.join(reelDir(id), 'words.json');
if (!a['skip-voice'] || !fs.existsSync(words)) {
  step('voice');
  sh('node', ['scripts/voice.mjs', id, ...(a.provider ? ['--provider', a.provider] : [])]);
}
if (!a['skip-images']) {
  step('images');
  try {
    sh('node', ['scripts/images.mjs', id]);
  } catch {
    console.warn('[render] image generation failed; scenes fall back to drawn backgrounds');
  }
}
step('resolve timeline');
resolve(id, {showSafeArea: !!a.safe});

// Script / audio / visual sync gate: any date, number or month on screen must be what the
// narration says at that moment. Fails before the (slow) render. --no-qa skips, --strict also fails on WARN.
step('sync QA (on-screen facts vs narration)');
if (!a['no-qa']) {
  const asrFile = path.join(reelDir(id), 'asr.json');
  const voiceWav = path.join(publicDir(id), 'voice.wav');
  if (fs.existsSync(voiceWav) && (!fs.existsSync(asrFile) || fs.statSync(voiceWav).mtimeMs > fs.statSync(asrFile).mtimeMs)) {
    try {
      sh('python3', ['scripts/asr_check.py', id]);
    } catch {
      console.warn('[render] speech-to-text check unavailable; audio numbers not verified');
    }
  }
  const r = qaSync(id, {strict: !!a.strict, asrPath: asrFile});
  for (const f of r.findings) if (f.level !== 'INFO') console.log(`  ${f.level.padEnd(6)} ${f.check.padEnd(10)} ${String(f.scene).padEnd(12)} ${f.msg}${f.waiver ? `  [waived: ${f.waiver}]` : ''}`);
  console.log(`[qa-sync] ${r.fail} FAIL, ${r.warn} WARN, ${r.waived} waived`);
  if (r.fail) {
    console.error('[render] stopped: fix the FAIL lines (or add "qa": "reason" to a deliberate element), or pass --no-qa');
    process.exit(1);
  }
}
step('mix audio');
sh('python3', ['scripts/mix.py', id]);
const tl = resolve(id, {showSafeArea: !!a.safe}); // picks up mix.wav

step('render video');
const out = outDir(id);
fs.mkdirSync(out, {recursive: true});
const propsFile = path.join(out, 'props.json');
fs.writeFileSync(propsFile, JSON.stringify({timeline: tl, muted: true}));
const silent = path.join(out, 'video-silent.mp4');
sh('npx', [
  'remotion', 'render', 'src/index.ts', 'Reel', silent,
  `--props=${propsFile}`, '--codec=h264', '--crf=16', '--pixel-format=yuv420p', '--muted',
  ...(a.frames ? [`--frames=${a.frames}`] : []),
  ...(BROWSER ? [`--browser-executable=${BROWSER}`] : []),
]);

step('mux');
const final = path.join(out, `${id}.mp4`);
sh('ffmpeg', ['-y', '-v', 'error', '-i', silent, '-i', path.join(publicDir(id), 'mix.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest', '-movflags', '+faststart', final]);
fs.rmSync(silent);

step('QA frames');
const qa = path.join(out, 'qa');
fs.mkdirSync(qa, {recursive: true});
sh('ffmpeg', ['-y', '-v', 'error', '-i', final, '-vf', 'fps=2,scale=270:-1,tile=6x4', '-frames:v', '1', path.join(qa, 'contact-sheet.png')]);
console.log(`\nDone: ${path.relative(ROOT, final)} (${tl.duration.toFixed(2)} s). Contact sheet: ${path.relative(ROOT, path.join(qa, 'contact-sheet.png'))}`);
