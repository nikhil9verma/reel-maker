#!/usr/bin/env node
/**
 * Narration: storyboard.json -> public/reels/<id>/voice.wav + reels/<id>/words.json
 *
 *   node scripts/voice.mjs --list                    # list voices, find "Spuds Oxley"
 *   node scripts/voice.mjs <reelId>                  # ElevenLabs (default)
 *   node scripts/voice.mjs <reelId> --provider espeak  # offline stand-in for pipeline tests only
 *   node scripts/voice.mjs <reelId> --provider gemini [--model gemini-3.8-flash-tts] [--voice en-in-storyteller-7] [--tempo 1.1]
 *   node scripts/voice.mjs <reelId> --provider kokoro [--voice am_michael] [--speed 1.05]   # local, open source
 *   add --out-dir <dir> to write voice.wav + words.json there instead of the reel (voice tests)
 * Gemini/Kokoro have no timestamps: scripts/align.py recovers word times; acting directions
 * per scene come from reels/<id>/voice-directions.json (see scripts/tts_alt.mjs).
 *
 * ElevenLabs returns character-level timestamps, which become word timestamps.
 * Then scripts/tighten.py shortens long pauses (reels need tight pacing) and inserts
 * deliberate silences ([beat] markers and scene pauseAfter).
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {args, loadEnv, publicDir, readJson, redact, reelDir, ROOT, spoken, tokens, writeJson} from './lib.mjs';

loadEnv();
const API = 'https://api.elevenlabs.io';
const PREFERRED_VOICE = process.env.ELEVENLABS_VOICE_NAME || 'Spuds Oxley';

async function el(pathname, init = {}) {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error('ELEVENLABS_API_KEY missing (put it in .env)');
  const res = await fetch(API + pathname, {...init, headers: {'xi-api-key': key, 'content-type': 'application/json', ...(init.headers ?? {})}});
  if (!res.ok) throw new Error(`ElevenLabs ${pathname} -> ${res.status}: ${redact(await res.text())}`);
  return res;
}

export async function findVoice(name = PREFERRED_VOICE) {
  if (process.env.ELEVENLABS_VOICE_ID) return {voice_id: process.env.ELEVENLABS_VOICE_ID, name: '(from env)'};
  const mine = await (await el(`/v1/voices`)).json();
  const hit = mine.voices.find((v) => v.name.toLowerCase().includes(name.toLowerCase()));
  if (hit) return hit;
  const shared = await (await el(`/v1/shared-voices?search=${encodeURIComponent(name)}&page_size=10`)).json();
  const s = shared.voices?.[0];
  if (!s) throw new Error(`voice "${name}" not found in your voices or the voice library`);
  // add the library voice to the account so it can be used for TTS
  const added = await (await el(`/v1/voices/add/${s.public_owner_id}/${s.voice_id}`, {method: 'POST', body: JSON.stringify({new_name: s.name})})).json();
  return {voice_id: added.voice_id ?? s.voice_id, name: s.name};
}

function charsToWords(al) {
  const words = [];
  let cur = null;
  al.characters.forEach((ch, i) => {
    if (/\s/.test(ch)) {
      if (cur) words.push(cur);
      cur = null;
      return;
    }
    if (!cur) cur = {text: '', start: al.character_start_times_seconds[i], end: 0};
    cur.text += ch;
    cur.end = al.character_end_times_seconds[i];
  });
  if (cur) words.push(cur);
  return words.filter((w) => /[\p{L}\p{N}]/u.test(w.text));
}

/**
 * Delivery presets: the voice changes with the scene's weight.
 * Tuned on nikhi's reference reels (editing-style.md section 13): the overall pace barely
 * changes; what changes is phrasing (pause length), pitch (via stability/style) and loudness.
 *  light     setup, jokes, quick facts (a little faster, brighter)
 *  normal    default storytelling
 *  tense     stakes rising (more intense, slightly longer breaths)
 *  action    race against time, things happening fast (run-on, faster, +1 dB)
 *  weighty   big moments: the fall, the death, troops called (lower, quieter -2 dB, more pauses, NOT much slower)
 *  punchline the reveal after a beat (deadpan, room around it)
 * gapScale multiplies the pause targets in tighten.py for that scene's words (pauses are capped at 0.8 s).
 * gainDb shifts the voice level for that scene (applied in tighten.py).
 */
