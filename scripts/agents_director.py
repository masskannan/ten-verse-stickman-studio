import argparse
import json
import os
import urllib.request
from pathlib import Path

def load_key(env_name: str, vault_file: str) -> str:
    val = os.environ.get(env_name, "").strip()
    if val:
        return val
    vp = Path.home() / "puyal-storage" / "vault" / vault_file
    return vp.read_text(encoding="utf-8").strip() if vp.exists() else ""

GROQ_KEY = load_key("GROQ_API_KEY", "GROQ_API_KEY.key")
NVIDIA_KEY = load_key("NVIDIA_API_KEY", "NVIDIA_API_KEY.key")


def load_cloud_skills_brain() -> str:
    chunks = []
    for md in sorted(Path("skills_brain").rglob("*.md")):
        chunks.append(f"### {md.parent.name}/{md.name}\n" + md.read_text(encoding="utf-8", errors="ignore")[:1800])
    return "\n\n".join(chunks)[:6000]

SCHEMA_GUIDE = """Return ONLY valid JSON matching:
{"title":"string","fps":30,"shots":[{"id":"s01","durSec":2.5,"camZoom":1.2,"hero":{"fromX":420,"fromY":1460,"x":540,"y":1460,"pose":"landing","eye":"flare","scarf":"bristle","flipX":false,"ball":false},"other":{"variant":"void00","x":740,"y":1460,"pose":"shield","eye":"slit","flipX":true,"ball":false}}]}
Valid pose: idle,walk,run,duck,tripFall,landing,pulled,shield,punchCombo,foreheadTap,chestThud,facepalm,wave
Valid eye: crescent,slit,twin-sparks,hollow-ring,flare
Valid scarf: flow,bristle,droop
Valid variant: citizen,void00
Rules: No snap pose, no armor suit, every durSec between 1.5 and 4.0, total ~60s (1800 frames). Always set fromX/fromY slightly different from x/y so characters visibly move!"""

def call_chat(url: str, key: str, model: str, prompt: str) -> str:
    req = urllib.request.Request(
        url,
        data=json.dumps({"model": model, "messages": [{"role": "user", "content": prompt}], "max_tokens": 1800, "temperature": 0.4}).encode(),
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=35) as r:
        return json.loads(r.read().decode())["choices"][0]["message"]["content"]

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--idea", default="", help="1-line episode concept")
    args = parser.parse_args()

    out_path = Path("src/lore/universal_episode.json")
    if args.idea and GROQ_KEY:
        raw = call_chat("https://api.groq.com/openai/v1/chat/completions", GROQ_KEY, "llama-3.3-70b-versatile", f"{load_cloud_skills_brain()}\n\n{SCHEMA_GUIDE}\nCreate a high-energy stickman action episode for: {args.idea}")
        raw = raw[raw.find("{"):raw.rfind("}") + 1]
        if NVIDIA_KEY:
            raw = call_chat("https://integrate.api.nvidia.com/v1/chat/completions", NVIDIA_KEY, "meta/llama-3.1-70b-instruct", f"Fix any shot durSec > 4.0 or invalid pose and return ONLY clean JSON:\n{raw}")
            raw = raw[raw.find("{"):raw.rfind("}") + 1]
        parsed = json.loads(raw)
        out_path.write_text(json.dumps(parsed, indent=2), encoding="utf-8")
        print(f"AI_EPISODE_GENERATED_OK: {len(parsed.get('shots', []))} shots -> {out_path}")
    else:
        print("DIRECTOR_READY_OK (pass --idea '...' with GROQ_API_KEY/NVIDIA_API_KEY to auto-generate)")
