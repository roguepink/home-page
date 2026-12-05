"use client";

// 2026-12-05 ノブさん:「フラワーレターを ホームページの一番上に出したい」
// → 動く小さめのカード1枚。左に縦長の動画(つぼみが咲いて、札からレターが出てくるまで・音なしでくり返す)、
//   右に短い文とボタン。くわしいことは /flower-letter のページへ。
// 決まったこと(ノブさん 2026-12-05): ただいま無料(「キャンペーン」とは書かない)/受付は LINE(公式アカウントは準備中)/ふだんは1〜2日でお届け。
// LINE の受付ができたら src/lib/flower-letter.ts にアドレスを入れるだけで「LINE でたのむ」ボタンが押せるようになる。

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Zen_Maru_Gothic } from "next/font/google";
import { FLOWER_LETTER_LINE_URL } from "@/lib/flower-letter";

const maru = Zen_Maru_Gothic({ weight: ["500", "700"], subsets: ["latin"], display: "swap", preload: false });


const TEASER = "/flower-letter/teaser.mp4";
const POSTER = "/flower-letter/teaser.jpg";

export default function FlowerLetterCard() {
  const ref = useRef<HTMLVideoElement>(null);
  const [still, setStill] = useState(false);

  // 動きをへらす設定の人には、動画を流さず絵だけ見せる
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setStill(m.matches);
      const v = ref.current;
      if (!v) return;
      if (m.matches) v.pause();
      else v.play().catch(() => {});
    };
    apply();
    m.addEventListener("change", apply);
    return () => m.removeEventListener("change", apply);
  }, []);

  const line = FLOWER_LETTER_LINE_URL;

  return (
    <div className="relative">
      {/* うしろの、やわらかいピンクの光 */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-3 -z-10 rounded-[30px] bg-[radial-gradient(60%_60%_at_25%_30%,rgba(255,170,190,0.38),transparent_70%),radial-gradient(55%_55%_at_80%_80%,rgba(255,220,170,0.3),transparent_70%)] blur-2xl"
      />

      <article className="relative overflow-hidden rounded-[24px] bg-[#fbf4ec] text-[#3a2a26] shadow-[0_0_0_1px_rgba(196,80,107,0.35),0_30px_80px_-28px_rgba(255,150,180,0.55)]">
        {/* 紙の小花の柄 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.5]"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Cg fill='%23f1c9d2'%3E%3Ccircle cx='12' cy='12' r='2.2'/%3E%3Ccircle cx='16' cy='12' r='2.2'/%3E%3Ccircle cx='14' cy='8.6' r='2.2'/%3E%3Ccircle cx='14' cy='15.4' r='2.2'/%3E%3C/g%3E%3Ccircle cx='14' cy='12' r='1.4' fill='%23f3d58f'/%3E%3Cg fill='%23d9e6cf'%3E%3Ccircle cx='46' cy='44' r='1.8'/%3E%3Ccircle cx='49.5' cy='44' r='1.8'/%3E%3Ccircle cx='47.7' cy='41' r='1.8'/%3E%3Ccircle cx='47.7' cy='47' r='1.8'/%3E%3C/g%3E%3C/svg%3E\")",
          }}
        />

        {/* 上の帯 */}
        <div className="relative flex items-center justify-center gap-2 whitespace-nowrap bg-[#c4506b] px-3 py-2.5 text-center text-[11px] font-bold tracking-[0.1em] text-white min-[360px]:text-xs min-[360px]:tracking-[0.18em] sm:text-sm">
          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] tracking-[0.15em] text-[#c4506b] sm:text-xs">NEW</span>
          はじめました ・ ただいま無料
        </div>

        <div className="relative px-5 pb-9 pt-7 sm:px-10 sm:pb-11 sm:pt-9">
          <div className="flex flex-col items-center gap-7 sm:flex-row sm:items-center sm:gap-10">
            {/* スマホでは、題名を動画より先に */}
            <div className="text-center sm:hidden">
              <p className={`${maru.className} whitespace-nowrap text-[min(10vw,2.1rem)] font-bold leading-tight text-[#c4506b]`}>フラワーレター</p>
              <p className={`${maru.className} mt-1 whitespace-nowrap text-[min(4.5vw,1rem)] font-medium`}>つぼみが咲いて、手紙がひらく。</p>
            </div>

            {/* 左: 動画(音なし・くり返し) */}
            <div className="w-full max-w-[190px] shrink-0 sm:max-w-[250px]">
              <div className="relative aspect-[9/16] overflow-hidden rounded-[18px] border-[5px] border-white bg-[#efe3d6] shadow-[0_14px_36px_-12px_rgba(120,60,60,0.45)]">
                <video
                  ref={ref}
                  src={TEASER}
                  poster={POSTER}
                  muted
                  loop
                  playsInline
                  autoPlay={!still}
                  preload="metadata"
                  aria-label="クリスマスの大きな花束のつぼみが咲き、飾りが豪華に変わって、手紙が出てくる見本の動画"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>
            </div>

            {/* 右: 文とボタン */}
            <div className="w-full min-w-0 text-center sm:text-left">
              <p className={`${maru.className} hidden text-5xl font-bold leading-tight text-[#c4506b] sm:block`}>フラワーレター</p>
              <p className={`${maru.className} mt-2 hidden text-lg font-medium sm:block`}>つぼみが咲いて、手紙がひらく。</p>

              <p className="mt-0 text-[15px] leading-relaxed text-[#5a4640] sm:mt-4">
                <span className="inline-block">LINE でとどく、</span>
                <span className="inline-block">動く花束のお手紙です。</span>
                <br />
                <span className="inline-block">言葉と写真を、</span>
                <span className="inline-block">花といっしょに。</span>
              </p>

              <ul className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                {["クリスマス", "いつもありがとう", "ご結婚", "お母さんへ", "お誕生日"].map((p) => (
                  <li key={p} className="rounded-full border border-[#c4506b]/35 bg-white/70 px-3 py-1 text-xs text-[#8a3a4e]">
                    {p}
                  </li>
                ))}
              </ul>

              <p className="mt-5 inline-block whitespace-nowrap rounded-xl bg-white/80 px-4 py-2 text-[min(3.9vw,0.875rem)] font-bold text-[#8a3a4e] shadow-[0_0_0_1px_rgba(196,80,107,0.25)]">
                ただいま無料でお作りしています
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-3 sm:justify-start">
                <Link
                  href="/flower-letter"
                  className="inline-flex items-center gap-2 rounded-full bg-[#c4506b] px-7 py-3.5 text-sm font-bold text-white shadow-[0_10px_26px_-10px_rgba(196,80,107,0.9)] transition-transform hover:scale-[1.04] focus-visible:scale-[1.04] active:scale-[0.98] motion-reduce:transition-none sm:text-base"
                >
                  見本を見る →
                </Link>
                {line ? (
                  <a
                    href={line}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#06c755] px-6 py-3.5 text-sm font-bold text-white sm:text-base"
                  >
                    LINE でたのむ
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#c4506b]/40 px-6 py-3.5 text-sm font-bold text-[#a07a80] sm:text-base">
                    LINE の受付は準備中
                  </span>
                )}
              </div>

              <p className="mt-4 text-xs text-[#8b7570]">ふだんは 1〜2日でお届けします</p>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
