#!/bin/bash
# Cổng kiểm thử trước khi build lên TestFlight.
#
#   ./scripts/preflight.sh
#
# Chạy các kiểm tra máy làm được. KHÔNG build, KHÔNG đẩy lên TestFlight —
# việc đó chỉ làm sau khi Đức xem màn hình thật và nói OK.
#
# Phần máy không làm thay được (chạy app trên simulator, soi từng màn đã
# đụng vào, đối chiếu với frame Figma) nằm trong AGENTS.md.
set -uo pipefail
cd "$(dirname "$0")/.."

fail=0
step() { printf '\n\033[1m▸ %s\033[0m\n' "$1"; }
ok()   { printf '  \033[32m✓\033[0m %s\n' "$1"; }
bad()  { printf '  \033[31m✗ %s\033[0m\n' "$1"; fail=1; }

step "TypeScript"
if out=$(npx tsc --noEmit 2>&1); then
  ok "không có lỗi kiểu"
else
  bad "tsc báo lỗi:"; echo "$out" | head -20
fi

step "Đóng gói bundle (bắt lỗi import / cú pháp mà tsc bỏ sót)"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
if out=$(npx expo export --platform ios --output-dir "$tmp/export" 2>&1); then
  ok "bundle được"
else
  bad "expo export hỏng:"; echo "$out" | tail -20
fi

step "Cây git"
if [ -z "$(git status --porcelain)" ]; then
  ok "sạch, đã commit hết"
else
  printf '  \033[33m!\033[0m còn thay đổi chưa commit:\n'
  git status --short | sed 's/^/    /'
fi

printf '\n'
if [ "$fail" -eq 0 ]; then
  printf '\033[32mMáy kiểm xong, không lỗi.\033[0m\n'
  printf 'Còn lại: chạy app trên simulator, soi các màn vừa đụng, đối chiếu frame.\n'
  printf 'Đức xem và nói OK thì mới build.\n'
else
  printf '\033[31mCó lỗi ở trên — sửa xong rồi chạy lại.\033[0m\n'
  exit 1
fi
