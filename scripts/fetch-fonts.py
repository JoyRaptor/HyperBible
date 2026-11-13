"""Download the Bible-text fonts into a plugin folder's fonts/ directory (they ship with the Bible data).

  python scripts/fetch-fonts.py "<vault>/.obsidian/plugins/scripture-scribe"

Writes fonts/<file>.woff2 (Latin and Latin Extended subsets), fonts/fonts.json (read by src/fonts.ts)
and fonts/LICENSES/<family>.txt (each font's SIL Open Font License, from github.com/google/fonts).
The family list must match FONT_FAMILIES in src/fonts.ts.
"""
import json, os, re, sys, urllib.request

FAMILIES = {  # setting key -> Google Fonts family query
    "Inter": "Inter:wght@400;600",
    "Plus Jakarta": "Plus+Jakarta+Sans:wght@400;600",
    "Lora": "Lora:wght@400;600",
    "Playfair": "Playfair+Display:wght@400;700",
    "EB Garamond": "EB+Garamond:wght@400;600",
    "Cormorant": "Cormorant+Garamond:wght@400;600",
    "Cinzel": "Cinzel:wght@700",
    "UnifrakturMaguntia": "UnifrakturMaguntia",
    "Aref Ruqaa": "Aref+Ruqaa:wght@400;700",
    "Grenze Gotisch": "Grenze+Gotisch:wght@400;600",
    "Sansation": "Sansation",
    "Baumans": "Baumans",
    "Aldrich": "Aldrich",
    "Megrim": "Megrim",
}
SUBSETS = {"latin", "latin-ext"}
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"

def get(url, ua=UA):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": ua}), timeout=60) as r:
        return r.read()

out = os.path.join(sys.argv[1], "fonts")
os.makedirs(os.path.join(out, "LICENSES"), exist_ok=True)
manifest, total = {}, 0
for key, query in FAMILIES.items():
    css = get(f"https://fonts.googleapis.com/css2?family={query}&display=swap").decode()
    faces = []
    for subset, body in re.findall(r"/\* ([\w-]+) \*/\s*@font-face \{(.*?)\}", css, re.S):
        if subset not in SUBSETS: continue
        prop = lambda n: re.search(n + r":\s*([^;]+);", body).group(1).strip()
        family = prop("font-family").strip("'\"")
        weight, style = prop("font-weight"), prop("font-style")
        url = re.search(r"url\((https://[^)]+\.woff2)\)", body).group(1)
        name = f"{re.sub(r'[^a-z0-9]+', '-', family.lower()).strip('-')}-{weight}-{style}-{subset}.woff2"
        data = get(url); total += len(data)
        open(os.path.join(out, name), "wb").write(data)
        faces.append({"family": family, "weight": weight, "style": style, "unicodeRange": prop("unicode-range"), "file": name})
    assert faces, key
    manifest[key] = faces
    slug = faces[0]["family"].lower().replace(" ", "")
    for path in (f"ofl/{slug}/OFL.txt", f"apache/{slug}/LICENSE.txt", f"ufl/{slug}/UFL.txt"):
        try:
            open(os.path.join(out, "LICENSES", f"{faces[0]['family']}.txt"), "wb").write(
                get(f"https://raw.githubusercontent.com/google/fonts/main/{path}", "python")); break
        except Exception: pass
    else:
        print("no license found for", key)
    print(f"{key}: {len(faces)} files")
json.dump(manifest, open(os.path.join(out, "fonts.json"), "w", encoding="utf8"), indent=1)
print(f"{total / 1e6:.2f} MB of fonts")
