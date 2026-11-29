import json, os, subprocess, sys

clip_url = os.environ.get("CLIP_URL", "").strip()
clip_type = os.environ.get("CLIP_TYPE", "image").strip() or "image"
os.makedirs("public/clips", exist_ok=True)
os.makedirs("out", exist_ok=True)

if clip_url:
    ext = "mp4" if clip_type == "video" else "png"
    out_file = f"public/clips/tg_input.{ext}"
    subprocess.run(["curl", "-sSL", clip_url, "-o", out_file], check=True)
    dur = 6.0
    if clip_type == "video":
        d = subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", out_file]
        ).decode().strip()
        dur = max(2.0, min(60.0, float(d)))
    manifest = {
        "title": "THE 10-VERSE — TELEGRAM INPUT REEL",
        "fps": 30,
        "width": 1080,
        "height": 1920,
        "clips": [
            {"src": f"clips/tg_input.{ext}", "type": clip_type, "durationSec": dur, "zoomFrom": 1.0, "zoomTo": 1.14, "shake": 0.25, "flashOnEnter": True, "sfx": "cinema/shing_blade.wav"}
        ],
    }
    with open("src/lore/reel_manifest.json", "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
elif not os.path.exists("public/clips/plate_01.png"):
    for name, fr in [("plate_01.png", 450), ("plate_02.png", 1035), ("plate_03.png", 1545)]:
        subprocess.run(["npx", "remotion", "still", "src/index.ts", "TenVerseEp01Reels", f"public/clips/{name}", f"--frame={fr}"], check=True)

print("CLIPS_PREPARED_OK")
