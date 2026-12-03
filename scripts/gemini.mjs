/**
 * Google Gemini helpers: expressive TTS and an audio/video "ear" (critic).
 * Key: GEMINI_API_KEY in the gitignored .env (AI Studio key; "AQ." and "AIza" keys both work).
 *
 * TTS models
 *  gemini-3.8-flash-tts   Interactions API. text = verbatim transcript + inline vocal tags
 *                         (<short pause>, <long pause>, <breath>, <sigh>, <gasp>, <chuckle>, <whispers>...),
 *                         sustained acting direction in speech_metadata.style. Returns WAV 24 kHz mono.
 *  gemini-2.5-pro-preview-tts / gemini-2.5-flash-preview-tts
 *                         generateContent. Direction is written as a prompt before the transcript.
 *                         Returns raw PCM s16le 24 kHz mono.
 * Voices: GET /v1beta/voices (filters: languageCode, gender, ...). e.g. en-in-storyteller-7, algenib, charon.
 */
import fs from 'node:fs';
import {redact} from './lib.mjs';

const API = 'https://generativelanguage.googleapis.com/v1beta';

async function call(pathname, body, tries = 6) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY missing (put it in .env)');
  for (let a = 1; ; a++) {
    const res = await fetch(API + pathname, {method: body ? 'POST' : 'GET', headers: {'x-goog-api-key': key, 'content-type': 'application/json'}, body: body ? JSON.stringify(body) : undefined});
    if (res.ok) return res.json();
    const txt = redact(await res.text());
    if (a < tries && !txt.includes('limit: 0') && (res.status === 429 || res.status >= 500)) {
      const hinted = Number(txt.match(/retry in ([\d.]+)s/)?.[1] ?? 0);
      const wait = Math.max(hinted * 1000 + 1000, 4000 * a * a);
      console.warn(`[gemini] ${pathname} -> ${res.status}, retry in ${wait / 1000}s`);
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }
    throw new Error(`Gemini ${pathname} -> ${res.status}: ${txt.slice(0, 600)}`);
  }
}

function findAudio(o) {
  if (!o || typeof o !== 'object') return null;
  if (typeof o.data === 'string' && o.data.length > 1000) return o;
  for (const v of Object.values(o)) {
    const hit = findAudio(v);
    if (hit) return hit;
  }
  return null;
}

/** Gemini 3.8 TTS. Returns {buf, format:'wav'}. */
export async function tts38({text, style, voice, model = 'gemini-3.8-flash-tts'}) {
  const j = await call('/interactions', {
    model,
    input: [{type: 'user_input', content: [{type: 'text', text, ...(style ? {annotations: [{type: 'speech_metadata', style}]} : {})}]}],
    response_format: {type: 'audio'},
    generation_config: {speech_config: [{voice}]},
  });
  const a = findAudio(j.steps ?? j);
  if (!a) throw new Error(`no audio in Gemini response: ${JSON.stringify(j).slice(0, 300)}`);
  return {buf: Buffer.from(a.data, 'base64'), format: 'wav'};
}

/** Gemini 2.5 TTS (prompted). Returns {buf, format:'s16le'} (24 kHz mono). */
export async function tts25({text, direction, voice, model = 'gemini-2.5-pro-preview-tts'}) {
  const prompt = direction ? `${direction}\n\n${text}` : text;
  const j = await call(`/models/${model}:generateContent`, {
    contents: [{parts: [{text: prompt}]}],
    generationConfig: {responseModalities: ['AUDIO'], speechConfig: {voiceConfig: {prebuiltVoiceConfig: {voiceName: voice}}}},
  });
  const part = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!part) throw new Error(`no audio in Gemini response: ${JSON.stringify(j).slice(0, 300)}`);
  return {buf: Buffer.from(part.inlineData.data, 'base64'), format: 's16le'};
}

/**
 * Ask a Gemini model to listen to / watch media and answer. files: [{path, mime}] (inline, < ~19 MB each).
 * Returns the text answer.
 */
export async function listen({files, prompt, model, json = false}) {
  const parts = files.map((f) => ({inlineData: {mimeType: f.mime, data: fs.readFileSync(f.path).toString('base64')}}));
  parts.push({text: prompt});
  // free tier: busy models 503 often, so fall back down this list
  const models = model ? [model] : (process.env.GEMINI_CRITIC_MODEL || 'gemini-3.8-flash,gemini-3.7-flash,gemini-3.6-flash,gemini-3.5-flash,gemini-3.1-flash-lite').split(',');
  let err;
  for (const m of models) {
    try {
      const j = await call(`/models/${m}:generateContent`, {
        contents: [{parts}],
        generationConfig: {temperature: 0.4, ...(json ? {responseMimeType: 'application/json'} : {})},
      }, 4);
      return (j.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('');
    } catch (e) {
      err = e;
      console.warn(`[gemini] ${m} failed (${String(e.message).slice(0, 80)}), trying next model`);
    }
  }
  throw err;
}
