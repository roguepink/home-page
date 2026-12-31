"use client";

// 2026-12-27 ノブさん:「ホームページの一番上に 年賀状を作る の入り口を置いてください」
// → 動く年賀状(/nenga)への入り口。年賀状のページと同じ絵(CardArt)を小さく2枚ならべ、見えたときに花がひらく。
//   朱と金の お正月の色。1月15日(小正月)が終わると 自分で消える(END)。

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { fude as brush, maru, mincho, minchoNenga, script } from "@/lib/fonts";
import { CardArt, NB_CSS, type Card, type Fonts } from "@/app/nenga/designs";

// 明朝は 500・800(minchoNenga)と 600(mincho)の2つを合わせて使う
const min = { className: `${mincho.className} ${minchoNenga.className}`, style: minchoNenga.style };
const FONTS: Fonts = { brush: brush.style.fontFamily, min: min.style.fontFamily, maru: maru.style.fontFamily, script: script.style.fontFamily };

/** この時刻をすぎたら カードは出ない(小正月の終わり) */
const END = "2027-01-16T00:00:00+09:00";

const FRONT: Card = { d: "kadomatsu", g: "kinga", m: "本年も どうぞよろしく お願いいたします。", f: "ROGUE PINK", t: "" };
const BACK: Card = { d: "ume", g: "akeome", m: "", f: "", t: "" };

// 年賀状をつくる ボタン(厚み=下の濃い金・ゆっくり上下・3秒ごとに「ポン」と沈む・光が走る)
const BTN_CSS = `
.nbb-wrap{perspective:600px}
.nbb{position:relative;display:inline-block;border-radius:9999px;background:#7a3f08;padding-bottom:7px;box-shadow:0 14px 22px -10px rgba(40,0,8,.75);transform:rotateX(14deg);transform-origin:50% 100%;animation:nbbFloat 3.2s ease-in-out infinite;-webkit-tap-highlight-color:transparent}
.nbb-face{position:relative;display:flex;align-items:center;gap:12px;overflow:hidden;border-radius:9999px;padding:16px 16px 16px 30px;font-size:21px;font-weight:800;letter-spacing:.06em;color:#8a0f22;background:linear-gradient(180deg,#fffdf3 0%,#ffeaa6 45%,#f4c24c 100%);box-shadow:inset 0 2px 0 rgba(255,255,255,.95),inset 0 -3px 0 rgba(176,110,20,.45);animation:nbbPush 3.2s ease-in-out infinite}
.nbb-shine{position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.85) 48%,transparent 60%);background-size:260% 100%;animation:nbbShine 3.2s ease-in-out infinite}
.nbb-arrow{position:relative;display:flex;height:34px;width:34px;align-items:center;justify-content:center;border-radius:9999px;background:linear-gradient(180deg,#e0303f,#a3122a);color:#fff3c4;font-size:13px;padding-left:2px;box-shadow:0 2px 0 #6b0a18;animation:nbbNudge 1.6s ease-in-out infinite}
.nbb:hover .nbb-face{background:linear-gradient(180deg,#ffffff 0%,#fff0b8 45%,#f7cb5c 100%)}
.nbb:active{padding-bottom:2px;margin-top:5px;animation:none}
.nbb:active .nbb-face{animation:none}
@keyframes nbbFloat{0%,100%{transform:rotateX(14deg) translateY(0)}50%{transform:rotateX(8deg) translateY(-4px)}}
@keyframes nbbPush{0%,84%,100%{transform:translateY(0)}89%{transform:translateY(5px)}94%{transform:translateY(-1px)}}
@keyframes nbbShine{0%,55%{background-position:120% 0}85%,100%{background-position:-30% 0}}
@keyframes nbbNudge{0%,100%{transform:translateX(0)}50%{transform:translateX(4px)}}
@media (prefers-reduced-motion:reduce){.nbb,.nbb-face,.nbb-shine,.nbb-arrow{animation:none!important}.nbb{transform:none}}
`;

