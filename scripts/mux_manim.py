import glob, subprocess
from three_body_audio import build_audio_and_subs

total_s, beats = build_audio_and_subs()
raw = glob.glob("media/videos/three_body_manim/**/ThreeBodyScene.mp4", recursive=True)[0]
vin = ["-i", raw, "-i", "out/bgm.wav"]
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
