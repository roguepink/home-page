"use client";

// 2026-12-05 ノブさん:「フラワーレターを ホームページの一番上に出したい」
// → 動く小さめのカード1枚。左に縦長の動画(つぼみが咲いて、手紙が出てくるまで・音なしでくり返す)、
//   右に短い文とボタン。くわしいことは /flower-letter のページへ。
// 決まったこと(ノブさん 2026-12-05): 無料(「ただいま」「キャンペーン」とは書かない・12-06)+オーダーメイドも相談で(値段は書かない)/受付は LINE(公式アカウントは準備中)/ふだんは1〜2日でお届け。
// LINE の受付ができたら src/lib/flower-letter.ts にアドレスを入れるだけで「LINE でたのむ」ボタンが押せるようになる。
//
// 2026-12-06 ノブさん:「ピンク一色ではなく、ギフトカードのような、おしゃれな見た目に。クリスマスの柄は使わない。
//   目立ちすぎず、中身が大事」→ アイボリーの紙・金の二重のふち・上にサテンのリボンとちょう結び・「NEW」の小さな札。
//   動画の中の手紙のカード(案1「リボン」)と同じ作りにそろえてある。

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { mincho, script, maru } from "@/lib/fonts";
import { useGentei, untilText, type Gentei } from "@/lib/flower-letter-gentei";


const TEASER = "/flower-letter/teaser.mp4";
const POSTER = "/flower-letter/teaser.jpg";

// 色(贈り物の紙・金・ワインレッドのリボン)
const WINE = "#8e2c48";

function Bow({ className }: { className?: string }) {
  // サテンのちょう結び(動画の中の手紙のカードと同じ形)
  return (
    <svg viewBox="0 0 120 86" className={className} aria-hidden>
      <defs>
        <linearGradient id="fl-rb" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c86a83" />
          <stop offset=".5" stopColor={WINE} />
          <stop offset="1" stopColor="#5e1a2e" />
        </linearGradient>
      </defs>
      <path d="M58 44 C40 18 8 14 10 34 C12 50 40 52 58 44Z" fill="url(#fl-rb)" />
      <path d="M62 44 C80 18 112 14 110 34 C108 50 80 52 62 44Z" fill="url(#fl-rb)" />
      <path d="M56 46 L38 82 L48 78 L52 86 L60 50Z" fill="url(#fl-rb)" />
      <path d="M64 46 L82 82 L72 78 L68 86 L60 50Z" fill="url(#fl-rb)" />
      <path d="M24 30 C34 30 46 36 54 42" stroke="rgba(255,255,255,.35)" strokeWidth="2" fill="none" />
      <path d="M96 30 C86 30 74 36 66 42" stroke="rgba(255,255,255,.35)" strokeWidth="2" fill="none" />
      <rect x="51" y="36" width="18" height="16" rx="5" fill={WINE} />
      <rect x="53" y="38" width="14" height="5" rx="2.5" fill="rgba(255,255,255,.3)" />
    </svg>
  );
}

// 花びら 7枚(位置・大きさ・速さ・待ち・色・こさ)。ゆっくり、ばらばらに
const PETALS = [
  { x: "6%", s: 11, d: 17, w: 0, c: "#f2b8c6", o: 0.75 },
  { x: "21%", s: 8, d: 21, w: 6, c: "#f7d3dc", o: 0.8 },
  { x: "38%", s: 10, d: 19, w: 11, c: "#eaa3b6", o: 0.55 },
  { x: "57%", s: 7, d: 23, w: 3, c: "#f7d3dc", o: 0.8 },
  { x: "71%", s: 12, d: 18, w: 9, c: "#f2b8c6", o: 0.6 },
  { x: "86%", s: 9, d: 22, w: 14, c: "#f5c6a8", o: 0.6 },
  { x: "94%", s: 7, d: 20, w: 5, c: "#eaa3b6", o: 0.5 },
];

function Diamond({ className }: { className: string }) {
  return <span aria-hidden className={`absolute h-2 w-2 rotate-45 bg-[#b08d4a] ${className}`} />;
}


