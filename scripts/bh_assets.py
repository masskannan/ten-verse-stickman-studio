import os, re, urllib.request

def dl_from_page(page_url, targets):
    os.makedirs("out/nasa", exist_ok=True)
    req = urllib.request.Request(page_url, headers={"User-Agent": "Mozilla/5.0"})
    html = urllib.request.urlopen(req, timeout=25).read().decode("utf-8", "ignore")
    links = re.findall(r'(?:https://svs\.gsfc\.nasa\.gov)?(/vis/[^\s"\']+\.mp4)', html)
    base = "https://svs.gsfc.nasa.gov"
    for key, fname in targets.items():
        out_p = f"out/nasa/{fname}"
        if os.path.exists(out_p) and os.path.getsize(out_p) > 100000: continue
        match = next((l for l in links if key in l and ("HD" in l or "1920" in l or "1280" in l)), next((l for l in links if key in l), None))
        if match:
            full = match if match.startswith("http") else base + match
            print("Downloading:", full)
            try: urllib.request.urlretrieve(full, out_p)
            except Exception as e: print("dl warn:", e)

def fetch_all():
    dl_from_page("https://svs.gsfc.nasa.gov/14619", {
        "1-Approaching": "approach.mp4", "2-Orbiting": "orbit.mp4",
        "3-Pulling_back": "pullback.mp4", "4-Black_hole_up_close": "upclose.mp4",
        "5-Black_hole_grid_approach": "grid.mp4", "6-Black_hole_grid_flyover": "flyover.mp4"
    })
    dl_from_page("https://svs.gsfc.nasa.gov/11110/", {"11110_Flaring": "flaring.mp4"})
    dl_from_page("https://svs.gsfc.nasa.gov/20228/", {"20228": "shred.mp4", "TDE": "shred.mp4"})

if __name__ == "__main__": fetch_all()
