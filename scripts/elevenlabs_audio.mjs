#!/usr/bin/env node
/**
 * Generate extra SFX and music with ElevenLabs (sound-effects and music APIs) from
 * audio-library/elevenlabs-manifest.json, and log every file in audio-library/LICENSES.md.
 * Files land in audio-library/sfx/elevenlabs/ and audio-library/music/elevenlabs/ and are
 * picked up by name by the mixer (in-house synth files with the same name win; rename to prefer these).
 *
 * usage: node scripts/elevenlabs_audio.mjs [--only name,name] [--force]
 */
import fs from 'node:fs';
import path from 'node:path';
import {args, loadEnv, readJson, redact, ROOT} from './lib.mjs';

loadEnv();
const a = args();
const only = new Set(String(a.only ?? '').split(',').filter(Boolean));
const manifest = readJson(path.join(ROOT, 'audio-library', 'elevenlabs-manifest.json'));
const log = path.join(ROOT, 'audio-library', 'LICENSES.md');

async function call(endpoint, body) {
  const res = await fetch(`https://api.elevenlabs.io${endpoint}`, {
    method: 'POST',
    headers: {'xi-api-key': process.env.ELEVENLABS_API_KEY ?? '', 'content-type': 'application/json'},
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${endpoint} ${res.status}: ${redact(await res.text())}`);
  return Buffer.from(await res.arrayBuffer());
}

for (const item of manifest) {
  if (only.size && !only.has(item.name)) continue;
  const dir = path.join(ROOT, 'audio-library', item.dir ?? item.kind, 'elevenlabs');
  fs.mkdirSync(dir, {recursive: true});
  const out = path.join(dir, `${item.name}.mp3`);
  if (fs.existsSync(out) && !a.force) continue;
  try {
    const buf =
      item.kind === 'music'
        ? await call('/v1/music', {prompt: item.prompt, music_length_ms: Math.round(item.seconds * 1000), force_instrumental: true})
        : await call('/v1/sound-generation', {text: item.prompt, duration_seconds: item.seconds, prompt_influence: 0.5});
    fs.writeFileSync(out, buf);
    const rel = path.relative(path.join(ROOT, 'audio-library'), out);
    fs.appendFileSync(log, `| \`${rel}\` | ElevenLabs ${item.kind === 'music' ? 'Music' : 'Sound Effects'} API, prompt: "${item.prompt}" | Generated ${new Date().toISOString().slice(0, 10)} on our ElevenLabs account (${process.env.ELEVENLABS_PLAN || "free"} plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
`);
    console.log(`[elevenlabs] ${item.kind}/${item.name} ok`);
  } catch (e) {
    console.error(`[elevenlabs] ${item.name}: ${e.message}`);
  }
}
