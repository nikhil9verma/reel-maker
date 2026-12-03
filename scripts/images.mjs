#!/usr/bin/env node
/**
 * Background plates with OpenAI image generation.
 * For every scene with background.kind = "image" and a prompt, writes
 * public/reels/<id>/bg-<sceneId>.png (skips files that already exist; --force to redo).
 *
 * Characters are NOT generated here: they are code-drawn "pawns" so they stay identical
 * from shot to shot. Generated plates are environments only, in the brand style.
 *
 * usage: node scripts/images.mjs <reelId> [--force] [--quality high|medium|low]
 */
import fs from 'node:fs';
import path from 'node:path';
import {args, loadEnv, publicDir, readJson, redact, reelDir} from './lib.mjs';

loadEnv();

export const STYLE =
  'Flat 2D cartoon background plate for a vertical 9:16 animated history short. ' +
  'Clean flat colour fills with thick deep-navy (#1E2340) ink outlines, one soft shadow tone, ' +
  'warm parchment-and-teal palette, subtle paper grain texture, storybook clarity, simple shapes, readable on a phone. ' +
  'Environment only: absolutely no people, no characters, no animals in the foreground, no text, no letters, no logos, no watermark, no frame. ' +
  'Keep the middle third and lower-middle of the image open and uncluttered (characters will be composited there); ' +
  'put detail toward the edges and the far background. Scene: ';

async function generate(prompt, out, quality) {
  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'content-type': 'application/json'},
    body: JSON.stringify({model: process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2', prompt: STYLE + prompt, size: '1024x1536', quality, n: 1}),
  });
  const j = await res.json();
  if (!res.ok) throw new Error(`OpenAI images ${res.status}: ${redact(JSON.stringify(j.error ?? j))}`);
  fs.writeFileSync(out, Buffer.from(j.data[0].b64_json, 'base64'));
}

async function main() {
  const a = args();
  const id = a._[0];
  if (!id) throw new Error('usage: images.mjs <reelId> [--force]');
  if (!process.env.OPENAI_API_KEY) throw new Error('OPENAI_API_KEY missing (put it in .env)');
  const sb = readJson(path.join(reelDir(id), 'storyboard.json'));
  const dir = publicDir(id);
  fs.mkdirSync(dir, {recursive: true});
  const jobs = sb.scenes.filter((s) => s.background?.kind === 'image' && s.background.prompt && !s.background.src);
  await Promise.all(
    jobs.map(async (s) => {
      const out = path.join(dir, `bg-${s.id}.png`);
      if (fs.existsSync(out) && !a.force) return console.log(`[images] ${s.id}: exists`);
      const t0 = Date.now();
      await generate(s.background.prompt, out, a.quality ?? 'medium');
      console.log(`[images] ${s.id}: ${path.relative(process.cwd(), out)} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    }),
  );
}

main().catch((e) => {
  console.error(redact(e.stack || e));
  process.exit(1);
});
