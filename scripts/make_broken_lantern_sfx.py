import json, math, random, struct, subprocess, wave
from pathlib import Path

SR, DUR = 48000, 60.0
N = int(SR * DUR)
ep = json.loads(Path("src/lore/universal_episode.json").read_text(encoding="utf-8"))
shots = ep.get("shots", [])
fps = ep.get("fps", 30)

rng = random.Random(105)
L = [0.0] * N
R = [0.0] * N

# 1. Pink-filtered rain bed + silent acting ducking
b0 = b1 = b2 = 0.0
for i in range(N):
    w = rng.uniform(-1.0, 1.0)
    b0 = 0.997 * b0 + w * 0.029
    b1 = 0.985 * b1 + w * 0.032
    b2 = 0.950 * b2 + w * 0.048
    pink = (b0 + b1 + b2 + w * 0.015) * 0.14
    L[i] = pink + rng.uniform(-0.004, 0.004)
    R[i] = pink * 0.95 - rng.uniform(-0.004, 0.004)

def add_hit(t_sec, f_base, dur_s=0.28, amp=0.55, glitch=False):
    lead = max(0, int((t_sec - 0.066) * SR))
    s0 = max(0, int(t_sec * SR))
    for k in range(max(0, s0 - lead)):
        idx = lead + k
        if idx < N:
            env = (k / max(1, s0 - lead)) * 0.18
            L[idx] += rng.uniform(-1, 1) * env
            R[idx] += rng.uniform(-1, 1) * env
    cnt = int(dur_s * SR)
    for k in range(cnt):
        idx = s0 + k
        if idx >= N: break
        t = k / SR
        env = math.exp(-t * 14.0)
        tone = math.sin(2 * math.pi * (f_base * math.exp(-t * 4.5)) * t)
        harm = 0.45 * math.sin(2 * math.pi * 145.0 * t)
        snap = (rng.uniform(-1, 1) * math.exp(-t * 45.0)) * (0.9 if glitch else 0.4)
        val = (tone * 0.7 + harm + snap) * env * amp
        L[idx] += val
        R[idx] += val * 0.94

t_acc = 0.0
combo_step = 0
for sh in shots:
    d_sec = sh["durFrames"] / fps
    shake = sh.get("shake", 0)
    pose = sh.get("hero", {}).get("pose", "")
    hy = sh.get("hero", {}).get("y", 1380)
    if pose == "wave":
        s_a, s_b = int(t_acc * SR), min(N, int((t_acc + d_sec) * SR))
        for i in range(s_a, s_b):
            L[i] *= 0.62; R[i] *= 0.62
    if shake >= 6:
        combo_step += 1
        add_hit(t_acc + 0.15, 115 + combo_step * 22, 0.32, 0.65, glitch=(sh["id"] == 5))
    elif sh["id"] == 1:
        add_hit(t_acc + 0.45, 95, 0.35, 0.48)
    if hy < 1200:
        s_a, s_b = int(t_acc * SR), min(N, int((t_acc + d_sec) * SR))
        for i in range(s_a, s_b):
            env = 0.16 * math.sin(math.pi * (i - s_a) / max(1, s_b - s_a))
            wind = math.sin(2 * math.pi * 190.0 * (i / SR)) * 0.25 + rng.uniform(-0.5, 0.5)
            L[i] += wind * env; R[i] += wind * env * 0.9
    t_acc += d_sec

# Zero-crossing 30ms fade-in/out for seamless loop
fade = int(0.03 * SR)
for i in range(fade):
    g = i / fade
    L[i] *= g; R[i] *= g
    L[N - 1 - i] *= g; R[N - 1 - i] *= g

raw_p = Path("public/audio/raw_sfx.wav")
raw_p.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(raw_p), "wb") as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
    frames = bytearray()
    for l, r in zip(L, R):
        il = max(-32767, min(32767, int(l * 28000)))
        ir = max(-32767, min(32767, int(r * 28000)))
        frames += struct.pack("<hh", il, ir)
    wf.writeframes(bytes(frames))

out_p = Path("public/audio/broken_lantern_sfx.wav")
subprocess.run(["ffmpeg", "-y", "-i", str(raw_p), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), "-ac", "2", str(out_p)], check=True)
raw_p.unlink(missing_ok=True)
print("PART_3_AUDIO_48KHZ_OK")
