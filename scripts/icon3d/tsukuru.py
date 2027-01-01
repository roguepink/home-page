"""アプリ・ゲームのアイコン(public/icons/)と表紙(public/hyoushi/)を作る。
元の絵は Google Flow で作った「4つで1枚」の絵。使い方:
  python scripts/icon3d/tsukuru.py icon 元.jpg slug1 slug2 slug3 slug4   ( - は とばす)
  python scripts/icon3d/tsukuru.py icon1 元.jpg slug [ふちを切る割合]       (1つだけの絵から。0.08 なら まわりを8%ずつ切って 主役を大きく)
  python scripts/icon3d/tsukuru.py kiru 元.jpg 出す先 slug1 … slug4       (表紙のもと絵を切り出す)
  python scripts/icon3d/tsukuru.py hyoushi もと絵の置き場 [slug …]        (題と 今の画面を のせる)
  python scripts/icon3d/tsukuru.py line もと絵の置き場 出す先 [slug …]     (LINE に出る絵 1200x630 の jpg)
  python scripts/icon3d/tsukuru.py home 大きいアイコンの置き場 出す先 [slug …](ホーム画面用の4つの大きさ)
"""
import os, sys, base64, pathlib
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parents[2]
WORK = pathlib.Path.home() / "claude-work"

