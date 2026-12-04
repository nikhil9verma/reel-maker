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


def chain_clank():
    """Iron chain: a few rattling metal hits (inharmonic partials) with a gritty noise edge."""
    d = 1.1
    out = np.zeros(int(d * SR))
    for k, at in enumerate([0.0, 0.07, 0.16, 0.24, 0.38, 0.55]):
        n = int(0.35 * SR); tt = np.arange(n) / SR
        f0 = 900 + 260 * ((k * 7) % 5)
        x = sum(np.sin(2 * np.pi * f0 * r * tt) * a for r, a in [(1, 1), (2.71, 0.6), (5.13, 0.35), (8.4, 0.2)])
        x = x * env(n, 0.001, 0.12, 6) + bandish(rng.standard_normal(n), 2000, 9000) * env(n, 0.0005, 0.03, 6) * 1.2
        place(out, x, at, 1.0 - k * 0.12)
    return norm(reverb(out, 0.3, 0.25), 0.85)

def morse():
    """Morse key on a wireless set: short and long 720 Hz beeps."""
    pattern = '.-.. .. -... . .-. - .'
    unit = 0.06
    seq = []
    at = 0.0
    for ch in pattern:
        if ch == ' ':
            at += unit * 3; continue
        dur = unit if ch == '.' else unit * 3
        seq.append((at, dur)); at += dur + unit
    out = np.zeros(int((at + 0.2) * SR))
    for a, dur in seq:
        n = int(dur * SR); tt = np.arange(n) / SR
        x = np.sin(2 * np.pi * 720 * tt) * np.minimum(1, np.minimum(tt / 0.004, (dur - tt) / 0.004))
        place(out, x, a, 0.6)
    return norm(bandish(out + 0.02 * rng.standard_normal(len(out)), 300, 3000), 0.7)

def plane_drone():
    """Small propeller plane passing at night (low buzzing drone with a doppler sweep)."""
    d = 4.0; tt = t(d)
    f = 92 * (1 + 0.06 * np.tanh((2.0 - tt) * 1.5))
    x = tone(f, d, 'saw') * 0.6 + tone(f * 2.01, d, 'saw') * 0.3
    x = onepole_lp(x, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * tt) ** 2)
    a = np.minimum(1, np.minimum(tt / 1.5, (d - tt) / 1.5))
    return norm(x * a, 0.75)

def cell_door():
    """Heavy iron cell door slamming: low thud plus a long metallic ring."""
    d = 2.2; n = int(d * SR); tt = np.arange(n) / SR
    thud_ = np.sin(2 * np.pi * (70 * np.exp(-tt * 8) + 45) * tt) * env(n, 0.001, 0.35, 5)
    ring = sum(np.sin(2 * np.pi * f * tt) * a for f, a in [(310, 0.5), (523, 0.35), (811, 0.25), (1290, 0.15)]) * env(n, 0.002, 1.2, 4)
    clack = bandish(noise(d), 800, 6000) * env(n, 0.0005, 0.05, 6)
    return norm(reverb(thud_ * 1.2 + ring * 0.5 + clack, 0.6, 0.35), 0.88)

SFX.update({'chain-clank': chain_clank, 'morse': morse, 'plane-drone': plane_drone, 'cell-door': cell_door})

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

def piano(f, d=2.5, vel=1.0):
    """Soft felt-piano tone: slightly inharmonic partials, fast attack, two-stage decay, hammer thump."""
    n = int(d * SR); tt = np.arange(n) / SR
    B = 0.0004
    x = np.zeros(n)
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + B * k * k)
        if fk > 9000:
            break
        a = (1 / k ** 1.3) * (0.7 if k % 2 == 0 else 1)
        dec = np.exp(-tt * (1.2 + 0.5 * k) * (f / 440) ** 0.3) * 0.7 + np.exp(-tt * 0.35) * 0.3
        x += np.sin(2 * np.pi * fk * tt + k) * a * dec
    x *= np.minimum(1, tt / 0.004)
    x = onepole_lp(x, 1200 + 2500 * vel)
    x[-int(0.08 * SR):] *= np.linspace(1, 0, int(0.08 * SR))
    return x * vel

def musicbox(f, d=2.0):
    """Music-box tine: bright bell partials, long ring."""
    n = int(d * SR); tt = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * r * tt) * a * np.exp(-tt * dk) for r, a, dk in [(1, 1, 1.6), (2.0, 0.25, 3), (3.01, 0.18, 4.5), (5.4, 0.12, 7)])
    x *= np.minimum(1, tt / 0.002)
    x[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))
    return x