export default function NengaCard() {
  const over = useSyncExternalStore(
    () => () => {},
    () => Date.now() >= Date.parse(END),
    () => false,
  );
  const box = useRef<HTMLDivElement>(null);
  // 見えたときに 花がひらくよう、そのときに絵を出す(key を変えると 動きが最初から)
  const [play, setPlay] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setPlay(1);
      return;
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setPlay((p) => (p ? p : 1));
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  if (over) return null;

  return (
    <section id="nenga" className="mx-auto max-w-3xl px-6 pt-16 sm:pt-24">
      <style>{NB_CSS + BTN_CSS}</style>
      <div ref={box} className="relative overflow-hidden rounded-[26px] bg-[linear-gradient(135deg,#e9c46a,#fff1c2_40%,#c9993a)] p-[3px] shadow-[0_18px_50px_-20px_rgba(150,20,30,0.55)]">
        <div className="relative overflow-hidden rounded-[23px] bg-[radial-gradient(120%_90%_at_20%_10%,#d8323c_0%,#b3132a_55%,#7e0c1f_100%)] text-[#fff6e0]">
          {/* 金の水引と 小さな梅の地紋 */}
          <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
            <path d="M-5 78 C 25 64 45 92 70 76 S 105 70 110 60" stroke="#f3d27a" strokeWidth="0.5" fill="none" opacity="0.7" />
            <path d="M-5 81 C 25 67 45 95 70 79 S 105 73 110 63" stroke="#fff3c4" strokeWidth="0.3" fill="none" opacity="0.6" />
            <path d="M-5 84 C 25 70 45 98 70 82 S 105 76 110 66" stroke="#e7b85a" strokeWidth="0.5" fill="none" opacity="0.5" />
          </svg>
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.10] [background-image:radial-gradient(circle_at_center,#fff3c4_1.2px,transparent_1.6px)] [background-size:18px_18px]" />

          <div className="relative flex flex-col items-center gap-6 px-5 pb-8 pt-7 sm:flex-row sm:items-center sm:gap-8 sm:px-8 sm:py-8">
            {/* 年賀状 2枚 */}
            <Link href="/nenga" aria-label="動く年賀状をつくる" className="relative block w-[200px] shrink-0 sm:w-[210px]" style={{ aspectRatio: "1 / 1.18" }}>
              <div className="absolute left-[2%] top-[6%] w-[70%] -rotate-[9deg] overflow-hidden rounded-[10px] bg-white shadow-[0_10px_24px_-8px_rgba(0,0,0,0.5)] ring-1 ring-[#e9c46a]/60">
                {play ? <CardArt key={`b${play}`} card={BACK} fonts={FONTS} id="hpnb" className="block h-auto w-full" /> : <div style={{ aspectRatio: "1000 / 1480" }} className="bg-[#fdf8ee]" />}
              </div>
              <div className="absolute right-[2%] top-0 w-[74%] rotate-[5deg] overflow-hidden rounded-[10px] bg-white shadow-[0_14px_30px_-8px_rgba(0,0,0,0.6)] ring-1 ring-[#e9c46a]/70">
                {play ? <CardArt key={`f${play}`} card={FRONT} fonts={FONTS} id="hpnf" className="block h-auto w-full" /> : <div style={{ aspectRatio: "1000 / 1480" }} className="bg-[#1e0d10]" />}
              </div>
            </Link>

            {/* 文とボタン */}
            <div className="min-w-0 text-center sm:text-left">
              <p className="inline-flex items-center gap-2 rounded-full bg-[#fff3c4]/20 px-4 py-1.5 text-[14px] font-bold tracking-[0.14em] text-[#ffeeb0] ring-1 ring-[#ffe08a]/60">
                2027 ひつじ年 ・ 無料
              </p>
              <h3 className={`${min.className} mt-3.5 text-[clamp(32px,9.6vw,44px)] font-extrabold leading-[1.22] text-[#fff6d2] [text-shadow:0_2px_0_rgba(90,6,20,0.55)] [text-wrap:balance] sm:text-[40px]`}>
                <span className="inline-block">花がひらく、</span>
                <span className="inline-block">動く年賀状</span>
              </h3>
              <p className={`${maru.className} mt-4 text-[17px] font-bold leading-[1.75] text-[#fff8ec]`}>
                <span className="inline-block">その場で つくって、</span>
                <span className="inline-block">そのまま LINE で送れます。</span>
                <br />
                <span className="inline-block">写真も入れられて、</span>
                <span className="inline-block">お正月の音楽つき。</span>
              </p>
              <ul className={`${maru.className} mt-5 flex flex-wrap justify-center gap-2 text-[14.5px] font-bold sm:justify-start`}>
                {["デザイン 20種", "ひとこと 43", "お正月の音楽 10曲"].map((t) => (
                  <li key={t} className="rounded-full bg-[#8f1026] px-3.5 py-1.5 text-[#ffeeb0] ring-1 ring-[#ffe08a]/70">
                    {t}
                  </li>
                ))}
              </ul>
              {/* 2026-12-31 ノブさん「押せるのか分からない。そこだけ 3D で動きを」→ 厚みのある立体のボタン。ときどき押されるように沈み、光が走る */}
              <div className="nbb-wrap mt-6 flex justify-center sm:justify-start">
                <Link href="/nenga" className={`${maru.className} nbb`}>
                  <span className="nbb-face">
                    <span className="nbb-shine" aria-hidden />
                    <span className="relative">年賀状をつくる</span>
                    <span className="nbb-arrow" aria-hidden>
                      ▶
                    </span>
                  </span>
                </Link>
              </div>
              <p className="mt-3 text-center text-[13.5px] font-bold text-[#fff1c8] sm:text-left">タップすると、すぐ つくれます(無料)</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
