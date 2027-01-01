"""アプリ・ゲームのアイコン(public/icons/)と表紙(public/hyoushi/)を作る。
元の絵は Google Flow で作った「4つで1枚」の絵。使い方:
  python scripts/icon3d/tsukuru.py icon 元.jpg slug1 slug2 slug3 slug4   ( - は とばす)
  python scripts/icon3d/tsukuru.py icon1 元.jpg slug [ふちを切る割合]       (1つだけの絵から。0.08 なら まわりを8%ずつ切って 主役を大きく)
  python scripts/icon3d/tsukuru.py kiru 元.jpg 出す先 slug1 … slug4       (表紙のもと絵を切り出す)
  python scripts/icon3d/tsukuru.py hyoushi もと絵の置き場 [slug …]        (題と 今の画面を のせる)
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
 "heppoko":  (["勇者へっぽこの", "小さな冒険"], "お金の力で 大魔王に 挑む", MARU, "#ffffff,#ffe066", "#7a4300", "heppoko/shots/2.jpg", 0),
 "nagurare": (["殴られ屋"], "1分間 殴りまくれ!", KAKU, "#fffbe0,#ffd400", "#4b0f6b", "nagurare/shots/4.jpg", 0),
 "hakai":    (["ぜんぶ", "壊せ!"], "部屋ごと こわす 3D", KAKU, "#ffffff,#ffc94a", "#40230a", "hakai/shots/2.jpg", 0),
 "hanetsuki":(["新春 はねつき", "大勝負"], "打ちそこなうと 顔に 墨!", MIN, "#fffbe8,#ffd76a", "#8e0f1a", "hanetsuki/shots/2.jpg", 0),
 "kimokawa-alien": (["キモかわエイリアン", "飼育日記"], "たまごから育てる 120種の宇宙人", MARU, "#fbffe6,#b8f06a", "#1d0a3d", "kimokawa-alien/shots/4.jpg", 0),
}
def uri(p):
    p = pathlib.Path(p); return f"data:image/{'png' if p.suffix=='.png' else 'jpeg'};base64," + base64.b64encode(p.read_bytes()).decode()

def hyoushi(d, only):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", args=["--mute-audio"]); pg = b.new_page(viewport={"width": 1280, "height": 720})
        for s, (dai, hito, font, iro, fuchi, shot, yoko) in H.items():
            art = pathlib.Path(d) / f"{s}.png"
            if (only and s not in only) or not art.exists(): continue
            n = max(len(x) if not x.isascii() else len(x) * .68 for x in dai)
            size = min(132 if yoko else 116, int(640 / n))
            shots = [f"{d}/n_play.png", f"{d}/n_seiza.png"] if shot == "NANPURE" else [WORK / shot]
            pics = "".join(f'<img class="s {"y" if yoko else "t"}" style="--i:{i}" src="{uri(x)}">' for i, x in enumerate(shots))
            c1, c2 = iro.split(",")
            pg.set_content(f"""<style>*{{margin:0;box-sizing:border-box}}body{{width:1280px;height:720px;overflow:hidden;position:relative;font-family:{font},sans-serif}}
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
            Image.open(f"{d}/_{s}.png").convert("RGB").save(ROOT / f"public/hyoushi/{s}.jpg", quality=86, optimize=True, progressive=True)
            print("○", s)
        b.close()

m, a = sys.argv[1], sys.argv[2:]
if m == "icon": icon(a[0], a[1:])
elif m == "icon1": icon1(*a)
elif m == "kiru": kiru(a[0], a[1], a[2:])
else: hyoushi(a[0], a[1:])
