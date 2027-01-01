"use client";
// 2027-01-01 ノブさん:「ゲームのところの ナンプレが まだ更新されていない。最近アップデートした 星座のやつを入れる形で 全部更新して」
//   → 12-10 の「大型アップデート」(クリスマスのカード・300面)から 星座めぐりの お知らせに 作り直した。
// オリオン座の星の位置・明るさは アプリと同じ 本物のデータ(nanpure/data/seiza/stars.json)から計算したもの。
// 見えたときに 星が1つずつ光り、線がつながる(1回だけ。終わったら 何も動かない)。さわると もう一度。
// 絵は public/nanpure-update/seiza-*.webp(アプリの画面と、表紙の元の絵)。文章は こちらで書いたもの
import { useEffect, useRef, useState } from "react";
import { mincho } from "@/lib/fonts";

const URL = "/games/nanpure/index.html"; // 末尾が / だと 中の絵や部品が読めなくなる(ゲーム一覧と同じ書き方)
const GOLD = "#f3d48a";

// [よこ, たて, 明るさ(小さいほど明るい), 赤い星か]
const HOSHI: [number, number, number, boolean?][] = [
  [67, 193, 1.7], [77, 186, 1.7], [86, 179, 2.2], [0, 36, 4.9], [0, 53, 4.4], [18, 1, 4.6], [38, 0, 4.4], [10, 48, 4.4], [21, 92, 4.1],
  [36, 112, 0.4, true], [52, 260, 2], [124, 247, 0.1], [101, 121, 1.6], [80, 90, 3.4], [177, 116, 3.2], [174, 127, 3.7], [170, 154, 5.3],
  [168, 155, 3.7], [159, 161, 4.5], [176, 99, 4.3], [166, 88, 4.6],
];
const SEN = [[0, 1, 2], [3, 4], [3, 5, 6], [4, 7, 6], [4, 8, 9, 0, 10, 11, 2, 12, 13, 9], [12, 14, 15, 16, 17, 18], [14, 19, 20], [7, 8]];

const GAMEN = [
  { src: "/nanpure-update/seiza-zukan.webp", alt: "星座めぐりの画面。金のカードの中で、さそり座の星が あと2つで そろう", k: "星を あつめて" },
  { src: "/nanpure-update/seiza-orion.webp", alt: "オリオン座が完成して、夜空に かがやいている画面", k: "夜空に 完成" },
  { src: "/nanpure-update/seiza-hakuchou.webp", alt: "はくちょう座が完成した画面", k: "88の 星座" },
];
const MIDOKORO = [
  { t: "1回クリアで 星が3つ", s: "ふつうに ナンプレを解くだけで、星座が できていきます" },
  { t: "お話つき", s: "完成した星座は、神話や 見つけ方が 読めます。「かんたんに いうと」の まとめつき" },
  { t: "旅も 庭も そのまま", s: "日本一周・世界遺産めぐり・なかまの庭も、つづきから あそべます" },
];

