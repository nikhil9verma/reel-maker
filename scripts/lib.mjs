import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {EnvHttpProxyAgent, setGlobalDispatcher} from 'undici';

// Respect HTTPS_PROXY (cloud containers, corporate networks) for fetch().
if (process.env.HTTPS_PROXY || process.env.https_proxy) setGlobalDispatcher(new EnvHttpProxyAgent());

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Load .env (gitignored) into process.env without printing anything. */
export function loadEnv() {
  const p = path.join(ROOT, '.env');
  if (!fs.existsSync(p)) return;
  for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

export const reelDir = (id) => path.join(ROOT, 'reels', id);
export const publicDir = (id) => path.join(ROOT, 'public', 'reels', id);
export const outDir = (id) => path.join(ROOT, 'out', id);

export const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
export const writeJson = (p, v) => {
  fs.mkdirSync(path.dirname(p), {recursive: true});
  fs.writeFileSync(p, JSON.stringify(v, null, 2) + '\n');
};

export const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}']/gu, '');

/** Narration as spoken: strip [beat] / [pause x] markers and stage directions in {braces}. */
export const spoken = (s) => s.replace(/\[(beat|pause[^\]]*)\]/gi, ' ').replace(/\{[^}]*\}/g, ' ').replace(/\s+/g, ' ').trim();
export const tokens = (s) => spoken(s).split(' ').filter((w) => norm(w).length > 0);

export function args(argv = process.argv.slice(2)) {
  const out = {_: []};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=');
      if (v !== undefined) out[k] = v;
      else if (argv[i + 1] && !argv[i + 1].startsWith('--')) out[k] = argv[++i];
      else out[k] = true;
    } else out._.push(a);
  }
  return out;
}

/** Redact anything that looks like a secret before it reaches a log. */
export const redact = (s) => String(s).replace(/(sk[-_][A-Za-z0-9_-]{8,}|AIza[A-Za-z0-9_-]{20,}|AQ\.[A-Za-z0-9_-]{20,}|[a-f0-9]{40,})/g, '[redacted]');
