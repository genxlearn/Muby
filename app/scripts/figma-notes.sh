#!/bin/bash
# Lấy về các ghi chú (comment) chưa xử lý trên file Figma của Muby.
#
# Flow: mama sửa / comment trên Figma trước, rồi script này đọc về
# để biết phải đổi gì trong code.
#
#   ./scripts/figma-notes.sh          # chỉ các comment chưa resolve
#   ./scripts/figma-notes.sh --all    # cả những cái đã resolve
#
# Token nằm ở ~/.figma-token (chmod 600, ngoài repo) — không in ra.
set -euo pipefail

KEY="MJWQvXPYVgGdwpZ2KlzuHw"
TOKEN_FILE="$HOME/.figma-token"
[ -r "$TOKEN_FILE" ] || { echo "Không đọc được $TOKEN_FILE" >&2; exit 1; }

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

curl -sf -H "X-Figma-Token: $(cat "$TOKEN_FILE")" \
  "https://api.figma.com/v1/files/$KEY/comments" -o "$TMP/comments.json"
# depth=2 đủ để lấy tên mọi frame trên mọi page.
curl -sf -H "X-Figma-Token: $(cat "$TOKEN_FILE")" \
  "https://api.figma.com/v1/files/$KEY?depth=2" -o "$TMP/file.json"

SHOW_ALL="${1:-}" python3 -I - "$TMP" <<'PY'
import json, os, sys

tmp = sys.argv[1]
show_all = os.environ.get("SHOW_ALL") == "--all"
comments = json.load(open(f"{tmp}/comments.json"))["comments"]
doc = json.load(open(f"{tmp}/file.json"))["document"]

# node id -> "Tên page / Tên frame"
names = {}
for page in doc.get("children", []):
    for frame in page.get("children", []):
        names[frame["id"]] = f'{page["name"]} / {frame["name"]}'

open_only = [c for c in comments if show_all or not c.get("resolved_at")]
if not open_only:
    print("Chưa có ghi chú nào." if not comments else "Mọi ghi chú đã xử lý xong.")
    raise SystemExit

# Gom theo thread: comment gốc trước, trả lời lồng dưới.
roots = [c for c in open_only if not c.get("parent_id")]
replies = {}
for c in open_only:
    if c.get("parent_id"):
        replies.setdefault(c["parent_id"], []).append(c)

roots.sort(key=lambda c: c.get("created_at", ""))
print(f"{len(roots)} ghi chú:\n")
for c in roots:
    node = (c.get("client_meta") or {}).get("node_id")
    where = names.get(node, node or "(không gắn frame)")
    who = (c.get("user") or {}).get("handle", "?")
    when = (c.get("created_at") or "")[:10]
    print(f"▸ {where}")
    print(f"  [{when} · {who}] {c['message']}")
    for r in sorted(replies.get(c["id"], []), key=lambda x: x.get("created_at", "")):
        rw = (r.get("user") or {}).get("handle", "?")
        print(f"    ↳ [{rw}] {r['message']}")
    if node:
        print(f"  node: {node}")
    print()
PY
