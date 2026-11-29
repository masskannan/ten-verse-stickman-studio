import math
import os
import struct
import subprocess
import wave

SR = 44100
CINEMA_DIR = "public/sfx/cinema"
KENNEY_DIR = "public/sfx/kenney_ui"

os.makedirs(CINEMA_DIR, exist_ok=True)

if not os.path.exists(os.path.join(KENNEY_DIR, ".git")):
    subprocess.run(
        ["git", "clone", "--depth", "1", "https://github.com/Calinou/kenney-ui-audio.git", KENNEY_DIR],
        check=False,
    )

def save_wav(filename, samples):
    path = os.path.join(CINEMA_DIR, filename)
    with wave.open(path, "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        raw = bytearray()
        for s in samples:
            v = max(-0.98, min(0.98, s))
            raw.extend(struct.pack("<h", int(v * 32767)))
        wf.writeframes(bytes(raw))

def gen_wind_harp_bed(dur=25.0):
    n = int(SR * dur)
    out = []
    for i in range(n):
        t = i / SR
        hum = 0.25 * math.sin(2 * math.pi * 65.4 * t) + 0.14 * math.sin(2 * math.pi * 130.8 * t)
        mod = 0.6 + 0.4 * math.sin(2 * math.pi * 0.25 * t)
        out.append(hum * mod)
    return out

def gen_sub_tension_bed(dur=23.0):
    n = int(SR * dur)
    return [0.35 * math.sin(2 * math.pi * 46.0 * (i / SR)) * (0.7 + 0.3 * math.sin(2 * math.pi * 0.4 * (i / SR))) for i in range(n)]

def gen_warp_bed(dur=11.5):
    n = int(SR * dur)
    out = []
    for i in range(n):
        t = i / SR
        f = 180 + 140 * math.sin(2 * math.pi * 0.6 * t)
        out.append(0.24 * math.sin(2 * math.pi * f * t))
    return out

def gen_shing():
    n = int(SR * 0.75)
    out = []
    for i in range(n):
        t = i / SR
        env = math.exp(-t * 5.5)
        s = 0.45 * math.sin(2 * math.pi * 2400 * t) + 0.35 * math.sin(2 * math.pi * 3650 * t)
        out.append(s * env)
    return out

def gen_boom():
    n = int(SR * 1.4)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / SR
        f = 115 * math.exp(-t * 4.0) + 32
        phase += 2 * math.pi * f / SR
        env = math.exp(-t * 2.8)
        out.append(0.85 * math.sin(phase) * env)
    return out

def gen_whoosh():
    n = int(SR * 0.65)
    out = []
    lp = 0.0
    seed = 98765
    for i in range(n):
        t = i / SR
        seed = (1103515245 * seed + 12345) & 0x7FFFFFFF
        w = (seed / 0x3FFFFFFF) - 1.0
        alpha = 0.04 + 0.14 * math.sin(math.pi * (i / n))
        lp = lp + alpha * (w - lp)
        env = math.sin(math.pi * (i / n))
        out.append(lp * env * 1.8)
    return out

def gen_boing():
    n = int(SR * 0.55)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / SR
        f = 280 + 220 * math.sin(2 * math.pi * 14 * t) + 180 * t
        phase += 2 * math.pi * f / SR
        out.append(0.65 * math.sin(phase) * math.exp(-t * 4.5))
    return out

def gen_glass_shatter():
    n = int(SR * 0.9)
    out = []
    seed = 44321
    for i in range(n):
        t = i / SR
        seed = (1103515245 * seed + 12345) & 0x7FFFFFFF
        w = (seed / 0x3FFFFFFF) - 1.0
        ring = 0.35 * math.sin(2 * math.pi * 4200 * t) + 0.3 * math.sin(2 * math.pi * 5800 * t)
        out.append((0.45 * w + ring) * math.exp(-t * 5.0))
    return out

def gen_punch():
    n = int(SR * 0.25)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / SR
        f = 190 * math.exp(-t * 18.0) + 45
        phase += 2 * math.pi * f / SR
        out.append(0.85 * math.sin(phase) * math.exp(-t * 12.0))
    return out

def gen_heartbeat():
    n = int(SR * 0.45)
    out = []
    for i in range(n):
        t = i / SR
        b1 = math.exp(-((t - 0.06) / 0.035) ** 2) * math.sin(2 * math.pi * 55 * t)
        b2 = 0.65 * math.exp(-((t - 0.22) / 0.035) ** 2) * math.sin(2 * math.pi * 48 * t)
        out.append(0.8 * (b1 + b2))
    return out

save_wav("wind_harp_bed.wav", gen_wind_harp_bed())
save_wav("sub_tension_bed.wav", gen_sub_tension_bed())
save_wav("warp_ambience_bed.wav", gen_warp_bed())
save_wav("shing_blade.wav", gen_shing())
save_wav("crater_boom.wav", gen_boom())
save_wav("whoosh_fast.wav", gen_whoosh())
save_wav("scarf_snag_boing.wav", gen_boing())
save_wav("glass_shatter.wav", gen_glass_shatter())
save_wav("punch_heavy.wav", gen_punch())
save_wav("heartbeat_deep.wav", gen_heartbeat())
print("CC0_SFX_INSTALLED_OK")

os.makedirs("public/audio", exist_ok=True)
import shutil
shutil.copyfile(os.path.join(CINEMA_DIR, "sub_tension_bed.wav"), "public/audio/hum.wav")
shutil.copyfile(os.path.join(CINEMA_DIR, "crater_boom.wav"), "public/audio/crash.wav")
shutil.copyfile(os.path.join(CINEMA_DIR, "heartbeat_deep.wav"), "public/audio/heartbeat.wav")
print("DEV_AUDIO_PLACEHOLDERS_READY")
