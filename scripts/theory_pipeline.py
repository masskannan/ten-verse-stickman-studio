import argparse, json, math, subprocess, time, wave
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30

def fonts():
    p = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    if Path(p).exists():
        return ImageFont.truetype(p, 58), ImageFont.truetype(p, 34), ImageFont.truetype(p, 26)
    d = ImageFont.load_default()
    return d, d, d

def hud(dr, ch, title, sub, f1, f2, f3, bot=""):
    dr.text((W // 2, 195), ch, fill=(0, 245, 212), font=f3, anchor="mm")
    dr.text((W // 2, 275), title, fill=(255, 255, 255), font=f1, anchor="mm")
    dr.text((W // 2, 355), sub, fill=(195, 208, 222), font=f2, anchor="mm")
    dr.text((W // 2, 415), "@Techwithkanna", fill=(115, 130, 150), font=f3, anchor="mm")
    if bot:
        dr.text((W // 2, 1210), bot, fill=(255, 200, 90), font=f2, anchor="mm", align="center")

def ass_time(sec: float) -> str:
    h = int(sec // 3600); m = int((sec % 3600) // 60); s = sec % 60
    return f"{h}:{m:02d}:{s:05.2f}"

def audio_first_sync(out_wav: Path, out_ass: Path, beats):
    sr, ins, filts, timed, cur_ms = 48000, [], [], [], 250
    for idx, (min_ms, line) in enumerate(beats):
        mp3 = out_wav.with_name(f"tts_{idx}.mp3")
        for att in range(4):
            v = "en-US-AndrewNeural" if att < 2 else "en-US-GuyNeural"
            r = subprocess.run(["edge-tts", "--voice", v, "--rate=+2%", "--text", line, "--write-media", str(mp3)])
            if r.returncode == 0 and mp3.exists() and mp3.stat().st_size > 1000:
                break
            time.sleep(1.5 * (att + 1))
        else:
            raise RuntimeError(f"TTS failed: {mp3}")
        dur_s = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(mp3)]).decode().strip())
        start_ms = max(min_ms, cur_ms + 220)
        end_ms = start_ms + int(dur_s * 1000)
        cur_ms = end_ms
        timed.append((start_ms / 1000.0, end_ms / 1000.0, line))
        ins += ["-i", str(mp3)]
        filts.append(f"[{idx+1}:a]adelay={start_ms}|{start_ms},volume=1.3[a{idx}]")
        time.sleep(0.4)

    total_s = max(58.0, min(60.0, (cur_ms + 900) / 1000.0))
    n = int(sr * total_s); t = np.arange(n, dtype=np.float64) / sr
    sig = (0.28*np.sin(2*np.pi*110*t) + 0.20*np.sin(2*np.pi*164.81*t)) * 0.14
    fade = int(0.35 * sr); sig[:fade] *= np.linspace(0, 1, fade); sig[-fade:] *= np.linspace(1, 0, fade)
    bed = out_wav.with_name("bed.wav")
    pcm = np.clip(sig * 32767, -32767, 32767).astype("<i2")
    with wave.open(str(bed), "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(sr)
        wf.writeframes(np.column_stack((pcm, pcm)).tobytes())

    vm = "".join(f"[a{i}]" for i in range(len(beats)))
    fc = (";".join(filts) + f";{vm}amix=inputs={len(beats)}:duration=longest:normalize=0[vo];"
          "[vo]asplit=2[vo_sc][vo_mix];[0:a][vo_sc]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=350[bgm];"
          "[bgm][vo_mix]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[aout]")
    subprocess.run(["ffmpeg", "-y", "-i", str(bed), *ins, "-filter_complex", fc, "-map", "[aout]", "-ar", "48000", "-ac", "2", str(out_wav)], check=True)
    bed.unlink(missing_ok=True)
    for idx in range(len(beats)): out_wav.with_name(f"tts_{idx}.mp3").unlink(missing_ok=True)

    hdr = ("[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\n\n"
           "[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,Alignment,MarginL,MarginR,MarginV,Outline,Shadow\n"
           "Style: Pop,DejaVu Sans,42,&H00FFFFFF,&H00000000,&H80000000,-1,2,70,70,560,3,0\n\n"
           "[Events]\nFormat: Layer,Start,End,Style,Text\n")
    out_ass.write_text(hdr + "\n".join(f"Dialogue: 0,{ass_time(s)},{ass_time(e)},Pop,{txt}" for s, e, txt in timed) + "\n", encoding="utf-8")
    return total_s, timed

def render_pythagoras(out_mp4: Path):
    beats = [
        (200, "Why does a three-four-five triangle always lock at ninety degrees?"),
        (6000, "Ancient India and Babylon used this exact rule centuries before Pythagoras."),
        (15000, "Build a square on each side. Nine tiles plus sixteen tiles fill the twenty-five square completely."),
        (30000, "Now watch Bhaskara's proof. Rearrange four triangles, and the empty space equals C squared."),
        (45000, "Today this simple geometry powers GPS distances, architecture, and three-D games."),
        (53500, "Simple math shapes our world. Follow Tech with Kanna.")
    ]
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    wav_p, ass_p = out_mp4.with_suffix(".wav"), out_mp4.with_suffix(".ass")
    total_s, timed = audio_first_sync(wav_p, ass_p, beats)
    total_f = int(round(total_s * FPS))
    t2, t3, t4 = int(timed[2][0]*FPS), int(timed[3][0]*FPS), int(timed[4][0]*FPS)
    f1, f2, f3 = fonts()
    cmd = ["ffmpeg", "-y", "-f", "rawvideo", "-vcodec", "rawvideo", "-s", f"{W}x{H}", "-pix_fmt", "rgb24",
           "-r", str(FPS), "-i", "-", "-i", str(wav_p), "-c:v", "libx264", "-crf", "18", "-preset", "veryfast",
           "-vf", f"ass={ass_p},format=yuv420p", "-color_range", "tv", "-colorspace", "bt709",
           "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "192k", "-shortest", str(out_mp4)]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    cx, cy = W // 2, 810

    for f in range(total_f):
        img = Image.new("RGB", (W, H), (0, 0, 0)); dr = ImageDraw.Draw(img)
        if f < t2:
            p = min(1.0, f / 90.0)
            A, B, C = (cx - 120, cy + 120), (cx - 120, cy - 120), (cx + 200, cy + 120)
            dr.line([A, (A[0], A[1] + (B[1]-A[1])*p)], fill=(0, 245, 212), width=6)
            if p > 0.3: dr.line([A, (A[0] + (C[0]-A[0])*min(1,(p-0.3)/0.7), A[1])], fill=(255, 183, 3), width=6)
            if p > 0.6: dr.line([B, C], fill=(255, 0, 60), width=6)
            if p > 0.9: dr.rectangle([A[0], A[1]-28, A[0]+28, A[1]], outline=(255, 255, 255), width=3)
            bot = "3² + 4² = 5² (9 + 16 = 25)" if f < 180 else "BAUDHAYANA (800 BCE) & PLIMPTON 322"
            hud(dr, "1/4 · THE 3-4-5 SECRET", "PYTHAGOREAN THEOREM", "WHY DOES A² + B² = C² WORK?", f1, f2, f3, bot)
        elif f < t3:
            k = (f - t2) / max(1, (t3 - t2)); u = 42; ox, oy = cx - 80, cy + 70
            dr.polygon([(ox, oy), (ox, oy - 3*u), (ox + 4*u, oy)], outline=(255,255,255), width=4)
            for r in range(3):
                for c in range(3):
                    dr.rectangle([ox-(c+1)*u+2, oy-(r+1)*u+2, ox-c*u-2, oy-r*u-2], fill=(0, 245, 212), outline=(0,0,0))
            for r in range(4):
                for c in range(4):
                    dr.rectangle([ox+c*u+2, oy+r*u+2, ox+(c+1)*u-2, oy+(r+1)*u-2], fill=(255, 183, 3), outline=(0,0,0))
            for idx in range(int(min(25, k * 34))):
                r, c = divmod(idx, 5); col = (0, 245, 212) if idx < 9 else (255, 183, 3)
                dr.rectangle([ox+180+c*34, oy-210+r*34, ox+180+(c+1)*34-3, oy-210+(r+1)*34-3], fill=col)
            dr.rectangle([ox+178, oy-212, ox+180+5*34, oy-212+5*34], outline=(255, 0, 60), width=4)
            hud(dr, "2/4 · PROOF BY AREA", "9 + 16 = 25 SQUARES", "VISUAL UNIT-SQUARE PROOF", f1, f2, f3, "BOTH LEG SQUARES FILL C²")
        elif f < t4:
            k = min(1.0, (f - t3) / 220.0); S = 320; x0, y0 = cx - S//2, cy - S//2
            dr.rectangle([x0, y0, x0+S, y0+S], outline=(255, 255, 255), width=4); sh = int(k * 110)
            tris = [[(x0, y0), (x0+130, y0), (x0, y0+190)], [(x0+S, y0+sh), (x0+S, y0+130+sh), (x0+S-190, y0+sh)],
                    [(x0+S, y0+S), (x0+S-130, y0+S), (x0+S, y0+S-190)], [(x0, y0+S-sh), (x0, y0+S-130-sh), (x0+190, y0+S-sh)]]
            for tr in tris: dr.polygon(tr, fill=(0, 180, 170), outline=(255, 255, 255))
            hud(dr, "3/4 · BHASKARA'S PROOF", "REARRANGE 4 TRIANGLES", "SAME BOX · EQUAL EMPTY AREA", f1, f2, f3, "EMPTY SPACE: C² = A² + B²")
        else:
            k = f - t4; idx = min(2, k // 125)
            titles = [("GPS DISTANCE", "SHORTEST DIAGONAL PATH", (0, 245, 212)),
                      ("ARCHITECTURE", "PERFECT 90° CORNERS", (255, 183, 3)),
                      ("3D GAMES", "REAL-TIME PIXEL DISTANCE", (255, 0, 60))]
            tl, sl, col = titles[idx]; ang = k * 0.04
            dr.polygon([(cx + math.cos(ang + i*2.1)*180, cy + math.sin(ang + i*2.1)*130) for i in range(3)], outline=col, width=6)
            hud(dr, "4/4 · REAL-WORLD USES", tl, "ILLUSTRATIVE VISUALIZATION", f1, f2, f3, sl)
        proc.stdin.write(img.tobytes())
    proc.stdin.close(); proc.wait(); wav_p.unlink(missing_ok=True); ass_p.unlink(missing_ok=True)
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(out_mp4)]).decode().strip())
    assert 55.0 <= dur <= 60.5, f"QA duration failed: {dur}"
    meta = {"episode": "EP02_PYTHAGORAS", "duration_sec": round(dur, 2),
            "title": "Pythagorean Theorem Explained 📐 | Why a² + b² = c² Always Works",
            "description": "Visual proof of a² + b² = c² in 60s: 3-4-5 secret, 9+16=25 unit squares, Bhaskara's proof & GPS/3D uses.\n\nFollow @Techwithkanna for 1 visual theory every day!\n#PythagoreanTheorem #Mathematics #Geometry #ScienceShorts #TechWithKanna"}
    out_mp4.with_suffix(".json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(f"STEP_2_OK: {out_mp4} ({dur:.2f}s)")

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--episode", default="ep02_pythagoras"); ap.add_argument("--out", default="out/daily_theory.mp4")
    args = ap.parse_args()
    if args.episode == "ep01_chaos":
        subprocess.run(["python3", "scripts/chaos_explainer_reel.py", "--out", args.out], check=True)
    else:
        render_pythagoras(Path(args.out))
