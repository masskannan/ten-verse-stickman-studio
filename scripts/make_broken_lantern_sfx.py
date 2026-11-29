import math
import random
import struct
import subprocess
import wave
from pathlib import Path

SR = 44100
DUR = 60.0
N = int(SR * DUR)

def clamp(x: float) -> float:
    return max(-1.0, min(1.0, x))

samples = [0.0] * N
rng = random.Random(108)

for i in range(N):
    t = i / SR
    val = 0.0

    # 0.0-2.2s: Orbital spark wind plunge -> 2.20s sharp puddle Plip! (2 frames early)
    if t < 2.25:
        env = math.sin((t / 2.25) * math.pi)
        val += (rng.uniform(-1, 1) * 0.28 + math.sin(2 * math.pi * (95 + t * 140) * t) * 0.14) * env * 0.7
    if 2.20 <= t < 2.55:
        dt = t - 2.20
        freq = 720.0 + dt * 1900.0
        val += math.exp(-dt * 18.0) * math.sin(2 * math.pi * freq * dt) * 0.75

    # 3.0-15.0s: Rain alley + wet footsteps + lantern glass rattle
    if 3.0 <= t <= 15.0:
        val += rng.uniform(-1, 1) * 0.035
    for step_t in [4.5, 5.7, 6.9, 8.1, 9.3, 10.5]:
        if step_t <= t < step_t + 0.14:
            dt = t - step_t
            val += math.exp(-dt * 26.0) * (math.sin(2 * math.pi * 105 * dt) * 0.35 + rng.uniform(-1, 1) * 0.2)

    # 11.8s: Heavy crimson stomp + 12.15s glass lantern shatter
    if 11.8 <= t < 12.6:
        dt = t - 11.8
        val += math.exp(-dt * 9.0) * math.sin(2 * math.pi * 58 * dt) * 0.75
    if 12.15 <= t < 13.0:
        dt = t - 12.15
        shatter = (math.sin(2 * math.pi * 2400 * dt) * 0.35 + math.sin(2 * math.pi * 3900 * dt) * 0.25 + rng.uniform(-1, 1) * 0.45)
        val += math.exp(-dt * 11.0) * shatter

    # 17.5s: Cyan eyes ignite in darkness
    if 17.5 <= t < 18.4:
        dt = t - 17.5
        val += math.exp(-dt * 5.0) * math.sin(2 * math.pi * 540 * dt) * 0.28

    # 25.4s: Whip-pan scarf rescue crack (2 frames early)
    if 25.4 <= t < 26.1:
        dt = t - 25.4
        val += math.exp(-dt * 13.0) * (rng.uniform(-1, 1) * 0.6 + math.sin(2 * math.pi * (420 - dt * 280) * dt) * 0.35)

    # 31.9s: Massive Shockwave sub-bass + stone slide (2 frames early before 32.0s)
    if 31.9 <= t < 34.8:
        dt = t - 31.9
        freq = 130.0 * math.exp(-dt * 2.8) + 34.0
        val += math.exp(-dt * 2.4) * math.sin(2 * math.pi * freq * dt) * 0.9
        if dt < 0.35:
            val += math.exp(-dt * 14.0) * rng.uniform(-1, 1) * 0.5

    # 40.0s: Warm Amber ember chime pickup
    if 40.0 <= t < 41.6:
        dt = t - 40.0
        val += math.exp(-dt * 3.5) * (math.sin(2 * math.pi * 660 * dt) * 0.22 + math.sin(2 * math.pi * 990 * dt) * 0.14)

    # 41.9-51.8s: Sonic flight rising wind shear
    if 41.9 <= t < 51.8:
        dt = t - 41.9
        env = math.sin(min(1.0, dt / 9.9) * math.pi)
        val += env * (math.sin(2 * math.pi * (150 + dt * 42) * t) * 0.24 + rng.uniform(-1, 1) * 0.34)

    # 51.9-60.0s: Restrained (?) Rift low hum fading cleanly
    if 51.9 <= t <= 60.0:
        dt = t - 51.9
        fade = 1.0 if t < 58.0 else max(0.0, (60.0 - t) / 2.0)
        pulse = 0.5 + 0.5 * math.sin(2 * math.pi * 1.25 * dt)
        val += (math.sin(2 * math.pi * 64 * t) * 0.22 + math.sin(2 * math.pi * 192 * t) * 0.08) * (0.45 + 0.55 * pulse) * fade

    samples[i] = clamp(val)

raw_wav = Path("public/audio/_raw_broken_lantern.wav")
final_wav = Path("public/audio/broken_lantern_sfx.wav")

with wave.open(str(raw_wav), "wb") as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    buf = bytearray()
    for s in samples:
        buf.extend(struct.pack("<h", int(clamp(s) * 32767)))
    wf.writeframes(bytes(buf))

subprocess.run([
    "ffmpeg", "-y", "-i", str(raw_wav),
    "-af", "loudnorm=I=-14:TP=-1.0:LRA=7",
    "-ac", "2", "-ar", "44100", str(final_wav)
], check=True)
raw_wav.unlink(missing_ok=True)
print("BROKEN_LANTERN_SFX_OK:", final_wav)
