import glob, json, os, subprocess
tl = json.load(open("out/mod_a_tl.json")); total_s, beats = tl["total_s"], tl["beats"]
manim_mp4 = glob.glob("media/videos/bh_mod_a_manim/**/ModuleAScene.mp4", recursive=True)[0]
def sd(ids): return sum((b["end_ms"]-b["start_ms"]+350)/1000.0 for b in beats if b["id"] in ids)
def prep(src, dur, out_p):
    if os.path.exists(src) and os.path.getsize(src) > 100000:
        subprocess.run(["ffmpeg", "-y", "-stream_loop", "-1", "-i", src, "-t", f"{dur:.3f}", "-vf", "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30", "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p", out_p], check=True)
    else:
        subprocess.run(["ffmpeg", "-y", "-f", "lavfi", "-i", f"color=c=#03050A:s=1920x1080:r=30:d={dur:.3f}", "-c:v", "libx264", out_p], check=True)
prep("out/nasa/approach.mp4", sd({"s1a","s1b","s1c","s1d"}), "out/bg_a1.mp4")
subprocess.run(["ffmpeg", "-y", "-f", "lavfi", "-i", f"color=c=#03050A:s=1920x1080:r=30:d={sd({'s2a','s2b','s2c'}):.3f}", "-c:v", "libx264", "out/bg_a2.mp4"], check=True)
prep("out/nasa/flyover.mp4", sd({"s2d"}), "out/bg_a2d.mp4")
prep("out/nasa/upclose.mp4", sd({"s3a","s3b"}), "out/bg_a3a.mp4")
prep("out/nasa/grid.mp4", sd({"s3c"}) + 1.0, "out/bg_a3b.mp4")
open("out/bg_a_list.txt", "w").write("file 'bg_a1.mp4'\nfile 'bg_a2.mp4'\nfile 'bg_a2d.mp4'\nfile 'bg_a3a.mp4'\nfile 'bg_a3b.mp4'\n")
subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", "out/bg_a_list.txt", "-c", "copy", "out/bg_a_full.mp4"], check=True)
vin = ["-i", "out/bg_a_full.mp4", "-i", manim_mp4, "-i", "out/mod_a_bgm.wav"]; fp, lbl = [], []
for i, b in enumerate(beats): vin += ["-i", b["mp3"]]; fp.append(f"[{i+3}:a]adelay={b['start_ms']}|{b['start_ms']},apad=whole_dur={total_s:.2f}[v{i}]"); lbl.append(f"[v{i}]")
fp += [f"{''.join(lbl)}amix=inputs={len(beats)}:normalize=0,asplit=2[v_sc][v_mix]", "[2:a][v_sc]sidechaincompress=threshold=0.02:ratio=6:attack=30:release=250[bg]",
       "[v_mix][bg]amix=inputs=2:weights=1.0 0.42[aout]", "[1:v]colorkey=0x03050A:0.06:0.08[fg]", "[0:v][fg]overlay=shortest=1[comp]", "[comp]ass=out/mod_a_subs.ass[vout]"]
subprocess.run(["ffmpeg", "-y", *vin, "-filter_complex", ";".join(fp), "-map", "[vout]", "-map", "[aout]", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", f"{total_s:.2f}", "out/bh_module_a.mp4"], check=True)
