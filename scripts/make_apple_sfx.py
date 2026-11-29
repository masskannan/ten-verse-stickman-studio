import math
import os
import random
import struct
import wave

SR = 44100
DURATION = 30.0
TOTAL_SAMPLES = int(SR * DURATION)
FPS = 30.0


def clamp(v, lo=-1.0, hi=1.0):
    return lo if v < lo else hi if v > hi else v


def add_wrapped(buf, start_sec, samples, gain=1.0):
    start_idx = int(round(start_sec * SR)) % TOTAL_SAMPLES
    n = len(samples)
    for i in range(n):
        idx = (start_idx + i) % TOTAL_SAMPLES
        buf[idx] += samples[i] * gain


def synth_leaf_rustle(dur, rng):
    n = int(SR * dur)
    out = [0.0] * n
    lp = 0.0
    for i in range(n):
        t = i / n
        env = math.sin(t * math.pi) ** 1.4
        w = rng.uniform(-1.0, 1.0)
        lp = lp * 0.72 + w * 0.28
        hp = w - lp
        out[i] = hp * env * 0.35
    return out


def synth_stem_snap(rng):
    n = int(SR * 0.028)
    out = [0.0] * n
    for i in range(n):
        t = i / SR
        env = math.exp(-t * 190.0)
        out[i] = (math.sin(2 * math.pi * 1650.0 * t) * 0.55 + rng.uniform(-0.45, 0.45)) * env
    return out


def synth_whoosh(dur=0.72):
    n = int(SR * dur)
    out = [0.0] * n
    phase = 0.0
    for i in range(n):
        u = i / n
        freq = 880.0 * (0.28 ** u)
        phase += 2.0 * math.pi * freq / SR
        env = math.sin(u * math.pi) * 0.42
        out[i] = math.sin(phase) * env
    return out


def synth_bonk(rng):
    n = int(SR * 0.22)
    out = [0.0] * n
    for i in range(n):
        t = i / SR
        tone = math.sin(2.0 * math.pi * 180.0 * t) * math.exp(-t / 0.060)
        burst = rng.uniform(-1.0, 1.0) * math.exp(-t / 0.018) * 0.55
        out[i] = (tone * 0.9 + burst) * 0.95
    return out


def synth_clang(rng):
    n = int(SR * 0.42)
    out = [0.0] * n
    freqs = (510.0, 885.0, 1420.0, 2190.0)
    for i in range(n):
        t = i / SR
        env = math.exp(-t / 0.12)
        s = sum(math.sin(2.0 * math.pi * f * t) for f in freqs) * 0.25
        hit = rng.uniform(-1.0, 1.0) * math.exp(-t / 0.015) * 0.5
        out[i] = (s * env + hit) * 0.85
    return out


def synth_boing(dur=0.34):
    n = int(SR * dur)
    out = [0.0] * n
    phase = 0.0
    for i in range(n):
        t = i / SR
        u = i / n
        freq = 210.0 + 270.0 * u + math.sin(2.0 * math.pi * 18.0 * t) * 42.0
        phase += 2.0 * math.pi * freq / SR
        env = math.exp(-t * 5.2) * min(1.0, u * 18.0)
        out[i] = math.sin(phase) * env * 0.55
    return out


def synth_twinkle(freq):
    n = int(SR * 0.26)
    out = [0.0] * n
    for i in range(n):
        t = i / SR
        env = math.exp(-t / 0.075) * min(1.0, t * 250.0)
        out[i] = (math.sin(2.0 * math.pi * freq * t) + 0.35 * math.sin(4.0 * math.pi * freq * t)) * env * 0.28
    return out


def synth_snore(dur=0.68, rng=None):
    n = int(SR * dur)
    out = [0.0] * n
    lp = 0.0
    for i in range(n):
        t = i / SR
        u = i / n
        env = math.sin(u * math.pi) ** 1.5
        buzz = math.sin(2.0 * math.pi * (98.0 + 18.0 * u) * t)
        buzz += 0.45 * math.sin(2.0 * math.pi * 196.0 * t)
        noise = rng.uniform(-0.3, 0.3) if rng else 0.0
        lp = lp * 0.88 + (buzz * 0.4 + noise) * 0.12
        out[i] = lp * env * 0.55
    return out


