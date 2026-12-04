#!/usr/bin/env python3
"""In-house sound-effect and music-bed synthesiser.

Everything here is generated from code (noise, oscillators, envelopes), so it is our own
work with no third-party licence: safe for Instagram, monetisation and Content ID.
It is the guaranteed baseline; ElevenLabs-generated or Pixabay assets can sit alongside
it in audio-library/ (see audio-library/LICENSES.md).

usage: python3 scripts/synth_sfx.py [--out audio-library] [--only name,name]
"""
import argparse, json, os, subprocess
import numpy as np
from scipy.signal import lfilter

SR = 48000
rng = np.random.default_rng(1234)

def t(d):
    return np.arange(int(d * SR)) / SR

def env(n, a=0.005, d=0.2, curve=4.0):
    x = np.arange(n) / SR
    att = np.clip(x / max(a, 1e-4), 0, 1)
    dec = np.exp(-np.maximum(x - a, 0) * curve / max(d, 1e-3))
    return att * dec

def noise(d):
    return rng.standard_normal(int(d * SR)).astype(np.float64)

def onepole_lp(x, fc):
    """Time-varying one-pole low-pass; fc may be scalar or array (Hz)."""
    if np.ndim(fc) == 0:
        a = float(np.exp(-2 * np.pi * fc / SR))
        return lfilter([1 - a], [1, -a], x)
    fc = np.broadcast_to(np.asarray(fc, dtype=np.float64), x.shape)
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y

def hp(x, fc):
    return x - onepole_lp(x, fc)

def bandish(x, lo, hi):
    return onepole_lp(hp(x, lo), hi)

def norm(x, peak=0.89):
    m = np.max(np.abs(x)) or 1
    return x / m * peak

def stereo(x, width=0.0, delay_ms=0.0):
    if width <= 0:
        return np.stack([x, x], 1)
    d = int(delay_ms * SR / 1000)
    r = np.concatenate([np.zeros(d), x[:-d or None]]) if d else x
    return np.stack([x, x * (1 - width) + r * width], 1)

def tone(f, d, kind='sine'):
    tt = t(d)
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, tt.shape)) / SR
    if kind == 'saw':
        return 2 * ((ph / (2 * np.pi)) % 1) - 1
    if kind == 'tri':
        return 2 * np.abs(2 * ((ph / (2 * np.pi)) % 1) - 1) - 1
    if kind == 'square':
        return np.sign(np.sin(ph))
    return np.sin(ph)

def reverb(x, size=0.35, mix=0.25):
    """Cheap feedback-comb reverb for a sense of space."""
    out = np.copy(x)
    for dly, g in [(0.0297, 0.77), (0.0371, 0.74), (0.0411, 0.72), (0.0437, 0.70)]:
        n = int(dly * SR * (1 + size))
        den = np.zeros(n + 1); den[0] = 1; den[n] = -g
        y = lfilter([1.0], den, x)
        out = out + mix * 0.25 * y
    return out

# ---------------------------------------------------------------- SFX
def whoosh(d=0.55, up=True):
    n = noise(d)
    tt = t(d)
    shape = np.sin(np.pi * tt / d) ** 2
    fc = 400 + 3500 * (tt / d if up else 1 - tt / d)
    return norm(bandish(n, 200, fc) * shape)

def whoosh_fast():
    return whoosh(0.32)

def swoosh_ink():
    d = 0.6
    a = whoosh(d, up=False) * 0.8
    b = np.concatenate([np.zeros(int(0.32 * SR)), bandish(noise(0.28), 80, 600) * env(int(0.28 * SR), 0.01, 0.15)])
    return norm(a + b[: len(a)] * 0.8)

def impact_boom():
    d = 1.6
    tt = t(d)
    sub = np.sin(2 * np.pi * (55 * np.exp(-tt * 3) + 32) * tt) * env(len(tt), 0.002, 0.9, 3)
    crack = bandish(noise(d), 300, 6000) * env(len(tt), 0.001, 0.06, 6)
    body = onepole_lp(noise(d), 300) * env(len(tt), 0.003, 0.6, 4) * 3
    return norm(reverb(sub * 1.2 + crack * 0.7 + body, 0.5, 0.35))

