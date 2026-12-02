import asyncio, json, os, subprocess, time, wave
import numpy as np
import edge_tts

BEATS = [
    ("b1", "Two suns orbit in perfect peace. Predictable for billions of years. Until you add just one more.",
     "THE THREE-BODY PROBLEM", "2 SUNS = PERFECT ORDER", "STABLE FOR BILLIONS OF YEARS"),
    ("b2", "The moment a third star enters, gravity turns into pure chaos. Even Newton and Einstein could not solve it.",
     "ADD ONE MORE STAR", "GRAVITY TURNS TO CHAOS", "3 BODIES = UNSOLVABLE"),
    ("b3", "Watch closely: Blue, Gold, or Pink. Which planet gets flung into deep space first? Lock your guess!",
     "PREDICT THE EJECTION", "BLUE · GOLD · OR PINK?", "LOCK YOUR GUESS IN 3... 2... 1..."),
    ("b4", "Shift one star by just zero point zero zero zero one. At first they match, then tear into opposite futures.",
     "BUTTERFLY SENSITIVITY", "INITIAL SHIFT: 0.0001", "TINY SHIFT = OPPOSITE FUTURES"),
    ("b5", "If Earth had three suns, seasons would vanish. One day freezing ice, the next day boiling fire.",
     "WHAT IF EARTH HAD 3 SUNS?", "CHAOTIC CLIMATE EXTREMES", "ICE ONE DAY · FIRE THE NEXT"),
    ("b6", "Yet hidden inside chaos are rare miracles, like this figure-eight dance. Tap Like if this is hypnotic.",
     "ISLAND OF ORDER", "FIGURE-8 ORBIT (1993)", "TAP LIKE IF THIS IS HYPNOTIC"),
    ("b7", "Even our closest neighbor, Alpha Centauri, is a real three-star system dancing right now.",
     "ALPHA CENTAURI · 4.37 LY", "REAL 3-STAR SYSTEM", "ALPHA A + B + PROXIMA"),
    ("b8", "Next episode: what happens when a star falls into a Black Hole? Subscribe so you don't miss it, because...",
     "NEXT: BLACK HOLE COLLAPSE", "SUBSCRIBE FOR PART 2", "FOLLOW FOR DAILY PHYSICS"),
]

async def _tts(text, out_mp3):
    for i, v in enumerate(["en-US-AndrewNeural", "en-US-GuyNeural"]):
        try:
            await edge_tts.Communicate(text, v, rate="+5%").save(out_mp3)
            return
        except Exception as e:
            print("edge-tts warn:", e); await asyncio.sleep(0.5)
    from gtts import gTTS
    gTTS(text=text, lang="en").save(out_mp3)

def ffprobe_dur(path):
    return float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", path], text=True).strip())

def build_audio_and_subs():
    os.makedirs("out/tts", exist_ok=True)
    timeline, cur_ms = [], 120
    for bid, line, h1, h2, bot in BEATS:
        mp3 = f"out/tts/{bid}.mp3"
        asyncio.run(_tts(line, mp3)); time.sleep(0.3)
        dur_ms = int(ffprobe_dur(mp3) * 1000)
        start_ms, end_ms = cur_ms, cur_ms + dur_ms
        cur_ms = end_ms + 90
        timeline.append({"id": bid, "mp3": mp3, "start_ms": start_ms,
                         "end_ms": end_ms, "text": line, "h1": h1, "h2": h2, "bot": bot})
    total_s = max(55.0, (cur_ms + 700) / 1000.0)
    sr, n = 48000, int(total_s * 48000)
    t = np.linspace(0, total_s, n, dtype=np.float32)
    aud = 0.13*np.sin(2*np.pi*55*t) + 0.08*np.sin(2*np.pi*82.41*t) + 0.05*np.sin(2*np.pi*110*t + 0.5*np.sin(0.6*t))
    for i, b in enumerate(timeline):
        s_idx = int((b["start_ms"] / 1000.0) * sr)
        w_len = min(int(0.28 * sr), n - s_idx)
        if w_len > 0:
            wt = np.linspace(0, 0.28, w_len, dtype=np.float32)
            freq = 135.0 if i in (1, 2, 4) else 420.0
            aud[s_idx:s_idx+w_len] += 0.26 * np.exp(-wt * 12.0) * np.sin(2 * np.pi * (freq * np.exp(-wt * 4.0)) * wt)
    env = np.minimum(1.0, t / 0.6) * np.minimum(1.0, (total_s - t) / 0.8)
    pcm = np.clip(aud * env * 18500, -32767, 32767).astype(np.int16)
    with wave.open("out/bgm.wav", "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(sr)
        wf.writeframes(np.column_stack([pcm, pcm]).flatten().tobytes())
    def fmt(ms):
        h, r = divmod(ms, 3600000); m, r = divmod(r, 60000); s, cs = divmod(r // 10, 100)
        return f"{h}:{m:02d}:{s:02d}.{cs:02d}"
    ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "[V4+ Styles]",
           "Format: Name, Fontname, Fontsize, PrimaryColour, BackColour, Bold, Alignment, MarginL, MarginR, MarginV, BorderStyle, Outline, Shadow",
           "Style: Default,DejaVu Sans,46,&H00FFFFFF,&H80000000,-1,2,70,180,620,1,4,0",
           "[Events]", "Format: Layer, Start, End, Style, Text"]
    for b in timeline:
        words = b["text"].split()
        chunks = [" ".join(words[k:k+3]) for k in range(0, len(words), 3)]
        tot_ch = max(1, sum(len(c) for c in chunks))
        c_ms, span = b["start_ms"], b["end_ms"] - b["start_ms"]
        for c in chunks:
            d_c = int(span * (len(c) / tot_ch))
            ass.append(f"Dialogue: 0,{fmt(c_ms)},{fmt(c_ms+d_c)},Default,{{\\fscx110\\fscy110\\t(0,80,\\fscx100\\fscy100)}}{c.upper()}")
            c_ms += d_c
    open("out/subs.ass", "w").write("\n".join(ass))
    json.dump({"total_s": total_s, "beats": timeline}, open("out/timeline.json", "w"), indent=2)
    return total_s, timeline
