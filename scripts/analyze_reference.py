#!/usr/bin/env python3
"""Measure how a reel is narrated and mixed: pace, pauses, pitch, loudness, music bed, SFX hits, cuts.

Use it on reference reels (to learn technique) and on our own renders (QA against
editing-style.md section 13).

usage: python3 scripts/analyze_reference.py <video.mp4> [--lang en|hi|auto] [--out dir] [--no-transcript]

Needs: ffmpeg, pip install sherpa-onnx librosa soundfile numpy
Speech models are fetched from the sherpa-onnx GitHub releases (Hugging Face is blocked in our
cloud sandbox) into .cache/asr/: silero VAD, Whisper small.en for English, Whisper turbo for
other languages (about 560 MB, only downloaded when needed).

Output (in --out, default .cache/analysis/<video name>/):
  analysis.json   phrases with times, text, pitch, loudness; pauses with bed level; scene cuts
  transcript.txt  ~18 s windows of transcript (better text than the per-phrase decode)
  summary.md      the headline numbers and an 8 s timeline (phrase length, pauses, pitch, loudness, bed)
"""
import argparse, json, os, subprocess, sys, tarfile, urllib.request
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASR = os.path.join(ROOT, '.cache', 'asr')
REL = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/'


def fetch(name):
    os.makedirs(ASR, exist_ok=True)
    if name == 'vad':
        p = os.path.join(ASR, 'silero_vad.onnx')
        if not os.path.exists(p):
            urllib.request.urlretrieve(REL + 'silero_vad.onnx', p)
        return p
    d = os.path.join(ASR, f'sherpa-onnx-whisper-{name}')
    if not os.path.isdir(d):
        tb = d + '.tar.bz2'
        print(f'[analyze] downloading whisper {name} ...', flush=True)
        urllib.request.urlretrieve(REL + f'sherpa-onnx-whisper-{name}.tar.bz2', tb)
        with tarfile.open(tb) as t:
            t.extractall(ASR, filter='data')
        os.remove(tb)
    return d


def wav(src, sr, out):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', str(sr), out], check=True)


