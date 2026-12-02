import glob, json, os, subprocess
tl = json.load(open("out/mod_c_tl.json")); total_s, beats = tl["total_s"], tl["beats"]
manim_mp4 = glob.glob("media/videos/bh_mod_c_manim/**/ModuleCScene.mp4", recursive=True)[0]
d7 = sum((b["end_ms"]-b["start_ms"]+350)/1000.0 for b in beats if b["sc"]=="s7")
d8 = sum((b["end_ms"]-b["start_ms"]+350)/1000.0 for b in beats if b["sc"]=="s8")
d9 = sum((b["end_ms"]-b["start_ms"]+350)/1000.0 for b in beats if b["sc"]=="s9") + 1.0
subprocess.run(["ffmpeg", "-y", "-f", "lavfi", "-i", f"color=c=#03050A:s=1920x1080:r=30:d={d7:.3f}", "-c:v", "libx264", "out/bg_c7.mp4"], check=True)
if os.path.exists("out/nasa/pullback.mp4"):
    subprocess.run(["ffmpeg", "-y", "-stream_loop", "-1", "-i", "out/nasa/pullback.mp4", "-t", f"{d8:.3f}", "-vf", "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30", "-c:v", "libx264", "-pix_fmt", "yuv420p", "out/bg_c8.mp4"], check=True)
else:
    subprocess.run(["ffmpeg", "-y", "-f", "lavfi", "-i", f"color=c=#03050A:s=1920x1080:r=30:d={d8:.3f}", "-c:v", "libx264", "out/bg_c8.mp4"], check=True)
subprocess.run(["ffmpeg", "-y", "-f", "lavfi", "-i", f"color=c=#03050A:s=1920x1080:r=30:d={d9:.3f}", "-c:v", "libx264", "out/bg_c9.mp4"], check=True)
open("out/bg_c_list.txt", "w").write("file 'bg_c7.mp4'\nfile 'bg_c8.mp4'\nfile 'bg_c9.mp4'\n")
subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", "out/bg_c_list.txt", "-c", "copy", "out/bg_c_full.mp4"], check=True)
vin = ["-i", "out/bg_c_full.mp4", "-i", manim_mp4, "-i", "out/mod_c_bgm.wav"]; fp, lbl = [], []
for i, b in enumerate(beats): vin += ["-i", b["mp3"]]; fp.append(f"[{i+3}:a]adelay={b['start_ms']}|{b['start_ms']},apad=whole_dur={total_s:.2f}[v{i}]"); lbl.append(f"[v{i}]")
fp += [f"{''.join(lbl)}amix=inputs={len(beats)}:normalize=0,asplit=2[v_sc][v_mix]", "[2:a][v_sc]sidechaincompress=threshold=0.02:ratio=6:attack=30:release=250[bg]",
       "[v_mix][bg]amix=inputs=2:weights=1.0 0.42[aout]", "[1:v]colorkey=0x03050A:0.06:0.08[fg]", "[0:v][fg]overlay=shortest=1[comp]", "[comp]ass=out/mod_c_subs.ass[vout]"]
subprocess.run(["ffmpeg", "-y", *vin, "-filter_complex", ";".join(fp), "-map", "[vout]", "-map", "[aout]", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", f"{total_s:.2f}", "out/bh_module_c.mp4"], check=True)
