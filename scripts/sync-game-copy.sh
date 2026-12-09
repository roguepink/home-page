#!/bin/bash
# ゲームの「写し」を、本物のリポジトリの今の版で置きなおす(2026-12-09 ナンプレの更新が届いていなかったので作った)
#   使い方: scripts/sync-game-copy.sh <public/games の名前> <~/claude-work のリポジトリ名>
#   例:     scripts/sync-game-copy.sh nanpure nanpure
# 遊んだ記録は ホームページ(roguepink.com)と本物(github.io)で別々に保存されるので、
# 写しをやめてリンクに切りかえると、ホームページで遊んでいた人の記録が消えたように見える。だから写しを置きなおす。
# Git に入っているファイルのうち、遊ぶのに要らないもの(確認の道具・説明・LINE の紹介画像など)は写さない。
set -e
slug="$1"; repo="$2"
[ -n "$slug" ] && [ -n "$repo" ] || { echo "使い方: $0 <slug> <repo>"; exit 1; }
src="$HOME/claude-work/$repo"; dst="$(cd "$(dirname "$0")/.." && pwd)/public/games/$slug"
[ -d "$src/.git" ] || { echo "$src がない"; exit 1; }
mkdir -p "$dst"
cd "$src"
git ls-files | grep -v -E '^(tests|tools|docs|scripts|src)/|^README|^CLAUDE|^SPEC|^\.git|^\.nojekyll$|^ogp\.|^package|\.md$|\.py$' | while read -r f; do
  mkdir -p "$dst/$(dirname "$f")"; cp "$f" "$dst/$f"
done
echo "置きなおした: $repo ($(git rev-parse --short HEAD)) → public/games/$slug"
