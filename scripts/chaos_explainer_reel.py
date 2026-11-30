import argparse, math, subprocess, time, wave
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
TOTAL = 60 * FPS

def fonts():
    p = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    if Path(p).exists():
        return ImageFont.truetype(p, 62), ImageFont.truetype(p, 35), ImageFont.truetype(p, 26)
    d = ImageFont.load_default()
    return d, d, d

def hud(dr, ch, title, sub, f1, f2, f3, bot=""):
    dr.text((W // 2, 195), ch, fill=(0, 245, 212), font=f3, anchor="mm")
    dr.text((W // 2, 275), title, fill=(255, 255, 255), font=f1, anchor="mm")
    dr.text((W // 2, 355), sub, fill=(195, 208, 222), font=f2, anchor="mm")
    if bot:
        dr.text((W // 2, 1465), bot, fill=(255, 200, 90), font=f2, anchor="mm", align="center")
    dr.text((W // 2, 1575), "@Techwithkanna", fill=(115, 130, 150), font=f3, anchor="mm")

def make_wav(out_wav: Path):
    sr, n = 48000, 48000 * 60
    t = np.arange(n, dtype=np.float64) / sr
    sig = (0.30 * np.sin(2 * np.pi * 110.0 * t) + 0.22 * np.sin(2 * np.pi * 164.81 * t) +
           0.16 * np.sin(2 * np.pi * 220.0 * t)) * (0.65 + 0.35 * np.sin(2 * np.pi * t / 8.0)) * 0.08
    for ts, freq, dur in [(5.5, 520.0, 0.45), (12.0, 660.0, 0.25), (17.0, 740.0, 0.22),
                          (22.0, 880.0, 0.22), (27.0, 330.0, 0.55), (36.0, 440.0, 0.50),
                          (45.0, 587.0, 0.20), (49.0, 659.0, 0.20), (53.0, 784.0, 0.20), (57.0, 880.0, 0.40)]:
        s0, cnt = int(ts * sr), int(dur * sr)
        tt = np.arange(cnt) / sr
        sig[s0:s0+cnt] += np.sin(2 * np.pi * freq * tt) * np.exp(-tt * 7.5) * 0.14
    fade = int(0.3 * sr)
    sig[:fade] *= np.linspace(0, 1, fade); sig[-fade:] *= np.linspace(1, 0, fade)
    pcm = np.clip(sig * 32767, -32767, 32767).astype("<i2")
    bed_wav = out_wav.with_name("bed.wav")
    with wave.open(str(bed_wav), "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(sr)
        wf.writeframes(np.column_stack((pcm, pcm)).tobytes())
    beats = [
        (200, "Can a tiny change create total chaos? Watch these two pendulums."),
        (5600, "One tiny spark creates total chaos."),
        (12200, "How does order break? Watch one equation split into two, four, eight, and fracture into chaos. Nature repeats this ratio everywhere."),
        (27200, "Yet chaos is not random. In three dimensions, it traces hidden geometry, like the Halvorsen flower,"),
        (36200, "and the famous nineteen sixty-three Lorenz butterfly."),
        (45200, "This same math explains why weather predictability fades over time."),
        (49400, "Nonlinear math helps study heart rate variability."),
        (54000, "And in market complexity, where small shifts amplify."),
        (55200, "The world is more complex than it looks.")
    ]
    ins, filts, prev_end = ["-i", str(bed_wav)], [], 0
    for idx, (ms, line) in enumerate(beats):
        mp3 = out_wav.with_name(f"v{idx}.mp3")
        for attempt in range(4):
            voice = "en-US-AndrewNeural" if attempt < 2 else "en-US-GuyNeural"
            r = subprocess.run(["edge-tts", "--voice", voice, "--rate=+2%", "--text", line, "--write-media", str(mp3)])
            if r.returncode == 0 and mp3.exists() and mp3.stat().st_size > 1000:
                break
            time.sleep(1.5 * (attempt + 1))
        else:
            raise RuntimeError(f"edge-tts failed for {mp3}")
        dur_s = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(mp3)]).decode().strip())
        safe_ms = max(ms, prev_end + 180)
        prev_end = safe_ms + int(dur_s * 1000)
        time.sleep(0.4)
        ins += ["-i", str(mp3)]
        filts.append(f"[{idx+1}:a]adelay={safe_ms}|{safe_ms},volume=1.35[a{idx}]")
    mix_in = "[0:a]" + "".join(f"[a{i}]" for i in range(len(beats)))
    fc = ";".join(filts) + f";{mix_in}amix=inputs={len(beats)+1}:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[aout]"
    subprocess.run(["ffmpeg", "-y", *ins, "-filter_complex", fc, "-map", "[aout]", "-ar", "48000", "-ac", "2", str(out_wav)], check=True)
    bed_wav.unlink(missing_ok=True)
    for idx in range(len(beats)): out_wav.with_name(f"v{idx}.mp3").unlink(missing_ok=True)

def rk4_dp(th1, th2, w1, w2, dt=0.045):
    g = 9.81
    def deriv(a1, a2, v1, v2):
        d = a1 - a2; den1 = 2 - np.cos(d) ** 2
        aa1 = (-g*2*np.sin(a1) - g*np.sin(a1-2*a2) - 2*np.sin(d)*(v2**2 + v1**2*np.cos(d))) / den1
        aa2 = (2*np.sin(d)*(v1**2*2 + g*2*np.cos(a1) + v2**2*np.cos(d))) / den1
        return v1, v2, aa1, aa2
    k1 = deriv(th1, th2, w1, w2)
    k2 = deriv(th1+0.5*dt*k1[0], th2+0.5*dt*k1[1], w1+0.5*dt*k1[2], w2+0.5*dt*k1[3])
    k3 = deriv(th1+0.5*dt*k2[0], th2+0.5*dt*k2[1], w1+0.5*dt*k2[2], w2+0.5*dt*k2[3])
    k4 = deriv(th1+dt*k3[0], th2+dt*k3[1], w1+dt*k3[2], w2+dt*k3[3])
    return (th1+dt*(k1[0]+2*k2[0]+2*k3[0]+k4[0])/6, th2+dt*(k1[1]+2*k2[1]+2*k3[1]+k4[1])/6,
            w1+dt*(k1[2]+2*k2[2]+2*k3[2]+k4[2])/6, w2+dt*(k1[3]+2*k2[3]+2*k3[3]+k4[3])/6)

def gen_attractor(kind, steps=4200):
    pts = np.zeros((steps, 3))
    if kind == "halvorsen":
        x, y, z, a, dt = -1.48, -1.51, 2.04, 1.89, 0.006
        for i in range(steps):
            dx = -a*x - 4*y - 4*z - y*y; dy = -a*y - 4*z - 4*x - z*z; dz = -a*z - 4*x - 4*y - x*x
            x += dx*dt; y += dy*dt; z += dz*dt; pts[i] = [x, y, z]
    else:
        x, y, z, dt = 0.1, 0.0, 0.0, 0.008
        for i in range(steps):
            dx = 10*(y - x); dy = x*(28 - z) - y; dz = x*y - (8/3)*z
            x += dx*dt; y += dy*dt; z += dz*dt; pts[i] = [x, y, z - 24]
    return pts / (np.max(np.abs(pts)) + 1e-6)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", default="out/chaos_explainer.mp4")
    args = ap.parse_args(); Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    wav_p = Path(args.out).with_suffix(".wav"); make_wav(wav_p); f1, f2, f3 = fonts()
    cmd = ["ffmpeg", "-y", "-f", "rawvideo", "-vcodec", "rawvideo", "-s", f"{W}x{H}", "-pix_fmt", "rgb24",
           "-r", str(FPS), "-i", "-", "-i", str(wav_p), "-c:v", "libx264", "-crf", "18", "-preset", "veryfast",
           "-vf", "format=yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709",
           "-color_trc", "bt709", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "192k", "-shortest", args.out]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE); cx, cy = W // 2, 920
    th1 = np.array([2.350000, 2.350127]); th2 = np.array([2.55, 2.55]); w1 = np.zeros(2); w2 = np.zeros(2)
    trail = Image.new("RGB", (W, H), (0, 0, 0)); prev = None
    hal_pts, lor_pts = gen_attractor("halvorsen"), gen_attractor("lorenz")
    r_vals = np.linspace(2.4, 3.99, 540)

    for f in range(TOTAL):
        if f < 360:
            trail = Image.eval(trail, lambda v: max(0, int(v * 0.96)))
            th1, th2, w1, w2 = rk4_dp(th1, th2, w1, w2)
            x1 = cx + 225 * np.sin(th1); y1 = cy - 70 + 225 * np.cos(th1)
            x2 = x1 + 225 * np.sin(th2); y2 = y1 + 225 * np.cos(th2)
            td = ImageDraw.Draw(trail)
            if prev is not None:
                td.line([prev[0], (float(x2[0]), float(y2[0]))], fill=(0, 245, 212), width=7)
                td.line([prev[1], (float(x2[1]), float(y2[1]))], fill=(255, 0, 60), width=6)
            prev = [(float(x2[0]), float(y2[0])), (float(x2[1]), float(y2[1]))]
            img = trail.copy(); dr = ImageDraw.Draw(img)
            for i, col in enumerate([(0, 245, 212), (255, 0, 60)]):
                dr.line([(cx, cy - 70), (float(x1[i]), float(y1[i])), (float(x2[i]), float(y2[i]))], fill=col, width=4)
                dr.ellipse([x2[i]-8, y2[i]-8, x2[i]+8, y2[i]+8], fill=(255, 255, 255))
            sub = "CAN A TINY CHANGE CREATE CHAOS?" if f < 165 else "ONLY 0.000127 APART → TOTAL CHAOS"
            hud(dr, "1/4 · WATCH CLOSELY", "CHAOS THEORY", sub, f1, f2, f3, "RK4 Pendulum: θ₁ = 2.350127 vs 2.350000 rad")
        elif f < 810:
            k = f - 360; img = Image.new("RGB", (W, H), (0, 0, 0)); dr = ImageDraw.Draw(img)
            max_i = max(1, int((k / 450.0) * len(r_vals)))
            for i in range(max_i):
                r = r_vals[i]; x = 0.5
                for _ in range(40): x = r * x * (1 - x)
                px = int(W - (i / len(r_vals)) * W)
                for _ in range(18):
                    x = r * x * (1 - x); py = int(1280 - x * 680)
                    dr.rectangle([px-1, py-1, px+1, py+1], fill=(255, int(145 + 100 * x), 55))
            lbl = "ORDER SPLITS: 1 → 2 → 4 → 8 → CHAOTIC REGIME" if k > 150 else "HOW ONE LINE BREAKS INTO CHAOS"
            hud(dr, "2/4 · RIGHT TO LEFT", "BIFURCATION", lbl, f1, f2, f3, "r: 2.4 → 3.99 · Feigenbaum (δ) ≈ 4.6692")
        elif f < 1350:
            k = f - 810; img = Image.new("RGB", (W, H), (0, 0, 0)); dr = ImageDraw.Draw(img)
            pts = hal_pts if k < 270 else lor_pts; ang = k * 0.025; ca, sa = math.cos(ang), math.sin(ang)
            n_draw = min(len(pts), 600 + (k % 270) * 14)
            proj = [(cx + (p[0]*ca - p[2]*sa)*460, cy + p[1]*460) for p in pts[:n_draw]]
            for i in range(1, len(proj), 2):
                c = (int(40+210*(i/len(proj))), int(220-150*(i/len(proj))), 245) if k < 270 else (255, int(60+180*(i/len(proj))), int(220-140*(i/len(proj))))
                dr.line([proj[i-1], proj[i]], fill=c, width=3)
            name = "HALVORSEN ATTRACTOR (3D)" if k < 270 else "LORENZ ATTRACTOR (1963)"
            hud(dr, "3/4 · HIDDEN GEOMETRY", name, "DETERMINISTIC YET UNPREDICTABLE", f1, f2, f3, "dx/dt = -ax-4y-4z-y² (a=1.89)" if k < 270 else "dx/dt=10(y-x), dy/dt=x(28-z)-y")
        else:
            k = f - 1350; img = Image.new("RGB", (W, H), (0, 0, 0)); dr = ImageDraw.Draw(img)
            idx = min(2, k // 135); xs = list(range(0, W + 16, 16))
            if idx == 0:
                p1 = [(x, cy + math.sin((x + k*18)*0.014)*85) for x in xs]
                p2 = [(x, cy + math.sin((x + k*18)*0.014)*85 + max(0, (W - x)/W - 0.35)*260*math.sin(x*0.03)) for x in xs]
                dr.line(p1, fill=(0, 245, 212), width=6); dr.line(p2, fill=(255, 0, 60), width=5)
                t_lbl, s_lbl = "WEATHER", "SENSITIVE DEPENDENCE IN FORECASTS"
            elif idx == 1:
                pts = []
                for x in xs:
                    ph = ((x + k * 20) % 240) / 240.0
                    spk = -220 if 0.46 < ph < 0.51 else (95 if 0.51 <= ph < 0.56 else 0)
                    jit = math.sin(x * 0.25 + k * 1.4) * 95 if x > 540 else 0
                    pts.append((x, cy + spk + jit))
                dr.line(pts, fill=(255, 0, 60), width=6)
                t_lbl, s_lbl = "HEARTBEAT", "HEART RATE VARIABILITY (HRV)"
            else:
                pts = []
                for x in xs:
                    u = (x + k * 10) / W
                    climb = -180 * min(1.0, (x / 640.0)) + math.sin(x * 0.09 + k * 0.3) * 28 + math.cos(x * 0.23) * 18
                    crash = 260 * max(0.0, (x - 640.0) / 360.0)
                    pts.append((x, cy + 80 + climb + crash))
                dr.line(pts[:41], fill=(0, 245, 212), width=6)
                dr.line(pts[40:], fill=(255, 0, 60), width=7)
                t_lbl, s_lbl = "MARKETS", "NONLINEAR MARKET BEHAVIOUR"
            bot = "THE WORLD IS MORE COMPLEX THAN IT LOOKS\nFOLLOW @Techwithkanna FOR MORE SCIENCE" if k >= 340 else s_lbl
            hud(dr, "4/4 · CHAOS IN YOUR LIFE", t_lbl, "ILLUSTRATIVE VISUALIZATION", f1, f2, f3, bot)
        proc.stdin.write(img.tobytes())
    proc.stdin.close(); proc.wait(); wav_p.unlink(missing_ok=True)
    print(f"CHAOS_EXPLAINER_V2_OK: {args.out}")

if __name__ == "__main__":
    main()
