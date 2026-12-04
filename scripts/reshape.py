#!/usr/bin/env python3
"""Re-perform single narration lines after TTS: pitch contour, pace and level, without new TTS calls.

usage: reshape.py voice-raw.wav words-raw.json edits.json out.wav out-words.json

edits.json: [{"from": 95, "to": 97,            # word indices (inclusive) in words-raw.json
              "pitch": [1.0, 0.85],            # F0 multiplier, linearly interpolated across the span
                                               # (any number of points; 0.89 = -2 semitones, 1.12 = +2)
              "tempo": 0.9,                    # <1 = slower (duration / tempo)
              "gainDb": -3}]                   # level change, faded in/out over 20 ms
Uses WORLD (pyworld) analysis/resynthesis on the edited span only; the rest of the take is untouched.
Word timestamps after an edited span shift by the change in its length. Needs: pip install pyworld soundfile numpy
"""
import json, sys
import numpy as np
import pyworld as pw
import soundfile as sf

PAD = 0.03  # s of context around the span
XF = 0.02   # s crossfade


def reperform(seg, sr, pitch, tempo):
    x = seg.astype(np.float64)
    f0, t = pw.harvest(x, sr, frame_period=5.0)
    sp = pw.cheaptrick(x, f0, t, sr)
    ap = pw.d4c(x, f0, t, sr)
    n = len(f0)
    curve = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(pitch)), pitch)
    f0 = f0 * curve
    m = max(2, int(round(n / tempo)))
    src = np.linspace(0, n - 1, m)
    idx = np.clip(np.round(src).astype(int), 0, n - 1)
    f0n = np.interp(src, np.arange(n), f0)
    f0n[f0[idx] == 0] = 0  # keep unvoiced frames unvoiced
    sp_n = sp[idx]
    ap_n = ap[idx]
    y = pw.synthesize(np.ascontiguousarray(f0n), np.ascontiguousarray(sp_n), np.ascontiguousarray(ap_n), sr, frame_period=5.0)
    return y.astype(np.float32)


def main():
    src, words_in, edits_in, out_wav, words_out = sys.argv[1:6]
    x, sr = sf.read(src, dtype='float32')
    if x.ndim > 1:
        x = x.mean(axis=1)
    words = json.load(open(words_in))
    edits = sorted(json.load(open(edits_in)), key=lambda e: e['from'])
    out, cursor, shift = [], 0, 0.0
    times = [[w['start'], w['end']] for w in words]
    for e in edits:
        a = max(cursor, int((words[e['from']]['start'] - PAD) * sr))
        b = min(len(x), int((words[e['to']]['end'] + PAD) * sr))
        seg = x[a:b]
        y = reperform(seg, sr, e.get('pitch', [1.0]), e.get('tempo', 1.0))
        y *= 10 ** (e.get('gainDb', 0) / 20)
        # match the edges to the original to avoid clicks
        f = int(XF * sr)
        r = np.linspace(0, 1, f, dtype=np.float32)
        y[:f] = seg[:f] * (1 - r) + y[:f] * r if len(y) > f and len(seg) > f else y[:f]
        y[-f:] = y[-f:] * (1 - r) + seg[-f:] * r if len(y) > f and len(seg) > f else y[-f:]
        out.append(x[cursor:a])
        out.append(y)
        ratio = len(y) / max(1, len(seg))
        a_s, b_s, d = a / sr, b / sr, (len(y) - len(seg)) / sr
        for i, (s0, e0) in enumerate(times):
            ws, we = words[i]['start'], words[i]['end']
            if e['from'] <= i <= e['to']:
                times[i] = [a_s + (ws - a_s) * ratio + shift, a_s + (we - a_s) * ratio + shift]
            elif ws >= b_s:
                times[i] = [s0 + d, e0 + d]
        cursor = b
        shift += d
        print(f"[reshape] words {e['from']}-{e['to']}: {len(seg)/sr:.2f}s -> {len(y)/sr:.2f}s, pitch {e.get('pitch')}, gain {e.get('gainDb', 0)} dB")
    out.append(x[cursor:])
    y = np.concatenate(out)
    peak = np.max(np.abs(y))
    if peak > 0.99:
        y *= 0.99 / peak
    sf.write(out_wav, y, sr, subtype='PCM_16')
    json.dump([{**w, 'start': round(t[0], 3), 'end': round(t[1], 3)} for w, t in zip(words, times)], open(words_out, 'w'), indent=1)


if __name__ == '__main__':
    main()
