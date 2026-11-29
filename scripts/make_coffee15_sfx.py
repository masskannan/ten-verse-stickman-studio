import math
import os
import random
import struct
import wave

SR = 44100
DURATION = 15.0
TOTAL_SAMPLES = int(SR * DURATION)
FPS = 30.0


def clamp(v, lo=-1.0, hi=1.0):
    return lo if v < lo else hi if v > hi else v


def add_wrapped(buf, start_sec, samples, gain=1.0):
    start_idx = int(round(start_sec * SR)) % TOTAL_SAMPLES
    for i, s in enumerate(samples):
        buf[(start_idx + i) % TOTAL_SAMPLES] += s * gain


def synth_kick():
    n = int(SR * 0.14)
    out = [0.0] * n
    phase = 0.0
    for i in range(n):
        t = i / SR
        freq = 52.0 + 95.0 * math.exp(-t * 38.0)
        phase += 2.0 * math.pi * freq / SR
        out[i] = math.sin(phase) * math.exp(-t * 18.0) * 0.42
    return out


def synth_shaker(rng):
    n = int(SR * 0.05)
    out = [0.0] * n
    prev = 0.0
    for i in range(n):
        t = i / SR
        w = rng.uniform(-1.0, 1.0)
        hp = w - prev * 0.65
        prev = w
        out[i] = hp * math.exp(-t * 75.0) * 0.14
    return out


def synth_alarm():
    n = int(SR * 0.85)
    out = [0.0] * n
    for i in range(n):
        t = i / SR
        ring = 0.5 + 0.5 * math.sin(2.0 * math.pi * 24.0 * t)
        bell = math.sin(2.0 * math.pi * 1380.0 * t) + 0.5 * math.sin(2.0 * math.pi * 2760.0 * t)
        env = math.sin((i / n) * math.pi) ** 0.7
        out[i] = bell * ring * env * 0.36
    return out


def synth_whoosh():
    n = int(SR * 0.55)
    out = [0.0] * n
    phase = 0.0
    for i in range(n):
        u = i / n
        freq = 320.0 + 480.0 * math.sin(u * math.pi)
        phase += 2.0 * math.pi * freq / SR
        out[i] = math.sin(phase) * math.sin(u * math.pi) * 0.32
    return out


def synth_pop():
    n = int(SR * 0.12)
    out = [0.0] * n
    phase = 0.0
    for i in range(n):
        t = i / SR
        freq = 260.0 + 520.0 * (i / n)
        phase += 2.0 * math.pi * freq / SR
        out[i] = math.sin(phase) * math.exp(-t * 28.0) * 0.75
    return out


def synth_splash(rng):
    n = int(SR * 0.32)
    out = [0.0] * n
    lp = 0.0
    for i in range(n):
        t = i / SR
        w = rng.uniform(-1.0, 1.0)
        lp = lp * 0.78 + w * 0.22
        env = math.exp(-t * 9.5) * min(1.0, t * 180.0)
        out[i] = (lp * 0.7 + math.sin(2.0 * math.pi * 620.0 * t) * math.exp(-t * 25.0) * 0.4) * env * 0.55
    return out


def main():
    rng = random.Random(108)
    buf = [0.0] * TOTAL_SAMPLES

    kick = synth_kick()
    shaker = synth_shaker(rng)
    alarm = synth_alarm()
    whoosh = synth_whoosh()
    pop = synth_pop()
    splash = synth_splash(rng)

    # 120 BPM rhythmic pulse (30 beats across 15.0 seconds)
    for beat in range(30):
        t_beat = beat * 0.5
        add_wrapped(buf, t_beat, kick, 0.85 if beat % 2 == 0 else 0.55)
        add_wrapped(buf, t_beat + 0.25, shaker, 0.8)

    # Synced Cartoon Foley Events
    add_wrapped(buf, 0.0, alarm, 0.9)
    add_wrapped(buf, 12 / FPS, whoosh, 0.85)
    add_wrapped(buf, 118 / FPS, pop, 0.95)
    add_wrapped(buf, 123 / FPS, splash, 0.9)
    add_wrapped(buf, 300 / FPS, splash, 0.35)
    add_wrapped(buf, 424 / FPS, alarm, 0.45)

    # Zero-amplitude micro-fades at exact loop edges
    edge = 220
    for i in range(edge):
        g = i / float(edge)
        buf[i] *= g
        buf[TOTAL_SAMPLES - 1 - i] *= g

    peak = max((abs(x) for x in buf), default=1.0)
    scale = 0.90 / peak if peak > 0 else 1.0

    os.makedirs("public/audio", exist_ok=True)
    out_path = "public/audio/coffee_loop15_sfx.wav"
    with wave.open(out_path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        raw = bytearray(TOTAL_SAMPLES * 2)
        for i, s in enumerate(buf):
            struct.pack_into("<h", raw, i * 2, int(round(clamp(s * scale) * 32767.0)))
        wf.writeframes(raw)
    print(f"✅ Wrote {out_path} ({TOTAL_SAMPLES} samples, {DURATION}s, 120 BPM + Foley)")


if __name__ == "__main__":
    main()
