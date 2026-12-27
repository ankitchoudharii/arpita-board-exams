#!/usr/bin/env bash
# Build: copy subject data JSONs into site/ and generate the manifest.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$ROOT/site/data"
shopt -s nullglob
for f in "$ROOT"/data/*.json; do cp "$f" "$ROOT/site/data/"; done

python3 - "$ROOT" <<'EOF'
import json, os, sys
root = sys.argv[1]
meta = [
    ("accountancy", "Accountancy", "📒", "70 + 30 internal"),
    ("business-studies", "Business Studies", "👔", "80 marks"),
    ("economics", "Economics", "📈", "80 marks"),
    ("english", "English Core", "📚", "80 + 20 internal"),
    ("alternative-english", "Alternative English", "📖", "80 + 20 internal"),
    ("entrepreneurship", "Entrepreneurship", "🚀", "70 + 30 internal"),
]
out = []
for fid, name, icon, marks in meta:
    p = os.path.join(root, "site", "data", fid + ".json")
    if os.path.exists(p):
        try:
            d = json.load(open(p, encoding="utf-8"))
        except Exception as e:
            print(f"WARN: {fid}.json invalid: {e}", file=sys.stderr)
            continue
        out.append({
            "id": fid,
            "name": d.get("displayName", name),
            "icon": icon,
            "marks": marks,
            "file": fid + ".json",
        })
json.dump(out, open(os.path.join(root, "site", "data", "manifest.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print("manifest:", [o["id"] for o in out] or "(empty)")
EOF
echo "build done -> site/data/"