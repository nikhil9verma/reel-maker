#!/usr/bin/env python3
"""Even out pace and level across a stitched narration before tighten.py.

usage: smooth.py voice.wav words.json plan.json out.wav out-words.json
plan.json: {"targetWpm": 172, "spans": [{"from": 0, "to": 4, "wpm": 165}, ...], "levelDb": -19.5, "levelRange": 1.5,
            "maxStretch": 1.25}
Every word span (from/to word index, inclusive, through the gap to the next span) is time-stretched with
rubberband (pitch kept) so its speaking rate moves to `wpm` (default targetWpm), clamped to 1/maxStretch..maxStretch,
and its speech level is pulled to within ±levelRange dB of levelDb. Spans not listed are left as they are.
"""
import json, subprocess, sys, tempfile, os
import numpy as np
import soundfile as sf

def stretch(seg, sr, tempo):
    if abs(tempo - 1) < 0.01:
        return seg
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, 'a.wav'), os.path.join(d, 'b.wav')
        sf.write(a, seg, sr, subtype='FLOAT')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-af', f'rubberband=tempo={tempo}:pitchq=quality:transients=smooth:formant=preserved', b], check=True)
        y, _ = sf.read(b, dtype='float32')
        return y

def main():
    src, words_in, plan_in, out_wav, words_out = sys.argv[1:6]
    x, sr = sf.read(src, dtype='float32')
    words = json.load(open(words_in))
    plan = json.load(open(plan_in))
    tgt, mx = plan.get('targetWpm', 172), plan.get('maxStretch', 1.25)
    spans = sorted(plan['spans'], key=lambda s: s['from'])
    out, times, pos = [], [None] * len(words), 0.0
    cursor = 0
    def emit(seg, w0, w1, a, ratio):
        nonlocal pos
        for i in range(w0, w1 + 1):
            times[i] = [pos + (words[i]['start'] - a) * ratio, pos + (words[i]['end'] - a) * ratio]
        out.append(seg)
        pos += len(seg) / sr
    # untouched audio before the first span
    first = int(words[spans[0]['from']]['start'] * sr)
    if spans[0]['from'] > 0:
        raise SystemExit('spans must start at word 0')
    out.append(x[:first]); pos = first / sr
    for k, s in enumerate(spans):
        a = words[s['from']]['start']
        b = words[spans[k + 1]['from']]['start'] if k + 1 < len(spans) else len(x) / sr
        seg = x[int(a * sr):int(b * sr)]
        ws = words[s['from']:s['to'] + 1]
        talk = sum(w['end'] - w['start'] for w in ws)
        rate = len(ws) / talk * 60 if talk > 0 else tgt
        tempo = float(np.clip(s.get('wpm', tgt) / rate, 1 / mx, mx))
        y = stretch(seg, sr, tempo)
        speech = np.concatenate([x[int(w['start'] * sr):int(w['end'] * sr)] for w in ws])
        lvl = 20 * np.log10(np.sqrt(np.mean(speech ** 2)) + 1e-9)
        want = np.clip(lvl, plan.get('levelDb', -19.5) - plan.get('levelRange', 1.5), plan.get('levelDb', -19.5) + plan.get('levelRange', 1.5))
        g = 10 ** ((want - lvl) / 20)
        y = y * g
        print(f"[smooth] words {s['from']}-{s['to']}: {rate:.0f} -> {rate*tempo:.0f} wpm (x{tempo:.2f}), level {lvl:.1f} -> {want:.1f} dB")
        emit(y.astype(np.float32), s['from'], s['to'], a, len(y) / max(1, len(seg)))
    # short crossfades at joins
    y = np.concatenate(out)
    pk = np.max(np.abs(y))
    if pk > 0.99: y *= 0.99 / pk
    sf.write(out_wav, y, sr, subtype='PCM_16')
    json.dump([{**w, 'start': round(t[0], 3), 'end': round(t[1], 3)} for w, t in zip(words, times)], open(words_out, 'w'), indent=1)

if __name__ == '__main__':
    main()
