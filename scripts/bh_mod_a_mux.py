import glob, json, os, subprocess

tl = json.load(open("out/mod_a_tl.json"))
total_s, beats = tl["total_s"], tl["beats"]
sc_durs = {}
for b in beats: sc_durs[b["sc"]] = sc_durs.get(b["sc"], 0.0) + (b["end_ms"] - b["start_ms"] + 350)/1000.0
manim_mp4 = glob.glob("media/videos/bh_mod_a_manim/**/ModuleAScene.mp4", recursive=True)[0]

# Build background track: s1=NASA approach, s2=pure #000000 OLED, s3=NASA upclose+grid
bg_parts = []
def prep_bg(src, dur, out_p):
    if os.path.exists(src):
        subprocess.run(["ffmpeg", "-y", "-stream_loop", "-1", "-i", src, "-t", f"{dur:.3f}", "-vf", "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30", "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p", out_p], check=True)
    else:
        subprocess.run(["ffmpeg", "-y", "-f", "lavfi", "-i", f"color=c=black:s=1920x1080:r=30:d={dur:.3f}", "-c:v", "libx264", out_p], check=True)

prep_bg("out/nasa/approach.mp4", sc_durs["s1"], "out/bg_s1.mp4")
subprocess.run(["ffmpeg", "-y", "-f", "lavfi", "-i", f"color=c=black:s=1920x1080:r=30:d={sc_durs['s2']:.3f}", "-c:v", "libx264", "out/bg_s2.mp4"], check=True)
prep_bg("out/nasa/grid.mp4", sc_durs["s3"] + 1.0, "out/bg_s3.mp4")
open("out/bg_list.txt", "w").write("file 'bg_s1.mp4'\nfile 'bg_s2.mp4'\nfile 'bg_s3.mp4'\n")
subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", "out/bg_list.txt", "-c", "copy", "out/bg_full.mp4"], check=True)

vin = ["-i", "out/bg_full.mp4", "-i", manim_mp4, "-i", "out/mod_a_bgm.wav"]
fp, lbl = [], []
for i, b in enumerate(beats):
    vin += ["-i", b["mp3"]]
    fp.append(f"[{i+3}:a]adelay={b['start_ms']}|{b['start_ms']},apad=whole_dur={total_s:.2f}[v{i}]"); lbl.append(f"[v{i}]")
fp += [f"{''.join(lbl)}amix=inputs={len(beats)}:normalize=0,asplit=2[v_sc][v_mix]",
       "[2:a][v_sc]sidechaincompress=threshold=0.02:ratio=6:attack=30:release=250[bg]",
       "[v_mix][bg]amix=inputs=2:weights=1.0 0.42[aout]",
       "[1:v]colorkey=0x000000:0.06:0.08[fg]", "[0:v][fg]overlay=shortest=1[comp]", "[comp]ass=out/mod_a_subs.ass[vout]"]
subprocess.run(["ffmpeg", "-y", *vin, "-filter_complex", ";".join(fp), "-map", "[vout]", "-map", "[aout]",
    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-colorspace", "bt709",
    "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-movflags", "+faststart",
    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", f"{total_s:.2f}", "out/bh_module_a.mp4"], check=True)
subprocess.run(["ffmpeg", "-y", "-i", "out/bh_module_a.mp4", "-vf", f"fps=36/{total_s:.2f},scale=320:180,tile=6x6", "-frames:v", "1", "out/bh_mod_a_sheet.png"], check=True)