def strings(freqs, d, bright=1100, att=1.2, rel=1.5):
    """Warm string section: many detuned saws per note, slow attack, vibrato, low-passed."""
    tt = t(d)
    x = np.zeros(len(tt))
    for f in freqs:
        for k, det in enumerate([-0.006, -0.002, 0.003, 0.007]):
            vib = 1 + det + 0.003 * np.sin(2 * np.pi * (5.1 + k * 0.3) * tt + k)
            x += tone(f * vib, d, 'saw') * 0.25
    x = onepole_lp(onepole_lp(x, bright), bright * 1.6)
    return x * np.minimum(1, np.minimum(tt / att, np.maximum(0, d - tt) / rel))

def bed_fairytale(reprise=False):
    """Waltz-time music box over soft strings (D minor; the reprise resolves to F major with piano)."""
    bpm = 78 if not reprise else 70
    beat = 60 / bpm
    bars = 16
    d = bars * 3 * beat
    out = np.zeros(int(d * SR) + 3 * SR)
    mel = [74, 77, 81, 79, 77, 76, 74, None, 72, 74, 76, 77, 76, 72, 74, None,
           74, 77, 81, 82, 81, 79, 77, None, 79, 77, 76, 74, 73, 76, 74, None]
    prog = [[50, 57, 62, 65], [46, 53, 58, 62], [41, 48, 53, 57], [45, 52, 57, 61]] if not reprise else \
           [[50, 57, 62, 65], [46, 53, 58, 62], [41, 48, 53, 57], [48, 55, 60, 64]]
    for b in range(bars):
        chord = prog[(b // 2) % 4]
        if reprise and b >= bars - 2:
            chord = [41, 48, 53, 57]
        if b % 2 == 0:
            place(out, strings([NOTE(m) for m in chord[1:]], 6 * beat + 1.0, 900 if not reprise else 1300) * (0.05 if not reprise else 0.07), b * 3 * beat)
        place(out, piano(NOTE(chord[0] - 12 if chord[0] > 45 else chord[0]), 3 * beat + 0.8, 0.5) * 0.35, b * 3 * beat)
        for k in range(2):
            m = mel[(b * 2 + k) % len(mel)]
            if m is None:
                continue
            at = (b * 3 + k * 1.5) * beat
            if reprise:
                place(out, piano(NOTE(m), 2.4, 0.6) * 0.32, at)
                place(out, musicbox(NOTE(m + 12), 1.6) * 0.06, at)
            else:
                place(out, musicbox(NOTE(m), 2.0) * 0.22, at)
    return norm(reverb(out[: int(d * SR)], 1.0, 0.5), 0.8)

def bed_spy_pulse(bars=16, bpm=96):
    """Tense espionage pulse: low piano ostinato in eighths, ticking clock, a high held string note, sub swells."""
    beat = 60 / bpm
    d = bars * 4 * beat
    out = np.zeros(int(d * SR) + 3 * SR)
    roots = [38, 38, 34, 36]  # D D Bb C
    for b in range(bars):
        r = roots[(b // 2) % 4]
        if b % 2 == 0:
            place(out, strings([NOTE(r + 24), NOTE(r + 31)], 8 * beat + 0.8, 1400, 0.8, 0.8) * 0.045, b * 4 * beat)
            place(out, strings([NOTE(r)], 8 * beat + 0.8, 300, 1.5, 1.0) * 0.12, b * 4 * beat)
        for k in range(8):
            at = (b * 4 + k / 2) * beat
            m = r + 12 + (7 if k in (3, 7) else 0)
            place(out, piano(NOTE(m), 0.5, 0.45 if k % 2 == 0 else 0.3) * 0.5, at)
            place(out, drum_hit('tick'), at, 0.35 if k % 2 == 0 else 0.18)
    return norm(reverb(out[: int(d * SR)], 0.6, 0.35), 0.8)

def bed_requiem(bars=10, bpm=60):
    """Slow grieving strings with sparse low piano (D minor): prison and the end."""
    beat = 60 / bpm
    d = bars * 4 * beat
    out = np.zeros(int(d * SR) + 4 * SR)
    prog = [[38, 53, 57, 62], [34, 50, 53, 58], [31, 50, 55, 58], [33, 49, 52, 57]]  # Dm Bb Gm A
    top = [69, 70, 67, 69]
    for b in range(0, bars, 2):
        chord = prog[(b // 2) % 4]
        place(out, strings([NOTE(m) for m in chord], 8 * beat + 1.6, 1000, 2.0, 2.0) * 0.07, b * 4 * beat)
        place(out, strings([NOTE(top[(b // 2) % 4])], 8 * beat + 1.6, 1800, 2.5, 2.0) * 0.06, b * 4 * beat + 1.0)
        place(out, piano(NOTE(chord[0] + 12), 4.0, 0.4) * 0.45, b * 4 * beat)
        place(out, piano(NOTE(chord[2] + 12), 3.0, 0.3) * 0.3, (b * 4 + 2.5) * beat)
    return norm(reverb(out[: int(d * SR)], 1.2, 0.55), 0.8)

MUSIC.update({'fairytale': bed_fairytale, 'fairytale-reprise': lambda: bed_fairytale(True), 'spy-pulse': bed_spy_pulse, 'requiem': bed_requiem})

def wind():
    """Howling high-altitude wind: band-passed noise with slowly sweeping whistle resonance."""
    d = 6.0; tt = t(d); n = len(tt)
    sweep = 500 + 350 * np.sin(2 * np.pi * 0.23 * tt) + 180 * np.sin(2 * np.pi * 0.61 * tt + 1)
    body = onepole_lp(hp(noise(d), 120), 700) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.17 * tt) ** 2)
    whistle = onepole_lp(hp(noise(d), sweep * 0.8), sweep * 1.2) * 0.9
    a = np.minimum(1, np.minimum(tt / 1.2, (d - tt) / 1.5))
    return norm(reverb(body + whistle, 0.8, 0.3) * a, 0.7)

def gunfire():
    """Distant rifle and machine-gun fire echoing off rock: sharp cracks with long slap-back."""
    d = 2.6; out = np.zeros(int(d * SR))
    shots = [0.0, 0.31, 0.42, 0.53, 0.64, 0.75, 1.1, 1.5, 1.62, 1.74]
    for i, at in enumerate(shots):
        n = int(0.4 * SR)
        crack = bandish(noise(0.4), 300, 5000) * env(n, 0.0004, 0.05, 7)
        boom = np.sin(2 * np.pi * (120 * np.exp(-t(0.4) * 20) + 50) * t(0.4)) * env(n, 0.001, 0.15, 5) * 0.6
        g = 0.55 + 0.45 * rng.random()
        place(out, (crack + boom) * g, at)
        place(out, onepole_lp(crack, 1800) * g * 0.3, at + 0.23)
    return norm(reverb(out, 0.9, 0.4), 0.85)

def shell():
    """Incoming shell: falling whistle, then a heavy crump."""
    d = 2.6; tw = t(1.1)
    f = 1400 * np.exp(-tw * 1.1)
    whistle = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tw / 0.6) * 0.25
    out = np.zeros(int(d * SR)); place(out, whistle, 0.0)
    place(out, impact_boom() * 1.0, 1.05)
    return norm(out[: int(d * SR)], 0.88)

SFX.update({'wind': wind, 'gunfire': gunfire, 'shell': shell})

def flute(f, d, vib=5.2):
    """Bamboo-flute-like tone: sine + a little 2nd/3rd harmonic, breath noise, delayed vibrato, glide-in."""
    tt = t(d)
    vibd = 0.008 * np.minimum(1, tt / 0.6)
    ph = 2 * np.pi * np.cumsum(f * (1 + vibd * np.sin(2 * np.pi * vib * tt)) * (1 - 0.03 * np.exp(-tt * 18))) / SR
    x = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)
    breath = bandish(noise(d), f * 0.8, f * 3) * 0.12
    a = np.minimum(1, np.minimum(tt / 0.12, np.maximum(0, d - tt) / 0.35))
    return (x + breath) * a

def bed_mountain(reprise=False):
    """Lonely Himalayan air: low tanpura-like drone, bamboo flute in a Bhupali-like pentatonic (C D E G A).
    The reprise adds warm strings under the flute: pride and grief together."""
    bpm = 64; beat = 60 / bpm; bars = 14
    d = bars * 4 * beat
    out = np.zeros(int(d * SR) + 4 * SR)
    for b in range(0, bars, 2):  # drone: Sa-Pa, re-struck every 2 bars
        for k, m in enumerate([36, 43, 48, 36]):
            place(out, piano(NOTE(m), 4.0, 0.25) * 0.18, (b * 4 + k) * beat); place(out, strings([NOTE(m)], 2.2, 500, 0.3, 1.5) * 0.04, (b * 4 + k) * beat)
    phr = [(72, 2), (74, 1), (76, 3), (None, 2), (79, 1), (76, 1), (74, 2), (72, 4), (None, 2),
           (69, 2), (72, 1), (74, 1), (76, 4), (None, 2), (74, 1), (72, 1), (69, 2), (67, 4), (None, 4),
           (72, 2), (76, 2), (79, 3), (81, 1), (79, 2), (76, 2), (74, 2), (72, 6)]
    at = 2 * beat
    for m, ln in phr:
        if m is not None:
            place(out, flute(NOTE(m), ln * beat + 0.25) * 0.16, at)
        at += ln * beat
        if at > d - 2:
            break
    if reprise:
        prog = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]]
        for b in range(0, bars, 2):
            place(out, strings([NOTE(m) for m in prog[(b // 2) % 4]], 8 * beat + 1.5, 1100, 2.0, 2.0) * 0.06, b * 4 * beat)
    return norm(reverb(out[: int(d * SR)], 1.3, 0.55), 0.8)

def bed_battle(bars=12, bpm=104):
    """War drums: taiko ostinato, low string stabs, rising high strings. For the attack and the last stand."""
    beat = 60 / bpm; d = bars * 4 * beat
    out = np.zeros(int(d * SR) + 3 * SR)
    roots = [36, 36, 32, 34]  # C C Ab Bb
    for b in range(bars):
        r = roots[(b // 2) % 4]
        for k, g in [(0, 1.0), (1.5, 0.6), (2, 0.8), (3, 0.5), (3.5, 0.7)]:
            place(out, drum_hit('taiko'), (b * 4 + k) * beat, g * 0.55)
        if b % 2 == 0:
            place(out, strings([NOTE(r), NOTE(r + 7)], 8 * beat + 0.6, 450, 0.2, 0.6) * 0.12, b * 4 * beat)
            place(out, strings([NOTE(r + 24 + (b // 2) % 3), NOTE(r + 31)], 8 * beat + 0.6, 1500 + 120 * b, 1.5, 0.6) * 0.04, b * 4 * beat)
    return norm(reverb(out[: int(d * SR)], 0.7, 0.3), 0.85)

MUSIC.update({'mountain': bed_mountain, 'mountain-reprise': lambda: bed_mountain(True), 'battle': bed_battle})

# --- Navy Day reel (Operation Trident): missile launch, ship explosion, radio static, sea, naval fanfare ---
def missile_launch():
    """Styx launch: booster bang, then a roaring rocket burn that rushes away (falling pitch, fading)."""
    d = 3.0; tt = t(d); n = len(tt)
    bang = impact_boom()[: int(0.8 * SR)] * 0.7
    fc = 2500 * np.exp(-tt * 0.9) + 400
    roar = onepole_lp(hp(noise(d), 80), fc) * np.minimum(1, tt / 0.05) * np.exp(-tt * 0.9)
    hiss = bandish(noise(d), 2500, 8000) * np.exp(-tt * 2.2) * 0.35
    out = roar + hiss; place(out, bang, 0.0)
    return norm(reverb(out, 0.9, 0.3), 0.88)

def ship_explosion():
    """Big ship explosion at sea: deep blast, crackling debris, rolling rumble."""
    d = 4.0; tt = t(d); n = len(tt)
    blast = np.sin(2 * np.pi * (70 * np.exp(-tt * 6) + 32) * tt) * env(n, 0.002, 1.4, 3) * 1.2
    body = onepole_lp(noise(d), 900 * np.exp(-tt * 1.2) + 120) * env(n, 0.002, 2.2, 3) * 1.4
    crack = np.zeros(n)
    for i in range(24):
        at = 0.05 + rng.random() * 1.8
        place(crack, bandish(noise(0.06), 1500, 7000) * env(int(0.06 * SR), 0.0005, 0.03, 6) * (0.2 + 0.3 * rng.random()), at)
    return norm(reverb(blast + body + crack, 1.0, 0.4), 0.9)

def radio_static():
    """Ship radio: crackling band-limited static with squelch bursts."""
    d = 3.0; tt = t(d); n = len(tt)
    st = bandish(noise(d), 600, 3500) * (0.35 + 0.65 * (np.sin(2 * np.pi * 3.1 * tt) > 0.6))
    pops = np.zeros(n)
    for i in range(30):
        place(pops, bandish(noise(0.01), 1000, 6000) * 0.8, rng.random() * d)
    return norm(st * 0.6 + pops, 0.6)

def sea_night():
    """Open sea at night: low swell wash plus a distant diesel engine hum."""
    d = 6.0; tt = t(d)
    swell = onepole_lp(hp(noise(d), 60), 500) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.25 * tt) ** 2)
    engine = (tone(46, d, 'saw') * 0.5 + tone(92, d, 'saw') * 0.25) * (0.8 + 0.2 * np.sin(2 * np.pi * 7 * tt))
    a = np.minimum(1, np.minimum(tt / 1.0, (d - tt) / 1.0))
    return norm((swell + onepole_lp(engine, 300) * 0.35) * a, 0.6)

SFX.update({'missile-launch': missile_launch, 'ship-explosion': ship_explosion, 'radio-static': radio_static, 'sea-night': sea_night})

def brass(freqs, d, bright=1800, att=0.06):
    """Synth brass: detuned saws through an opening low-pass, for fanfares."""
    tt = t(d)
    x = sum(tone(f * (1 + 0.003 * k), d, 'saw') + tone(f * (1 - 0.003 * k), d, 'saw') for k, f in enumerate(freqs))
    fc = 300 + bright * np.minimum(1, tt / 0.12)
    a = np.minimum(1, np.minimum(tt / att, np.maximum(0, d - tt) / 0.25))
    return onepole_lp(x, fc) * a / max(1, len(freqs))

def bed_stealth(bars=12, bpm=88):
    """Night approach at sea: low pulsing ostinato, ticking, sustained dark strings. Suspense, not danger yet."""
    beat = 60 / bpm; d = bars * 4 * beat
    out = np.zeros(int(d * SR) + 3 * SR)
    roots = [38, 38, 34, 36]  # D D Bb C
    for b in range(bars):
        r = roots[(b // 2) % 4]
        for k in range(8):
            place(out, pluck(NOTE(r + (12 if k % 4 == 3 else 0)), 0.5) * 0.22, (b * 4 + k * 0.5) * beat)
            place(out, drum_hit('tick'), (b * 4 + k * 0.5 + 0.25) * beat, 0.5)
        if b % 2 == 0:
            place(out, strings([NOTE(r + 12), NOTE(r + 19)], 8 * beat + 0.6, 700, 1.0, 0.8) * 0.06, b * 4 * beat)
    return norm(reverb(out[: int(d * SR)], 0.8, 0.35), 0.85)

def bed_naval_fanfare(bars=10, bpm=92):
    """Proud naval fanfare in D major: brass calls over snare rolls and warm strings, for the Navy Day ending."""
    beat = 60 / bpm; d = bars * 4 * beat
    out = np.zeros(int(d * SR) + 3 * SR)
    prog = [[50, 57, 62, 66], [55, 59, 62, 67], [47, 54, 59, 62], [57, 61, 64, 69]]  # D G Bm A
    for b in range(bars):
        ch = prog[b % 4]
        place(out, strings([NOTE(m) for m in ch], 4 * beat + 0.5, 1300, 0.4, 0.8) * 0.07, b * 4 * beat)
        place(out, drum_hit('taiko'), b * 4 * beat, 0.35)
        for k in range(8):
            place(out, drum_hit('snare'), (b * 4 + 2 + k * 0.25) * beat, 0.15 + 0.03 * k if b % 2 else 0.12)
    call = [(62, 0.5), (62, 0.5), (66, 1), (69, 2), (None, 0), (71, 1), (69, 1), (66, 2), (67, 1), (66, 1), (64, 2), (62, 4),
            (69, 1), (69, 1), (74, 2), (71, 1), (69, 1), (66, 2), (67, 1), (69, 1), (71, 1), (73, 1), (74, 6)]
    at = 0.0
    for m, ln in call:
        if m is not None and ln > 0:
            place(out, brass([NOTE(m), NOTE(m - 12)], ln * beat + 0.1, 2200) * 0.22, at)
        at += ln * beat
    return norm(reverb(out[: int(d * SR)], 1.1, 0.45), 0.85)

MUSIC.update({'stealth': bed_stealth, 'naval-fanfare': bed_naval_fanfare})

def phone_ring():
    """Old Soviet desk phone: two bursts of a fast-striking bell (two metal tones, 20 Hz clapper)."""
    out = np.zeros(int(2.2 * SR))
    for start in (0.0, 0.6):
        d = 0.45
        tt = t(d)
        clap = (np.sin(2 * np.pi * 20 * tt) > 0).astype(float)
        bell = (np.sin(2 * np.pi * 1180 * tt) + 0.7 * np.sin(2 * np.pi * 1520 * tt) + 0.3 * np.sin(2 * np.pi * 2950 * tt)) * (0.55 + 0.45 * clap)
        bell *= np.minimum(1, tt / 0.01) * np.minimum(1, (d - tt) / 0.05)
        i = int(start * SR)
        out[i:i + len(bell)] += bell
    return norm(reverb(out, 0.2, 0.15), 0.8)

SFX.update({'phone-ring': phone_ring})

# ---- Seven-reel batch (2026-12-04): Christmas Truce, Koepcke, Apollo 13, Hachiko, Shackleton, Eratosthenes, Mansa Musa ----

def bed_silent_night(reprise=False):
    """'Silent Night' (Gruber, 1818, public domain) on music box over soft strings, 3/4, C major. Reprise = piano, slower."""
    bpm = 84 if not reprise else 72
    beat = 60 / bpm
    G4, A4, B4, C5, D5, E5, F5, E4, D4, F4, C4 = 67, 69, 71, 72, 74, 76, 77, 64, 62, 65, 60
    mel = [(G4, 1.5), (A4, .5), (G4, 1), (E4, 3), (G4, 1.5), (A4, .5), (G4, 1), (E4, 3), (D5, 2), (D5, 1), (B4, 3), (C5, 2), (C5, 1), (G4, 3),
           (A4, 2), (A4, 1), (C5, 1.5), (B4, .5), (A4, 1), (G4, 1.5), (A4, .5), (G4, 1), (E4, 3), (A4, 2), (A4, 1), (C5, 1.5), (B4, .5), (A4, 1),
           (G4, 1.5), (A4, .5), (G4, 1), (E4, 3), (D5, 2), (D5, 1), (F5, 1.5), (D5, .5), (B4, 1), (C5, 3), (E5, 3), (C5, 1.5), (G4, .5), (E4, 1),
           (G4, 1.5), (F4, .5), (D4, 1), (C4, 6)]
    bars_chords = ['C', 'C', 'C', 'C', 'G', 'G', 'C', 'C', 'F', 'F', 'C', 'C', 'F', 'F', 'C', 'C', 'G', 'G', 'C', 'C', 'C', 'G', 'C', 'C']
    CH = {'C': [48, 55, 60, 64], 'G': [43, 55, 59, 62], 'F': [41, 53, 57, 60]}
    total = sum(l for _, l in mel)
    d = total * beat + 3
    out = np.zeros(int(d * SR) + 3 * SR)
    for b, c in enumerate(bars_chords):
        at = b * 3 * beat
        place(out, strings([NOTE(m) for m in CH[c][1:]], 3 * beat + 0.8, 900, 0.6, 0.8) * 0.05, at)
        place(out, piano(NOTE(CH[c][0]), 3 * beat + 0.6, 0.4) * 0.3, at)
    at = 0.0
    for m, ln in mel:
        if reprise:
            place(out, piano(NOTE(m + 12), ln * beat + 1.2, 0.55) * 0.34, at)
        else:
            place(out, musicbox(NOTE(m + 12), ln * beat + 1.4) * 0.22, at)
        at += ln * beat
    return norm(reverb(out[: int(d * SR)], 1.1, 0.5), 0.8)

def bed_wonder(bars=16, bpm=80):
    """Curious, ancient: harp-like plucked arpeggios in D dorian with a soft flute line over a low drone."""
    beat = 60 / bpm
    d = bars * 4 * beat
    out = np.zeros(int(d * SR) + 3 * SR)
    prog = [[50, 57, 62, 65, 69], [48, 55, 60, 64, 67], [47, 55, 59, 62, 67], [45, 52, 57, 60, 64]]
    flute_line = [74, None, 76, 77, 76, None, 74, 72, 74, None, 69, 72, 74, None, None, None]
    for b in range(bars):
        ch = prog[(b // 2) % 4]
        if b % 2 == 0:
            place(out, strings([NOTE(ch[0] - 12)], 8 * beat + 0.8, 300, 1.2, 1.0) * 0.12, b * 4 * beat)
        for k in range(8):
            place(out, pluck(NOTE(ch[[0, 2, 3, 4, 3, 2, 1, 2][k]] + 12), 1.2) * 0.35, (b * 4 + k * 0.5) * beat)
        m = flute_line[b % len(flute_line)]
        if m is not None and b >= 2:
            place(out, flute(NOTE(m), 3.6 * beat) * 0.12, b * 4 * beat)
    return norm(reverb(out[: int(d * SR)], 0.9, 0.45), 0.8)

def bed_desert(bars=16, bpm=92):
    """Regal desert caravan: plucked oud-ish riff in D phrygian dominant, frame-drum pattern, low drone."""
    beat = 60 / bpm
    d = bars * 4 * beat
    out = np.zeros(int(d * SR) + 3 * SR)
    riff = [62, 63, 66, 67, 69, 67, 66, 63]
    for b in range(bars):
        if b % 2 == 0:
            place(out, strings([NOTE(38), NOTE(45)], 8 * beat + 0.8, 400, 1.0, 1.0) * 0.1, b * 4 * beat)
        for k in range(8):
            m = riff[(k + (b % 4) * 2) % 8] - (12 if b % 4 == 3 and k > 3 else 0)
            place(out, pluck(NOTE(m), 0.7) * (0.42 if k % 2 == 0 else 0.3), (b * 4 + k * 0.5) * beat)
        for k, g in [(0, 0.4), (1.5, 0.25), (2, 0.3), (3, 0.2), (3.5, 0.2)]:
            place(out, drum_hit('taiko'), (b * 4 + k) * beat, g * 0.6)
            place(out, drum_hit('tick'), (b * 4 + k + 0.25) * beat, 0.15)
    return norm(reverb(out[: int(d * SR)], 0.7, 0.35), 0.8)

def bed_space(bars=10, bpm=64):
    """Weightless space: wide slow pads, a high twinkling arpeggio, a deep sub swell."""
    beat = 60 / bpm
    d = bars * 4 * beat
    out = np.zeros(int(d * SR) + 4 * SR)
    prog = [[45, 52, 57, 64], [41, 48, 57, 64], [43, 50, 55, 62], [40, 47, 55, 62]]
    for b in range(0, bars, 2):
        ch = prog[(b // 2) % 4]
        place(out, pad([NOTE(m) for m in ch], 8 * beat + 1.5, 1200) * 0.05, b * 4 * beat)
        place(out, strings([NOTE(ch[0] - 12)], 8 * beat + 1.5, 200, 2, 2) * 0.12, b * 4 * beat)
        for k in range(16):
            place(out, musicbox(NOTE(ch[k % 4] + 24), 1.2) * 0.05, (b * 4 + k * 0.5) * beat)
    return norm(reverb(out[: int(d * SR)], 1.3, 0.6), 0.8)

def bed_tender(bars=16, bpm=66):
    """Gentle piano lullaby in F major with soft strings (Hachiko)."""
    beat = 60 / bpm
    d = bars * 4 * beat
    out = np.zeros(int(d * SR) + 4 * SR)
    prog = [[41, 53, 57, 60], [36, 52, 55, 60], [38, 50, 57, 62], [34, 50, 53, 58]]  # F C Dm Bb
    mel = [72, 69, 70, 72, 74, 72, 69, None, 70, 69, 67, 65, 67, 69, 72, None]
    for b in range(bars):
        ch = prog[b % 4]
        place(out, piano(NOTE(ch[0]), 4 * beat + 0.8, 0.45) * 0.35, b * 4 * beat)
        for k in range(4):
            place(out, piano(NOTE(ch[1 + k % 3]), 1.6, 0.3) * 0.18, (b * 4 + k) * beat)
        if b % 2 == 0:
            place(out, strings([NOTE(m) for m in ch[1:]], 8 * beat + 1.0, 900, 1.5, 1.5) * 0.045, b * 4 * beat)
        if b >= 2:
            for k in range(2):
                m = mel[((b - 2) * 2 + k) % len(mel)]
                if m is not None:
                    place(out, piano(NOTE(m), 2.6, 0.6) * 0.3, (b * 4 + k * 2) * beat)
    return norm(reverb(out[: int(d * SR)], 1.0, 0.5), 0.8)

def bed_triumph(bars=8, bpm=76):
    """Rising, hopeful strings with warm brass swells (homecoming endings)."""
    beat = 60 / bpm
    d = bars * 4 * beat
    out = np.zeros(int(d * SR) + 4 * SR)
    prog = [[43, 55, 59, 62], [40, 52, 55, 59], [36, 52, 55, 60], [38, 50, 54, 57]]  # G Em C D
    top = [71, 71, 72, 74]
    for b in range(bars):
        ch = prog[b % 4]
        place(out, strings([NOTE(m) for m in ch], 4 * beat + 1.2, 1300 + b * 60, 0.9, 1.2) * 0.07, b * 4 * beat)
        place(out, strings([NOTE(top[b % 4] + (12 if b >= 4 else 0))], 4 * beat + 1.2, 2000, 1.0, 1.2) * 0.05, b * 4 * beat)
        place(out, drum_hit('taiko'), b * 4 * beat, 0.25)
        if b >= 4:
            place(out, brass([NOTE(ch[1]), NOTE(ch[2])], 4 * beat, 1600) * 0.1, b * 4 * beat)
    return norm(reverb(out[: int(d * SR)], 1.1, 0.5), 0.85)

MUSIC.update({'silent-night': bed_silent_night, 'silent-night-reprise': lambda: bed_silent_night(True), 'wonder': bed_wonder,
              'desert': bed_desert, 'space': bed_space, 'tender': bed_tender, 'triumph': bed_triumph})

def thunder():
    """Close lightning strike: sharp crack, then a long rolling rumble."""
    d = 4.0; tt = t(d)
    crack = hp(noise(d), 1500) * np.exp(-tt * 18) * 0.9
    roll = onepole_lp(noise(d), 160) * (np.exp(-tt * 0.9) * (0.7 + 0.3 * np.sin(2 * np.pi * 1.7 * tt) ** 2)) * 3.0
    return norm(reverb(crack + roll, 0.8, 0.3), 0.9)

def train_arrive():
    """Steam train pulling in: slowing chuffs, brake hiss, one whistle."""
    d = 4.5; out = np.zeros(int(d * SR))
    at = 0.0; gap = 0.22
    while at < 3.2:
        place(out, bandish(noise(0.18), 300, 2500) * env(int(0.18 * SR), 0.005, 0.15, 3), at, 0.6)
        at += gap; gap *= 1.07
    tt = t(1.4)
    place(out, hp(noise(1.4), 3000) * np.minimum(1, tt / 0.1) * np.exp(-tt * 1.5) * 0.5, 3.0)
    tw = t(1.0)
    wh = (np.sin(2 * np.pi * 740 * tw) + 0.6 * np.sin(2 * np.pi * 880 * tw) + 0.3 * np.sin(2 * np.pi * 1110 * tw)) * np.minimum(1, np.minimum(tw / 0.05, (1.0 - tw) / 0.2))
    place(out, wh * 0.25, 0.2)
    return norm(reverb(out, 0.5, 0.25), 0.85)

def ice_crack():
    """Ice crushing a wooden hull: sharp cracks over a deep groan."""
    d = 2.6; out = np.zeros(int(d * SR))
    for i, at in enumerate([0.0, 0.35, 0.5, 1.1, 1.6]):
        n = int(0.25 * SR)
        place(out, hp(noise(0.25), 800) * env(n, 0.001, 0.08, 6), at, 0.9 - i * 0.1)
    tt = t(d)
    groan = np.sin(2 * np.pi * (70 + 20 * np.sin(2 * np.pi * 0.7 * tt)) * tt) * np.minimum(1, tt / 0.3) * np.exp(-tt * 0.6) * 0.5
    return norm(reverb(out + groan, 0.6, 0.3), 0.85)

def coins():
    """A shower of gold coins: many short metallic pings."""
    d = 1.8; out = np.zeros(int(d * SR))
    rng = np.random.default_rng(7)
    for i in range(40):
        f = rng.uniform(2800, 5200); dd = 0.25; tt = t(dd)
        ping = (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.48 * tt)) * np.exp(-tt * 22)
        place(out, ping, rng.uniform(0, 1.3) ** 1.5, rng.uniform(0.2, 0.5))
    return norm(reverb(out, 0.3, 0.2), 0.8)

def quindar():
    """Apollo radio: a 2525 Hz 'quindar' beep, a burst of static, and a short return beep."""
    d = 1.4; out = np.zeros(int(d * SR))
    tb = t(0.25)
    place(out, np.sin(2 * np.pi * 2525 * tb) * np.minimum(1, np.minimum(tb / 0.005, (0.25 - tb) / 0.005)) * 0.5, 0.0)
    place(out, bandish(noise(0.6), 800, 3000) * 0.25, 0.3)
    tb2 = t(0.25)
    place(out, np.sin(2 * np.pi * 2475 * tb2) * np.minimum(1, np.minimum(tb2 / 0.005, (0.25 - tb2) / 0.005)) * 0.5, 1.0)
    return norm(out, 0.7)

def rain():
    """Steady jungle rain: soft hiss with random drop ticks."""
    d = 6.0; tt = t(d)
    x = bandish(noise(d), 400, 6000) * 0.25
    rng = np.random.default_rng(3)
    for i in range(160):
        n = int(0.03 * SR)
        place(x, hp(noise(0.03), 2000) * env(n, 0.001, 0.02, 6), rng.uniform(0, d - 0.05), rng.uniform(0.1, 0.4))
    return norm(x * np.minimum(1, np.minimum(tt / 0.5, (d - tt) / 0.5)), 0.6)

def birds():
    """Jungle morning: a few chirps and a whistling call over insect buzz."""
    d = 5.0; tt = t(d)
    x = bandish(noise(d), 4000, 7000) * (0.06 + 0.03 * np.sin(2 * np.pi * 9 * tt))
    rng = np.random.default_rng(11)
    for i in range(14):
        dd = 0.12; tc = t(dd)
        f0 = rng.uniform(2200, 3800)
        ch = np.sin(2 * np.pi * (f0 + 1800 * tc / dd) * tc) * np.sin(np.pi * tc / dd)
        place(x, ch, rng.uniform(0, d - 0.2), rng.uniform(0.15, 0.35))
    return norm(reverb(x, 0.6, 0.3), 0.6)

SFX.update({'thunder': thunder, 'train-arrive': train_arrive, 'ice-crack': ice_crack, 'coins': coins, 'quindar': quindar, 'rain': rain, 'birds': birds})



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
