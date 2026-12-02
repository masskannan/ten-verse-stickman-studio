import asyncio, json, os, subprocess, time, wave
import numpy as np
import edge_tts

BEATS = [
    ("s7a", "s7", "Now we reach a mystery that has challenged physicists for decades. What happens to information inside a black hole? Quantum mechanics says information cannot simply disappear.", "THE BIGGEST MYSTERY", "INFORMATION PARADOX"),
    ("s7b", "s7", "Stephen Hawking introduced an extraordinary idea: black holes are not completely black. They slowly release energy through a theoretical process called Hawking radiation.", "HAWKING RADIATION", "QUANTUM EDGE EFFECT"),
    ("s7c", "s7", "Over unimaginably vast timescales, a black hole could lose mass and eventually evaporate. If it disappears completely, what happens to all the information that fell inside?", "EVAPORATION", "WHERE DOES INFORMATION GO?"),
    ("s7d", "s7", "Does it escape encoded in the radiation, or are we missing something fundamental about reality? Physicists still investigate this paradox today.", "UNSOLVED FRONTIER", "QUANTUM MEETS GRAVITY"),
    ("s8a", "s8", "Think about what we have just explored. A star collapses. Spacetime bends. Light loses its escape route, and time flows at different speeds.", "THE BIG PICTURE", "NATURAL COSMIC LABS"),
    ("s8b", "s8", "Black holes are not merely cosmic monsters. They are natural laboratories where quantum physics meets the strongest gravity in the universe.", "LIMITS OF REALITY", "TESTING PHYSICS ITSELF"),
    ("s9a", "s9", "But there is an even bigger mystery waiting beyond this horizon. What if everything we can see is only a tiny fraction of something far larger?", "BEYOND THE HORIZON", "THE NEXT MYSTERY"),
    ("s9b", "s9", "In our next journey, we will explore the Big Bang, cosmic expansion, and what exists beyond the observable universe. Subscribe to continue the journey.", "NEXT: OBSERVABLE UNIVERSE", "SUBSCRIBE FOR EPISODE 02"),
]

async def _tts(text, out_mp3):
    for v in ["en-US-BrianNeural", "en-US-ChristopherNeural"]:
        try: await edge_tts.Communicate(text, v, rate="-2%").save(out_mp3); return
        except Exception as e: print("tts warn:", e); await asyncio.sleep(0.5)
    from gtts import gTTS; gTTS(text=text, lang="en").save(out_mp3)

def ffprobe_dur(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", path], text=True).strip())

def build_mod_c():
    os.makedirs("out/tts_c", exist_ok=True); tl, cur_ms = [], 300
    for bid, sc, line, h1, h2 in BEATS:
        mp3 = f"out/tts_c/{bid}.mp3"
        if not os.path.exists(mp3): asyncio.run(_tts(line, mp3)); time.sleep(0.25)
        dur_ms = int(ffprobe_dur(mp3) * 1000)
        tl.append({"id": bid, "sc": sc, "mp3": mp3, "start_ms": cur_ms, "end_ms": cur_ms + dur_ms, "text": line, "h1": h1, "h2": h2})
        cur_ms += dur_ms + 350
    total_s = (cur_ms + 1200) / 1000.0; sr, n = 48000, int(total_s * 48000); t = np.linspace(0, total_s, n, dtype=np.float32)
    drone = 0.13*np.sin(2*np.pi*48*t) + 0.08*np.sin(2*np.pi*72*t) + 0.05*np.sin(2*np.pi*108*t + 0.3*np.sin(0.25*t))
    pan = 0.5 + 0.35 * np.sin(2 * np.pi * 0.08 * t); env = np.minimum(1.0, t / 1.0) * np.minimum(1.0, (total_s - t) / 1.5)
    L = np.clip(drone * env * (1.0 - 0.3*pan) * 18000, -32767, 32767).astype(np.int16)
    R = np.clip(drone * env * (0.7 + 0.3*pan) * 18000, -32767, 32767).astype(np.int16)
    with wave.open("out/mod_c_bgm.wav", "wb") as wf: wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(sr); wf.writeframes(np.column_stack([L, R]).flatten().tobytes())
    def fmt(ms): h, r = divmod(ms, 3600000); m, r = divmod(r, 60000); s, cs = divmod(r // 10, 100); return f"{h}:{m:02d}:{s:02d}.{cs:02d}"
    ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1920", "PlayResY: 1080", "[V4+ Styles]",
           "Format: Name, Fontname, Fontsize, PrimaryColour, BackColour, Bold, Alignment, MarginL, MarginR, MarginV, BorderStyle, Outline, Shadow",
           "Style: Default,DejaVu Sans,38,&H00FFFFFF,&H99000000,-1,2,140,140,48,3,3,0", "[Events]", "Format: Layer, Start, End, Style, Text"]
    for b in tl:
        words = b["text"].split(); chunks = [" ".join(words[k:k+7]) for k in range(0, len(words), 7)]
        tot_ch = max(1, sum(len(c) for c in chunks)); c_ms, span = b["start_ms"], b["end_ms"] - b["start_ms"]
        for c in chunks: dc = int(span * (len(c)/tot_ch)); ass.append(f"Dialogue: 0,{fmt(c_ms)},{fmt(c_ms+dc)},Default,{c}"); c_ms += dc
    open("out/mod_c_subs.ass", "w").write("\n".join(ass)); json.dump({"total_s": total_s, "beats": tl}, open("out/mod_c_tl.json", "w"))
    return total_s, tl
