/**
 * Narration providers that don't return word timestamps: Gemini TTS (3.8 / 3.1 / 2.5) and local Kokoro.
 * Word times come from scripts/align.py (Parakeet ASR + match to the script words).
 *
 * Acting directions live in reels/<id>/voice-directions.json:
 *   { persona, breakBefore: [sceneIds where a new TTS request starts],
 *     scenes: { <sceneId>: { style: "hushed, intriguing...", text: "line with <short pause> tags" } } }
 * text defaults to the scene narration; style defaults to a description of the scene's delivery preset.
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {reelDir, ROOT, spoken, tokens} from './lib.mjs';
import {deliveryOf} from './voice.mjs';
import {tts25, tts38} from './gemini.mjs';

const PRESET_STYLE = {
  light: 'light, amused, brisk',
  normal: 'warm storyteller, brisk and engaged',
  tense: 'tense and suspenseful, a little quieter',
  action: 'fast, energetic, building momentum',
  weighty: 'low, quiet and heavy with meaning, not slow',
  punchline: 'deadpan reveal, a beat of satisfaction',
};

function directions(id) {
  const p = path.join(reelDir(id), 'voice-directions.json');
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {scenes: {}};
}

const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

/** to 44.1 kHz mono wav, optional tempo change (pitch kept) */
function normalise(src, out, tempo = 1) {
  const af = tempo && Math.abs(tempo - 1) > 0.001 ? ['-af', `atempo=${tempo}`] : [];
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...(src.endsWith('.pcm') ? ['-f', 's16le', '-ar', '24000', '-ac', '1'] : []), '-i', src, ...af, '-ar', '44100', '-ac', '1', out]);
}

function alignBatch(jobs, tmp) {
  const jf = path.join(tmp, 'align-jobs.json');
  const of = path.join(tmp, 'align-out.json');
  fs.writeFileSync(jf, JSON.stringify(jobs));
  execFileSync('python3', [path.join(ROOT, 'scripts', 'align.py'), '--batch', jf, of], {stdio: ['ignore', 'inherit', 'inherit']});
  return JSON.parse(fs.readFileSync(of, 'utf8'));
}

