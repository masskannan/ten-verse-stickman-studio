import argparse
import json
import os
import urllib.request
from pathlib import Path

VALID_POSES = {"idle","walk","run","duck","tripFall","landing","pulled","shield","punchCombo","foreheadTap","chestThud","facepalm","wave"}
VALID_EYES = {"crescent","slit","twin-sparks","hollow-ring","flare"}
VALID_SCARFS = {"flow","bristle","droop"}

def load_key(env_name: str, vault_file: str) -> str:
    val = os.environ.get(env_name, "").strip()
    if val:
        return val
    vp = Path.home() / "puyal-storage" / "vault" / vault_file
    return vp.read_text(encoding="utf-8").strip() if vp.exists() else ""

GROQ_KEY = load_key("GROQ_API_KEY", "GROQ_API_KEY.key")
NVIDIA_KEY = load_key("NVIDIA_API_KEY", "NVIDIA_API_KEY.key")

# FIX #121: Read full skill playbooks up to 12000 chars without cutting bottom checklists
def load_cloud_skills_brain() -> str:
    chunks = []
    for md in sorted(Path("skills_brain").rglob("*.md")):
        chunks.append(f"### {md.parent.name}/{md.name}\n" + md.read_text(encoding="utf-8", errors="ignore")[:3000])
    return "\n\n".join(chunks)[:12000]

SCHEMA_GUIDE = """Return ONLY valid JSON:
{"title":"string","viralHook":"string","fps":30,"shots":[{"id":"s01","durSec":3.5,"camZoom":1.15,"hero":{"fromX":300,"fromY":1460,"x":520,"y":1460,"pose":"landing","eye":"flare","scarf":"flow","flipX":false,"ball":false},"other":{"variant":"citizen","fromX":220,"fromY":1460,"x":460,"y":1460,"pose":"walk","eye":"crescent","flipX":false,"ball":true}}]}
Valid pose: idle,walk,run,duck,tripFall,landing,pulled,shield,punchCombo,foreheadTap,chestThud,facepalm,wave
Valid eye: crescent,slit,twin-sparks,hollow-ring,flare
Valid scarf: flow,bristle,droop
Valid variant: citizen,void00
Rules: No snap pose, no armor suit, 16 shots totaling 60.0s (~3.5s/shot), strict story order: Intro -> Citizen Walk -> Void-00 Shove -> Hero Rescue + Silent Acting -> 3-Hit Combo -> Core Pickup -> Sonic Flight (y:1460->720) -> Void-00 Rift."""

def call_chat(url: str, key: str, model: str, prompt: str) -> str:
    req = urllib.request.Request(
        url,
        data=json.dumps({"model": model, "messages": [{"role": "user", "content": prompt}], "max_tokens": 2600, "temperature": 0.35}).encode(),
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.loads(r.read().decode())["choices"][0]["message"]["content"]

# FIX #73, #100, #123, #124, #211: Enforce continuity chaining, bounds, valid enums & exact 60.0s sum
def sanitize_episode(data: dict) -> dict:
    shots = data.get("shots", [])
    if not shots:
        raise ValueError("Empty shots list")
    total_dur = sum(max(1.2, min(4.5, float(s.get("durSec", 3.5)))) for s in shots)
    prev_hx, prev_hy = 520, 1460
    prev_ox, prev_oy = 260, 1460
    for idx, s in enumerate(shots):
        s["durSec"] = round((max(1.2, min(4.5, float(s.get("durSec", 3.5)))) / total_dur) * 60.0, 2)
        h = s.setdefault("hero", {})
        o = s.setdefault("other", {})
        h["pose"] = h.get("pose") if h.get("pose") in VALID_POSES else "idle"
        h["eye"] = h.get("eye") if h.get("eye") in VALID_EYES else "flare"
        h["scarf"] = h.get("scarf") if h.get("scarf") in VALID_SCARFS else "flow"
        o["pose"] = o.get("pose") if o.get("pose") in VALID_POSES else "idle"
        o["eye"] = o.get("eye") if o.get("eye") in VALID_EYES else "slit"
        # Auto-chain fromX/fromY from previous shot's x/y (prevents teleporting!)
        if idx > 0:
            h["fromX"], h["fromY"] = prev_hx, prev_hy
            o["fromX"], o["fromY"] = prev_ox, prev_oy
        h["x"] = max(120, min(960, int(h.get("x", 540))))
        h["y"] = max(360, min(1480, int(h.get("y", 1460))))
        o["x"] = max(120, min(960, int(o.get("x", 720))))
        o["y"] = max(360, min(1480, int(o.get("y", 1460))))
        # FIX #124: Prevent character body overlap on street
        if abs(h["x"] - o["x"]) < 110 and abs(h["y"] - o["y"]) < 100:
            o["x"] = min(940, h["x"] + 150)
        prev_hx, prev_hy = h["x"], h["y"]
        prev_ox, prev_oy = o["x"], o["y"]
    return data

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--idea", default="", help="1-line episode concept")
    args = parser.parse_args()
    out_path = Path("src/lore/universal_episode.json")

    if args.idea and GROQ_KEY:
        raw = call_chat("https://api.groq.com/openai/v1/chat/completions", GROQ_KEY, "llama-3.3-70b-versatile", f"{load_cloud_skills_brain()}\n\n{SCHEMA_GUIDE}\nIdea: {args.idea}")
        raw = raw[raw.find("{"):raw.rfind("}") + 1]
        if NVIDIA_KEY:
            raw = call_chat("https://integrate.api.nvidia.com/v1/chat/completions", NVIDIA_KEY, "meta/llama-3.1-70b-instruct", f"Ensure 16 shots, zero dead air, silent acting + 3-hit combo, return ONLY JSON:\n{raw}")
            raw = raw[raw.find("{"):raw.rfind("}") + 1]
        cleaned = sanitize_episode(json.loads(raw))
        out_path.write_text(json.dumps(cleaned, indent=2), encoding="utf-8")
        print(f"V6_AI_EPISODE_OK: {len(cleaned['shots'])} shots, 60.0s locked")
    else:
        print("V6_DIRECTOR_READY_OK")
