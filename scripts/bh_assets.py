import os, re, urllib.request

def fetch_nasa_14619():
    os.makedirs("out/nasa", exist_ok=True)
    url = "https://svs.gsfc.nasa.gov/14619"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    html = urllib.request.urlopen(req, timeout=25).read().decode("utf-8", "ignore")
    links = re.findall(r'(?:https://svs\.gsfc\.nasa\.gov)?(/vis/[^\s"\']*-HD\.mp4)', html)
    targets = {"1-Approaching": "approach.mp4", "4-Black_hole_up_close": "upclose.mp4", "5-Black_hole_grid_approach": "grid.mp4", "3-Pulling_back": "pullback.mp4"}
    for key, fname in targets.items():
        out_p = f"out/nasa/{fname}"
        if os.path.exists(out_p) and os.path.getsize(out_p) > 100000: continue
        match = next((l for l in links if key in l), None)
        if match:
            full = match if match.startswith("http") else "https://svs.gsfc.nasa.gov" + match
            print("Downloading:", full)
            urllib.request.urlretrieve(full, out_p)

if __name__ == "__main__": fetch_nasa_14619()
