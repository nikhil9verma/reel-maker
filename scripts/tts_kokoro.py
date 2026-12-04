#!/usr/bin/env python3
"""Local open-source TTS: Kokoro-82M (Apache-2.0) via sherpa-onnx, CPU only, no API, no limits.

usage: tts_kokoro.py jobs.json
  jobs.json: {"voice": "am_michael", "items": [{"text": "...", "speed": 1.0, "out": "/path/x.wav"}, ...]}
Model is fetched from the sherpa-onnx GitHub releases on first use (~350 MB) into ~/.cache/tts.
Kokoro has no emotion control: delivery is shaped only by speed per line (and gain/pauses later).
"""
import json, os, re, sys, tarfile, urllib.request
import numpy as np

D = os.path.expanduser('~/.cache/tts/kokoro-multi-lang-v1_0')
URL = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_0.tar.bz2'
# Kokoro v1.0 speaker order (ids 0..52)
NAMES = ('af_alloy af_aoede af_bella af_heart af_jessica af_kore af_nicole af_nova af_river af_sarah af_sky '
         'am_adam am_echo am_eric am_fenrir am_liam am_michael am_onyx am_puck am_santa '
         'bf_alice bf_emma bf_isabella bf_lily bm_daniel bm_fable bm_george bm_lewis '
         'ef_dora em_alex ff_siwis hf_alpha hf_beta hm_omega hm_psi if_sara im_nicola '
         'jf_alpha jf_gongitsune jf_nezumi jf_tebukuro jm_kumo pf_dora pm_alex pm_santa '
         'zf_xiaobei zf_xiaoni zf_xiaoxiao zf_xiaoyi zm_yunjian zm_yunxi zm_yunxia zm_yunyang').split()


def model(lexicon):
    if not os.path.exists(os.path.join(D, 'model.onnx')):
        os.makedirs(os.path.dirname(D), exist_ok=True)
        tb = D + '.tar.bz2'
        urllib.request.urlretrieve(URL, tb)
        with tarfile.open(tb) as t:
            t.extractall(os.path.dirname(D))
        os.remove(tb)
    import sherpa_onnx
    cfg = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
        kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
            model=f'{D}/model.onnx', voices=f'{D}/voices.bin', tokens=f'{D}/tokens.txt',
            data_dir=f'{D}/espeak-ng-data', dict_dir=f'{D}/dict', lexicon=lexicon),
        num_threads=4))
    return sherpa_onnx.OfflineTts(cfg)


# Names the lexicon doesn't know (Indian pronunciations), in Kokoro phoneme tokens
EXTRA = {
    'thumba': 't ˈ u m b ə', 'sarabhai': 's ə ɹ ˈ ɑ b I', 'vikram': 'v ˈ ɪ k ɹ ə m',
    'kalam': 'k ə l ˈ ɑ m', 'abdul': 'ˈ ɑ b d ʊ l', 'sivan': 's ˈ ɪ v ə n', 'chandrayaan': 'ʧ ˌ ʌ n d ɹ ə j ˈ ɑ n', 'isro': 'ˈ ɪ s ɹ O',
}
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split()
ORD = {'1st': 'first', '2nd': 'second', '3rd': 'third', '21st': 'twenty first', '22nd': 'twenty second', '23rd': 'twenty third'}


def two(n):
    return ONES[n] if n < 20 else TENS[n // 10] + ('' if n % 10 == 0 else ' ' + ONES[n % 10])


def say_numbers(text):
    def year(m):
        n = int(m.group(0))
        if 2000 <= n < 2010:
            return 'two thousand' + ('' if n == 2000 else ' ' + ONES[n % 10])
        if 1100 <= n <= 2099:
            return two(n // 100) + ' ' + (two(n % 100) if n % 100 >= 10 else ('hundred' if n % 100 == 0 else 'oh ' + ONES[n % 10]))
        return ' '.join(ONES[int(c)] for c in m.group(0))
    text = re.sub(r'\b(\d+(st|nd|rd|th))\b', lambda m: ORD.get(m.group(1), m.group(1)), text)
    text = re.sub(r'\b\d{4}\b', year, text)
    return re.sub(r'\b\d{1,2}\b', lambda m: two(int(m.group(0))), text)


def build_lexicon(texts, out):
    base = {}
    for line in open(f'{D}/lexicon-us-en.txt', encoding='utf-8'):
        k, _, v = line.rstrip('\n').partition(' ')
        base.setdefault(k, v)
    base.update(EXTRA)
    extra = {}

    def plural(ph):
        last = ph.split()[-1]
        return ph + (' ɪ z' if last in ('s', 'z', 'ʃ', 'ʒ', 'ʧ', 'ʤ') else ' s' if last in ('p', 't', 'k', 'f', 'θ') else ' z')

    for t in texts:
        for w in re.findall(r"[A-Za-z']+", t):
            lw = w.lower().strip("'")
            if not lw or lw in base or lw in extra:
                continue
            for suf, fn in (("'s", plural), ('s', plural), ('es', plural), ('ed', lambda ph: ph + ' d'), ('ing', lambda ph: ph + ' ɪ ŋ')):
                stem = lw[: -len(suf)] if lw.endswith(suf) else None
                for st in ((stem, stem + 'e') if stem else ()):
                    if st in base:
                        extra[lw] = fn(base[st])
                        break
                if lw in extra:
                    break
            else:
                print(f'[kokoro] no pronunciation for "{w}" (it will be skipped)', file=sys.stderr)
    with open(out, 'w', encoding='utf-8') as f:
        for k, v in {**EXTRA, **extra}.items():
            f.write(f'{k} {v}\n')
    return f'{out},{D}/lexicon-us-en.txt,{D}/lexicon-zh.txt'


def clean(text):
    return re.sub(r'["“”]', '', say_numbers(text)).replace('-', ' ').replace('...', '…')


def main():
    import soundfile as sf
    jobs = json.load(open(sys.argv[1]))
    for it in jobs['items']:
        it['text'] = clean(it['text'])
    lex = build_lexicon([it['text'] for it in jobs['items']], sys.argv[1] + '.lexicon.txt')
    tts = model(lex)
    sid = NAMES.index(jobs.get('voice', 'am_michael'))
    for it in jobs['items']:
        a = tts.generate(it['text'], sid=sid, speed=float(it.get('speed', 1.0)))
        sf.write(it['out'], np.asarray(a.samples, dtype=np.float32), a.sample_rate, subtype='PCM_16')
        print(f"[kokoro] {len(a.samples) / a.sample_rate:5.2f}s  {it['text'][:60]}", file=sys.stderr)


if __name__ == '__main__':
    main()
