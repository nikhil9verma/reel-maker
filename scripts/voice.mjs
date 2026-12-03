#!/usr/bin/env node
/**
 * Narration: storyboard.json -> public/reels/<id>/voice.wav + reels/<id>/words.json
 *
 *   node scripts/voice.mjs --list                    # list voices, find "Spuds Oxley"
 *   node scripts/voice.mjs <reelId>                  # ElevenLabs (default)
 *   node scripts/voice.mjs <reelId> --provider espeak  # offline stand-in for pipeline tests only
 *
 * ElevenLabs returns character-level timestamps, which become word timestamps.
 * Then scripts/tighten.py shortens long pauses (reels need tight pacing) and inserts
 * deliberate silences ([beat] markers and scene pauseAfter).
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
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

async function elevenlabs(text, outMp3) {
  const voice = await findVoice();
  console.log(`[voice] ElevenLabs voice: ${voice.name} (${voice.voice_id})`);
  const body = {
    text,
    model_id: process.env.ELEVENLABS_MODEL || 'eleven_multilingual_v2',
    voice_settings: {stability: 0.42, similarity_boost: 0.82, style: 0.3, use_speaker_boost: true, speed: Number(process.env.ELEVENLABS_SPEED || 1.06)},
  };
  const res = await el(`/v1/text-to-speech/${voice.voice_id}/with-timestamps?output_format=${process.env.ELEVENLABS_FORMAT || "mp3_44100_128"}`, {method: 'POST', body: JSON.stringify(body)});
  const j = await res.json();
  fs.writeFileSync(outMp3, Buffer.from(j.audio_base64, 'base64'));
  return charsToWords(j.alignment);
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
  const provider = a.provider ?? 'elevenlabs';
  const raw = path.join(pub, provider === 'espeak' ? 'voice-raw.wav' : 'voice-raw.mp3');
  const words = provider === 'espeak' ? espeak(text, raw, path.join(ROOT, '.cache', id, 'espeak')) : await elevenlabs(text, raw);
  const rawWords = path.join(reelDir(id), 'words-raw.json');
  writeJson(rawWords, words);

  // where to insert deliberate silence: after the last word of a [beat] or of a scene with pauseAfter
  const inserts = [];
  let k = 0;
  for (const s of sb.scenes) {
    const parts = s.narration.split(/\[(?:beat|pause\s*([\d.]+)?)\]/i);
    // parts alternates text, captured-duration, text...
    for (let p = 0; p < parts.length; p += 2) {
      k += tokens(parts[p] ?? '').length;
      if (p + 2 < parts.length) inserts.push({afterWord: k - 1, seconds: Number(parts[p + 1] ?? 0.55) || 0.55});
    }
    if (s.pauseAfter) inserts.push({afterWord: k - 1, seconds: s.pauseAfter});
  }
  const cfg = path.join(ROOT, '.cache', id, 'tighten.json');
  writeJson(cfg, {inserts, maxGap: Number(a['max-gap'] ?? 0.28), sentenceGap: Number(a['sentence-gap'] ?? 0.34), commaGap: Number(a['comma-gap'] ?? 0.18)});
  execFileSync('python3', [path.join(ROOT, 'scripts', 'tighten.py'), raw, rawWords, cfg, path.join(pub, 'voice.wav'), path.join(reelDir(id), 'words.json')], {stdio: 'inherit'});
}

main().catch((e) => {
  console.error(redact(e.stack || e));
  process.exit(1);
});