export const DELIVERY = {
  light: {speed: 1.08, stability: 0.4, style: 0.3, gapScale: 0.9, gainDb: 0},
  normal: {speed: 1.04, stability: 0.42, style: 0.35, gapScale: 1, gainDb: 0},
  tense: {speed: 1.0, stability: 0.45, style: 0.45, gapScale: 1.2, gainDb: 0},
  action: {speed: 1.08, stability: 0.35, style: 0.5, gapScale: 0.7, gainDb: 1},
  weighty: {speed: 0.95, stability: 0.6, style: 0.4, gapScale: 1.5, gainDb: -2},
  punchline: {speed: 0.95, stability: 0.5, style: 0.45, gapScale: 1.4, gainDb: -1},
};
export const deliveryOf = (scene) => {
  const d = scene.delivery ?? 'normal';
  return typeof d === 'string' ? {...DELIVERY.normal, ...(DELIVERY[d] ?? {})} : {...DELIVERY.normal, ...d};
};

async function ttsChunk(voiceId, text, d, prev, next) {
  const body = {
    text,
    model_id: process.env.ELEVENLABS_MODEL || 'eleven_multilingual_v2',
    voice_settings: {stability: d.stability, similarity_boost: 0.82, style: d.style, use_speaker_boost: true, speed: d.speed},
    ...(prev ? {previous_text: prev} : {}),
    ...(next ? {next_text: next} : {}),
  };
  const res = await el(`/v1/text-to-speech/${voiceId}/with-timestamps?output_format=${process.env.ELEVENLABS_FORMAT || 'mp3_44100_128'}`, {method: 'POST', body: JSON.stringify(body)});
  const j = await res.json();
  return {audio: Buffer.from(j.audio_base64, 'base64'), words: charsToWords(j.alignment)};
}

