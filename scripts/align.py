#!/usr/bin/env python3
"""Word timestamps for a TTS clip that came without them (Gemini, Kokoro...).

usage: align.py audio.wav "the exact script text" out.json [--offset 0]

Runs NVIDIA Parakeet-TDT (sherpa-onnx, int8, CPU) to get token timestamps, then maps the
recognised words onto the script words with a sequence match. Script words the recogniser
missed get times interpolated between their matched neighbours, so every script word gets
a start/end (captions need all of them). Model is fetched from the sherpa-onnx GitHub
releases on first use (~480 MB) into ~/.cache/asr.

Needs: pip install sherpa-onnx soundfile numpy
"""
import difflib, json, os, re, subprocess, sys, tarfile, urllib.request
import numpy as np

ASR = os.path.expanduser('~/.cache/asr')
NAME = 'sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8'
URL = f'https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/{NAME}.tar.bz2'
SR = 16000
_rec = None


def model_dir():
    d = os.path.join(ASR, NAME)
    if not os.path.exists(os.path.join(d, 'tokens.txt')):
        os.makedirs(ASR, exist_ok=True)
        tb = os.path.join(ASR, NAME + '.tar.bz2')
        print(f'[align] downloading {NAME} ...', file=sys.stderr)
        urllib.request.urlretrieve(URL, tb)
        with tarfile.open(tb) as t:
            t.extractall(ASR)
        os.remove(tb)
    return d


def recognizer():
    global _rec
    if _rec is None:
        import sherpa_onnx
        d = model_dir()
        _rec = sherpa_onnx.OfflineRecognizer.from_transducer(
            encoder=os.path.join(d, 'encoder.int8.onnx'), decoder=os.path.join(d, 'decoder.int8.onnx'),
            joiner=os.path.join(d, 'joiner.int8.onnx'), tokens=os.path.join(d, 'tokens.txt'),
            model_type='nemo_transducer', num_threads=4)
    return _rec


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split()
ORDS = {'one': 'first', 'two': 'second', 'three': 'third', 'five': 'fifth', 'eight': 'eighth', 'nine': 'ninth', 'twelve': 'twelfth'}


def say(n):
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + ('' if n % 10 == 0 else ONES[n % 10])
    if 2000 <= n < 2010:
        return 'twothousand' + ('' if n == 2000 else ONES[n % 10])
    if 1100 <= n < 2100:
        return say(n // 100) + (say(n % 100) if n % 100 >= 10 else 'hundred' if n % 100 == 0 else 'oh' + ONES[n % 10])
    return str(n)


def norm(w):
    w = w.lower().replace('’', "'")
    w = re.sub(r"[^a-z0-9']", '', w).strip("'")
    m = re.fullmatch(r'(\d+)(st|nd|rd|th)?', w)
    if m:
        s = say(int(m.group(1)))
        if m.group(2):
            for k, v in ORDS.items():
                if s.endswith(k):
                    return s[: -len(k)] + v
            return s[:-1] + 'ieth' if s.endswith('y') else s + 'th'
        return s
    return re.sub(r'ise$', 'ize', w)


def asr_words(x):
    rec = recognizer()
    s = rec.create_stream()
    s.accept_waveform(SR, x)
    rec.decode_stream(s)
    r = s.result
    toks, ts = list(r.tokens), list(r.timestamps)
    words = []
    for i, (t, st) in enumerate(zip(toks, ts)):
        if t.startswith('▁') or t.startswith(' ') or not words:
            words.append({'text': t.lstrip('▁ '), 'start': st, 'end': st + 0.08})
        else:
            words[-1]['text'] += t
        words[-1]['end'] = (ts[i + 1] if i + 1 < len(ts) else st + 0.25)
    out = [w for w in words if norm(w['text'])]
    # a token timestamp marks its onset; trim each word end to the next onset and cap long tails
    for i, w in enumerate(out):
        nxt = out[i + 1]['start'] if i + 1 < len(out) else w['end']
        w['end'] = min(w['end'], nxt, w['start'] + 0.9)
    return out


def refine_ends(words, x):
    """Pull word ends back to where the energy drops, so pauses are measured correctly."""
    hop = int(0.01 * SR)
    env = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2) + 1e-12) for i in range(0, len(x), hop)])
    thr = max(1e-4, np.percentile(env, 95) * 0.06)
    for i, w in enumerate(words):
        a, b = int(w['start'] * 100), int(w['end'] * 100)
        nxt = int(words[i + 1]['start'] * 100) if i + 1 < len(words) else len(env)
        b = min(max(b, a + 5), len(env))
        # extend through trailing voiced frames (up to next word), then stop at first quiet frame
        k = b
        while k < nxt and k < len(env) and env[k] > thr:
            k += 1
        j = k
        while j > a + 5 and env[j - 1] <= thr:
            j -= 1
        w['end'] = round(j / 100, 3)
    return words


def align(audio, text, offset=0.0):
    x = load(audio)
    script = [w for w in text.split() if norm(w)]
    hyp = refine_ends(asr_words(x), x)
    sm = difflib.SequenceMatcher(a=[norm(w) for w in script], b=[norm(w['text']) for w in hyp], autojunk=False)
    times = [None] * len(script)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            h = hyp[blk.b + k]
            times[blk.a + k] = (h['start'], h['end'])
    # unmatched script words: spread across the gap between matched neighbours
    dur = len(x) / SR
    i = 0
    while i < len(times):
        if times[i] is not None:
            i += 1
            continue
        j = i
        while j < len(times) and times[j] is None:
            j += 1
        lo = times[i - 1][1] if i > 0 else (hyp[0]['start'] if hyp else 0.05)
        hi = times[j][0] if j < len(times) else (hyp[-1]['end'] if hyp else dur)
        if hi <= lo:
            hi = lo + 0.25 * (j - i)
        n = j - i
        weights = [max(1, len(norm(script[k]))) for k in range(i, j)]
        tot = sum(weights)
        t = lo
        for k in range(i, j):
            step = (hi - lo) * weights[k - i] / tot
            times[k] = (t, t + step * 0.92)
            t += step
        i = j
    missed = len(script) - sum(b.size for b in sm.get_matching_blocks())
    words = [{'text': w, 'start': round(s + offset, 3), 'end': round(e + offset, 3)} for w, (s, e) in zip(script, times)]
    return words, ' '.join(h['text'] for h in hyp), missed


if __name__ == '__main__':
    if sys.argv[1] == '--batch':
        # align.py --batch jobs.json out.json ; jobs = [{"audio", "text", "offset"}]
        jobs = json.load(open(sys.argv[2]))
        res = []
        for j in jobs:
            w, heard, missed = align(j['audio'], j['text'], j.get('offset', 0.0))
            res.append({'words': w, 'heard': heard, 'missed': missed})
            print(f'[align] {len(w)} words, {missed} not matched. heard: {heard[:90]}', file=sys.stderr)
        json.dump(res, open(sys.argv[3], 'w'), indent=1)
        sys.exit(0)
    audio, text, out = sys.argv[1:4]
    off = float(sys.argv[sys.argv.index('--offset') + 1]) if '--offset' in sys.argv else 0.0
    words, heard, missed = align(audio, text, off)
    json.dump({'words': words, 'heard': heard, 'missed': missed}, open(out, 'w'), indent=1)
    print(f'[align] {len(words)} words, {missed} not matched. heard: {heard}', file=sys.stderr)