def thud():
    d = 0.45
    tt = t(d)
    x = np.sin(2 * np.pi * (90 * np.exp(-tt * 12) + 45) * tt) * env(len(tt), 0.001, 0.18, 5)
    return norm(x + onepole_lp(noise(d), 500) * env(len(tt), 0.001, 0.05, 6) * 2)

def stamp():
    d = 0.5
    tt = t(d)
    knock = np.sin(2 * np.pi * (160 * np.exp(-tt * 25) + 70) * tt) * env(len(tt), 0.001, 0.08, 6)
    slap = bandish(noise(d), 800, 5000) * env(len(tt), 0.0005, 0.03, 6)
    rattle = bandish(noise(d), 2000, 7000) * env(len(tt), 0.02, 0.06, 6) * 0.3
    return norm(knock * 1.3 + slap + rattle)

def pop():
    d = 0.18
    tt = t(d)
    f = 900 * np.exp(-tt * 18) + 300
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.001, 0.06, 5))

def blip():
    d = 0.22
    return norm((tone(1320, d) * 0.6 + tone(1980, d) * 0.3) * env(int(d * SR), 0.002, 0.08, 5))

def tape_rip():
    d = 0.35
    n = noise(d)
    crackle = (rng.random(len(n)) > 0.985) * rng.standard_normal(len(n)) * 3
    return norm(bandish(n * 0.4 + crackle, 1500, 7000) * env(len(n), 0.01, 0.25, 3))

def scribble():
    d = 0.9
    tt = t(d)
    am = (np.sin(2 * np.pi * 7 * tt) * 0.5 + 0.5) ** 2
    return norm(bandish(noise(d), 1800, 6000) * am * env(len(tt), 0.02, 0.8, 2))

def riser(d=2.0):
    tt = t(d)
    f = 120 * (2 ** (tt / d * 3))
    tonal = tone(f, d, 'saw') * 0.25 + tone(f * 1.5, d, 'saw') * 0.15
    air = bandish(noise(d), 500, 300 + 7000 * tt / d) * 0.8
    shape = (tt / d) ** 2
    return norm((onepole_lp(tonal, 2500) + air) * shape)

def riser_short():
    return riser(0.9)

def sword_clash():
    d = 1.2
    tt = t(d)
    partials = [1870, 2633, 3410, 4990, 6230]
    ring = sum(np.sin(2 * np.pi * f * tt) * env(len(tt), 0.0005, 0.6 - i * 0.08, 3) / (i + 1) for i, f in enumerate(partials))
    hit = bandish(noise(d), 2000, 9000) * env(len(tt), 0.0005, 0.03, 6) * 2
    return norm(reverb(ring + hit, 0.3, 0.3))

def footstep():
    d = 0.25
    tt = t(d)
    return norm(onepole_lp(noise(d), 900) * env(len(tt), 0.002, 0.07, 5) + np.sin(2 * np.pi * 70 * tt) * env(len(tt), 0.001, 0.05, 6) * 0.6)

def footsteps_march():
    d = 3.0
    out = np.zeros(int(d * SR))
    step = footstep()
    for k in range(int(d / 0.25)):
        for m in range(6):  # several soldiers, slightly out of sync
            off = int((k * 0.25 + rng.normal(0, 0.012)) * SR) + int(m * 0.003 * SR)
            g = 0.5 + 0.5 * rng.random()
            end = min(len(out), off + len(step))
            if off >= 0:
                out[off:end] += step[: end - off] * g
    return norm(reverb(out, 0.4, 0.3))

def crowd_murmur():
    d = 4.0
    tt = t(d)
    voices = np.zeros(len(tt))
    for _ in range(24):
        f0 = rng.uniform(110, 240)
        syll = (np.sin(2 * np.pi * rng.uniform(3, 6) * tt + rng.uniform(0, 6)) > 0.2).astype(float)
        syll = onepole_lp(syll, 20)
        formant = bandish(tone(f0 * (1 + 0.04 * np.sin(2 * np.pi * 0.7 * tt)), d, 'saw'), 300, 1800)
        voices += formant * syll * rng.uniform(0.3, 1)
    return norm(reverb(onepole_lp(voices, 2200) + bandish(noise(d), 300, 1500) * 0.4, 0.6, 0.4) * np.minimum(1, np.minimum(tt / 0.4, (d - tt) / 0.4)))

