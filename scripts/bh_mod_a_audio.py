import asyncio, json, os, subprocess, time, wave
import numpy as np
import edge_tts

BEATS = [
    ("s1a", "s1", "Imagine you are floating alone in deep space. Ahead of you lies an object so dense that not even light can escape.", "BLACK HOLE", "EVENT HORIZON APPROACH"),
    ("s1b", "s1", "No solid surface. No visible bottom. And if you fell inside, time itself would behave differently for you than for anyone watching from Earth.", "RELATIVITY", "TIME & LIGHT DISTORT"),
    ("s1c", "s1", "So what actually happens the moment you cross that invisible boundary? Let's find out.", "POINT OF NO RETURN", "CROSSING THE HORIZON"),
    ("s2a", "s2", "First, a black hole is not an empty hole. It forms when a massive star runs out of fuel and its core collapses into a tiny point.", "CORE COLLAPSE", "STELLAR-MASS BLACK HOLE"),
    ("s2b", "s2", "Yet a black hole does not magically suck in the entire universe. If our Sun were replaced by a black hole of the exact same mass, Earth would keep orbiting normally.", "EQUAL-MASS MYTH", "EARTH'S ORBIT CONTINUES"),
    ("s2c", "s2", "The real danger begins only when you get close enough for spacetime curvature to dominate.", "EXTREME GRAVITY", "CLOSE-RANGE DANGER"),
    ("s3a", "s3", "Now look at the glowing ring around it. That is not the black hole itself, but superheated plasma spiraling inward, called an accretion disk.", "ACCRETION DISK", "SUPERHEATED PLASMA"),
    ("s3b", "s3", "Stranger still, gravity bends light from behind the black hole, wrapping the disk above and below in a phenomenon called gravitational lensing.", "GRAVITATIONAL LENSING", "SPACETIME BENDS LIGHT"),
]

async def _tts(text, out_mp3):
    for v in ["en-US-BrianNeural", "en-US-ChristopherNeural"]:
        try:
            await edge_tts.Communicate(text, v, rate="-2%").save(out_mp3); return
        except Exception as e:
            print("tts warn:", e); await asyncio.sleep(0.5)
    from gtts import gTTS
    gTTS(text=text, lang="en").save(out_mp3)

def ffprobe_dur(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", path], text=True).strip())

def build_mod_a():
    os.makedirs("out/tts_a", exist_ok=True)
    tl, cur_ms = [], 300
    for bid, sc, line, h1, h2 in BEATS:
        mp3 = f"out/tts_a/{bid}.mp3"
        if not os.path.exists(mp3): asyncio.run(_tts(line, mp3)); time.sleep(0.25)
        dur_ms = int(ffprobe_dur(mp3) * 1000)
        tl.append({"id": bid, "sc": sc, "mp3": mp3, "start_ms": cur_ms, "end_ms": cur_ms + dur_ms, "text": line, "h1": h1, "h2": h2})
        cur_ms += dur_ms + 350
    total_s = (cur_ms + 800) / 1000.0
    sr, n = 48000, int(total_s * 48000)
    t = np.linspace(0, total_s, n, dtype=np.float32)
    pan = 0.5 + 0.35 * np.sin(2 * np.pi * 0.08 * t)
    drone = 0.14*np.sin(2*np.pi*48*t) + 0.09*np.sin(2*np.pi*72*t) + 0.05*np.sin(2*np.pi*96*t + 0.4*np.sin(0.3*t))
    hb_t = np.mod(t, 1.0)
    hb = 0.12 * np.exp(-hb_t * 28.0) * np.sin(2*np.pi*42*hb_t)
    sig = drone + hb
    env = np.minimum(1.0, t / 1.0) * np.minimum(1.0, (total_s - t) / 1.0)
    L = np.clip(sig * env * (1.0 - 0.3*pan) * 18000, -32767, 32767).astype(np.int16)
    R = np.clip(sig * env * (0.7 + 0.3*pan) * 18000, -32767, 32767).astype(np.int16)
    with wave.open("out/mod_a_bgm.wav", "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(sr)
        wf.writeframes(np.column_stack([L, R]).flatten().tobytes())
    def fmt(ms):
        h, r = divmod(ms, 3600000); m, r = divmod(r, 60000); s, cs = divmod(r // 10, 100)
        return f"{h}:{m:02d}:{s:02d}.{cs:02d}"
    ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1920", "PlayResY: 1080", "[V4+ Styles]",
           "Format: Name, Fontname, Fontsize, PrimaryColour, BackColour, Bold, Alignment, MarginL, MarginR, MarginV, BorderStyle, Outline, Shadow",
           "Style: Default,DejaVu Sans,38,&H00FFFFFF,&H99000000,-1,2,140,140,48,3,3,0",
           "[Events]", "Format: Layer, Start, End, Style, Text"]
    for b in tl:
        words = b["text"].split(); chunks = [" ".join(words[k:k+7]) for k in range(0, len(words), 7)]
        tot_ch = max(1, sum(len(c) for c in chunks)); c_ms, span = b["start_ms"], b["end_ms"] - b["start_ms"]
        for c in chunks:
            dc = int(span * (len(c)/tot_ch)); ass.append(f"Dialogue: 0,{fmt(c_ms)},{fmt(c_ms+dc)},Default,{c}"); c_ms += dc
    open("out/mod_a_subs.ass", "w").write("\n".join(ass))
    json.dump({"total_s": total_s, "beats": tl}, open("out/mod_a_tl.json", "w"))
    return total_s, tl