export default function NanpureSeizaUpdate() {
  const sora = useRef<HTMLButtonElement>(null);
  const [kai, setKai] = useState(0); // 何回目の 流れ星座か(0 = まだ見えていない)
  useEffect(() => {
    const el = sora.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      const t = window.setTimeout(() => setKai(1), 0);
      return () => window.clearTimeout(t);
    }
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) {
        io.disconnect();
        setKai(1);
      }
    }, { threshold: 0.45 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <article
      className="relative overflow-hidden rounded-3xl text-center"
      style={{ background: "linear-gradient(180deg,#141a4a,#0c1036 45%,#070920)", color: "#fff", boxShadow: `0 0 0 2px ${GOLD}, 0 30px 80px -24px rgba(0,0,0,.9)` }}
    >
      <style>{`
        .nsz-h { transform-box: fill-box; transform-origin: center; animation: nsz-h .6s ease-out both; }
        @keyframes nsz-h { 0% { opacity: 0; transform: scale(0) } 60% { opacity: 1; transform: scale(1.7) } 100% { opacity: 1; transform: none } }
        .nsz-s { stroke-dasharray: 1; animation: nsz-s 1.1s ease-in-out both; }
        @keyframes nsz-s { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
        .nsz-n { animation: nsz-n .8s ease-out both; }
        @keyframes nsz-n { from { opacity: 0 } to { opacity: 1 } }
        @media (prefers-reduced-motion: reduce) { .nsz-h, .nsz-s, .nsz-n { animation: none } }
      `}</style>

      {/* ねこと 星空(表紙と同じ絵) */}
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/nanpure-update/seiza-neko.webp" alt="星座が かがやく夜空で、大きな数字のサイコロを抱えた 茶トラの子ねこ" width={1000} height={792} loading="lazy" className="block h-auto w-full" />
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/3" style={{ background: "linear-gradient(transparent,#121744)" }} />
        <p className="absolute left-4 top-4 rounded-full px-4 py-1.5 text-[13px] font-black tracking-wider sm:text-sm" style={{ background: `linear-gradient(#fff3cf,${GOLD})`, color: "#1b2168" }}>
          アップデート
        </p>
      </div>

      <div className="relative px-4 pb-9 sm:px-10 sm:pb-11">
        <p className="text-[15px] font-bold text-[#dfe4ff] sm:text-lg">やさしいナンプレに</p>
        <h3 className={`${mincho.className} mt-1 whitespace-nowrap text-[clamp(44px,14.5vw,84px)] font-bold leading-[1.2]`} style={{ color: GOLD, textShadow: "0 3px 0 #5b4310, 0 10px 24px #000" }}>
          星座めぐり
        </h3>
        <p className="mt-1 text-lg font-black sm:text-2xl">が 入りました</p>

        {/* 星が光って、線がつながる */}
        <button type="button" ref={sora} onClick={() => setKai((k) => k + 1)} aria-label="オリオン座が できるところを もう一度 見る" className="mx-auto mt-6 block cursor-pointer [-webkit-tap-highlight-color:transparent]">
          <svg key={kai} viewBox="-26 -22 232 304" aria-hidden className="h-[300px] w-auto sm:h-[360px]">
            {kai > 0 && (
              <>
                {SEN.map((l, i) => (
                  <polyline key={i} className="nsz-s" pathLength={1} points={l.map((n) => `${HOSHI[n][0]},${HOSHI[n][1]}`).join(" ")} fill="none" stroke={GOLD} strokeWidth={1.4} strokeLinejoin="round" style={{ animationDelay: `${1.9 + i * 0.12}s` }} />
                ))}
                {HOSHI.map(([x, y, m, aka], i) => {
                  const r = Math.max(1.8, 5.4 - m * 0.75), c = aka ? "#ffb27a" : "#dce8ff";
                  return (
                    <g key={i} className="nsz-h" style={{ animationDelay: `${i * 0.08}s` }}>
                      <circle cx={x} cy={y} r={r * 2.4} fill={c} opacity={0.18} />
                      {m < 2.3 && <path d={`M${x - r * 3.6} ${y}L${x} ${y - r * 0.3}L${x + r * 3.6} ${y}L${x} ${y + r * 0.3}ZM${x} ${y - r * 3.6}L${x + r * 0.3} ${y}L${x} ${y + r * 3.6}L${x - r * 0.3} ${y}Z`} fill={c} opacity={0.75} />}
                      <circle cx={x} cy={y} r={r} fill={aka ? "#ffd3ae" : "#fff"} />
                    </g>
                  );
                })}
              </>
            )}
          </svg>
          <span key={`n${kai}`} className={`${mincho.className} nsz-n block text-xl font-bold`} style={{ color: GOLD, animationDelay: "2.9s", visibility: kai ? "visible" : "hidden" }}>
            オリオン座
          </span>
        </button>

        <ul className="mx-auto mt-8 flex max-w-[500px] justify-center gap-2.5 sm:gap-4">
          {GAMEN.map((g) => (
            <li key={g.src} className="min-w-0 flex-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.src} alt={g.alt} width={420} height={748} loading="lazy" className="block h-auto w-full rounded-[14px]" style={{ boxShadow: `0 0 0 2px ${GOLD}aa, 0 14px 26px -10px #000` }} />
              <p className="mt-2.5 whitespace-nowrap text-[13px] font-bold max-[359px]:text-[11.5px] max-[359px]:tracking-tighter sm:text-[15px]" style={{ color: GOLD }}>{g.k}</p>
            </li>
          ))}
        </ul>

        <ul className="mx-auto mt-8 max-w-[500px] space-y-3 text-left">
          {MIDOKORO.map((m) => (
            <li key={m.t} className="rounded-2xl px-4 py-3.5" style={{ background: "rgba(255,255,255,.07)", boxShadow: `inset 0 0 0 1px ${GOLD}55` }}>
              <p className="text-[17px] font-black sm:text-lg" style={{ color: GOLD }}>{m.t}</p>
              <p className="mt-1 text-[14.5px] leading-relaxed text-[#e4e8ff] sm:text-base">{m.s}</p>
            </li>
          ))}
        </ul>

        <a href={URL} className="mt-8 inline-block whitespace-nowrap rounded-full px-8 py-4 text-lg font-black transition-transform active:translate-y-1 min-[380px]:px-11 sm:text-xl" style={{ background: `linear-gradient(#fff3cf,${GOLD})`, color: "#1b2168", boxShadow: "0 6px 0 #8c6a22, 0 16px 26px -8px #000" }}>
          ナンプレで あそぶ
        </a>
        <p className="mt-5 text-[13px] font-bold text-[#c3caf5]">無料・広告なし・登録いらず</p>
      </div>
    </article>
  );
}
