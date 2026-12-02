import asyncio, json, os, subprocess, time, wave
import numpy as np
import edge_tts

BEATS = [
    ("s4a", "s4", "Now comes the point of no return: the event horizon. Imagine crossing an invisible boundary in space. There is no solid wall waiting for you. No explosion. No physical surface.", "EVENT HORIZON", "POINT OF NO RETURN"),
    ("s4b", "s4", "But once you cross it, every possible future direction leads deeper inward. Even light cannot travel outward to escape. From far away, an Earth observer sees your signals delayed and redshifted.", "PERSPECTIVE SPLIT", "EARTH VIEW VS YOUR VIEW"),
    ("s4c", "s4", "You would appear to slow down and fade. Yet from your own perspective, your clock continues ticking normally as you cross the horizon of a large black hole.", "RELATIVITY TWIST", "TWO REALITIES AT ONCE"),
    ("s5a", "s5", "Crossing the edge is not necessarily the most terrifying part. There is something called spaghettification. Imagine your feet are closer to the black hole than your head.", "SPAGHETTIFICATION", "EXTREME TIDAL FORCES"),
    ("s5b", "s5", "Gravity pulls much more strongly on your feet than on your head. As you fall closer, this tidal force stretches your body vertically and compresses it sideways.", "TIDAL STRETCH", "FEET PULL >> HEAD PULL"),
    ("s5c", "s5", "Around a small stellar black hole, tidal forces near the edge are devastating. Around a supermassive black hole, you could cross the horizon without noticing them at first.", "STELLAR VS SUPERMASSIVE", "SIZE CHANGES EVERYTHING"),
    ("s6a", "s6", "Now let us explore something even stranger: time. According to Einstein's General Relativity, stronger gravity slows down the passage of time itself.", "TIME DILATION", "GRAVITY SLOWS TIME"),
    ("s6b", "s6", "Imagine two astronauts: one stays far away, while the other approaches the horizon. Gravitational time dilation is real, measurable even in satellites orbiting Earth.", "MEASURABLE PHYSICS", "NOT SCIENCE FICTION"),
    ("s6c", "s6", "Near a black hole, the difference becomes extreme. One minute on your watch can equal years rushing past back on Earth.", "SPLIT REALITY CLOCKS", "YOUR 1 MIN = YEARS ON EARTH"),
]

async def _tts(text, out_mp3):
    for v in ["en-US-BrianNeural", "en-US-ChristopherNeural"]:
        try: await edge_tts.Communicate(text, v, rate="-2%").save(out_mp3); return
        except Exception as e: print("tts warn:", e); await asyncio.sleep(0.5)
    from gtts import gTTS; gTTS(text=text, lang="en").save(out_mp3)

def ffprobe_dur(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", path], text=True).strip())

def build_mod_b():
    os.makedirs("out/tts_b", exist_ok=True); tl, cur_ms = [], 300
    for bid, sc, line, h1, h2 in BEATS:
        mp3 = f"out/tts_b/{bid}.mp3"
        if not os.path.exists(mp3): asyncio.run(_tts(line, mp3)); time.sleep(0.25)
        dur_ms = int(ffprobe_dur(mp3) * 1000)
        tl.append({"id": bid, "sc": sc, "mp3": mp3, "start_ms": cur_ms, "end_ms": cur_ms + dur_ms, "text": line, "h1": h1, "h2": h2})
        cur_ms += dur_ms + 350
    total_s = (cur_ms + 800) / 1000.0; sr, n = 48000, int(total_s * 48000); t = np.linspace(0, total_s, n, dtype=np.float32)
    drone = 0.14*np.sin(2*np.pi*45*t) + 0.09*np.sin(2*np.pi*67.5*t)
    hb_t = np.mod(np.cumsum(1.0 - 0.67*(t/total_s))/sr, 1.0)
    sig = drone + 0.18*np.exp(-hb_t*25.0)*np.sin(2*np.pi*42*hb_t)
    pan = 0.5 + 0.35*np.sin(2*np.pi*0.08*t); env = np.minimum(1.0, t/1.0)*np.minimum(1.0, (total_s-t)/1.0)
    L = np.clip(sig*env*(1.0-0.3*pan)*18000, -32767, 32767).astype(np.int16)
    R = np.clip(sig*env*(0.7+0.3*pan)*18000, -32767, 32767).astype(np.int16)
    with wave.open("out/mod_b_bgm.wav", "wb") as wf: wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(sr); wf.writeframes(np.column_stack([L, R]).flatten().tobytes())
    def fmt(ms): h, r = divmod(ms, 3600000); m, r = divmod(r, 60000); s, cs = divmod(r // 10, 100); return f"{h}:{m:02d}:{s:02d}.{cs:02d}"
    ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1920", "PlayResY: 1080", "[V4+ Styles]",
           "Format: Name, Fontname, Fontsize, PrimaryColour, BackColour, Bold, Alignment, MarginL, MarginR, MarginV, BorderStyle, Outline, Shadow",
           "Style: Default,DejaVu Sans,38,&H00FFFFFF,&H99000000,-1,2,140,140,48,3,3,0", "[Events]", "Format: Layer, Start, End, Style, Text"]
    for b in tl:
        words = b["text"].split(); chunks = [" ".join(words[k:k+7]) for k in range(0, len(words), 7)]
        tot_ch = max(1, sum(len(c) for c in chunks)); c_ms, span = b["start_ms"], b["end_ms"] - b["start_ms"]
        for c in chunks: dc = int(span*(len(c)/tot_ch)); ass.append(f"Dialogue: 0,{fmt(c_ms)},{fmt(c_ms+dc)},Default,{c}"); c_ms += dc
    open("out/mod_b_subs.ass", "w").write("\n".join(ass)); json.dump({"total_s": total_s, "beats": tl}, open("out/mod_b_tl.json", "w"))
    return total_s, tl
