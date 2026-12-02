import subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from three_body_audio import build_audio_and_subs

W, H, FPS, CX, CY = 1080, 1920, 30, 540, 790
FP = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
F_H1, F_H2, F_BOT, F_WM, F_LBL = (
    ImageFont.truetype(FP, 44), ImageFont.truetype(FP, 29),
    ImageFont.truetype(FP, 32), ImageFont.truetype(FP, 25), ImageFont.truetype(FP, 22))
COLS = [(0, 229, 255), (255, 213, 79), (255, 64, 129)]
rng = np.random.default_rng(42)
STARS = np.column_stack([rng.integers(0, W, 80), rng.integers(180, 1300, 80), rng.integers(40, 110, 80)])

def rk4_step(pos, vel, m, dt, eps=0.06):
    def acc(p):
        a = np.zeros_like(p)
        for i in range(len(p)):
            for j in range(len(p)):
                if i != j:
                    d = p[j] - p[i]
                    a[i] += m[j] * d / ((np.dot(d, d) + eps * eps) ** 1.5)
        return a
    k1v, k1p = acc(pos), vel
    k2v, k2p = acc(pos + 0.5*dt*k1p), vel + 0.5*dt*k1v
    k3v, k3p = acc(pos + 0.5*dt*k2p), vel + 0.5*dt*k2v
    k4v, k4p = acc(pos + dt*k3p), vel + dt*k3v
    return pos + (dt/6.0)*(k1p+2*k2p+2*k3p+k4p), vel + (dt/6.0)*(k1v+2*k2v+2*k3v+k4v)

def sim(p0, v0, m, steps, dt=0.02):
    p, v = np.array(p0, float), np.array(v0, float)
    out = [p.copy()]
    for _ in range(steps):
        for _ in range(4): p, v = rk4_step(p, v, m, dt/4.0)
        out.append(p.copy())
    return np.array(out)