function concat(files, outWav, tmp) {
  const list = path.join(tmp, 'list.txt');
  fs.writeFileSync(list, files.map((f) => `file '${f}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c:a', 'pcm_s16le', outWav]);
}

/** split scenes into request groups at breakBefore ids */
function chunks(scenes, dir) {
  const br = new Set(dir.breakBefore ?? []);
  const out = [];
  for (const s of scenes) {
    if (!out.length || br.has(s.id)) out.push([]);
    out[out.length - 1].push(s);
  }
  return out;
}

const lineOf = (s, dir) => {
  const d = dir.scenes?.[s.id] ?? {};
  const preset = typeof s.delivery === 'string' ? s.delivery : 'action';
  return {text: d.text ?? spoken(s.narration), style: d.style ?? PRESET_STYLE[preset] ?? PRESET_STYLE.normal};
};

/**
 * Gemini TTS. model: gemini-3.8-flash-tts (styles as metadata, <tags>), gemini-3.1-flash-tts-preview
 * or gemini-2.5-*-preview-tts ([style] written before each line, tags as [tags]).
 */
export async function gemini(id, scenes, outWav, tmp, {model = 'gemini-3.8-flash-tts', voice = 'en-in-storyteller-7', tempo = 1, reuse = false} = {}) {
  const dir = directions(id);
  fs.mkdirSync(tmp, {recursive: true});
  const groups = chunks(scenes, dir);
  const files = [];
  const jobs = [];
  let offset = 0;
  for (let g = 0; g < groups.length; g++) {
    const lines = groups[g].map((s) => lineOf(s, dir));
    const script = groups[g].flatMap((s) => tokens(s.narration)).join(' ');
    let best = null;
    // --reuse: re-score takes already generated for this group (e.g. to change tempo without new API calls)
    const cached = reuse ? fs.readdirSync(tmp).filter((f) => new RegExp(`^g${g}-a\\d+\\.(wav|pcm)$`).test(f)) : [];
    for (const f of cached) {
      const wav = path.join(tmp, f.replace(/\.(wav|pcm)$/, '-n.wav'));
      normalise(path.join(tmp, f), wav, tempo);
      const [res] = alignBatch([{audio: wav, text: script, offset: 0}], tmp);
      const n = script.split(' ').length;
      const extra = Math.max(0, res.heard.split(/\s+/).filter(Boolean).length - (n - res.missed));
      const bad = res.missed / n + extra / n;
      console.log(`[voice] group ${g + 1}/${groups.length} cached ${f}: missed ${res.missed}/${n}, extra ${extra}`);
      if (!best || bad < best.bad) best = {wav, res, bad};
    }
    for (let attempt = cached.length + 1; attempt <= 3 && !(best && best.bad <= Number(process.env.VOICE_MAX_BAD ?? 0.1)); attempt++) {
      let r;
      if (model.startsWith('gemini-3.8')) {
        // one request, one content item per scene, each with its own style
        r = await tts38multi({model, voice, items: lines.map((l) => ({text: l.text, style: [dir.persona, l.style].filter(Boolean).join(' Now: ')}))});
      } else {
        const text = lines.map((l) => `[${l.style}] ${l.text.replace(/<([^>]+)>/g, '[$1]')}`).join(' ');
        r = await tts25({model, voice, text, direction: dir.persona ? `${dir.persona} Perform the bracketed directions, never read them aloud:` : undefined});
      }
      const src = path.join(tmp, `g${g}-a${attempt}.${r.format === 'wav' ? 'wav' : 'pcm'}`);
      fs.writeFileSync(src, r.buf);
      const wav = path.join(tmp, `g${g}-a${attempt}-n.wav`);
      normalise(src, wav, tempo);
      const [res] = alignBatch([{audio: wav, text: script, offset: 0}], tmp);
      const n = script.split(' ').length;
      const extra = Math.max(0, res.heard.split(/\s+/).filter(Boolean).length - (n - res.missed));
      const bad = res.missed / n + extra / n;
      console.log(`[voice] group ${g + 1}/${groups.length} try ${attempt}: ${dur(wav).toFixed(1)}s, missed ${res.missed}/${n}, extra ${extra}`);
      if (!best || bad < best.bad) best = {wav, res, bad};
    }
    files.push(best.wav);
    jobs.push({audio: best.wav, text: script, offset});
    offset += dur(best.wav);
  }
  concat(files, outWav, tmp);
  const res = alignBatch(jobs, tmp); // final pass gives absolute times
  return res.flatMap((r) => r.words);
}

async function tts38multi({model, voice, items}) {
  if (items.length === 1) return tts38({model, voice, text: items[0].text, style: items[0].style});
  const key = process.env.GEMINI_API_KEY;
  for (let a = 1; ; a++) {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {'x-goog-api-key': key, 'content-type': 'application/json'},
      body: JSON.stringify({
        model,
        input: [{type: 'user_input', content: items.map((it) => ({type: 'text', text: it.text, annotations: [{type: 'speech_metadata', style: it.style}]}))}],
        response_format: {type: 'audio'},
        generation_config: {speech_config: [{voice}]},
      }),
    });
    if (res.ok) {
      const j = await res.json();
      const blocks = (j.steps ?? []).flatMap((s) => s.content ?? []).filter((c) => typeof c.data === 'string');
      if (!blocks.length) throw new Error('no audio in Gemini response');
      return {buf: Buffer.from(blocks[blocks.length - 1].data, 'base64'), format: 'wav'};
    }
    if (a < 4 && (res.status === 429 || res.status >= 500)) {
      console.warn(`[gemini] ${res.status}, retrying`);
      await new Promise((r) => setTimeout(r, 5000 * a * a));
      continue;
    }
    throw new Error(`Gemini TTS ${res.status}: ${(await res.text()).slice(0, 400)}`);
  }
}

/** Local Kokoro (open source). One line per scene; delivery shaped by speed only. */
export async function kokoro(id, scenes, outWav, tmp, {voice = 'am_michael', speed = 1} = {}) {
  const dir = directions(id);
  fs.mkdirSync(tmp, {recursive: true});
  const items = scenes.map((s, i) => ({
    text: lineOf(s, dir).text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
    speed: +(deliveryOf(s).speed * speed).toFixed(3),
    out: path.join(tmp, `s${i}.wav`),
  }));
  const jf = path.join(tmp, 'kokoro.json');
  fs.writeFileSync(jf, JSON.stringify({voice, items}));
  execFileSync('python3', [path.join(ROOT, 'scripts', 'tts_kokoro.py'), jf], {stdio: ['ignore', 'inherit', 'inherit']});
  const files = [];
  const jobs = [];
  let offset = 0;
  items.forEach((it, i) => {
    const wav = path.join(tmp, `s${i}-n.wav`);
    normalise(it.out, wav);
    files.push(wav);
    jobs.push({audio: wav, text: tokens(scenes[i].narration).join(' '), offset});
    offset += dur(wav);
  });
  concat(files, outWav, tmp);
  return alignBatch(jobs, tmp).flatMap((r) => r.words);
}
