#!/usr/bin/env node
// Quick QA stills: node scripts/stills.mjs <props.json> <outdir> <frame,frame,...> (half-res JPEGs)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
const [,, propsFile, outdir, framesCsv] = process.argv;
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: process.cwd() + '/src/index.ts'});
const inputProps = JSON.parse(fs.readFileSync(propsFile, 'utf8'));
const composition = await selectComposition({serveUrl, id: 'Reel', inputProps, browserExecutable});
for (const f of framesCsv.split(',').map(Number)) {
  await renderStill({composition, serveUrl, output: `${outdir}/f${String(f).padStart(5, '0')}.jpg`, frame: f, inputProps, imageFormat: 'jpeg', scale: 0.5, browserExecutable});
}
console.log('done');
