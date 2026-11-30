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

left = [0.0] * N
right = [0.0] * N
rng = random.Random(108)

for i in range(N):
    t = i / SR
    c = 0.0
    pan = 0.0  # -1 left, +1 right

    # 0.0-2.5s: Orbital plunge wind -> crisp water splash (no cartoon boing)
    if t < 2.5:
        env = math.sin((t / 2.5) * math.pi)
        c += (rng.uniform(-1, 1) * 0.25 + math.sin(2 * math.pi * (80 + t * 110) * t) * 0.14) * env * 0.65
    if 2.40 <= t < 2.85:
        dt = t - 2.40
        c += math.exp(-dt * 14.0) * (rng.uniform(-1, 1) * 0.45 + math.sin(2 * math.pi * 165 * dt) * 0.4)

    # 3.0-51.5s: Continuous rain + dark city ambience bed (NO dead silence!)
    if 3.0 <= t <= 51.5:
        c += rng.uniform(-1, 1) * 0.032 + math.sin(2 * math.pi * 54 * t) * 0.02

    # Wet footsteps (4.5..10s)
    for step_t in [4.5, 5.7, 6.9, 8.1, 9.3]:
        if step_t <= t < step_t + 0.12:
            dt = t - step_t
            c += math.exp(-dt * 28.0) * (math.sin(2 * math.pi * 98 * dt) * 0.35 + rng.uniform(-1, 1) * 0.18)

    # 10.2s: Threat heavy lunge thud + 12.1s Drone glass shatter + debris settle
    if 10.2 <= t < 10.8:
        dt = t - 10.2
        c += math.exp(-dt * 10.0) * math.sin(2 * math.pi * 62 * dt) * 0.72
        pan = 0.35
    if 12.1 <= t < 13.4:
        dt = t - 12.1
        c += math.exp(-dt * 10.0) * (math.sin(2 * math.pi * 2200 * dt) * 0.25 + rng.uniform(-1, 1) * 0.48)
    if 12.8 <= t < 13.8:
        dt = t - 12.8
        c += math.exp(-dt * 7.0) * math.sin(2 * math.pi * 1450 * dt) * 0.12

    # 15.0-29.5s: Sub-bass tension swell + 16.5s deep eye ignite + 23.0s scarf whip L->R
    if 15.0 <= t < 29.5:
        c += math.sin(2 * math.pi * 46 * t) * 0.11
    if 16.4 <= t < 17.6:
        dt = t - 16.4
        c += math.exp(-dt * 4.5) * math.sin(2 * math.pi * 110 * dt) * 0.35
    if 22.8 <= t < 23.6:
        dt = t - 22.8
        c += math.exp(-dt * 11.0) * (rng.uniform(-1, 1) * 0.58 + math.sin(2 * math.pi * (380 - dt * 240) * dt) * 0.32)
        pan = -0.6 + dt * 1.2

    # 30.8s HIT 1 (Light Snap) + 32.0s HIT 2 (Heavy Knee) + 33.0-34.0s Riser -> 34.0s HIT 3 Shockwave
    if 30.8 <= t < 31.3:
        dt = t - 30.8
        c += math.exp(-dt * 16.0) * (rng.uniform(-1, 1) * 0.52 + math.sin(2 * math.pi * 240 * dt) * 0.45)
        pan = -0.25
    if 32.0 <= t < 32.6:
        dt = t - 32.0
        c += math.exp(-dt * 9.0) * (math.sin(2 * math.pi * (150 * math.exp(-dt * 3.0) + 48) * dt) * 0.78 + rng.uniform(-1, 1) * 0.35)
        pan = 0.2
    if 33.0 <= t < 34.0:
        dt = t - 33.0
        c += dt * math.sin(2 * math.pi * (55 + dt * 95) * dt) * 0.38
    if 34.0 <= t < 37.2:
        dt = t - 34.0
        freq = 135.0 * math.exp(-dt * 2.8) + 32.0
        c += math.exp(-dt * 2.2) * math.sin(2 * math.pi * freq * dt) * 0.92
        if dt < 0.45:
            c += math.exp(-dt * 11.0) * rng.uniform(-1, 1) * 0.52

    # 38.5s: Low soft core hum pickup (no doorbell chime)
    if 38.5 <= t < 40.2:
        dt = t - 38.5
        c += math.exp(-dt * 3.0) * math.sin(2 * math.pi * 130 * dt) * 0.26

    # 41.8-51.8s: Sonic Boom launch + Doppler jet wind
    if 41.8 <= t < 42.6:
        dt = t - 41.8
        c += math.exp(-dt * 5.0) * (math.sin(2 * math.pi * 75 * dt) * 0.8 + rng.uniform(-1, 1) * 0.4)
    if 42.0 <= t < 51.8:
        dt = t - 42.0
        env = math.sin(min(1.0, dt / 9.8) * math.pi)
        c += env * (math.sin(2 * math.pi * (95 + dt * 22) * t) * 0.22 + rng.uniform(-1, 1) * 0.26)

    # 51.8-60.0s: High-altitude wind + Rift hum + 59.5-60.0s seamless loop crossfade
    if 51.8 <= t <= 60.0:
        dt = t - 51.8
        fade = 1.0 if t < 59.0 else max(0.25, (60.0 - t) / 1.0)
        pulse = 0.5 + 0.5 * math.sin(2 * math.pi * 1.25 * dt)
        c += (math.sin(2 * math.pi * 62 * t) * 0.22 + rng.uniform(-1, 1) * 0.08) * (0.45 + 0.55 * pulse) * fade

    l_gain = math.sqrt(max(0.0, 0.5 - 0.5 * pan))
    r_gain = math.sqrt(max(0.0, 0.5 + 0.5 * pan))
    left[i] = clamp(c * l_gain * 1.35)
    right[i] = clamp(c * r_gain * 1.35)

raw_wav = Path("public/audio/_raw_broken_lantern.wav")
final_wav = Path("public/audio/broken_lantern_sfx.wav")

with wave.open(str(raw_wav), "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    buf = bytearray()
    for l_s, r_s in zip(left, right):
        buf.extend(struct.pack("<hh", int(l_s * 32767), int(r_s * 32767)))
    wf.writeframes(bytes(buf))

subprocess.run([
    "ffmpeg", "-y", "-i", str(raw_wav),
    "-af", "loudnorm=I=-14:TP=-1.0:LRA=7",
    "-ac", "2", "-ar", "44100", str(final_wav)
], check=True)
raw_wav.unlink(missing_ok=True)
print("V3_STEREO_SFX_OK:", final_wav)