def main():
    total_s, beats = build_audio_and_subs()
    n_frames = int(total_s * FPS)
    t1 = sim([[-0.8, 0], [0.8, 0]], [[0, 0.78], [0, -0.78]], [1.0, 1.0], 300, 0.025)
    t2 = sim([[-1.1, 0.2], [0.9, -0.1], [0.2, 1.3]], [[0.2, 0.65], [-0.1, -0.7], [-0.65, -0.1]], [1.1, 1.0, 0.85], 380, 0.022)
    t3a = sim([[-1.0, 0], [1.0, 0], [0.0, 1.1]], [[0.15, 0.6], [-0.15, -0.6], [-0.55, -0.05]], [1.0, 1.0, 0.9], 400, 0.022)
    t3b = sim([[-1.0001, 0], [1.0, 0], [0.0, 1.1]], [[0.15, 0.6], [-0.15, -0.6], [-0.55, -0.05]], [1.0, 1.0, 0.9], 400, 0.022)
    v3 = np.array([-0.93240737, -0.86473146])
    t4 = sim([[-0.97000436, 0.24308753], [0.97000436, -0.24308753], [0.0, 0.0]], [-0.5*v3, -0.5*v3, v3], [1.0, 1.0, 1.0], 380, 0.016)
    t7 = sim([[-0.5, 0], [0.5, 0], [0.0, 1.6]], [[0, 0.95], [0, -0.95], [-0.72, 0.0]], [1.2, 1.1, 0.2], 380, 0.02)
    trajs = {"b1": (t1, None, 200), "b2": (t2, None, 165), "b3": (t2, None, 165), "b4": (t3a, t3b, 160),
             "b5": (t2, None, 160), "b6": (t4, None, 245), "b7": (t7, None, 155), "b8": (t1, None, 195)}

    proc = subprocess.Popen(["ffmpeg", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
        "-i", "-", "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p", "out/video_raw.mp4"], stdin=subprocess.PIPE)
    for f in range(n_frames):
        ms = (f / FPS) * 1000.0
        cur = next((b for b in beats if ms < b["end_ms"] + 90), beats[-1])
        idx_rel = max(0.0, min(1.0, (ms - cur["start_ms"]) / max(1, cur["end_ms"] - cur["start_ms"])))
        img = Image.new("RGB", (W, H), (0, 0, 0)); d = ImageDraw.Draw(img)
        for sx, sy, sb in STARS: d.point(((int(sx + f*0.2)) % W, int(sy)), fill=(int(sb), int(sb), int(sb+20)))
        tr, tg, sc = trajs[cur["id"]]
        step = min(len(tr) - 1, int(idx_rel * (len(tr) - 1)))
        for bi in range(tr.shape[1]):
            pts = [(CX + tr[k, bi, 0]*sc, CY + tr[k, bi, 1]*sc) for k in range(max(0, step-85), step+1)]
            for k in range(1, len(pts)):
                fade = k / len(pts)
                d.line([pts[k-1], pts[k]], fill=tuple(int(v*(0.2+0.8*fade)) for v in COLS[bi]), width=5 if fade > 0.7 else 3)
            px, py = pts[-1]
            for rad, mul in [(26, 0.25), (17, 0.55), (9, 1.0)]:
                d.ellipse((px-rad, py-rad, px+rad, py+rad), fill=tuple(int(v*mul) for v in COLS[bi]))
            d.ellipse((px-4, py-4, px+4, py+4), fill=(255, 255, 255))
            if cur["id"] == "b3" and bi == 2 and idx_rel > 0.72:
                d.text((px, py-34), "EJECTED!", font=F_LBL, fill=(255, 90, 140), anchor="mm")
            if tg is not None:
                gp = [(CX + tg[k, bi, 0]*sc, CY + tg[k, bi, 1]*sc) for k in range(max(0, step-70), step+1, 2)]
                if len(gp) > 1: d.line(gp, fill=(255, 140, 0), width=3)
        if cur["id"] == "b4":
            div = float(np.linalg.norm(tr[step] - tg[step]) * 10000.0)
            d.text((CX, 1060), f"DIVERGENCE: {div:.1f}%", font=F_LBL, fill=(255, 140, 0), anchor="mm")
        if cur["id"] == "b5":
            ec = (80, 200, 255) if int(f / 15) % 2 == 0 else (255, 80, 50)
            d.ellipse((CX-8, CY-8, CX+8, CY+8), fill=ec); d.text((CX, CY+26), "EARTH", font=F_LBL, fill=ec, anchor="mm")
        d.rectangle((70, 175, 70 + int((W-140)*(f/max(1, n_frames-1))), 179), fill=(0, 229, 255))
        d.text((CX, 225), cur["h1"], font=F_H1, fill=(255, 255, 255), anchor="mm")
        d.text((CX, 295), cur["h2"], font=F_H2, fill=(0, 229, 255), anchor="mm")
        d.text((CX, 415), "@Techwithkanna", font=F_WM, fill=(140, 140, 160), anchor="mm")
        d.text((CX, 1140), cur["bot"], font=F_BOT, fill=(255, 213, 79), anchor="mm")
        proc.stdin.write(img.tobytes())
    proc.stdin.close(); proc.wait()

    vin = ["-i", "out/video_raw.mp4", "-i", "out/bgm.wav"]
    fp, lbl = [], []
    for i, b in enumerate(beats):
        vin += ["-i", b["mp3"]]
        fp.append(f"[{i+2}:a]adelay={b['start_ms']}|{b['start_ms']},apad=whole_dur={total_s:.2f}[v{i}]"); lbl.append(f"[v{i}]")
    fp += [f"{''.join(lbl)}amix=inputs={len(beats)}:normalize=0,asplit=2[v_sc][v_mix]",
           "[1:a][v_sc]sidechaincompress=threshold=0.02:ratio=6:attack=30:release=250[bg]",
           "[v_mix][bg]amix=inputs=2:weights=1.0 0.40[aout]", "[0:v]ass=out/subs.ass[vout]"]
    subprocess.run(["ffmpeg", "-y", *vin, "-filter_complex", ";".join(fp), "-map", "[vout]", "-map", "[aout]",
        "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-colorspace", "bt709",
        "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", f"{total_s:.2f}", "out/three_body.mp4"], check=True)
    subprocess.run(["ffmpeg", "-y", "-i", "out/three_body.mp4", "-vf", f"fps=36/{total_s:.2f},scale=270:480,tile=6x6",
        "-frames:v", "1", "out/contact_sheet.png"], check=True)

if __name__ == "__main__": main()
