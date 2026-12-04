#!/usr/bin/env python3
"""Final audio mix for a reel.

  voice  -> high-pass, gentle compression, de-ess-ish presence EQ
  music  -> looped/trimmed to length, faded, DUCKED under the voice (sidechain compressor)
  sfx    -> placed at cue times from timeline.json
  master -> two-pass EBU R128 loudnorm to -14 LUFS integrated, true peak <= -1 dBTP

usage: python3 scripts/mix.py <reelId> [--music-gain -14] [--no-music]
Writes public/reels/<id>/mix.wav and prints the measured loudness.
"""
import argparse, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = os.path.join(ROOT, 'audio-library')

def find_audio(name, kind):
    if os.path.isabs(name) or os.path.exists(os.path.join(ROOT, name)):
        return name if os.path.isabs(name) else os.path.join(ROOT, name)
    for ext in ('.flac', '.wav', '.mp3', '.ogg', '.m4a'):
        for sub in (kind, f'{kind}/elevenlabs', f'{kind}/pixabay', f'{kind}/other'):
            p = os.path.join(LIB, sub, name + ext)
            if os.path.exists(p):
                return p
    return None

_LUFS = {}
def track_lufs(path):
    """Integrated loudness of a music file (cached), so score gains can be relative to a reference level."""
    if path not in _LUFS:
        r = subprocess.run(['ffmpeg', '-v', 'info', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True)
        vals = re.findall(r'I:\s+(-?[0-9.]+) LUFS', r.stderr)
        _LUFS[path] = float(vals[-1]) if vals else None
    return _LUFS[path]

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.stderr.write(r.stderr[-3000:])
        raise SystemExit(f'ffmpeg failed ({r.returncode})')
    return r.stderr

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('reel')
    ap.add_argument('--music-gain', type=float, default=None, help='music level in dB before ducking (default -15)')
    ap.add_argument('--no-music', action='store_true')
    ap.add_argument('--lufs', type=float, default=-14.0)
    ap.add_argument('--tp', type=float, default=-1.5)
    a = ap.parse_args()

    rdir = os.path.join(ROOT, 'reels', a.reel)
    pdir = os.path.join(ROOT, 'public', 'reels', a.reel)
    tl = json.load(open(os.path.join(rdir, 'timeline.json')))
    dur = tl['duration']
    voice = os.path.join(pdir, 'voice.wav')
    if not os.path.exists(voice):
        raise SystemExit('voice.wav missing: run the voice step first')

    inputs = ['-i', voice]
    fc = []
    # voice chain
    fc.append('[0:a]aresample=48000,aformat=channel_layouts=mono,highpass=f=75,'
              'equalizer=f=3500:t=q:w=1.2:g=2.5,equalizer=f=250:t=q:w=1:g=-2,'
              'acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3dB,'
              f'apad=whole_dur={dur},atrim=0:{dur},pan=stereo|c0=c0|c1=c0,asplit=2[v][vkey]')
    mix_labels = ['[v]']
    idx = 1
    music = tl.get('music') or {}
    score = tl.get('score') or []
    if not a.no_music and score:
        labels = []
        for j, c in enumerate(score):
            mpath = find_audio(c['track'], 'music')
            if not mpath:
                print(f"[mix] score track '{c['track']}' not found, skipped")
                continue
            length = max(0.1, c['end'] - c['start'])
            fi, fo = c.get('fadeIn', 0.3), c.get('fadeOut', 0.6)
            ms = int(round(c['start'] * 1000))
            inputs += ['-stream_loop', '-1', '-i', mpath]
            st = c.get('startAt', 0)
            gain = c.get('gainDb', -15)
            ref = tl.get('scoreLufs')
            if ref is not None and track_lufs(mpath) is not None:
                # storyboard scoreLufs: every cue is first matched to this loudness, then gainDb applies
                gain += ref - track_lufs(mpath)
            fc.append(f"[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,atrim={st}:{st + length},asetpts=PTS-STARTPTS,"
                      f"volume={gain:.2f}dB,afade=t=in:d={fi},afade=t=out:st={max(0, length - fo)}:d={fo},adelay={ms}|{ms}[sc{j}]")
            labels.append(f'[sc{j}]')
            idx += 1
        if labels:
            fc.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0:dropout_transition=0,apad=whole_dur={dur},atrim=0:{dur}[mraw]")
            fc.append('[mraw][vkey]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=350:makeup=1:knee=6[m]')
            mix_labels.append('[m]')
    elif not a.no_music and music.get('track'):
        mpath = find_audio(music['track'], 'music')
        if not mpath:
            print(f"[mix] music '{music['track']}' not found, mixing without music")
        else:
            gain = a.music_gain if a.music_gain is not None else music.get('gainDb', -15)
            start = music.get('startAt', 0)
            inputs += ['-stream_loop', '-1', '-i', mpath]
            fade_out = max(0, dur - 1.2)
            fc.append(f'[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,atrim={start}:{start + dur},asetpts=PTS-STARTPTS,'
                      f'volume={gain}dB,afade=t=in:d=0.4,afade=t=out:st={fade_out}:d=1.2[mraw]')
            # duck: music drops ~8-10 dB under speech, recovers in pauses
            fc.append('[mraw][vkey]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=400:makeup=1:knee=6[m]')
            mix_labels.append('[m]')
            idx += 1
    if len(mix_labels) == 1:
        fc[-1] = fc[-1].replace(',asplit=2[v][vkey]', '[v]')

    missing = set()
    for i, c in enumerate(tl.get('sfx', [])):
        p = find_audio(c['file'], 'sfx')
        if not p:
            missing.add(c['file'])
            continue
        inputs += ['-i', p]
        ms = max(0, int(round(c['at'] * 1000)))
        cut = f"atrim=0:{c['dur']},afade=t=out:st={max(0, c['dur'] - 0.08)}:d=0.08," if c.get('dur') else ''
        fc.append(f"[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,{cut}volume={c.get('gainDb', 0) - 6}dB,adelay={ms}|{ms}[s{i}]")
        mix_labels.append(f'[s{i}]')
        idx += 1
    if missing:
        print(f"[mix] missing sfx (skipped): {', '.join(sorted(missing))}")

    fc.append(f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:normalize=0:dropout_transition=0,atrim=0:{dur},alimiter=limit=0.95:attack=3:release=50[pre]")
    pre = os.path.join(pdir, 'mix-pre.wav')
    run(['ffmpeg', '-y', '-v', 'info', *inputs, '-filter_complex', ';'.join(fc), '-map', '[pre]', '-ar', '48000', '-c:a', 'pcm_s24le', pre])

    # two-pass loudnorm
    log = run(['ffmpeg', '-y', '-i', pre, '-af', f'loudnorm=I={a.lufs}:TP={a.tp}:LRA=9:print_format=json', '-f', 'null', '-'])
    m = json.loads(re.findall(r'\{[^{}]+\}', log)[-1])
    ln = (f"loudnorm=I={a.lufs}:TP={a.tp}:LRA=9:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
          f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    out = os.path.join(pdir, 'mix.wav')
    run(['ffmpeg', '-y', '-i', pre, '-af', ln + ',aresample=48000', '-ar', '48000', '-c:a', 'pcm_s16le', out])
    os.remove(pre)

    # verify
    log = run(['ffmpeg', '-i', out, '-af', 'ebur128=peak=true', '-f', 'null', '-'])
    I = re.findall(r'I:\s+(-?[\d.]+) LUFS', log)[-1]
    TP = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', log)[-1]
    LRA = re.findall(r'LRA:\s+(-?[\d.]+) LU', log)[-1]
    print(f'[mix] wrote {os.path.relpath(out, ROOT)}  integrated {I} LUFS, true peak {TP} dBTP, LRA {LRA} LU, {len(mix_labels)} layers')

if __name__ == '__main__':
    main()
