#!/usr/bin/env python3
"""ホームページのゲームの「写し」を、本物のリポジトリの今の版で置きなおす(2026-12-09 ノブさん指示)。
   どの会話でアプリを直しても、ホームページも同じになるように。Mac の自動の係(~/.claude/scripts/homepage-games-sync.sh)が30分ごとに走らせる。
   手で:  python3 scripts/sync-games.py            … 一覧の全部
          python3 scripts/sync-games.py nanpure    … 1つだけ
   - 遊んだ記録は roguepink.com と github.io で別々に保存される。リンクに切りかえると、ホームページで遊んでいた人の記録が
     消えたように見えるので、写しのまま中身だけ新しくする。
   - 遊ぶのに要らないもの(確認の道具・説明・src・LINE の紹介画像など)は写さない。ホームページだけの絵(cover.jpg など)は消さない。
   - 外の部品は使わない(git と Python だけ)。"""
import json, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP = re.compile(r'^(tests|tools|docs|scripts|src|\.claude|\.github)/|^(README|CLAUDE|SPEC)|^\.git|^\.nojekyll$|^ogp\.|^package(-lock)?\.json$|^build\.sh$|\.(md|py)$')

def run(*a, cwd=None):
    return subprocess.run(a, cwd=cwd, check=True, capture_output=True, text=True).stdout

def sync(g, tmp):
    src = Path(tmp) / g['slug']
    run('git', 'clone', '-q', '--depth', '1', '-b', g['branch'], f"https://github.com/roguepink/{g['repo']}.git", str(src))
    head = run('git', 'rev-parse', '--short', 'HEAD', cwd=src).strip()
    dst = ROOT / 'public' / 'games' / g['slug']
    changed = 0
    for f in run('git', 'ls-files', cwd=src).splitlines():
        if SKIP.search(f):
            continue
        a, b = src / f, dst / f
        if b.exists() and b.read_bytes() == a.read_bytes():
            continue
        b.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(a, b)
        changed += 1
    print(f"{g['slug']:9s} ← {g['repo']} ({g['branch']} {head}) 置きなおしたファイル {changed}")
    return head if changed else None

def main():
    conf = json.loads((ROOT / 'scripts' / 'games-sync.json').read_text(encoding='utf8'))
    want = set(sys.argv[1:])
    done = []
    with tempfile.TemporaryDirectory() as tmp:
        for g in conf['games']:
            if want and g['slug'] not in want:
                continue
            try:
                h = sync(g, tmp)
                if h:
                    done.append(f"{g['slug']}({h})")
            except subprocess.CalledProcessError as e:
                print(f"× {g['slug']}: 取りこめませんでした {e.stderr.strip()[:200]}")
    out = os.environ.get('GITHUB_OUTPUT')
    if out:
        with open(out, 'a') as fh:
            fh.write('updated=' + ' '.join(done) + '\n')
    print('新しくしたもの: ' + (' '.join(done) if done else 'なし'))

if __name__ == '__main__':
    main()