/** One TTS call per run of scenes with the same delivery; audio is joined and word times offset. */
async function elevenlabs(scenes, outWav, tmp, speedScale = 1) {
  const voice = await findVoice();
  console.log(`[voice] ElevenLabs voice: ${voice.name} (${voice.voice_id})`);
  const groups = [];
  for (const s of scenes) {
    const d = deliveryOf(s);
    // storyboard voiceSpeed scales every preset (some voices read slowly); ElevenLabs caps speed at 1.2
    d.speed = Math.min(1.2, +(d.speed * speedScale).toFixed(3));
    const key = JSON.stringify(d);
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.texts.push(spoken(s.narration));
    else groups.push({key, d, texts: [spoken(s.narration)]});
  }
  fs.mkdirSync(tmp, {recursive: true});
  const words = [];
  const files = [];
  let offset = 0;
  for (let g = 0; g < groups.length; g++) {
    const text = groups[g].texts.join(' ');
    const prev = groups.slice(0, g).map((x) => x.texts.join(' ')).join(' ').slice(-300);
    const next = groups.slice(g + 1).map((x) => x.texts.join(' ')).join(' ').slice(0, 300);
    const {audio, words: ws} = await ttsChunk(voice.voice_id, text, groups[g].d, prev, next);
    const mp3 = path.join(tmp, `g${g}.mp3`);
    const wav = path.join(tmp, `g${g}.wav`);
    fs.writeFileSync(mp3, audio);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', mp3, '-ar', '44100', '-ac', '1', wav]);
    const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).toString());
    ws.forEach((w) => words.push({text: w.text, start: +(w.start + offset).toFixed(3), end: +(w.end + offset).toFixed(3)}));
    files.push(wav);
    offset += dur;
    console.log(`[voice] group ${g + 1}/${groups.length} speed ${groups[g].d.speed}: "${text.slice(0, 50)}..."`);
  }
  const list = path.join(tmp, 'list.txt');
  fs.writeFileSync(list, files.map((f) => `file '${f}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c:a', 'pcm_s16le', outWav]);
  return words;
}

/** Offline stand-in: espeak-ng word by word so timings are exact. Only for testing the pipeline. */
function espeak(text, outWav, tmp) {
  fs.mkdirSync(tmp, {recursive: true});
  const ws = text.split(' ').filter(Boolean);
  const words = [];
  const parts = [];
  let t = 0.1;
  ws.forEach((w, i) => {
    const f = path.join(tmp, `w${i}.wav`);
    execFileSync('espeak-ng', ['-v', 'en-us+m3', '-s', '165', '-p', '35', '-w', f, w.replace(/[^\p{L}\p{N}' ]/gu, '')]);
    const trimmed = path.join(tmp, `t${i}.wav`);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', f, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', '-ar', '44100', '-ac', '1', trimmed]);
    const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', trimmed]).toString());
    const gap = /[.!?]$/.test(w) ? 0.3 : /[,;:—]$/.test(w) ? 0.16 : 0.03;
    words.push({text: w, start: t, end: t + dur});
    parts.push({file: trimmed, gap});
    t += dur + gap;
  });
  const list = path.join(tmp, 'list.txt');
  const sil = path.join(tmp, 'sil');
  const lines = [];
  parts.forEach((p, i) => {
    lines.push(`file '${p.file}'`);
    const s = `${sil}${i}.wav`;
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', `anullsrc=r=44100:cl=mono`, '-t', String(p.gap), s]);
    lines.push(`file '${s}'`);
  });
  const lead = `${sil}lead.wav`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', `anullsrc=r=44100:cl=mono`, '-t', '0.1', lead]);
  fs.writeFileSync(list, [`file '${lead}'`, ...lines].join('\n'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c:a', 'pcm_s16le', outWav]);
  return words;
}

async function main() {
  const a = args();
  if (a.list) {
    const mine = await (await el('/v1/voices')).json();
    for (const v of mine.voices) console.log(`${v.voice_id}  ${v.name}  [${v.category}]`);
    const v = await findVoice().catch((e) => ({error: e.message}));
    console.log('\npreferred:', v);
    return;
  }
  const id = a._[0];
  if (!id) throw new Error('usage: voice.mjs <reelId> [--provider elevenlabs|espeak] [--max-gap 0.28]');
  const sb = readJson(path.join(reelDir(id), 'storyboard.json'));
  const pub = publicDir(id);
  fs.mkdirSync(pub, {recursive: true});
  const text = sb.scenes.map((s) => spoken(s.narration)).join(' ');
  // default voice chosen by nikhi on 2026-12-03 from the voice test: Gemini 3.1 Flash TTS, Algenib, +20% tempo
  const provider = a.provider ?? process.env.VOICE_PROVIDER ?? 'gemini';
  // --out-dir writes voice.wav / words.json somewhere else (voice tests), leaving the reel untouched
  const outDir = a['out-dir'] ? path.resolve(a['out-dir']) : null;
  if (outDir) fs.mkdirSync(outDir, {recursive: true});
  const raw = path.join(outDir ?? pub, 'voice-raw.wav');
  if (provider === 'gemini') a.model ??= 'gemini-3.1-flash-tts-preview';
  const tmp = path.join(ROOT, '.cache', id, `tts-${provider}${a.model ? '-' + a.model : ''}`);
  let words;
  if (provider === 'espeak') words = espeak(text, raw, path.join(ROOT, '.cache', id, 'espeak'));
  else if (provider === 'gemini') {
    const {gemini} = await import('./tts_alt.mjs');
    words = await gemini(id, sb.scenes, raw, tmp, {model: a.model ?? 'gemini-3.1-flash-tts-preview', voice: a.voice ?? 'Algenib', tempo: Number(a.tempo ?? (a.model && !a.model.startsWith('gemini-3.1') ? 1 : 1.2)), reuse: !!a.reuse});
  } else if (provider === 'kokoro') {
    const {kokoro} = await import('./tts_alt.mjs');
    words = await kokoro(id, sb.scenes, raw, tmp, {voice: a.voice, speed: Number(a.speed ?? 1)});
  } else words = await elevenlabs(sb.scenes, raw, path.join(ROOT, '.cache', id, 'tts'), sb.voiceSpeed ?? 1);
  const rawWords = path.join(outDir ?? reelDir(id), 'words-raw.json');
  writeJson(rawWords, words);

  // where to insert deliberate silence: after the last word of a [beat] or of a scene with pauseAfter
  const inserts = [];
  const gapScale = [];
  const gainDb = [];
  let k = 0;
  for (const s of sb.scenes) {
    const d = deliveryOf(s);
    const gs = d.gapScale ?? 1;
    tokens(s.narration).forEach(() => {
      gapScale.push(gs);
      gainDb.push(d.gainDb ?? 0);
    });
    const parts = s.narration.split(/\[(?:beat|pause\s*([\d.]+)?)\]/i);
    // parts alternates text, captured-duration, text...
    for (let p = 0; p < parts.length; p += 2) {
      k += tokens(parts[p] ?? '').length;
      if (p + 2 < parts.length) inserts.push({afterWord: k - 1, seconds: Number(parts[p + 1] ?? 0.55) || 0.55});
    }
    if (s.pauseAfter) inserts.push({afterWord: k - 1, seconds: s.pauseAfter});
  }
  const cfg = path.join(ROOT, '.cache', id, 'tighten.json');
  writeJson(cfg, {
    inserts, gapScale, gainDb,
    maxGap: Number(a['max-gap'] ?? 0.28), sentenceGap: Number(a['sentence-gap'] ?? 0.38), commaGap: Number(a['comma-gap'] ?? 0.22),
    // no natural pause longer than this, even on weighty scenes (reference reels never exceed 0.8 s)
    maxPause: Number(a['max-pause'] ?? 0.8),
  });
  execFileSync('python3', [path.join(ROOT, 'scripts', 'tighten.py'), raw, rawWords, cfg, path.join(outDir ?? pub, 'voice.wav'), path.join(outDir ?? reelDir(id), 'words.json')], {stdio: 'inherit'});
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((e) => {
  console.error(redact(e.stack || e));
  process.exit(1);
});
