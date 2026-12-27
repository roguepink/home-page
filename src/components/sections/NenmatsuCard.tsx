"use client";
// 2026-12-26 ノブさん:「年末特別の MV。特別に作ったから なるべく一番上に カードとして置きたい」
//   → 30円の先生のカードとは別の、期間限定の「特別な1枚」。大みそかの夜の色(紺・ちょうちんの金と赤)。
//   中身(YouTube の番号・表紙)は src/lib/anime30en-nenmatsu.ts。番号が空の間は 何も出ない。
//   押すまで YouTube を読み込まない。再生ボタンは 顔に重ならないよう、足もとの空いた所に置く。

import { useState, useSyncExternalStore } from "react";
import { Mochiy_Pop_One } from "next/font/google";
import YouTubeEmbed from "@/components/YouTubeEmbed";
import OshougatsuYokoku from "@/components/sections/OshougatsuYokoku";
import { NENMATSU } from "@/lib/anime30en-nenmatsu";
import { ANIME30EN_EPISODES } from "@/lib/anime30en-episodes";

const pop = Mochiy_Pop_One({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
const CHOUCHIN = Array.from({ length: 7 }, (_, i) => i);

export default function NenmatsuCard() {
  const [open, setOpen] = useState(false);
  // 終わる時刻(NENMATSU.END)をすぎたら 自分で消える。日付は 見ている人の端末で決める
  const over = useSyncExternalStore(
    () => () => {},
    () => Date.now() >= Date.parse(NENMATSU.END),
    () => false,
  );
  if (!NENMATSU.ON || !NENMATSU.VIDEO || over) return null;

  return (
    <section id="nenmatsu" className="mx-auto max-w-xl px-6 pt-16 sm:pt-24">
      <div className="nen-card relative overflow-hidden rounded-[26px] p-[3px]">
        <div className="overflow-hidden rounded-[23px] bg-[linear-gradient(180deg,#0b1638_0%,#13224f_30%,#2a1b2c_100%)] pb-7 text-center text-[#fff6df]">
          {/* 軒先の ちょうちん */}
          <div aria-hidden className="relative flex justify-between px-4 pt-0">
            <span className="absolute inset-x-0 top-[6px] h-px bg-[#e8b85a]/50" />
            {CHOUCHIN.map((i) => (
              <span key={i} className="nen-lamp relative mt-[6px] block" style={{ animationDelay: `${-i * 0.7}s` }}>
                <span className={`block h-7 w-5 rounded-[45%] ${i % 2 ? "bg-[linear-gradient(180deg,#ff7a5c,#c8202c)]" : "bg-[linear-gradient(180deg,#fff3c4,#ffc65a)]"}`} />
              </span>
            ))}
          </div>
          <p className="mt-5 text-[11px] font-bold tracking-[0.2em] text-[#f0c66c]">年末だけの 期間限定 主題歌</p>
          <h3 className={`${pop.className} mt-2 px-3 text-[clamp(23px,6.9vw,38px)] leading-snug text-[#ffe08a]`}>
            <span className="inline-block">今年も一年</span> <span className="inline-block">ありがとう</span>
          </h3>
          <div className="mt-5 px-4 sm:px-10">
            {open ? (
              <YouTubeEmbed id={NENMATSU.VIDEO} vertical autoPlay poster={NENMATSU.POSTER} />
            ) : (
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="主題歌 大みそか版の動画を見る"
                className="group relative mx-auto block w-full max-w-[380px] cursor-pointer overflow-hidden rounded-2xl"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={NENMATSU.POSTER}
                  alt="大みそかの夜、ちょうちんの道に冬服で集まった6人とコロン"
                  width={1080}
                  height={1920}
                  className="block h-auto w-full"
                />
                <span className="absolute inset-x-0 bottom-[3.5%] flex justify-center">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(180deg,#ff6a55,#c8202c)] px-6 py-3 text-sm font-black text-white shadow-[0_0_0_3px_#ffe08a,0_10px_30px_-8px_rgba(0,0,0,0.7)] transition-transform group-hover:scale-105">
                    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white" aria-hidden>
                      <path d="M8 5v14l11-7z" />
                    </svg>
                    歌と動画を見る
                  </span>
                </span>
              </button>
            )}
          </div>
          <OshougatsuYokoku />
          <a href="#anime-30en" className="mt-5 inline-block text-[13px] font-bold text-[#f0c66c] underline decoration-[#f0c66c]/50 underline-offset-4">
            アニメ本編を見る(第{ANIME30EN_EPISODES.length}話まで配信中)
          </a>
        </div>
      </div>
      <style>{`
        .nen-card { background: linear-gradient(160deg,#ffe08a,#c8202c 38%,#e8b85a 70%,#7f1a2a); box-shadow: 0 0 60px -6px rgba(255,190,90,.45), 0 30px 70px -30px rgba(200,32,44,.6); }
        .nen-lamp { filter: drop-shadow(0 0 9px rgba(255,190,90,.8)); animation: nen-yure 4.4s ease-in-out infinite; transform-origin: 50% 0; }
        @keyframes nen-yure { 0%,100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
        @media (prefers-reduced-motion: reduce) { .nen-lamp { animation: none; } }
      `}</style>
    </section>
  );
}
