import glob, json, os, struct, subprocess, wave

with open("src/lore/ep01_maxloop_sound_cues.json", encoding="utf-8") as f:
    cfg = json.load(f)

SR = cfg["sampleRate"]
TOTAL = int(cfg["durationSec"] * SR)
mix = [0.0] * TOTAL

def read_mono_wav(path):
    tmp = path + ".tmp44k.wav"
    subprocess.run(["ffmpeg", "-y", "-i", path, "-ac", "1", "-ar", str(SR), "-sample_fmt", "s16", tmp],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    with wave.open(tmp, "rb") as wf:
        frames = wf.readframes(wf.getnframes())
    os.remove(tmp)
    return [v / 32768.0 for v in struct.unpack(f"<{len(frames)//2}h", frames)]

def resolve_sfx(ref):
    if ref.startswith("kenney:"):
        kw = ref.split(":", 1)[1].lower()
        m = sorted(glob.glob(f"public/sfx/kenney_ui/**/*{kw}*.*", recursive=True))
        if not m:
            m = sorted(glob.glob("public/sfx/kenney_ui/**/*.wav", recursive=True) + glob.glob("public/sfx/kenney_ui/**/*.ogg", recursive=True))
        return m[0]
    return os.path.join("public/sfx", ref)

cache = {}
def get_samples(ref):
    p = resolve_sfx(ref)
    if p not in cache:
        cache[p] = read_mono_wav(p)
    return cache[p]

for bed in cfg["ambientBeds"]:
    s = get_samples(bed["sfx"])
    i0, i1 = int(bed["startSec"] * SR), min(TOTAL, int(bed["endSec"] * SR))
    for i in range(i0, i1):
        mix[i] += s[(i - i0) % len(s)] * bed["gain"]

duck = [1.0] * TOTAL
for cue in cfg["cues"]:
    if cue["gain"] >= 0.80:
        c0 = int(cue["timeSec"] * SR)
        for k in range(c0, min(TOTAL, c0 + int(0.40 * SR))):
            duck[k] = min(duck[k], 0.38)
mix = [mix[i] * duck[i] for i in range(TOTAL)]

for cue in cfg["cues"]:
    s = get_samples(cue["sfx"])
    i0 = int(cue["timeSec"] * SR)
    for j, val in enumerate(s):
        if 0 <= i0 + j < TOTAL:
            mix[i0 + j] += val * cue["gain"]

peak = max((abs(x) for x in mix), default=1.0)
scale = 0.94 / peak if peak > 0 else 1.0
os.makedirs("public/audio", exist_ok=True)
out_wav = "public/audio/ep01_maxloop_sfx.wav"
with wave.open(out_wav, "w") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    raw = bytearray()
    for x in mix:
        v = int(max(-0.98, min(0.98, x * scale * 1.3)) * 32767)
        raw.extend(struct.pack("<hh", v, v))
    wf.writeframes(bytes(raw))
print(f"MIXED_MAXLOOP_OK: {out_wav}")
