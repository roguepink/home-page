"use client";

// 2026-12-27 ノブさん:「ホームページの一番上に 年賀状を作る の入り口を置いてください」
// → 動く年賀状(/nenga)への入り口。年賀状のページと同じ絵(CardArt)を小さく2枚ならべ、見えたときに花がひらく。
//   朱と金の お正月の色。1月15日(小正月)が終わると 自分で消える(END)。

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Yuji_Syuku, Shippori_Mincho, Zen_Maru_Gothic, Great_Vibes } from "next/font/google";
import { CardArt, NB_CSS, type Card, type Fonts } from "@/app/nenga/designs";

const brush = Yuji_Syuku({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
const min = Shippori_Mincho({ weight: ["500", "600", "800"], subsets: ["latin"], display: "swap", preload: false });
const maru = Zen_Maru_Gothic({ weight: ["500", "700"], subsets: ["latin"], display: "swap", preload: false });
const script = Great_Vibes({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
const FONTS: Fonts = { brush: brush.style.fontFamily, min: min.style.fontFamily, maru: maru.style.fontFamily, script: script.style.fontFamily };

/** この時刻をすぎたら カードは出ない(小正月の終わり) */
const END = "2027-01-16T00:00:00+09:00";

const FRONT: Card = { d: "hinode", g: "kinga", m: "本年も どうぞよろしく お願いいたします。", f: "ROGUE PINK", t: "" };
const BACK: Card = { d: "ume", g: "akeome", m: "", f: "", t: "" };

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
      <style>{NB_CSS}</style>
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
                {play ? <CardArt key={`f${play}`} card={FRONT} fonts={FONTS} id="hpnf" className="block h-auto w-full" /> : <div style={{ aspectRatio: "1000 / 1480" }} className="bg-[#1d2a5c]" />}
              </div>
            </Link>

            {/* 文とボタン */}
            <div className="min-w-0 text-center sm:text-left">
              <p className="inline-flex items-center gap-2 rounded-full bg-[#fff3c4]/15 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-[#ffe08a] ring-1 ring-[#ffe08a]/40">
                2027 ひつじ年 ・ 無料
              </p>
              <h3 className={`${min.className} mt-3 text-[clamp(25px,7vw,36px)] font-extrabold leading-tight text-[#fff3c4] [text-wrap:balance]`}>
                <span className="inline-block">花がひらく、</span>
                <span className="inline-block">動く年賀状</span>
              </h3>
              <p className={`${maru.className} mt-3 text-[14px] leading-relaxed text-[#ffe9d6]`}>
                <span className="inline-block">その場で つくって、</span>
                <span className="inline-block">そのまま LINE で送れます。</span>
                <br />
                <span className="inline-block">写真も入れられて、</span>
                <span className="inline-block">お正月の音楽つき。</span>
              </p>
              <ul className={`${maru.className} mt-4 flex flex-wrap justify-center gap-2 text-[12px] font-bold text-[#7e0c1f] sm:justify-start`}>
                {["デザイン 9種", "ひとこと 42", "お正月の音楽 10曲"].map((t) => (
                  <li key={t} className="rounded-full bg-[linear-gradient(180deg,#fff6d8,#f1cf7a)] px-3 py-1 shadow-sm">
                    {t}
                  </li>
                ))}
              </ul>
              <Link
                href="/nenga"
                className={`${maru.className} mt-5 inline-flex items-center gap-2 rounded-full bg-[linear-gradient(180deg,#fff3c4,#e9b949)] px-7 py-3 text-[16px] font-bold text-[#7e0c1f] shadow-[0_6px_0_#8a5a12,0_10px_20px_-6px_rgba(0,0,0,0.5)] transition active:translate-y-[3px] active:shadow-[0_3px_0_#8a5a12]`}
              >
                年賀状をつくる
                <span aria-hidden>→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
