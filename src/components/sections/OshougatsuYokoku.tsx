"use client";
// 2026-12-26 ノブさん:「お正月の特別編を今 制作していて、1月1日の0時から配信します、という形で。カードのところで ちょっとかっこよく」
//   → 年末の MV のカード(NenmatsuCard)の下半分に出す 予告。夜明け前 → 初日の出 に 変わる絵と、配信までの残り時間。
//   夜明けは、画面に入ったときに1回だけ(ノブさん 12-10「ずっと動き続けてるものは いらない」)。秒は出さない。
//   絵は特別編の中の2枚(同じ角度の 夜明け前と初日の出)。話の中身が分かる絵は使わない。
//   残り時間は 見ている人の端末の時計で数える。0になると カードごと消える(NENMATSU.END)。

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Mochiy_Pop_One } from "next/font/google";
import { NENMATSU } from "@/lib/anime30en-nenmatsu";

const pop = Mochiy_Pop_One({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
const START = Date.parse(NENMATSU.END);
const everyTick = (cb: () => void) => {
  const t = window.setInterval(cb, 5000);
  return () => window.clearInterval(t);
};
const two = (n: number) => String(n).padStart(2, "0");

export default function OshougatsuYokoku() {
  const left = useSyncExternalStore(
    everyTick,
    () => Math.max(0, Math.ceil((START - Date.now()) / 60000)),
    () => -1,
  );
  const ready = left >= 0;
  const box = useRef<HTMLDivElement>(null);
  const [asa, setAsa] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setAsa(true);
          io.disconnect();
        }
      },
      { threshold: 0.55 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const parts: [string, string][] = [
    [ready ? String(Math.floor(left / 1440)) : "-", "日"],
    [ready ? two(Math.floor(left / 60) % 24) : "--", "時間"],
    [ready ? two(left % 60) : "--", "分"],
  ];

  return (
    <div className="mt-9 px-4 sm:px-10">
      <p className="flex items-center gap-3 text-[11px] font-bold tracking-[0.3em] text-[#f0c66c]">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#e8b85a]" />
        そして、新年
        <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#e8b85a]" />
      </p>
      <div ref={box} className="osy relative mx-auto mt-4 w-full max-w-[380px] overflow-hidden rounded-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/anime-30en/oshougatsu_yoake.jpg" alt="" width={800} height={1175} loading="lazy" className="block h-auto w-full" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/anime-30en/oshougatsu_hinode.jpg"
          alt="灯台のある港で、初日の出を待つ人たち"
          width={800}
          height={1175}
          loading="lazy"
          className={`osy-asa ${asa ? "is-asa" : ""} absolute inset-0 block h-full w-full`}
        />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-[#160f2c]/95 via-[#160f2c]/70 to-transparent" />

        <div className="absolute inset-x-0 top-[3%] px-2">
          <p className="text-[11px] font-black tracking-[0.24em] text-white [text-shadow:0_1px_6px_rgba(40,20,60,0.9)]">アニメ「30円の先生」</p>
          <h4 className={`${pop.className} osy-dai mt-1 whitespace-nowrap leading-none text-white`}>お正月の特別編</h4>
        </div>

        <div className="absolute inset-x-0 bottom-[3.5%] px-3 text-white">
          <p className={`${pop.className} whitespace-nowrap text-[clamp(16px,5.6vw,26px)] leading-tight text-[#ffe08a] [text-shadow:0_2px_10px_rgba(0,0,0,0.7)]`}>
            1月1日 0時 配信スタート
          </p>
          <div className="mt-2 flex items-end justify-center gap-2 whitespace-nowrap" role="timer" aria-label="配信までの残り時間">
            <span className="pb-[4px] text-[12px] font-bold">あと</span>
            {parts.map(([n, u]) => (
              <span key={u} className="flex items-end gap-0.5">
                <span className="min-w-[1.7em] rounded-md bg-white/15 px-1 py-1 text-[clamp(20px,6.4vw,28px)] font-black leading-none tabular-nums ring-1 ring-white/25">{n}</span>
                <span className="pb-[4px] text-[12px] font-bold">{u}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-4 text-[13px] font-bold leading-relaxed text-[#fff6df]">
        <span className="inline-block">ただいま制作中です。</span>
        <span className="inline-block">どうぞ お楽しみに!</span>
      </p>
      <style>{`
        .osy { box-shadow: 0 0 0 2px #ffe08a, 0 0 46px -4px rgba(255,190,90,.6); }
        .osy-dai { font-size: clamp(25px, 8.7vw, 41px); letter-spacing: .01em; -webkit-text-stroke: .2em #b3202c; paint-order: stroke fill; filter: drop-shadow(0 4px 0 rgba(90,10,30,.55)) drop-shadow(0 6px 16px rgba(60,20,60,.45)); }
        .osy-asa { opacity: 0; transition: opacity 4.5s ease-in-out .9s; }
        .osy-asa.is-asa { opacity: 1; }
        @media (prefers-reduced-motion: reduce) { .osy-asa { opacity: 1; transition: none; } }
      `}</style>
    </div>
  );
}
