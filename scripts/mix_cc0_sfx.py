import glob
import json
import os
import struct
import subprocess
import wave

with open("src/lore/ep01_sound_cues.json", encoding="utf-8") as f:
    cfg = json.load(f)

SR = cfg["sampleRate"]
TOTAL = int(cfg["durationSec"] * SR)
mix = [0.0] * TOTAL

def read_mono_wav(path):
    tmp = path + ".tmp44k.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-i", path, "-ac", "1", "-ar", str(SR), "-sample_fmt", "s16", tmp],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        check=True,
    )
    with wave.open(tmp, "rb") as wf:
        frames = wf.readframes(wf.getnframes())
    os.remove(tmp)
    count = len(frames) // 2
    vals = struct.unpack(f"<{count}h", frames)
    return [v / 32768.0 for v in vals]

def resolve_sfx(ref):
    if ref.startswith("kenney:"):
        kw = ref.split(":", 1)[1].lower()
        matches = sorted(glob.glob(f"public/sfx/kenney_ui/**/*{kw}*.*", recursive=True))
        if not matches:
            matches = sorted(glob.glob("public/sfx/kenney_ui/**/*.wav", recursive=True) + glob.glob("public/sfx/kenney_ui/**/*.ogg", recursive=True))
        return matches[0]
    return os.path.join("public/sfx", ref)

cache = {}
def get_samples(ref):
    path = resolve_sfx(ref)
    if path not in cache:
        cache[path] = read_mono_wav(path)
    return cache[path]

for bed in cfg["ambientBeds"]:
    samples = get_samples(bed["sfx"])
    i0 = int(bed["startSec"] * SR)
    i1 = min(TOTAL, int(bed["endSec"] * SR))
    g = bed["gain"]
    for i in range(i0, i1):
        mix[i] += samples[(i - i0) % len(samples)] * g

duck_env = [1.0] * TOTAL
for cue in cfg["cues"]:
    if cue["gain"] >= 0.80:
        c0 = int(cue["timeSec"] * SR)
        c1 = min(TOTAL, c0 + int(0.45 * SR))
        for k in range(c0, c1):
            duck_env[k] = min(duck_env[k], 0.38)
mix = [mix[i] * duck_env[i] for i in range(TOTAL)]

for cue in cfg["cues"]:
    samples = get_samples(cue["sfx"])
    i0 = int(cue["timeSec"] * SR)
    g = cue["gain"]
    for j, s in enumerate(samples):
        idx = i0 + j
        if 0 <= idx < TOTAL:
            mix[idx] += s * g

peak = max((abs(x) for x in mix), default=1.0)
target = 0.94  # -0.5 dBFS Booster Master
scale = target / peak if peak > 0 else 1.0

os.makedirs("public/audio", exist_ok=True)
out_wav = "public/audio/ep01_cinema_sfx.wav"
with wave.open(out_wav, "w") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    raw = bytearray()
    for x in mix:
        boosted = max(-0.98, min(0.98, x * scale * 1.35))
        v = int(boosted * 32767)
        raw.extend(struct.pack("<hh", v, v))
    wf.writeframes(bytes(raw))

print(f"MIXED_3LAYER_AUDIO_OK: {out_wav}")
