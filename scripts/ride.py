"""Ride levels per sentence and trim silences of one continuous TTS take (no pitch or tempo processing).
usage: ride.py in.wav words.json silences.txt out.wav out-words.json  (silences.txt: ffmpeg silencedetect -45 dB, "start end" per line)"""
import json, sys, numpy as np, soundfile as sf
src, wj, silf, out, outw = sys.argv[1:6]
x, sr = sf.read(src); x = x.astype(np.float64)
W = json.load(open(wj)); W = W['words'] if isinstance(W, dict) else W
# ---- 1. gain ride: keep ~45% of each sentence's deviation from the target level
grp, cur = [], []
for t in W:
    cur.append(t)
    if t['text'][-1] in '.!?:': grp.append(cur); cur = []
if cur: grp.append(cur)
import os
QUIET = tuple(os.environ.get('RIDE_QUIET', 'men,villagers,fighting.,rifle.,sword.,years...,over.').split(','))  # weighty lines sit ~2 dB under (RIDE_QUIET=word,word)
env_pts = []
for g in grp:
    s, e = g[0]['start'], g[-1]['end']
    seg = x[int(s*sr):int(e*sr)]
    r = 20*np.log10(np.sqrt(np.mean(seg**2)) + 1e-9)
    T = -28.0 if any(t['text'] in QUIET for t in g) else -26.0
    gain = float(np.clip(0.55*(T - r), -8, 9))
    env_pts.append((s, e, gain))
gdb = np.zeros(len(x))
for i, (s, e, g) in enumerate(env_pts):
    a = int(s*sr) if i == 0 else int(((env_pts[i-1][1] + s)/2)*sr)
    gdb[a:] = g
# smooth steps with 120 ms ramps (they fall in the gaps between sentences)
k = int(0.12*sr); ker = np.ones(k)/k
gdb = np.convolve(np.pad(gdb, (k//2, k-k//2-1), mode='edge'), ker, mode='valid')
y = x * 10**(gdb/20)
# ---- 2. trim silences (cut from the middle, 25 ms crossfade), keep >= 0.3 s
sil = [tuple(map(float, l.split())) for l in open(silf) if l.strip()]
keep_long = {4.171: 0.55}  # pause after "World War Two" before "The year"
cuts = []
for s, e in sil:
    d = e - s
    target = keep_long.get(round(s, 3), max(0.3, d - 0.14))
    if d - target > 0.03:
        mid = (s + e)/2; rem = d - target
        cuts.append((mid - rem/2, mid + rem/2))
xf = int(0.025*sr); pieces = []; pos = 0
for a, b in cuts:
    pieces.append(y[pos:int(a*sr)]); pos = int(b*sr)
pieces.append(y[pos:])
outa = pieces[0]
for p in pieces[1:]:
    fade = np.linspace(0, 1, xf)
    outa = np.concatenate([outa[:-xf], outa[-xf:]*(1-fade) + p[:xf]*fade, p[xf:]])
sf.write(out, outa.astype(np.float32), sr, subtype='PCM_24')
def shift(t):
    sh = 0.0
    for a, b in cuts:
        if t >= b: sh += (b - a) + 0.025
        elif t > a: sh += (t - a)
    return round(t - sh, 3)
nw = [{**t, 'start': shift(t['start']), 'end': shift(t['end'])} for t in W]
json.dump(nw, open(outw, 'w'), indent=1)
print(f'cuts {len(cuts)}, removed {sum(b-a for a,b in cuts):.2f}s, length {len(outa)/sr:.2f}s')
for s, e, g in env_pts: print(f'{s:6.2f} {g:+.1f} dB')
