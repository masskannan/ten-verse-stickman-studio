import json, os, struct, subprocess, wave

with open("src/lore/reel_manifest.json", encoding="utf-8") as f:
    cfg = json.load(f)

SR = 44100
total_sec = sum(c["durationSec"] for c in cfg["clips"])
TOTAL = int(total_sec * SR)
mix = [0.0] * TOTAL

# Ensure starter 1080x1920 plates exist if user hasn't dropped AI clips yet
os.makedirs("public/clips", exist_ok=True)
colors = ["0x111315", "0x1C1E22", "0x06141c"]
for idx, clip in enumerate(cfg["clips"]):
    p = os.path.join("public", clip["src"])
    if not os.path.exists(p) and clip["type"] == "image":
        c = colors[idx % len(colors)]
        subprocess.run(
            ["ffmpeg", "-y", "-f", "lavfi", "-i", f"color=c={c}:s=1080x1920:d=1", "-frames:v", "1", p],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True
        )

def read_mono(path):
    tmp = path + ".tmp44k.wav"
    subprocess.run(["ffmpeg", "-y", "-i", path, "-ac", "1", "-ar", str(SR), "-sample_fmt", "s16", tmp],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    with wave.open(tmp, "rb") as wf:
        frames = wf.readframes(wf.getnframes())
    os.remove(tmp)
    return [v / 32768.0 for v in struct.unpack(f"<{len(frames)//2}h", frames)]

bed = read_mono("public/sfx/cinema/sub_tension_bed.wav")
for i in range(TOTAL):
    mix[i] += bed[i % len(bed)] * 0.28

t = 0.0
for clip in cfg["clips"]:
    sfx_path = os.path.join("public/sfx", clip.get("sfx", "cinema/whoosh_fast.wav"))
    if os.path.exists(sfx_path):
        samples = read_mono(sfx_path)
        i0 = int(t * SR)
        for j, v in enumerate(samples):
            if i0 + j < TOTAL:
                mix[i0 + j] += v * 0.90
    t += clip["durationSec"]

peak = max((abs(x) for x in mix), default=1.0)
scale = 0.94 / peak if peak > 0 else 1.0
os.makedirs("public/audio", exist_ok=True)
out_wav = "public/audio/reel_master_sfx.wav"
with wave.open(out_wav, "w") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    raw = bytearray()
    for x in mix:
        v = int(max(-0.98, min(0.98, x * scale * 1.25)) * 32767)
        raw.extend(struct.pack("<hh", v, v))
    wf.writeframes(bytes(raw))
print(f"MIXED_MANIFEST_AUDIO_OK: {out_wav} ({total_sec}s)")
