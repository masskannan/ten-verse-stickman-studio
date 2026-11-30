import re
from pathlib import Path

root_p = Path("src/Root.tsx")
lines = root_p.read_text(encoding="utf-8").splitlines()
fixed = []
for line in lines:
    if "BrokenLanternPart1" in line and "import " in line:
        line = "import { BrokenLanternPart1_30s } from './scenes/BrokenLanternPart1_30s';"
    elif "BrokenLanternPart2" in line and "import " in line:
        line = "import { BrokenLanternPart2_30s } from './scenes/BrokenLanternPart2_30s';"
    elif "BrokenLanternPart1" in line and "Composition" in line:
        line = '      <Composition id="BrokenLanternPart1" component={BrokenLanternPart1_30s} durationInFrames={900} fps={30} width={1080} height={1920} />'
    elif "BrokenLanternPart2" in line and "Composition" in line:
        line = '      <Composition id="BrokenLanternPart2" component={BrokenLanternPart2_30s} durationInFrames={900} fps={30} width={1080} height={1920} />'
    fixed.append(line)

new_root = "\n".join(fixed) + "\n"
root_p.write_text(new_root, encoding="utf-8")

# Verify every local import in src/Root.tsx exists on disk
for m in re.findall(r"from\s+['\"](\./[^'\"]+)['\"]", new_root):
    p_tsx = Path("src") / (m[2:] + ".tsx")
    p_ts = Path("src") / (m[2:] + ".ts")
    assert p_tsx.exists() or p_ts.exists() or (Path("src") / m[2:]).exists(), f"Missing import target: {m}"

# Verify every Composition id has NO underscores or invalid chars
for cid in re.findall(r'id=["\']([^"\']+)["\']', new_root):
    assert re.match(r"^[a-zA-Z0-9-]+$", cid), f"Invalid Remotion Composition ID: {cid}"

print("VERIFY_COMPOSITIONS_100_PERCENT_OK")


import json as _json
_ep = _json.loads(Path("src/lore/universal_episode.json").read_text(encoding="utf-8"))
_shots = _ep.get("shots", [])
assert len(_shots) >= 14, f"Need >=14 shots, got {len(_shots)}"
assert sum(s["durFrames"] for s in _shots) == 1800, "Total frames must equal 1800"
_moving = sum(1 for s in _shots if s["hero"].get("fromX", s["hero"]["x"]) != s["hero"]["x"] or s["hero"].get("fromY", s["hero"]["y"]) != s["hero"]["y"])
assert _moving >= 10, f"Motion gate failed: only {_moving} moving shots"
print(f"MOTION_GATE_OK: {len(_shots)} shots, {_moving} moving")
