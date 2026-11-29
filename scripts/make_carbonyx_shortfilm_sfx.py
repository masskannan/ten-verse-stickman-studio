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
rng = random.Random(42)

for i in range(N):
    t = i / SR
    val = 0.0

    # 0-10s: Space-to-Street orbital wind plunge
    if t < 10.5:
        env = math.sin(min(1.0, t / 10.0) * math.pi)
        val += (rng.uniform(-1, 1) * 0.25 + math.sin(2 * math.pi * (65 + t * 8) * t) * 0.12) * env * 0.65

    # 9.5-52s: Rain alley ambience + subtle electric hum
    if 9.5 <= t <= 52.5:
        val += rng.uniform(-1, 1) * 0.04 + math.sin(2 * math.pi * 55 * t) * 0.03

    # 12-18s: Wet footsteps
    for step_t in [12.0, 13.0, 14.0, 15.0, 16.0, 17.0]:
        if step_t <= t < step_t + 0.14:
            dt = t - step_t
            val += math.exp(-dt * 28.0) * (math.sin(2 * math.pi * 110 * dt) * 0.35 + rng.uniform(-1, 1) * 0.2)

    # 2-3 frames early: Cyan eyes ignite (20.9s) & scarf whip (23.9s)
    if 20.9 <= t < 21.8:
        dt = t - 20.9
        val += math.exp(-dt * 6.0) * math.sin(2 * math.pi * 520 * dt) * 0.26
    if 23.9 <= t < 24.5:
        dt = t - 23.9
        val += math.exp(-dt * 12.0) * (rng.uniform(-1, 1) * 0.55 + math.sin(2 * math.pi * (380 - dt * 250) * dt) * 0.35)

    # 2-3 frames early: Shockwave impact (32.9s)
    if 32.9 <= t < 35.0:
        dt = t - 32.9
        freq = 120.0 * math.exp(-dt * 2.5) + 36.0
        val += math.exp(-dt * 2.8) * math.sin(2 * math.pi * freq * dt) * 0.85
        if dt < 0.25:
            val += math.exp(-dt * 15.0) * rng.uniform(-1, 1) * 0.45

    # 41.9-51.5s: Sonic flight wind shear
    if 41.9 <= t < 51.5:
        dt = t - 41.9
        env = math.sin(min(1.0, dt / 9.6) * math.pi)
        val += env * (math.sin(2 * math.pi * (140 + dt * 35) * t) * 0.22 + rng.uniform(-1, 1) * 0.32)

    # 51.9-60s: (?) Rift pulsing hum
    if 51.9 <= t <= 60.0:
        dt = t - 51.9
        pulse = 0.5 + 0.5 * math.sin(2 * math.pi * 1.2 * dt)
        val += (math.sin(2 * math.pi * 64 * t) * 0.22 + math.sin(2 * math.pi * 192 * t) * 0.08) * (0.4 + 0.6 * pulse)

    samples[i] = clamp(val)

raw_wav = Path("public/audio/_raw_carbonyx_shortfilm.wav")
final_wav = Path("public/audio/carbonyx_shortfilm_sfx.wav")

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
print("SFX_OK:", final_wav)
