#!/usr/bin/env python3
"""Tighten narration pauses for reels and insert deliberate silences.

usage: tighten.py raw_audio words_raw.json config.json out.wav words_out.json

- Gaps between words longer than the target are shortened (cut from the middle of the gap,
  with a 12 ms crossfade so there are no clicks). Targets: sentence end, comma, other.
- Deliberate silences (scene pauseAfter, [beat]) are inserted after given word indices.
- Scaled pause targets are capped at cfg maxPause (default 0.8 s).
- Optional per-word gainDb (scene delivery) shifts the voice level, applied per word chunk.
- Leading silence is trimmed to 60 ms. Output: 48 kHz mono 16-bit WAV, word times updated.
"""
import json, subprocess, sys
import numpy as np

SR = 48000

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0

def save(path, x):
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', path], input=pcm, check=True)

def main():
    src, words_in, cfg_path, out_wav, words_out = sys.argv[1:6]
    x = load(src)
    peak = float(np.max(np.abs(x))) or 1.0
    words = json.load(open(words_in))
    cfg = json.load(open(cfg_path))
    inserts = {i['afterWord']: i['seconds'] for i in cfg.get('inserts', [])}
    fade = int(0.012 * SR)

    segs = []  # list of numpy arrays
    new_words = []
    cursor = 0  # sample position in source
    out_len = 0
    lead = int(0.06 * SR)
    first = int(words[0]['start'] * SR) if words else 0
    cursor = max(0, first - lead)

    removed_total = 0.0
    for i, w in enumerate(words):
        s = int(w['start'] * SR)
        e = int(w['end'] * SR)
        # audio from cursor up to the end of this word
        chunk = x[cursor:e]
        gains = cfg.get('gainDb') or []
        g = gains[i] if i < len(gains) else 0
        if g:
            chunk = chunk * np.float32(10 ** (g / 20))
        if segs and len(chunk) > fade and len(segs[-1]) > fade:
            # crossfade with previous segment tail
            tail = segs[-1][-fade:]
            ramp = np.linspace(0, 1, fade, dtype=np.float32)
            chunk = chunk.copy()
            chunk[:fade] = tail * (1 - ramp) + chunk[:fade] * ramp
            segs[-1] = segs[-1][:-fade]
            out_len -= fade
        word_start_out = out_len + (s - cursor) / 1.0
        segs.append(chunk)
        out_len += len(chunk)
        new_words.append({'text': w['text'], 'start': round(word_start_out / SR, 3), 'end': round(out_len / SR, 3)})
        cursor = e
        if i + 1 < len(words):
            nxt = int(words[i + 1]['start'] * SR)
            gap = (nxt - e) / SR
            t = w['text']
            target = cfg['sentenceGap'] if t[-1:] in '.!?' else cfg['commaGap'] if t[-1:] in ',;:—' else cfg['maxGap']
            scales = cfg.get('gapScale') or []
            target *= scales[i] if i < len(scales) else 1
            target = min(target, cfg.get('maxPause', 0.8))
            if gap > target:
                # ASR word ends/starts can be early/late (numbers, trailing consonants): trust the audio.
                # Extend the kept region over any speech energy that continues past e or starts before nxt.
                fr = int(0.01 * SR)
                thr = 10 ** (-38 / 20) * peak
                e2 = e
                while e2 + fr <= nxt and np.sqrt(np.mean(x[e2:e2 + fr] ** 2)) > thr:
                    e2 += fr
                n2 = nxt
                while n2 - fr >= e2 and np.sqrt(np.mean(x[n2 - fr:n2] ** 2)) > thr:
                    n2 -= fr
                if e2 > e:
                    segs.append(x[e:e2])
                    out_len += e2 - e
                    e = e2
                gap2 = (n2 - e) / SR
                if gap2 > target:
                    keep = int(target * SR)
                    half = keep // 2
                    segs.append(x[e:e + half])
                    out_len += half
                    cursor = n2 - (keep - half)
                    removed_total += gap2 - target
                else:
                    cursor = e
        if i in inserts:
            # finish the natural gap first (up to 0.15 s of room tone), then add digital silence
            add = int(inserts[i] * SR)
            segs.append(np.zeros(add, dtype=np.float32))
            out_len += add
    # tail
    tail = x[cursor:cursor + int(0.25 * SR)]
    segs.append(tail)
    y = np.concatenate(segs) if segs else x
    save(out_wav, y)
    json.dump(new_words, open(words_out, 'w'), indent=1)
    print(f"[tighten] {len(words)} words, removed {removed_total:.2f} s of pauses, inserted {sum(inserts.values()):.2f} s, final {len(y)/SR:.2f} s")

if __name__ == '__main__':
    main()