def db(y):
    return float(20 * np.log10(np.sqrt(np.mean(np.square(y))) + 1e-9)) if len(y) else -120.0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video')
    ap.add_argument('--lang', default='en')
    ap.add_argument('--out')
    ap.add_argument('--no-transcript', action='store_true')
    a = ap.parse_args()
    import soundfile as sf, librosa, sherpa_onnx

    name = os.path.splitext(os.path.basename(a.video))[0][:60]
    out = a.out or os.path.join(ROOT, '.cache', 'analysis', name)
    os.makedirs(out, exist_ok=True)
    w16, w44 = os.path.join(out, 'a16.wav'), os.path.join(out, 'a44.wav')
    wav(a.video, 16000, w16)
    wav(a.video, 44100, w44)
    x16, sr = sf.read(w16, dtype='float32')
    x44, sr44 = sf.read(w44, dtype='float32')

    # 1. phrases (voice activity)
    vc = sherpa_onnx.VadModelConfig()
    vc.silero_vad.model = fetch('vad')
    vc.silero_vad.min_silence_duration = 0.12
    vc.silero_vad.min_speech_duration = 0.15
    vc.silero_vad.threshold = 0.45
    vc.sample_rate = sr
    vad = sherpa_onnx.VoiceActivityDetector(vc, buffer_size_in_seconds=max(60, len(x16) / sr + 10))
    for i in range(0, len(x16), 512):
        vad.accept_waveform(x16[i:i + 512])
    vad.flush()
    segs = []
    while not vad.empty():
        s = vad.front
        segs.append((s.start / sr, (s.start + len(s.samples)) / sr))
        vad.pop()

    # 2. per-phrase pitch and loudness
    phrases = []
    for t0, t1 in segs:
        y = x44[int(t0 * sr44):int(t1 * sr44)]
        f0, _, _ = librosa.pyin(y, fmin=70, fmax=400, sr=sr44, frame_length=2048)
        f0 = f0[~np.isnan(f0)]
        phrases.append({'t0': round(t0, 2), 't1': round(t1, 2), 'dur': round(t1 - t0, 2),
                        'f0': round(float(np.median(f0)), 1) if len(f0) else None,
                        'f0Range': round(float(np.percentile(f0, 90) - np.percentile(f0, 10)), 1) if len(f0) > 5 else None,
                        'db': round(db(y), 1)})
    # 3. pauses and what plays in them (music bed / SFX)
    pauses, prev = [], 0.0
    for t0, t1 in segs:
        if prev > 0 and t0 - prev > 0.05:
            pauses.append({'t0': round(prev, 2), 'dur': round(t0 - prev, 2), 'db': round(db(x44[int(prev * sr44):int(t0 * sr44)]), 1)})
        prev = t1
    # 4. scene cuts
    log = subprocess.run(['ffmpeg', '-i', a.video, '-vf', "select='gt(scene,0.3)',showinfo", '-f', 'null', '-'], capture_output=True, text=True).stderr
    cuts = [float(p.split(':')[1]) for p in log.split() if p.startswith('pts_time:')]

    # 5. transcript in ~18 s windows (Whisper context), text per window
    windows = []
    if not a.no_transcript and segs:
        model = 'small.en' if a.lang == 'en' else 'turbo'
        d = fetch(model)
        enc = os.path.join(d, f'{model}-encoder.int8.onnx')
        rec = sherpa_onnx.OfflineRecognizer.from_whisper(
            encoder=enc, decoder=os.path.join(d, f'{model}-decoder.int8.onnx'), tokens=os.path.join(d, f'{model}-tokens.txt'),
            language='' if a.lang == 'auto' else a.lang, task='transcribe', num_threads=os.cpu_count() or 2, tail_paddings=2000)
        cur = None
        for t0, t1 in segs:
            if cur and t1 - cur[0] <= 18:
                cur[1] = t1
            else:
                cur = [t0, t1]
                windows.append(cur)
        for wdw in windows:
            st = rec.create_stream()
            st.set_option('max_tokens_per_second', '40')
            st.accept_waveform(sr, x16[int(max(0, wdw[0] - 0.1) * sr):int((wdw[1] + 0.2) * sr)])
            rec.decode_stream(st)
            wdw.append(st.result.text.strip())
        with open(os.path.join(out, 'transcript.txt'), 'w') as f:
            for t0, t1, txt in windows:
                f.write(f'[{t0:6.1f}-{t1:6.1f}] {txt}\n')

    json.dump({'phrases': phrases, 'pauses': pauses, 'cuts': cuts,
               'transcript': [{'t0': w[0], 't1': w[1], 'text': w[2]} for w in windows if len(w) > 2]},
              open(os.path.join(out, 'analysis.json'), 'w'), indent=1, ensure_ascii=False)

    # 6. summary
    T = len(x44) / sr44
    speech = sum(p['dur'] for p in phrases)
    pd = np.array([p['dur'] for p in pauses]) if pauses else np.zeros(1)
    vdb = float(np.median([p['db'] for p in phrases])) if phrases else 0
    bed = float(np.median([p['db'] for p in pauses if p['dur'] > 0.15] or [-120]))
    hits = [p for p in pauses if p['db'] > vdb - 8 and p['dur'] > 0.1]
    nwords = sum(len(w[2].split()) for w in windows if len(w) > 2)
    L = [f'# {name}', '',
         f'- Length {T:.0f} s, speech {speech / T * 100:.0f}%, {len(phrases)} phrases, mean phrase {np.mean([p["dur"] for p in phrases]):.2f} s',
         f'- Pauses: median {np.median(pd):.2f} s, p90 {np.percentile(pd, 90):.2f} s, max {pd.max():.2f} s',
         f'- Voice {vdb:.1f} dB; bed in pauses {bed:.1f} dB, so the bed sits {vdb - bed:.0f} dB under the voice',
         f'- SFX-like hits in pauses (within 8 dB of the voice): {len(hits)} ' + ', '.join(f'{h["t0"]:.1f}s' for h in hits),
         f'- Cuts: {len(cuts)}, average shot {T / (len(cuts) + 1):.1f} s',
         (f'- Words: {nwords}, {nwords / T * 60:.0f} wpm overall, {nwords / max(speech, 1) * 60:.0f} wpm while speaking' if nwords else ''),
         '', '| t (s) | phrases | mean phrase | mean pause | max pause | pitch Hz | pitch range | voice dB | bed dB |', '|---|---|---|---|---|---|---|---|---|']
    for lo in np.arange(0, T, 8):
        ps = [p for p in phrases if lo <= p['t0'] < lo + 8]
        gs = [g for g in pauses if lo <= g['t0'] < lo + 8]
        if not ps:
            continue
        f0 = [p['f0'] for p in ps if p['f0']]
        rg = [p['f0Range'] for p in ps if p['f0Range']]
        L.append(f'| {lo:.0f} | {len(ps)} | {np.mean([p["dur"] for p in ps]):.2f} | {np.mean([g["dur"] for g in gs]) if gs else 0:.2f} | '
                 f'{max([g["dur"] for g in gs] or [0]):.2f} | {np.median(f0) if f0 else 0:.0f} | {np.median(rg) if rg else 0:.0f} | '
                 f'{np.median([p["db"] for p in ps]):.1f} | {np.median([g["db"] for g in gs]) if gs else 0:.0f} |')
    open(os.path.join(out, 'summary.md'), 'w').write('\n'.join(L) + '\n')
    print('\n'.join(L[:8]))
    print(f'[analyze] wrote {os.path.relpath(out, ROOT)}/summary.md, analysis.json' + (', transcript.txt' if windows else ''))


if __name__ == '__main__':
    main()
