#!/usr/bin/env node
/**
 * The pipeline's "ear": Gemini listens to a narration (or watches a reel) and critiques it.
 *
 *   node scripts/critic.mjs <reelId> <audio-or-video> [--out report.json] [--model gemini-3.8-flash]
 *
 * Sends the media plus the storyboard lines (and voice-directions.json if present) and asks for
 * a strict review: overall score, emotion vs. the intended delivery per line, pacing, pronunciation
 * of names, flat or robotic lines, and the top fixes. Prints a short verdict, writes JSON.
 * Audio is sent as a 64 kbps mono MP3; video is downscaled to stay under the inline size limit.
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {args, loadEnv, readJson, reelDir, ROOT, spoken} from './lib.mjs';
import {listen} from './gemini.mjs';

loadEnv();
const a = args();
const [id, media] = a._;
if (!id || !media) throw new Error('usage: critic.mjs <reelId> <audio-or-video> [--out report.json]');

const sb = readJson(path.join(reelDir(id), 'storyboard.json'));
const dirFile = path.join(reelDir(id), 'voice-directions.json');
const dir = fs.existsSync(dirFile) ? readJson(dirFile) : {scenes: {}};
const lines = sb.scenes.map((s, i) => `${i + 1}. [${s.id}] intended: ${dir.scenes?.[s.id]?.style ?? s.delivery ?? 'normal'} | "${spoken(s.narration)}"`).join('\n');

const tmp = path.join(ROOT, '.cache', id, 'critic');
fs.mkdirSync(tmp, {recursive: true});
const isVideo = /\.(mp4|mov|webm)$/i.test(media);
const send = path.join(tmp, isVideo ? 'clip.mp4' : 'clip.mp3');
if (isVideo) execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', media, '-vf', 'scale=360:-2,fps=10', '-c:v', 'libx264', '-crf', '32', '-c:a', 'aac', '-b:a', '64k', '-ac', '1', send]);
else execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', media, '-ac', '1', '-b:a', '64k', send]);

const prompt = `You are a demanding voice director for viral history Instagram Reels (Indian audience). Listen to the whole ${isVideo ? 'reel' : 'narration'} carefully.
Story mode: campfire story. The voice should sound like a gripping human storyteller: brisk clipped phrases, hush before reveals, lift on reveals, weighty lines lower and quieter (not slower), lowest and most intimate at the end. Robotic, announcer-like, flat or sing-song reading is a failure.

Script lines with the intended delivery:
${lines}

Return JSON only:
{"score": 1-10 overall as a reel voiceover,
 "verdict": "two sentences a creator can act on",
 "accent": "how the voice/accent comes across",
 "pace": "too slow / right / too fast, with where",
 "pronunciation": [{"word": "...", "ok": true/false, "heard_as": "..."}] for Thumba, Sarabhai, Kerala, Vikram, Amen and any other mispronounced word,
 "flat_or_wrong_lines": [{"line": number, "problem": "...", "fix": "..."}] (max 6, worst first),
 "best_moments": ["..."] (max 3),
 "artifacts": "glitches, clicks, unnatural breaths, volume jumps, speed artefacts, or none"}`;

const t0 = Date.now();
const txt = await listen({files: [{path: send, mime: isVideo ? 'video/mp4' : 'audio/mpeg'}], prompt, model: a.model, json: true});
let rep;
try {
  rep = JSON.parse(txt.replace(/^```json\s*|```\s*$/g, ''));
} catch {
  rep = {raw: txt};
}
const out = a.out ?? path.join(tmp, `report-${path.basename(media).replace(/\.\w+$/, '')}.json`);
fs.writeFileSync(out, JSON.stringify(rep, null, 2));
console.log(`[critic] ${((Date.now() - t0) / 1000).toFixed(0)}s  score ${rep.score}/10  ${rep.verdict ?? ''}`);
for (const p of rep.pronunciation ?? []) if (!p.ok) console.log(`[critic] pronunciation: ${p.word} heard as "${p.heard_as}"`);
for (const l of rep.flat_or_wrong_lines ?? []) console.log(`[critic] line ${l.line}: ${l.problem} -> ${l.fix}`);
console.log(`[critic] report: ${path.relative(ROOT, out)}`);