def crowd_cheer():
    d = 2.5
    tt = t(d)
    x = crowd_murmur()[: len(tt)] * 0.5 + bandish(noise(d), 600, 4000) * 0.6
    shape = np.minimum(1, tt / 0.15) * np.exp(-np.maximum(tt - 0.8, 0) * 1.5)
    return norm(x * shape)

def boing():
    d = 0.6
    tt = t(d)
    f = 220 + 140 * np.sin(2 * np.pi * 9 * tt) * np.exp(-tt * 5)
    return norm(tone(f, d, 'tri') * env(len(tt), 0.002, 0.45, 3))

def boing_soft():
    return boing() * 0.6

def record_scratch():
    d = 0.5
    tt = t(d)
    f = 600 + 1800 * np.abs(np.sin(2 * np.pi * 3 * tt))
    return norm(onepole_lp(noise(d) * tone(f, d, 'saw'), 4000) * env(len(tt), 0.005, 0.4, 2))

def heartbeat():
    d = 1.6
    out = np.zeros(int(d * SR))
    for off, g in [(0.0, 1.0), (0.22, 0.7), (0.8, 1.0), (1.02, 0.7)]:
        h = thud() * g
        i = int(off * SR)
        out[i : i + len(h)] += h[: len(out) - i]
    return norm(onepole_lp(out, 300))

def ding():
    d = 1.5
    tt = t(d)
    x = sum(np.sin(2 * np.pi * f * tt) * env(len(tt), 0.001, 1.2 / (k + 1), 3) / (k + 1) for k, f in enumerate([880, 1760 * 1.002, 2640 * 0.997]))
    return norm(x)

def cannon():
    return norm(impact_boom() * 0.8 + np.concatenate([bandish(noise(0.15), 400, 8000) * env(int(0.15 * SR), 0.0005, 0.05, 6), np.zeros(int(1.45 * SR))])[: int(1.6 * SR)] * 0.8)

def water_splash():
    d = 1.2
    tt = t(d)
    drops = np.zeros(len(tt))
    for _ in range(60):
        i = int(rng.uniform(0.05, 0.9) * SR)
        f = rng.uniform(600, 2400)
        dd = int(0.06 * SR)
        drops[i : i + dd] += np.sin(2 * np.pi * np.linspace(f, f * 1.6, dd) * np.arange(dd) / SR) * np.exp(-np.arange(dd) / (0.015 * SR)) * rng.uniform(0.2, 0.6)
    return norm(bandish(noise(d), 300, 5000) * env(len(tt), 0.005, 0.5, 3) + drops)

def tension_drone():
    d = 8.0
    tt = t(d)
    x = sum(tone(f * (1 + 0.003 * np.sin(2 * np.pi * 0.1 * tt * (k + 1))), d, 'saw') for k, f in enumerate([55, 82.4, 110.3]))
    return norm(onepole_lp(x, 500) * np.minimum(1, np.minimum(tt / 1.5, (d - tt) / 1.5)) + bandish(noise(d), 100, 400) * 0.1)

def comedic_slide():
    d = 0.7
    tt = t(d)
    f = 900 * np.exp(-tt * 2.5)
    return norm(tone(f, d, 'sine') * env(len(tt), 0.01, 0.6, 2) * (1 + 0.3 * np.sin(2 * np.pi * 12 * tt)))

def sonar_ping():
    """Submarine sonar ping: pure tone with a long watery echo tail."""
    d = 3.0
    tt = t(d)
    ping = np.sin(2 * np.pi * 1180 * tt) * env(len(tt), 0.004, 0.9, 3.5)
    echo = np.zeros_like(ping)
    for dl, g in [(0.55, 0.35), (1.1, 0.16), (1.65, 0.07)]:
        k = int(dl * SR)
        echo[k:] += ping[: len(ping) - k] * g
    return norm(reverb(onepole_lp(ping + echo, 3000), 0.9, 0.5))

def depth_charge():
    """Muffled underwater explosion: deep thump, rumble, rising bubble wash, hull rattle."""
    d = 2.6
    tt = t(d)
    thump = np.sin(2 * np.pi * (70 * np.exp(-tt * 5) + 28) * tt) * env(len(tt), 0.003, 1.1, 3)
    rumble = onepole_lp(noise(d), 180) * env(len(tt), 0.01, 1.6, 3) * 4
    bub = bandish(noise(d), 300, 1500) * np.clip((tt - 0.25) / 0.3, 0, 1) * np.exp(-np.maximum(tt - 0.5, 0) * 2) * 0.5
    bub *= 0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 9 * tt + 3 * np.sin(2 * np.pi * 2 * tt)))
    rattle = bandish(noise(d), 1500, 5000) * env(len(tt), 0.02, 0.25, 5) * 0.35
    return norm(reverb(thump * 1.4 + rumble + bub + rattle, 0.8, 0.4))