def panels(src):
    im = Image.open(src).convert("RGB"); w, h = im.size
    for i in range(4):
        x, y = i % 2 * (w // 2), i // 2 * (h // 2)
        m = max(6, w // 2 // 110)  # となりの絵が ふちに混ざらないよう少し内側を使う
        yield im.crop((x + m, y + m, x + w // 2 - m, y + h // 2 - m))

def icon(src, slugs):
    for a, s in zip(panels(src), slugs):
        if s != "-": a.resize((288, 288), Image.LANCZOS).save(ROOT / f"public/icons/{s}.webp", quality=86, method=6)

def icon1(src, slug, kiri=0.0):
    im = Image.open(src).convert("RGB"); w, h = im.size; m = int(min(w, h) * float(kiri))
    im.crop((m, m, w - m, h - m)).resize((288, 288), Image.LANCZOS).save(ROOT / f"public/icons/{slug}.webp", quality=86, method=6)

def kiru(src, out, slugs):
    os.makedirs(out, exist_ok=True)
    for a, s in zip(panels(src), slugs):
        if s != "-": a.save(f"{out}/{s}.png")

MARU = "'Hiragino Maru Gothic ProN'"; KAKU = "'Hiragino Sans'"; MIN = "'Hiragino Mincho ProN'"
# slug: (題の行, 一言, 字, 題の色, ふちの色, 画面の写真, 横向きか)
H = {
 "kinoko":   (["どくキノコ", "大作戦"], "森を きれいに しよう", MARU, "#ffd9f2,#ff6fc8", "#3b0f52", "kinokogame/shots/3.jpg", 1),
 "acorn":    (["GRIT", "TRAIL"], "全10ステージの 山道レース", KAKU, "#fff3d6,#ff9a2e", "#3a1408", "game/shots/1.jpg", 1),
 "harisen":  (["ハリセン工場", "パトロール"], "さぼる人を スパーン!", MARU, "#ffffff,#ffe05a", "#a51822", "ijiwarugame/shots/2.jpg", 1),
 "tetorisu": (["TETORISU"], "ブロックの弾で れんさ!", KAKU, "#ffffff,#8ff3ff", "#5a2ba0", "TETORISU/shots/3.jpg", 1),
 "yuusha":   (["ゆうしゃの", "たいれつ"], "走って、飛ぶ 3D シューティング", MARU, "#fffbe0,#ffcf4a", "#41206e", "dorakue/shots/4.jpg", 0),
 "janken":   (["たたいて かぶって", "ジャンケンポン!"], "10人の わるものに 勝ちぬけ", MARU, "#ffffff,#ffd83b", "#b0182a", "janken/shots/1.jpg", 0),
 "nanpure":  (["やさしい", "ナンプレ"], "日本一周・世界遺産・星座めぐり", MARU, "#fffdf0,#ffdf7a", "#1b2168", "NANPURE", 0),
 "sokai":    (["爽快", "ゾンビ無双"], "最初から 最強。絶対に 死なない", KAKU, "#ffffff,#ffb02e", "#4a0c0c", "sokai/shots/2.jpg", 1),
 "domino":   (["ドミノ", "ラッシュ"], "倒れる波から にげきれ!", MARU, "#ffffff,#fff27a", "#c42a78", "domino/shots/1.jpg", 0),
 "obaa":     (["最強おばあ"], "杖で こらしめ道中 100ステージ", KAKU, "#fff7d1,#ffc93c", "#5b1d77", "obaa/shots/4.jpg", 0),
 "musou":    (["侍無双"], "大軍を なぎ倒せ", MIN, "#fff4d8,#f0a63a", "#3b0508", "musou/shots/3.jpg", 0),
 "daruma":   (["こっち見ないで!", "だるま落とし"], "向いたら 手を 止めて", MARU, "#ffffff,#ffe27a", "#9a1219", "daruma/shots/3.jpg", 0),
 "heppoko":  (["勇者へっぽこの", "小さな冒険"], "お金の力で 大魔王に 挑む", MARU, "#ffffff,#ffe066", "#7a4300", "heppoko/shots/4.jpg", 0),
 "nagurare": (["殴られ屋"], "1分間 殴りまくれ!", KAKU, "#fffbe0,#ffd400", "#4b0f6b", "nagurare/shots/4.jpg", 0),
 "hakai":    (["ぜんぶ", "壊せ!"], "部屋ごと こわす 3D", KAKU, "#ffffff,#ffc94a", "#40230a", "hakai/shots/2.jpg", 0),
 "hanetsuki":(["新春 はねつき", "大勝負"], "打ちそこなうと 顔に 墨!", MIN, "#fffbe8,#ffd76a", "#8e0f1a", "hanetsuki/shots/2.jpg", 0),
 "kimokawa-alien": (["キモかわエイリアン", "飼育日記"], "たまごから育てる 120種の宇宙人", MARU, "#fbffe6,#b8f06a", "#1d0a3d", "kimokawa-alien/shots/4.jpg", 0),
 "oshogatsu": (["お正月", "ゲーム大会"], "4つのゲームで 点数しょうぶ", MARU, "#fffdf0,#ffd76a", "#0f4a3a", ["oshogatsu/shots/1.jpg", "oshogatsu/shots/3.jpg"], 0),
}
# アプリ(ゲームの画面はのせない。絵は 大きいアイコンから作る)
A = {
 "resize":   (["写真・動画", "リサイズ"], "LINEで 送れる 大きさに", MARU, "#ffffff,#ffd28a", "#08343d"),
 "rupe":     (["やさしい", "ルーペ"], "小さい字を 大きく見る", MARU, "#ffffff,#fff3c4", "#6b4300"),
 "itto":     (["一灯"], "電気を消して、一本だけ。", MIN, "#fff1d6,#f2b866", "#1d1006"),
 "onecandle":(["one candle"], "電気を消して、キャンドルをひとつ。", MIN, "#fff1d6,#f2b866", "#1b130d"),
 "hitokube": (["ひとくべ"], "山と海の焚き火を、ただ眺める。", MIN, "#fff1d6,#ffab57", "#0c1428"),
 "oheya3d":  (["おへや3D"], "写真から 3Dの部屋を 歩き回る", MARU, "#ffffff,#fff0c9", "#1f5a4c"),
 "shizuka-camera": (["しずか", "カメラ"], "シャッター音なし", MARU, "#ffffff,#ffeaf6", "#5b4a8a"),
 "yomiage":  (["よみあげ"], "文章を 耳で聞く", MARU, "#ffffff,#ffc98a", "#0f1f66"),
 "manaboki": (["まなぼき", "簿記3級"], "スキマ時間で 学ぶ", MARU, "#ffffff,#fff0b8", "#14503f"),
 "kinnsyu":  (["禁酒", "トラッカー"], "お酒を やめたい人へ", MARU, "#ffffff,#f6ffd9", "#4a5a1c"),
 "sesshu":   (["節酒", "サポート"], "お酒を 減らしたい人へ", MARU, "#ffffff,#bcd4ff", "#0b1538"),
 "kinnenn":  (["禁煙", "トラッカー"], "たばこを やめたい人へ", MARU, "#ffffff,#e9ffe3", "#1f5a72"),
 "dangyanburu": (["ギャンブル断ち", "トラッカー"], "ギャンブルを やめたい人へ", MARU, "#ffffff,#ffe08a", "#062b1c"),
}
def hirogeru(p, out, W=1280, Hh=672):
    """四角いアイコンを 横長の絵にする: 右に絵、左は 絵の左はしの色を なめらかに のばす"""
    a = Image.open(p).convert("RGB").resize((Hh + 40, Hh + 40), Image.LANCZOS).crop((0, 20, Hh + 40, Hh + 20)); w = a.width
    base = a.crop((0, 0, 24, Hh)).resize((1, 24), Image.BOX).resize((W, Hh), Image.BICUBIC)
    mask = Image.new("L", (w, 1)); mask.putdata([min(255, int(255 * (x / 230) ** 1.4)) for x in range(w)])
    base.paste(a, (W - w, 0), mask.resize((w, Hh))); base.save(out)

def home(src, out, only):
    """ホーム画面のアイコン。maskable は 丸く切られても 大事なところが 欠けないよう 一回り小さくして まわりをのばす"""
    from PIL import ImageFilter
    for p in sorted(pathlib.Path(src).glob("*.png")):
        if only and p.stem not in only: continue
        a = Image.open(p).convert("RGB"); d = pathlib.Path(out) / p.stem; d.mkdir(parents=True, exist_ok=True)
        for n, px in (("icon-512", 512), ("icon-192", 192), ("apple-touch-icon", 180)):
            a.resize((px, px), Image.LANCZOS).save(d / f"{n}.png", optimize=True)
        b = a.resize((512, 512), Image.LANCZOS).filter(ImageFilter.GaussianBlur(26)); k = 440; s = a.resize((k, k), Image.LANCZOS)
        m = Image.new("L", (k, k), 0); m.paste(255, (18, 18, k - 18, k - 18)); m = m.filter(ImageFilter.GaussianBlur(9))
        b.paste(s, ((512 - k) // 2,) * 2, m); b.save(d / "maskable-512.png", optimize=True)

def uri(p):
    p = pathlib.Path(p); return f"data:image/{'png' if p.suffix=='.png' else 'jpeg'};base64," + base64.b64encode(p.read_bytes()).decode()

def hyoushi(d, only, line=None):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", args=["--mute-audio"]); pg = b.new_page(viewport={"width": 1280, "height": 720})
        T = 672 if line else 720
        if line: os.makedirs(line, exist_ok=True); pg.set_viewport_size({"width": 1280, "height": T})
        for s, (dai, hito, font, iro, fuchi, shot, yoko) in ({**H, **{k: (*v, None, 0) for k, v in A.items()}} if line else H).items():
            art = pathlib.Path(d) / f"{s}.png"
            if (only and s not in only) or not art.exists(): continue
            n = max(len(x) if not x.isascii() else len(x) * .68 for x in dai)
            size = min((132 if yoko else 116) - (20 if line and yoko else 0), int(640 / n))
            shots = [f"{d}/n_play.png", f"{d}/n_seiza.png"] if shot == "NANPURE" else [WORK / x for x in shot] if isinstance(shot, list) else [WORK / shot] if shot else []
            pics = "".join(f'<img class="s {"y" if yoko else "t"}" style="--i:{i}" src="{uri(x)}">' for i, x in enumerate(shots))
            c1, c2 = iro.split(",")
            pg.set_content(f"""<style>*{{margin:0;box-sizing:border-box}}body{{width:1280px;height:{T}px;overflow:hidden;position:relative;font-family:{font},sans-serif}}
            .a{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}}
            .k{{position:absolute;inset:0;background:linear-gradient(90deg,{fuchi}cc 0,{fuchi}66 34%,transparent 58%)}}
            .d{{position:absolute;left:52px;top:46px;font-weight:900;line-height:1.1;font-size:{size}px;letter-spacing:-.01em;white-space:nowrap}}
            .d div{{position:relative}} .d span{{position:absolute;left:0;top:0;background:linear-gradient({c1} 25%,{c2} 85%);-webkit-background-clip:text;color:transparent}}
            .d b{{color:{fuchi};-webkit-text-stroke:{max(14,size//7)}px {fuchi};paint-order:stroke;stroke-linejoin:round;text-shadow:0 {size//11}px 0 {fuchi},0 {size//6}px 22px #0009}}
            .h{{display:inline-block;margin-top:{size//5+8}px;font:800 30px {KAKU};color:{fuchi};background:linear-gradient({c1},{c2});padding:10px 26px;border-radius:40px;box-shadow:0 5px 14px #0007;letter-spacing:.02em}}
            .s{{position:absolute;bottom:-26px;border:7px solid #fff;border-radius:22px;box-shadow:0 16px 40px #000a;object-fit:cover;object-position:50% 30%}}
            .t{{width:190px;height:292px;left:calc(70px + var(--i)*225px);transform:rotate(calc(-5deg + var(--i)*8deg))}}
            .y{{width:430px;height:232px;left:60px;bottom:34px;transform:rotate(-3deg)}}</style>
            <img class=a src="{uri(art)}"><div class=k></div>{pics}
            <div class=d>{''.join(f'<div><b>{x}</b><span>{x}</span></div>' for x in dai)}<div class=h>{hito}</div></div>""")
            pg.wait_for_timeout(300)
            pg.screenshot(path=f"{d}/_{s}.png")
            if line: Image.open(f"{d}/_{s}.png").convert("RGB").resize((1200, 630), Image.LANCZOS).save(f"{line}/{s}.jpg", quality=86, optimize=True, progressive=True); print("○", s); continue
            Image.open(f"{d}/_{s}.png").convert("RGB").save(ROOT / f"public/hyoushi/{s}.jpg", quality=86, optimize=True, progressive=True)
            print("○", s)
        b.close()

m, a = sys.argv[1], sys.argv[2:]
if m == "icon": icon(a[0], a[1:])
elif m == "icon1": icon1(*a)
elif m == "kiru": kiru(a[0], a[1], a[2:])
elif m == "line":
    import shutil, tempfile
    with tempfile.TemporaryDirectory() as t:   # もと絵の置き場に アプリの絵(アイコンのまま)があれば 横長にのばす
        for p in pathlib.Path(a[0]).glob("*.png"):
            if p.stem in A: hirogeru(p, f"{t}/{p.name}")
            elif p.stem in H or p.stem.startswith("n_"): shutil.copy(p, t)
        hyoushi(t, a[2:], a[1])
elif m == "home": home(a[0], a[1], a[2:])
else: hyoushi(a[0], a[1:])