def synth_apple_roll(dur=1.25, rng=None):
    n = int(SR * dur)
    out = [0.0] * n
    lp = 0.0
    for i in range(n):
        t = i / SR
        u = i / n
        env = math.sin(u * math.pi) * (1.0 - 0.5 * u)
        mod = 0.6 + 0.4 * math.sin(2.0 * math.pi * 9.5 * t)
        w = rng.uniform(-1.0, 1.0) if rng else 0.0
        lp = lp * 0.93 + w * 0.07
        out[i] = lp * env * mod * 0.75
    return out


def synth_thud(rng):
    n = int(SR * 0.16)
    out = [0.0] * n
    for i in range(n):
        t = i / SR
        env = math.exp(-t / 0.045)
        out[i] = (math.sin(2.0 * math.pi * 92.0 * t) * 0.8 + rng.uniform(-0.25, 0.25) * math.exp(-t / 0.02)) * env * 0.65
    return out


def main():
    rng = random.Random(42)
    buf = [0.0] * TOTAL_SAMPLES

    rustle = synth_leaf_rustle(0.55, rng)
    snap = synth_stem_snap(rng)
    whoosh = synth_whoosh(0.72)
    bonk = synth_bonk(rng)
    clang = synth_clang(rng)
    boing = synth_boing(0.34)
    thud = synth_thud(rng)
    tw1 = synth_twinkle(1760.0)
    tw2 = synth_twinkle(2349.3)
    tw3 = synth_twinkle(2637.0)
    snore = synth_snore(0.68, rng)
    roll = synth_apple_roll(1.25, rng)

    for cycle in range(5):
        def t_at(local_f):
            return ((cycle * 180 + local_f - 12) % 900) / FPS

        add_wrapped(buf, t_at(4), rustle, 0.55)
        add_wrapped(buf, t_at(25), snap, 0.75)
        add_wrapped(buf, t_at(30), whoosh, 0.65)

        if cycle == 3:
            add_wrapped(buf, t_at(52), clang, 0.95)
        else:
            add_wrapped(buf, t_at(52), bonk, 1.0)
        add_wrapped(buf, t_at(54), boing, 0.65)

        if cycle == 1:
            add_wrapped(buf, t_at(64), bonk, 0.95)
            add_wrapped(buf, t_at(66), boing, 0.6)
        elif cycle == 4:
            add_wrapped(buf, t_at(40), whoosh, 0.5)
            add_wrapped(buf, t_at(50), whoosh, 0.5)
            add_wrapped(buf, t_at(62), bonk, 0.95)
            add_wrapped(buf, t_at(72), bonk, 0.95)

        if cycle != 2:
            add_wrapped(buf, t_at(84), thud, 0.75)
            add_wrapped(buf, t_at(102), snore, 0.55)

        add_wrapped(buf, t_at(92), tw1, 0.55)
        add_wrapped(buf, t_at(106), tw2, 0.55)
        add_wrapped(buf, t_at(120), tw3, 0.55)
        add_wrapped(buf, t_at(94), roll, 0.65)
        add_wrapped(buf, t_at(112), rustle, 0.45)

    # Zero-amplitude micro-fades at exact loop edges to prevent any click
    edge = 220
    for i in range(edge):
        g = i / float(edge)
        buf[i] *= g
        buf[TOTAL_SAMPLES - 1 - i] *= g

    peak = max((abs(x) for x in buf), default=1.0)
    scale = 0.88 / peak if peak > 0 else 1.0

    os.makedirs("public/audio", exist_ok=True)
    out_path = "public/audio/apple_loop_sfx.wav"
    with wave.open(out_path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        raw = bytearray(TOTAL_SAMPLES * 2)
        for i, s in enumerate(buf):
            val = int(round(clamp(s * scale) * 32767.0))
            struct.pack_into("<h", raw, i * 2, val)
        wf.writeframes(raw)
    print(f"Wrote {out_path} ({TOTAL_SAMPLES} samples, {DURATION}s, 44.1kHz mono)")


if __name__ == "__main__":
    main()
