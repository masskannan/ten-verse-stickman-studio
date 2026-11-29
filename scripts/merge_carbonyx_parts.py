import argparse
import subprocess
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("--part1", default="out/part1.mp4")
parser.add_argument("--part2", default="out/part2.mp4")
parser.add_argument("--audio", default="public/audio/broken_lantern_sfx.wav")
parser.add_argument("--output", default="out/ten_verse_output.mp4")
parser.add_argument("--sheet", default="out/contact_sheet.png")
args = parser.parse_args()

p1, p2, aud, out = Path(args.part1), Path(args.part2), Path(args.audio), Path(args.output)
assert p1.exists(), f"Missing {p1}"
assert p2.exists(), f"Missing {p2}"
assert aud.exists(), f"Missing {aud}"

subprocess.run([
    "ffmpeg", "-y",
    "-i", str(p1),
    "-i", str(p2),
    "-i", str(aud),
    "-filter_complex", "[0:v][1:v]concat=n=2:v=1:a=0[vout]",
    "-map", "[vout]",
    "-map", "2:a",
    "-c:v", "libx264", "-crf", "24", "-preset", "slow",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart",
    "-c:a", "aac", "-b:a", "128k", "-shortest",
    str(out)
], check=True)

subprocess.run([
    "ffmpeg", "-y", "-i", str(out),
    "-vf", "fps=1/5,scale=360:-1,tile=3x4",
    "-frames:v", "1", args.sheet
], check=False)

print("MERGE_COMPLETE_OK:", out)
