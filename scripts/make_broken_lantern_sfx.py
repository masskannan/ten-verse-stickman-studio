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
lp_rain = 0.0  # FIX #111: Low-pass state for smooth rain instead of harsh white noise

for i in range(N):
    t = i / SR
    c = 0.0
    pan = 0.0
    lp_rain = lp_rain * 0.88 + rng.uniform(-1, 1) * 0.12

    # Continuous smooth rain bed (0..50s)
    if t <= 50.0:
        c += lp_rain * 0.14

    # FIX #114: Layer 110-165Hz phone-speaker punch harmonics alongside 38Hz sub-bass on impacts
    for hit_t, dur, amp, p in [(2.4, 0.45, 0.7, 0.0), (10.2, 0.8, 0.85, 0.25), (25.8, 0.45, 0.6, -0.25), (27.0, 0.55, 0.78, 0.2), (29.0, 2.8, 0.92, 0.0)]:
        if hit_t <= t < hit_t + dur:
            dt = t - hit_t
            sub = math.sin(2 * math.pi * (125 * math.exp(-dt * 3.0) + 36) * dt)
            punch = math.sin(2 * math.pi * 145 * dt) * 0.45  # Audible on mobile speakers!
            c += math.exp(-dt * (3.2 if dur > 1.5 else 10.0)) * (sub * 0.65 + punch + lp_rain * 0.4) * amp
            pan = p

    # Sonic flight Doppler wind (38..50s) & Rift hum (50..60s)
    if 38.0 <= t < 50.0:
        dt = t - 38.0
        env = math.sin(min(1.0, dt / 12.0) * math.pi)
        c += env * (math.sin(2 * math.pi * (95 + dt * 20) * t) * 0.18 + lp_rain * 0.55)
    if 50.0 <= t <= 60.0:
        dt = t - 50.0
        c += (math.sin(2 * math.pi * 64 * t) * 0.22 + lp_rain * 0.25) * (0.6 + 0.4 * math.sin(2 * math.pi * 1.2 * dt))

    # FIX #118, #119: 15ms loop-safe fade-in at 0.0s and fade-out at 60.0s
    if t < 0.015:
        c *= t / 0.015
    elif t > 59.95:
        c *= (60.0 - t) / 0.05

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

subprocess.run(["ffmpeg", "-y", "-i", str(raw_wav), "-af", "loudnorm=I=-14:TP=-1.0:LRA=7", "-ac", "2", "-ar", "44100", "-b:a", "192k", str(final_wav)], check=True)
raw_wav.unlink(missing_ok=True)
print("V6_PHONE_SPEAKER_SFX_OK")