// 2026-12-14 ノブさん「一番上のカードのところに、クリスマス限定 はじまりました、で限定を選べる形に」
// → 季節の限定版が開催中のときだけ、カードの上に その季節の色の帯を出す(中身は src/lib/flower-letter-gentei.json)。
//   おわりの日がすぎると自動で消える。お正月・バレンタインなども同じ形で出る。
function GenteiBanner({ g, still }: { g: Gentei; still: boolean }) {
  // 2026-12-18 ノブさん「一番上にクリスマスバージョンを2つ。クリスマスバージョン増やしました、みたいな形でかっこよく」
  // → 見本2本を、短い軽い版(咲く所と手紙が出るまで・音なし・360x640)で ならべて流す。押すと見本のページへ。
  const main = g.colors.main ?? "#a3283a";
  const dark = g.colors.dark ?? "#5e1620";
  const gold = g.colors.gold ?? "#c9a24c";
  const paper = g.colors.paper ?? "#fffaf0";
  const two = g.samples.slice(0, 2);
  return (
    <div
      className="relative mt-5 overflow-hidden rounded-[18px] p-[3px] shadow-[0_18px_40px_-20px_rgba(0,0,0,0.8)]"
      style={{ background: `linear-gradient(135deg, ${gold}, #f3e2b0 45%, ${gold})` }}
    >
      <div className="relative rounded-[15px] px-4 pb-5 pt-5 sm:px-7 sm:pb-6" style={{ background: `radial-gradient(120% 80% at 50% 0%, ${main}, ${dark})` }}>
        {/* きらめき(動きをへらす設定の人には出さない) */}
        <div aria-hidden className="pointer-events-none absolute inset-0 motion-reduce:hidden">
          {[["6%", "10%", 0], ["26%", "40%", 1.2], ["70%", "8%", 0.6], ["92%", "34%", 1.8], ["50%", "92%", 2.4], ["12%", "78%", 0.9], ["86%", "84%", 2.0]].map(([x, y, w], i) => (
            <span key={i} className="fl-twinkle absolute block h-2.5 w-2.5" style={{ left: x as string, top: y as string, animationDelay: `${w}s` }}>
              <svg viewBox="0 0 10 10"><path d="M5 0 L6 4 L10 5 L6 6 L5 10 L4 6 L0 5 L4 4Z" fill="#fff3c8" /></svg>
            </span>
          ))}
        </div>
        <style>{`.fl-twinkle{opacity:0;animation:fl-tw 3s ease-in-out infinite}@keyframes fl-tw{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:.95;transform:scale(1)}}@media (prefers-reduced-motion: reduce){.fl-twinkle{display:none}}`}</style>

        <div className="relative text-center">
          {g.en && <p className={`${script.className} text-[24px] leading-none sm:text-[30px]`} style={{ color: "#f3dc9a" }}>{g.en}</p>}
          <p className={`${mincho.className} mt-1.5 text-[min(6vw,1.6rem)] font-bold leading-snug tracking-[0.04em] [text-wrap:balance]`} style={{ color: paper }}>
            {g.headline.split(" ").map((w, i) => (
              <span key={i} className="inline-block">{w}{" "}</span>
            ))}
          </p>
          <p className="mx-auto mt-1.5 max-w-[30rem] text-[12px] leading-relaxed sm:text-[13px]" style={{ color: "#f3e6d4" }}>
            <span className="[word-break:auto-phrase]">{g.lead}</span>
            <span className="ml-1 inline-block font-bold" style={{ color: "#f3dc9a" }}>{untilText(g)}</span>
          </p>
        </div>

        <div className="relative mx-auto mt-4 grid max-w-[26rem] grid-cols-2 gap-3 sm:gap-5">
          {two.map((s) => (
            <Link key={s.id} href="/flower-letter#gentei" className="group block text-center" aria-label={`${s.label}(${s.note})の見本を見る`}>
              <div className="relative overflow-hidden rounded-[8px] p-[2px] shadow-[0_12px_24px_-12px_rgba(0,0,0,0.8)] transition-transform group-hover:scale-[1.03] motion-reduce:transition-none" style={{ background: `linear-gradient(160deg, #f3e2b0, ${gold})` }}>
                <div className="relative aspect-[9/16] overflow-hidden rounded-[6px] bg-black/30">
                  {s.teaser && !still ? (
                    <video src={s.teaser} poster={s.poster} muted loop playsInline autoPlay preload="metadata" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={s.poster} alt="" width={540} height={960} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                  )}
                </div>
              </div>
              <p className={`${mincho.className} mt-2 text-[13px] font-bold leading-snug sm:text-sm`} style={{ color: paper }}>{s.label}</p>
              <p className="mt-0.5 text-[10.5px] leading-snug sm:text-[11.5px]" style={{ color: "#f0d9c4" }}>
                {s.note.split("・").map((w, i, a) => (
                  <span key={i} className="inline-block">{w}{i < a.length - 1 ? "・" : ""}</span>
                ))}
              </p>
            </Link>
          ))}
        </div>

        <div className="relative mt-4 flex flex-wrap justify-center gap-2">
          <Link href="/flower-letter#gentei" className="inline-flex items-center rounded-full px-4 py-2 text-[13px] font-bold shadow-sm" style={{ background: paper, color: main }}>
            限定の見本を見る
          </Link>
          <Link href="/flower-letter#chumon" className="inline-flex items-center rounded-full px-4 py-2 text-[13px] font-bold ring-1" style={{ color: paper, ["--tw-ring-color" as string]: "#f3dc9a" }}>
            {g.name}で注文 →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function FlowerLetterCard() {
  const ref = useRef<HTMLVideoElement>(null);
  const [still, setStill] = useState(false);
  // 2026-12-27 軽くする: 動画(2MB)は 画面に近づいてから読む。それまでは表紙の絵
  const [near, setNear] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v || typeof IntersectionObserver === "undefined") {
      const t = setTimeout(() => setNear(true), 0);
      return () => clearTimeout(t);
    }
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) {
        setNear(true);
        io.disconnect();
      }
    }, { rootMargin: "500px 0px" });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  const gentei = useGentei();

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


  return (
    <div className="relative">
      {/* 2026-12-13 ノブさん「一番上に。新しくサービスを開始しました・全て無料です。キラキラより、美しくて優しい感じで、新しくできた感を」
          → カードの上に、細い金の線ではさんだ静かな見出し。カードの中は花びらが ゆっくり舞う(動きをへらす設定の人には出さない) */}
      {/* 2026-12-18 ノブさん「ホームページの一番上にクリスマスバージョンを2つ」→ 季節の限定版は見出しより上(一番上)に */}
      {gentei && (
        <div className="mb-10">
          <GenteiBanner g={gentei} still={still} />
        </div>
      )}
      <div className="mb-2 text-center">
        <p className={`${mincho.className} flex items-center justify-center gap-3 text-[11px] sg-kage font-semibold tracking-[0.42em] text-[#e2c690] sm:text-xs`}>
          <span aria-hidden className="h-px w-10 bg-gradient-to-r from-transparent to-[#e2c690]/80 sm:w-16" />
          NEW SERVICE
          <span aria-hidden className="h-px w-10 bg-gradient-to-l from-transparent to-[#e2c690]/80 sm:w-16" />
        </p>
        <h2 className={`${mincho.className} mt-3 text-[min(6.4vw,1.9rem)] sg-kage font-semibold leading-snug tracking-[0.06em] text-[#fbf1e4] [text-wrap:balance]`}>
          <span className="inline-block">新しいサービスを</span> <span className="inline-block">はじめました</span>
        </h2>
        <p className="mt-2 text-[13px] tracking-[0.08em] sg-usui text-[#f0dccd]/80 sm:text-sm">
          <span className="inline-block">大切な人へ、</span><span className="inline-block">花束といっしょに 言葉をとどけます</span>
        </p>
      </div>

      <div className="relative">
      {/* うしろの、やわらかい金の光(カードのまわりだけ) */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-3 -z-10 rounded-[30px] shadow-[-8px_-8px_40px_4px_rgba(230,200,140,0.25),8px_8px_40px_4px_rgba(200,110,140,0.2)]"
      />

      <article className="relative mt-6 rounded-[18px] bg-[linear-gradient(165deg,#fffdf8_0%,#fbf4e8_55%,#f4e9d6_100%)] text-[#3a2a26] shadow-[0_30px_70px_-30px_rgba(0,0,0,0.75),0_0_0_1px_rgba(176,141,74,0.35)]">
        {/* 紙の細かい目 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[18px] opacity-40"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='6' height='6'%3E%3Cpath d='M0 3h6M3 0v6' stroke='%23e6d8bf' stroke-width='.4'/%3E%3C/svg%3E\")",
          }}
        />
        {/* ゆっくり舞う花びら(やさしい動き・キラキラはしない) */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[18px] motion-reduce:hidden">
          {PETALS.map((p, i) => (
            <span
              key={i}
              className="fl-petal absolute top-[-24px] block"
              style={{ left: p.x, width: p.s, height: p.s * 0.78, animationDuration: `${p.d}s`, animationDelay: `${p.w}s`, background: p.c, opacity: p.o }}
            />
          ))}
        </div>
        <style>{`
          .fl-petal{border-radius:80% 0 80% 0;animation-name:fl-fall;animation-timing-function:linear;animation-iteration-count:infinite;will-change:transform}
          @keyframes fl-fall{
            0%{transform:translate3d(0,0,0) rotate(0deg)}
            25%{transform:translate3d(18px,160px,0) rotate(70deg)}
            50%{transform:translate3d(-10px,330px,0) rotate(150deg)}
            75%{transform:translate3d(22px,500px,0) rotate(230deg)}
            100%{transform:translate3d(0,700px,0) rotate(320deg);opacity:0}
          }
          @media (prefers-reduced-motion: reduce){.fl-petal{animation:none;display:none}}
        `}</style>
        {/* 金の二重のふち */}
        <div aria-hidden className="pointer-events-none absolute inset-3 rounded-[8px] border-[1.5px] border-[#b08d4a]/80" />
        <div aria-hidden className="pointer-events-none absolute inset-[18px] rounded-[5px] border border-[#b08d4a]/40" />
        <Diamond className="left-[9px] top-[9px]" />
        <Diamond className="right-[9px] top-[9px]" />
        <Diamond className="bottom-[9px] left-[9px]" />
        <Diamond className="bottom-[9px] right-[9px]" />

        {/* サテンのリボン(横に1本)+ まん中のちょう結び */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-11 h-4 bg-[linear-gradient(180deg,#5e1a2e,#8e2c48_28%,#c86a83_50%,#8e2c48_72%,#5e1a2e)] shadow-[0_2px_3px_rgba(0,0,0,0.18)] sm:top-12 sm:h-[18px]"
        />
        <Bow className="pointer-events-none absolute left-1/2 top-1 w-[118px] -translate-x-1/2 drop-shadow-[0_3px_3px_rgba(0,0,0,0.22)] sm:w-[132px]" />

        {/* リボンに結んだ小さな札 */}
        <div className="absolute right-5 top-[58px] origin-top rotate-[7deg] sm:right-10 sm:top-[66px]">
          <div aria-hidden className="mx-auto h-4 w-px bg-[#b08d4a]" />
          <div className="relative rounded-[3px] border border-[#b08d4a]/60 bg-[#fffaf0] px-2.5 pb-1.5 pt-2 text-center shadow-[0_4px_10px_-4px_rgba(0,0,0,0.35)]">
            <span aria-hidden className="absolute left-1/2 top-1 h-1.5 w-1.5 -translate-x-1/2 rounded-full border border-[#b08d4a]" />
            <p className={`${mincho.className} text-[10px] font-bold tracking-[0.2em] text-[#8e2c48] sm:text-[11px]`}>NEW</p>
            <p className="text-[9px] tracking-[0.08em] text-[#7a6450] sm:text-[10px]">はじめました</p>
          </div>
        </div>

        <div className="relative px-6 pb-10 pt-[136px] min-[360px]:px-7 sm:px-12 sm:pb-12 sm:pt-[112px]">
          <div className="flex flex-col items-center gap-7 sm:flex-row sm:items-center sm:gap-10">
            {/* スマホでは、題名を動画より先に */}
            <div className="text-center sm:hidden">
              <p className={`${script.className} text-[28px] leading-none text-[#b08d4a]`}>Flower Letter</p>
              <p className={`${mincho.className} mt-1 whitespace-nowrap text-[min(9vw,2rem)] font-bold leading-tight text-[#5e1a2e]`}>フラワーレター</p>
              <p className={`${mincho.className} mt-1.5 whitespace-nowrap text-[min(4.2vw,0.95rem)] font-semibold text-[#6b5a4e]`}>つぼみが咲いて、手紙がひらく。</p>
            </div>

            {/* 左: 動画(音なし・くり返し)。白い台紙と金の細いふちの額 */}
            <div className="w-full max-w-[184px] shrink-0 sm:max-w-[240px]">
              <div className="relative rounded-[6px] bg-white p-2 shadow-[0_14px_30px_-14px_rgba(60,30,20,0.55)] ring-1 ring-[#b08d4a]/50">
                {/* 「すべて無料」の丸い印(金の二重の輪) */}
                <div className="absolute -bottom-5 -right-7 z-10 flex h-[86px] w-[86px] rotate-[-8deg] items-center justify-center rounded-full bg-[#fffaf0] shadow-[0_8px_18px_-8px_rgba(60,30,20,0.55)] ring-[1.5px] ring-[#b08d4a] sm:-right-9 sm:h-[96px] sm:w-[96px]">
                  <div className="flex h-[76px] w-[76px] flex-col items-center justify-center rounded-full border border-[#b08d4a]/50 sm:h-[86px] sm:w-[86px]">
                    <span className={`${mincho.className} text-[11px] font-semibold tracking-[0.2em] text-[#8a6a3a] sm:text-xs`}>すべて</span>
                    <span className={`${mincho.className} -mt-0.5 text-[24px] font-bold leading-tight text-[#8e2c48] sm:text-[27px]`}>無料</span>
                  </div>
                </div>
                <div className="relative aspect-[9/16] overflow-hidden rounded-[3px] bg-[#efe3d6]">
                  <video
                    ref={ref}
                    src={near ? TEASER : undefined}
                    poster={POSTER}
                    muted
                    loop
                    playsInline
                    autoPlay={!still}
                    preload="metadata"
                    aria-label="大きな花束のつぼみが咲き、飾りが豪華に変わって、手紙が出てくる見本の動画"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* 右: 文とボタン */}
            <div className="w-full min-w-0 text-center sm:text-left">
              <p className={`${script.className} hidden text-[34px] leading-none text-[#b08d4a] sm:block`}>Flower Letter</p>
              <p className={`${mincho.className} mt-1 hidden text-[2.6rem] font-bold leading-tight text-[#5e1a2e] sm:block`}>フラワーレター</p>
              <p className={`${mincho.className} mt-2 hidden text-lg font-semibold text-[#6b5a4e] sm:block`}>つぼみが咲いて、手紙がひらく。</p>

              <p className="mt-0 text-[15px] leading-relaxed text-[#5a4640] sm:mt-4">
                <span className="inline-block">LINE でとどく、</span>
                <span className="inline-block">動く花束のお手紙です。</span>
                <br />
                <span className="inline-block">言葉と写真を、</span>
                <span className="inline-block">花といっしょに。</span>
              </p>

              <ul className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                {["いつもありがとう", "ご結婚", "お母さんへ", "お誕生日", "記念日"].map((p) => (
                  <li key={p} className="rounded-full border border-[#b08d4a]/55 bg-[#fffdf8]/80 px-3 py-1 text-xs text-[#6b2238]">
                    {p}
                  </li>
                ))}
              </ul>

              <p className={`${maru.className} mt-5 flex items-center justify-center gap-3 whitespace-nowrap text-[min(3.9vw,0.875rem)] font-bold text-[#8e2c48] sm:justify-start`}>
                <span aria-hidden className="h-px w-6 shrink-0 bg-[#b08d4a]/70" />
                すべて無料でお作りします
                <span aria-hidden className="h-px w-6 shrink-0 bg-[#b08d4a]/70" />
              </p>
              <p className="mt-1.5 text-center text-xs text-[#6b4a52] sm:text-left"><span className="inline-block">オーダーメイドのご相談も、</span><span className="inline-block">お気軽にどうぞ。</span></p>

              <div className="mt-6 flex flex-wrap justify-center gap-3 sm:justify-start">
                {/* 2026-12-13 ノブさん「LINE でたのむを押すと、いきなり LINE が開いて何をしていいか分からない」「見本を見るで注文の所に行くのは逆」
                    → 押した名前の場所へ行く2つにした。LINE で相談したい人のボタンは、ページのいちばん下 */}
                <Link
                  href="/flower-letter#mihon"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#8e2c48] bg-white/80 px-6 py-3 text-sm font-bold text-[#8e2c48] transition-transform hover:scale-[1.04] focus-visible:scale-[1.04] active:scale-[0.98] motion-reduce:transition-none sm:text-base"
                >
                  見本を見る
                </Link>
                {/* 2026-12-28 夜: この場でつくれるようになったので、右のボタンは「この場でつくる」(/hana)。注文はページの中から */}
                <Link
                  href="/hana"
                  className="inline-flex items-center gap-2 rounded-full bg-[#8e2c48] px-7 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_-10px_rgba(94,26,46,0.9)] transition-transform hover:scale-[1.04] focus-visible:scale-[1.04] active:scale-[0.98] motion-reduce:transition-none sm:text-base"
                >
                  この場でつくる →
                </Link>
              </div>

              <p className="mt-4 text-xs text-[#8b7570]">オーダーメイドは ふだん 1〜2日でお届けします</p>
            </div>
          </div>
        </div>
      </article>
      </div>
    </div>
  );
}
