"""Tighten the pauses of ONE continuous TTS take and even out sentence loudness. No pitch or tempo processing.

usage: gemtrim.py in.wav words.json out.wav out-words.json [--sentence 0.42] [--comma 0.24] [--ellipsis 0.6] [--quiet word,word] [--hold word=secs,...]

Pauses are found with ffmpeg silencedetect (-42 dB, >= 0.18 s). Each one is shortened to a target that depends
on the word before it (sentence end, comma, "..."), by cutting from its middle with a 30 ms equal-power crossfade,
so breaths at the edges stay. --hold forces a pause after a specific word (e.g. a beat before a reveal).
Loudness: each sentence keeps ~45% of its deviation from the target level (quiet words' sentences sit 2 dB under).
"""
import argparse, json, re, subprocess, numpy as np, soundfile as sf
ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('wj'); ap.add_argument('out'); ap.add_argument('outw')
ap.add_argument('--sentence', type=float, default=0.42)
ap.add_argument('--comma', type=float, default=0.24)
ap.add_argument('--ellipsis', type=float, default=0.6)
ap.add_argument('--other', type=float, default=0.16)
ap.add_argument('--quiet', default='')
ap.add_argument('--hold', default='')
ap.add_argument('--keep', type=float, default=0.45, help='share of each sentence level deviation kept')
a = ap.parse_args()
x, sr = sf.read(a.src); x = x.astype(np.float64)
if x.ndim > 1: x = x.mean(1)
W = json.load(open(a.wj)); W = W['words'] if isinstance(W, dict) else W
quiet = set(filter(None, a.quiet.split(',')))
hold = {k: float(v) for k, v in (h.split('=') for h in filter(None, a.hold.split(',')))}

# ---- level ride per sentence
grp, cur = [], []
for w in W:
    cur.append(w)
    if re.search(r'[.!?:]$', w['text']): grp.append(cur); cur = []
if cur: grp.append(cur)
pts = []
for g in grp:
    s, e = g[0]['start'], g[-1]['end']
    seg = x[int(s*sr):int(e*sr)]
    r = 20*np.log10(np.sqrt(np.mean(seg**2)) + 1e-9)
    T = -28.0 if any(w['text'] in quiet for w in g) else -26.0
    pts.append((s, e, float(np.clip((1 - a.keep)*(T - r), -8, 9))))
gdb = np.zeros(len(x))
for i, (s, e, g) in enumerate(pts):
    st = 0 if i == 0 else int(((pts[i-1][1] + s)/2)*sr)
    gdb[st:] = g
k = int(0.12*sr)
gdb = np.convolve(np.pad(gdb, (k//2, k-k//2-1), mode='edge'), np.ones(k)/k, mode='valid')
y = x * 10**(gdb/20)

# ---- silences
log = subprocess.run(['ffmpeg', '-i', a.src, '-af', 'silencedetect=n=-42dB:d=0.18', '-f', 'null', '-'], capture_output=True, text=True).stderr
ss = [float(v) for v in re.findall(r'silence_start: ([\d.]+)', log)]
se = [float(v) for v in re.findall(r'silence_end: ([\d.]+)', log)]
sil = [(s, e) for s, e in zip(ss, se) if s > 0.05]
cuts = []
for s, e in sil:
    prev = [w for w in W if w['end'] <= s + 0.2]
    if not prev: continue
    pw = prev[-1]['text']
    nxt = [w for w in W if w['start'] >= e - 0.25]
    if not nxt: continue  # trailing silence handled below
    if pw in hold: tgt = hold[pw]
    elif pw.endswith('...'): tgt = a.ellipsis
    elif re.search(r'[.!?]$', pw): tgt = a.sentence
    elif re.search(r'[,;:]$', pw): tgt = a.comma
    else: tgt = a.other
    d = e - s
    if d - tgt > 0.03:
        mid = (s + e)/2; rem = d - tgt
        cuts.append((mid - rem/2, mid + rem/2))
# trim lead/tail to 0.15 s
first, last = W[0]['start'], W[-1]['end']
if first > 0.2: cuts.insert(0, (0.0, first - 0.15))
tail_end = len(x)/sr
if tail_end - last > 0.5: cuts.append((last + 0.4, tail_end))
xf = int(0.015*sr)
out, pos = [], 0
fo, fi = np.cos(np.linspace(0, np.pi/2, xf))**2, np.sin(np.linspace(0, np.pi/2, xf))**2
for c0, c1 in cuts + [(len(y)/sr, len(y)/sr)]:
    seg = y[pos:int(c0*sr)].copy()
    if pos > 0 and len(seg) > xf: seg[:xf] *= fi
    if c0 < len(y)/sr and len(seg) > xf: seg[-xf:] *= fo
    out.append(seg); pos = int(c1*sr)
z = np.concatenate(out)
peak = np.max(np.abs(z))
if peak > 0.97: z *= 0.97/peak
sf.write(a.out, z, sr)
def shift(t):
    sh = 0.0
    for c0, c1 in cuts:
        if t >= c1: sh += (c1 - c0)
        elif t > c0: sh += t - c0
    return round(max(0, t - sh), 3)
NW = [{'text': w['text'], 'start': shift(w['start']), 'end': shift(w['end'])} for w in W]
json.dump(NW, open(a.outw, 'w'), indent=0)
print(f'[gemtrim] {len(x)/sr:.1f}s -> {len(z)/sr:.1f}s, {len(cuts)} cuts; sentence levels (dB): ' + ' '.join(f'{p[2]:+.1f}' for p in pts))
