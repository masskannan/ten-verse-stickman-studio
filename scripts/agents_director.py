import json
import os
import urllib.request

GROQ_KEY = os.environ.get("GROQ_API_KEY", "").strip()
NVIDIA_KEY = os.environ.get("NVIDIA_API_KEY", "").strip()

def check_framing():
    with open("src/scenes/Episode01Loop45.tsx", encoding="utf-8") as f:
        code = f.read()
    assert "height * 0.44" in code, "QA_FAIL: Hero Y too high (head clipped at top)!"
    assert "facepalm" in code, "QA_FAIL: Double Facepalm beat missing!"
    print("AGENT_QA_FRAMING_PASSED")

def call_groq(prompt):
    if not GROQ_KEY:
        return "GROQ_KEY_NOT_IN_ENV (skipping remote call)"
    req = urllib.request.Request(
        "https://api.groq.com/openai/v1/chat/completions",
        data=json.dumps({
            "model": "llama-3.3-70b-versatile",
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": 300,
        }).encode(),
        headers={"Authorization": f"Bearer {GROQ_KEY}", "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.loads(r.read().decode())["choices"][0]["message"]["content"]

def call_nvidia(prompt):
    if not NVIDIA_KEY:
        return "NVIDIA_KEY_NOT_IN_ENV (skipping remote call)"
    req = urllib.request.Request(
        "https://integrate.api.nvidia.com/v1/chat/completions",
        data=json.dumps({
            "model": "meta/llama-3.1-70b-instruct",
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": 300,
        }).encode(),
        headers={"Authorization": f"Bearer {NVIDIA_KEY}", "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode())["choices"][0]["message"]["content"]

if __name__ == "__main__":
    check_framing()
    print("Agent 1 (Groq):", call_groq("Verify 45s loop beat pacing in 1 line."))
    print("Agent 2 (NVIDIA):", call_nvidia("Verify 9:16 safe-zone framing in 1 line."))
