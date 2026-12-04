#!/usr/bin/env node
/**
 * One continuous Gemini TTS take from a full director's prompt (no stitching, no tempo DSP).
 *   node scripts/gemini_take.mjs <prompt.txt> <out.wav> [--model gemini-3.1-flash-tts-preview] [--voice Algenib]
 */
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {args, loadEnv} from './lib.mjs';
import {tts25} from './gemini.mjs';

loadEnv();
const a = args();
const [promptFile, out] = a._;
const r = await tts25({text: fs.readFileSync(promptFile, 'utf8'), model: a.model ?? 'gemini-3.1-flash-tts-preview', voice: a.voice ?? 'Algenib'});
const pcm = out.replace(/\.wav$/, '.pcm');
fs.writeFileSync(pcm, r.buf);
execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', pcm, '-ar', '44100', '-ac', '1', out]);
fs.unlinkSync(pcm);
console.log(out, execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).toString().trim(), 's');