def klaxon():
    """Submarine alarm: two 'aa-oo-ga' style horn blasts (square waves through a low-pass)."""
    one = 0.6
    tt = t(one)
    f = 300 + 220 * np.clip(tt / 0.35, 0, 1)
    blast = onepole_lp(tone(f, one, 'square') * 0.6 + tone(f * 1.5, one, 'saw') * 0.3, 2200) * env(len(tt), 0.02, 0.55, 1.5)
    gap = np.zeros(int(0.25 * SR))
    return norm(reverb(np.concatenate([blast, gap, blast, gap]), 0.5, 0.3))

def hull_creak():
    """Metal hull groaning under pressure."""
    d = 2.2
    tt = t(d)
    f = 95 + 25 * np.sin(2 * np.pi * 0.7 * tt) + 8 * np.sin(2 * np.pi * 5.3 * tt)
    groan = bandish(tone(f, d, 'saw'), 60, 900) * np.sin(np.pi * tt / d) ** 2
    grit = bandish(noise(d), 400, 2500) * (0.5 + 0.5 * np.sin(2 * np.pi * 13 * tt)) * np.sin(np.pi * tt / d) ** 2 * 0.25
    return norm(reverb(groan + grit, 0.7, 0.4))

SFX = {
    'whoosh': whoosh, 'whoosh-fast': whoosh_fast, 'swoosh-ink': swoosh_ink, 'impact-boom': impact_boom,
    'thud': thud, 'stamp': stamp, 'pop': pop, 'blip': blip, 'tape-rip': tape_rip, 'scribble': scribble,
    'riser': riser, 'riser-short': riser_short, 'sword-clash': sword_clash, 'footstep': footstep,
    'footsteps-march': footsteps_march, 'crowd-murmur': crowd_murmur, 'crowd-cheer': crowd_cheer,
    'boing': boing, 'boing-soft': boing_soft, 'record-scratch': record_scratch, 'heartbeat': heartbeat,
    'ding': ding, 'cannon': cannon, 'water-splash': water_splash, 'tension-drone': tension_drone,
    'comedic-slide': comedic_slide,
    'sonar-ping': sonar_ping, 'depth-charge': depth_charge, 'klaxon': klaxon, 'hull-creak': hull_creak,
}

# ---------------------------------------------------------------- music beds
def drum_hit(kind):
    if kind == 'taiko':
        d = 0.9; tt = t(d)
        return np.sin(2 * np.pi * (85 * np.exp(-tt * 9) + 48) * tt) * env(len(tt), 0.002, 0.5, 4) + onepole_lp(noise(d), 700) * env(len(tt), 0.001, 0.08, 5) * 0.8
    if kind == 'snare':
        d = 0.3; tt = t(d)
        return bandish(noise(d), 1500, 7000) * env(len(tt), 0.001, 0.12, 5) * 0.6 + np.sin(2 * np.pi * 190 * tt) * env(len(tt), 0.001, 0.05, 5) * 0.4
    if kind == 'tick':
        d = 0.08; tt = t(d)
        return bandish(noise(d), 4000, 10000) * env(len(tt), 0.0005, 0.03, 6) * 0.4
    if kind == 'pluck':
        d = 0.5; tt = t(d)
        return tt

def pad(freqs, d, bright=1500):
    tt = t(d)
    x = sum(tone(f * (1 + 0.004 * np.sin(2 * np.pi * (0.2 + 0.05 * k) * tt)), d, 'saw') for k, f in enumerate(freqs))
    return onepole_lp(x, bright) * np.minimum(1, np.minimum(tt / 0.6, (d - tt) / 0.6))

def place(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf):
        return
    end = min(len(buf), i + len(x))
    buf[i:end] += x[: end - i] * g

def pluck(f, d=0.6):
    """Karplus-Strong plucked string (pizzicato-ish)."""
    n = int(d * SR)
    p = int(SR / f)
    buf = rng.uniform(-1, 1, p)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out

NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)

def bed_epic_tension(bars=16, bpm=96):
    beat = 60 / bpm
    d = bars * 4 * beat
    out = np.zeros(int(d * SR) + SR)
    prog = [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 56]]  # Am F G E
    for b in range(bars):
        chord = prog[(b // 2) % 4]
        place(out, pad([NOTE(m) for m in chord], 2 * 4 * beat if b % 2 == 0 else 0.01, 1200) * 0.18, b * 4 * beat) if b % 2 == 0 else None
        for k in range(4):
            at = (b * 4 + k) * beat
            place(out, drum_hit('taiko'), at, 0.9 if k in (0, 2) else 0.5)
            if k == 3 and b % 2 == 1:
                place(out, drum_hit('taiko'), at + beat / 2, 0.6)
            place(out, drum_hit('tick'), at + beat / 2, 0.5)
        # ostinato strings
        root = NOTE(chord[0] + 12)
        for k in range(8):
            place(out, onepole_lp(tone(root * (1.5 if k % 4 == 2 else 1), beat / 2 * 0.9, 'saw'), 1800) * env(int(beat / 2 * 0.9 * SR), 0.01, 0.2, 2) * 0.12, (b * 4 + k / 2) * beat)
    return norm(reverb(out[: int(d * SR)], 0.6, 0.3), 0.8)

def bed_mischief(bars=16, bpm=112):
    beat = 60 / bpm
    d = bars * 4 * beat
    out = np.zeros(int(d * SR) + SR)
    bass = [45, 45, 52, 52, 50, 50, 52, 47]
    melody = [69, 72, 71, 69, 76, 74, 72, 71, 69, 72, 74, 76, 77, 76, 74, 72]
    for b in range(bars):
        for k in range(4):
            at = (b * 4 + k) * beat
            place(out, pluck(NOTE(bass[(b * 4 + k) // 2 % len(bass)]), 0.5) * 0.7, at)
            if k % 2 == 1:
                place(out, drum_hit('snare'), at, 0.35)
            place(out, drum_hit('tick'), at + beat / 2, 0.3)
        for k in range(2):
            m = melody[(b * 2 + k) % len(melody)]
            place(out, pluck(NOTE(m), 0.4) * 0.45, (b * 4 + k * 2 + 0.5) * beat)
    return norm(reverb(out[: int(d * SR)], 0.3, 0.2), 0.8)

def bed_somber(bars=12, bpm=70):
    beat = 60 / bpm
    d = bars * 4 * beat
    out = np.zeros(int(d * SR) + SR)
    prog = [[38, 50, 53, 57], [34, 46, 50, 53], [41, 48, 53, 57], [36, 48, 52, 55]]  # Dm Bb F C
    for b in range(0, bars, 2):
        chord = prog[(b // 2) % 4]
        place(out, pad([NOTE(m) for m in chord], 8 * beat + 0.5, 900) * 0.2, b * 4 * beat)
        place(out, drum_hit('taiko') * 0.5, b * 4 * beat)
    return norm(reverb(out[: int(d * SR)], 0.9, 0.45), 0.8)

MUSIC = {'epic-tension': bed_epic_tension, 'mischief': bed_mischief, 'somber': bed_somber}

def write(path, x, stereo_width=0.25):
    st = stereo(np.asarray(x, dtype=np.float64), stereo_width, 11)
    pcm = (np.clip(st, -1, 1) * 32767).astype('<i2').tobytes()
    codec = 'flac' if path.endswith('.flac') else 'pcm_s16le'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', codec, path], input=pcm, check=True)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default='audio-library')
    ap.add_argument('--only', default='')
    a = ap.parse_args()
    only = set(filter(None, a.only.split(',')))
    os.makedirs(f'{a.out}/sfx', exist_ok=True)
    os.makedirs(f'{a.out}/music', exist_ok=True)
    made = []
    for name, fn in SFX.items():
        if only and name not in only:
            continue
        write(f'{a.out}/sfx/{name}.flac', fn(), 0.15)
        made.append(('sfx', name))
    for name, fn in MUSIC.items():
        if only and name not in only:
            continue
        write(f'{a.out}/music/{name}.flac', fn(), 0.35)
        made.append(('music', name))
    print(f'[synth] wrote {len(made)} files to {a.out}/')

if __name__ == '__main__':
    main()
