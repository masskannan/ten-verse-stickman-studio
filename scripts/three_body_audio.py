import asyncio, json, os, subprocess, time, wave
import numpy as np
import edge_tts

BEATS = [
    ("b1", "Two planets orbit in perfect peace. Predictable forever.",
     "THE THREE-BODY PROBLEM", "TWO BODIES = PERFECT ORDER", "PREDICTABLE FOREVER"),
    ("b2", "Add just ONE more planet, and even supercomputers fail. No formula can solve it.",
     "ADD ONE MORE BODY", "GRAVITATIONAL CHAOS BEGINS", "3 BODIES = UNSOLVABLE"),
    ("b3", "Shift one planet by zero point zero zero zero one. Seconds later, it gets flung into deep space.",
     "BUTTERFLY SENSITIVITY", "SHIFT: 0.0001 UNITS", "SAME LAWS · OPPOSITE FUTURES"),
    ("b4", "Yet hidden inside this chaos are rare islands of order, like this impossible figure-eight dance.",
     "ISLAND OF ORDER", "FIGURE-8 ORBIT (1993)", "3 BODIES · 1 INFINITY LOOP"),
    ("b5", "Our nearest star system, Alpha Centauri, is locked in this exact three-body dance right now.",
     "ALPHA CENTAURI · 4.37 LY", "OUR NEAREST NEIGHBOR", "ORDER HIDES INSIDE CHAOS"),
]

async def _tts(text, out_mp3):
    for i, v in enumerate(["en-US-AndrewNeural", "en-US-GuyNeural"]):
        try:
            await edge_tts.Communicate(text, v, rate="+12%").save(out_mp3)
            return
        except Exception as e:
            print("edge-tts warn:", e)
            await asyncio.sleep(0.5)
    try:
        from gtts import gTTS
        gTTS(text=text, lang="en").save(out_mp3)
        subprocess.run(["ffmpeg", "-y", "-i", out_mp3, "-filter:a", "atempo=1.18", out_mp3 + ".tmp.mp3"], check=True)
        os.replace(out_mp3 + ".tmp.mp3", out_mp3)
        return
    except Exception as e:
        print("gTTS warn:", e)
    subprocess.run(["espeak-ng", "-s", "165", "-w", out_mp3 + ".wav", text], check=True)
    subprocess.run(["ffmpeg", "-y", "-i", out_mp3 + ".wav", out_mp3], check=True)

def ffprobe_dur(path):
    return float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", path], text=True).strip())

def build_audio_and_subs():
    os.makedirs("out/tts", exist_ok=True)
    timeline, cur_ms = [], 120
    for bid, line, h1, h2, bot in BEATS:
        mp3 = f"out/tts/{bid}.mp3"
        asyncio.run(_tts(line, mp3))
        time.sleep(0.3)
        dur_ms = int(ffprobe_dur(mp3) * 1000)
        start_ms, end_ms = cur_ms, cur_ms + dur_ms
        cur_ms = end_ms + 90  # Zero-lag 90ms tight cut
        timeline.append({"id": bid, "mp3": mp3, "start_ms": start_ms,
                         "end_ms": end_ms, "text": line, "h1": h1, "h2": h2, "bot": bot})
    total_s = (cur_ms + 700) / 1000.0
    sr, n = 48000, int(total_s * 48000)
    t = np.linspace(0, total_s, n, dtype=np.float32)
    aud = 0.13*np.sin(2*np.pi*55*t) + 0.08*np.sin(2*np.pi*82.41*t) + 0.05*np.sin(2*np.pi*110*t + 0.5*np.sin(0.6*t))
    for i, b in enumerate(timeline):
        s_idx = int((b["start_ms"] / 1000.0) * sr)
        w_len = min(int(0.28 * sr), n - s_idx)
        if w_len > 0:
            wt = np.linspace(0, 0.28, w_len, dtype=np.float32)
            freq = 140.0 if i in (1, 2) else 420.0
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
           "Style: Default,DejaVu Sans,48,&H00FFFFFF,&H80000000,-1,2,70,180,620,1,4,0",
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
