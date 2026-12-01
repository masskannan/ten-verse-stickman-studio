import json, os, sys, urllib.parse, urllib.request
from pathlib import Path

TOKEN = os.environ.get("TELEGRAM_BOT_TOKEN", "")
CHAT = os.environ.get("TELEGRAM_CHAT_ID", "")
STATE_FILE = Path("out/tg_msg_id.txt")

def api(method, data):
    if not TOKEN or not CHAT:
        return None
    req = urllib.request.Request(
        f"https://api.telegram.org/bot{TOKEN}/{method}",
        data=urllib.parse.urlencode(data).encode()
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            return json.loads(r.read().decode())
    except Exception as e:
        print(f"TG_WARN: {e}")
        return None

def main():
    msg = " ".join(sys.argv[1:]) or "Pipeline update"
    if STATE_FILE.exists():
        mid = STATE_FILE.read_text().strip()
        if mid and api("editMessageText", {"chat_id": CHAT, "message_id": mid, "text": msg}):
            return
    res = api("sendMessage", {"chat_id": CHAT, "text": msg})
    if res and res.get("ok"):
        STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
        STATE_FILE.write_text(str(res["result"]["message_id"]))

if __name__ == "__main__":
    main()
