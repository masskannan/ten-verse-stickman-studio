import json
import os
import shutil
import sys

errors = []
for tool in ["node", "npm", "python3", "ffmpeg"]:
    if not shutil.which(tool):
        errors.append(f"Missing CLI tool: {tool}")

for path in [
    "src/lore/world_01_carbonyx.ts",
    "src/lore/episode_01_script.json",
    "src/lore/ep01_sound_cues.json",
    "src/scenes/Episode01Carbonyx.tsx",
    "src/components/StickmanActor.tsx",
    "src/components/CarbonyxWorld.tsx",
    "src/components/CameraRig.tsx",
]:
    if not os.path.exists(path):
        errors.append(f"Missing file: {path}")

with open("src/lore/episode_01_script.json", encoding="utf-8") as f:
    ep = json.load(f)
    assert ep.get("totalFrames") == 1800, "Episode must be exact 1800 frames (60.0s)"

with open("src/lore/ep01_sound_cues.json", encoding="utf-8") as f:
    cues = json.load(f)
    assert cues.get("durationSec") == 60.0, "Sound cues must be exact 60.0s"

if errors:
    print("PREFLIGHT_FAILED:", errors)
    sys.exit(1)

print("PREFLIGHT_ALL_CHECKS_PASSED")
