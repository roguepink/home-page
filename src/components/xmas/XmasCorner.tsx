"use client";

// クリスマス版のコーナー(2026-12-09 ノブさん「いろいろなアクションを足して」)
//  ・クリスマスまで あと何日
//  ・さわると電気がつく・消えるツリー
//  ・あけると サンタのマスコットが ひとことをくれるプレゼント
//  ・MV「ベルがなったら」の絵本の絵(横にすべらせて見る。押すと MV のカードへ)
// 押したときだけ 小さな鈴の音が鳴る。勝手には鳴らない

import { useState, useSyncExternalStore } from "react";
import { getLit, setLit, subscribeLit } from "./lightupStore";
import EhonViewer from "./EhonViewer";
import { AnimatePresence, motion } from "framer-motion";
import XmasTree from "./XmasTree";
import { script } from "./fonts";
import { jingle } from "./jingle";
import ParticleBurst, { createParticles, type Particle } from "@/components/ParticleBurst";

// プレゼントの中のひとこと(こちらで書いたもの)
const GIFTS = [
  "メリークリスマス!\n今年もおつかれさま。",
  "あなたに 小さな幸せが\n届きますように。",
  "今夜は、あったかいものを\n食べようね。",
  "だれかに「ありがとう」を\n言ってみよう。",
  "いいこと あるよ。\nサンタが言うんだから。",
  "来年も、なんでもあり で\nいこう!",
  "がんばったあなたに、\nとびきりのごほうびを。",
  "ねがいごと、\nこっそり聞いておくね。",
];

// 題は 絵を見て付けた(2026-12-10 ずれていたのを直した)。並びは 絵本の流れのとおり
const PICS: readonly (readonly [string, string])[] = [
  ["s04", "雪の道を おさんぽ"],
  ["s05", "ベルを鳴らして"],
  ["s06", "サンタと雪だるまのダンス"],
  ["s07", "星の下で みんな集合"],
  ["s08", "くつしたに プレゼント"],
  ["s09", "えんとつから こんばんは"],
  ["s10", "ろうそくの まどべ"],
  ["s13", "まどから こんにちは"],
  ["s15", "みんなで パーティー"],
  ["s16", "絵本の中で おやすみ"],
];

// 日本の時間で、今日が何月何日か
function tokyoToday() {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Tokyo", year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date());
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { y: get("year"), m: get("month"), d: get("day") };
}

const noop = () => () => {};
function daysLeft() {
  const { y, m, d } = tokyoToday();
  return Math.round((Date.UTC(y, 11, 25) - Date.UTC(y, m - 1, d)) / 86400000);
}

function Countdown() {
  // 画面で計算する(組み立てたときの日付で固まらないように。組み立てのときは null)
  const left = useSyncExternalStore(noop, daysLeft, () => null);

  if (left === null) return <p className="h-[88px]" />;
  if (left === 0)
    return <p className="text-3xl font-black text-pink-light sm:text-4xl">今日は クリスマス!</p>;
  if (left < 0)
    return <p className="text-2xl font-black text-pink-light sm:text-3xl">メリークリスマス。また来年も!</p>;
  return (
    <p className="flex items-baseline justify-center gap-2 font-black">
      <span className="whitespace-nowrap text-sm text-foreground min-[360px]:text-base sm:text-lg">クリスマスまで あと</span>
      <span className="bg-gradient-to-b from-[#fff6c8] via-[#ffcf4a] to-[#c98a00] bg-clip-text text-[60px] leading-none text-transparent min-[360px]:text-[72px] drop-shadow-[0_3px_0_#7a0d16] sm:text-[88px]">
        {left}
      </span>
      <span className="text-base text-foreground sm:text-lg">日</span>
    </p>
  );
}

// 「タップしてね」を、1回さわった人には もう出さない(2026-12-10 ノブさん)。次に来たときも出さない
const seenSubs = new Set<() => void>();
function readSeen(key: string) {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}
function useSeen(key: string): [boolean, () => void] {
  const seen = useSyncExternalStore(
    (fn) => {
      seenSubs.add(fn);
      return () => seenSubs.delete(fn);
    },
    () => readSeen(key),
    () => false,
  );
  const mark = () => {
    try {
      localStorage.setItem(key, "1");
    } catch {
      // 保存できない端末では、その場だけ消える
    }
    seenSubs.forEach((f) => f());
  };
  return [seen, mark];
}

// 大きな「タップしてね!」のふきだし(指つき・ぴょこぴょこ動く)
function TapBubble({ side }: { side: "right" | "left" }) {
  return (
    <span
      aria-hidden
      // 小さい画面(幅400未満)は 絵の上のすみに重ねる(はみ出さないように)。広い画面は 絵の横に出す
      className={`xl-hint pointer-events-none absolute z-30 flex items-center gap-1 ${
        side === "right"
          ? "-right-3 top-[8%] min-[400px]:-right-[86px] min-[400px]:top-[38%]"
          : "-left-1 top-[6%] flex-row-reverse min-[400px]:-left-[86px] min-[400px]:top-[38%]"
      }`}
    >
      <span className="text-[32px] leading-none min-[400px]:text-[38px] drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]" style={side === "left" ? { transform: "scaleX(-1)" } : undefined}>👈</span>
      <span className="whitespace-nowrap rounded-2xl border-2 border-white bg-[#e3283a] px-3 py-1.5 text-[16px] font-black leading-tight text-white shadow-[0_4px_14px_rgba(0,0,0,0.45)] min-[400px]:text-[17px] sm:text-xl">
        タップ
        <br />
        してね!
      </span>
    </span>
  );
}

function TapTree() {
  // 2026-12-10 ノブさん: さわると ホームページ全体がライトアップ(色・電球・星)。もう一度さわると もとにもどる
  const lit = useSyncExternalStore(subscribeLit, getLit, () => false);
  const [seen, markSeen] = useSeen("rp-xmas-tap-tree");
  const [particles, setParticles] = useState<Particle[]>([]);
  const tap = (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    markSeen();
    const next = !lit;
    setLit(next, { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height * 0.15) / window.innerHeight });
    jingle(next ? "open" : "bell");
    if (next) setTimeout(() => jingle("bell"), 380);
    setParticles((p) => [...p, ...createParticles(r.width / 2, r.height * 0.12, 12, 90)]);
  };
  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={tap}
        aria-pressed={lit}
        aria-label={lit ? "ライトアップを消す" : "さわってライトアップする"}
        className={`relative h-[230px] w-[180px] cursor-pointer touch-manipulation transition-transform duration-500 active:scale-95 sm:h-[270px] sm:w-[210px] ${lit ? "scale-110" : ""}`}
      >
        {/* うしろの光(ぼかしのフィルターは iPhone で黒い四角が出たので、ぼかした丸の色で描く) */}
        <span
          aria-hidden
          className={`absolute -inset-10 rounded-full transition-opacity duration-700 ${lit ? "opacity-100" : "opacity-0"}`}
          style={{ background: "radial-gradient(circle,rgba(255,216,74,0.45) 0%,rgba(60,210,120,0.18) 40%,transparent 70%)" }}
        />
        <XmasTree id="corner-tree" lit={lit} className={`relative h-full w-full transition-opacity duration-500 ${lit ? "" : "opacity-60"}`} />
        <ParticleBurst particles={particles} variant="snow" onDone={(id) => setParticles((p) => p.filter((x) => x.id !== id))} />
        {!seen && !lit && <TapBubble side="right" />}
      </button>
      <p className={`mt-3 rounded-full px-4 py-1.5 text-sm font-black ${lit || seen ? "text-muted" : "bg-pink text-white shadow-[0_0_24px_rgba(227,40,58,0.6)]"}`}>
        {lit ? "もう一度さわると もとにもどるよ" : seen ? "さわると ライトアップ" : "✨ さわって ライトアップ! ✨"}
      </p>
    </div>
  );
}

function GiftBox() {
  const [open, setOpen] = useState(false);
  const [seen, markSeen] = useSeen("rp-xmas-tap-gift");
  const [msg, setMsg] = useState(0);
  const [particles, setParticles] = useState<Particle[]>([]);
  const tap = (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    markSeen();
    if (!open) {
      setMsg((m) => (m + 1 + Math.floor(Math.random() * (GIFTS.length - 1))) % GIFTS.length);
      jingle("open");
      setParticles((p) => [...p, ...createParticles(r.width / 2, r.height * 0.45, 16, 110)]);
    }
    setOpen((v) => !v);
  };
  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={tap}
        aria-label={open ? "プレゼントを閉じる" : "プレゼントをあける"}
        className="relative h-[220px] w-[190px] cursor-pointer touch-manipulation sm:h-[260px] sm:w-[220px]"
      >
        {!seen && !open && <TapBubble side="left" />}
        {/* 中から出てくる サンタのマスコット */}
        <AnimatePresence>
          {open && (
            <motion.span
              className="absolute inset-x-0 bottom-[70px] z-0 flex justify-center"
              initial={{ y: 60, opacity: 0, scale: 0.6 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 50, opacity: 0, scale: 0.6 }}
              transition={{ type: "spring", stiffness: 260, damping: 16 }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/xmas/santa2.webp" alt="" className="h-[130px] w-auto sm:h-[150px]" />
            </motion.span>
          )}
        </AnimatePresence>
        {/* ドキドキ: 閉じている間、箱とふたが いっしょに脈打ち、ときどきガタガタふるえる */}
        <span className={`absolute inset-0 z-10 block ${open ? "" : "xl-doki"}`}>
        {/* うしろで光る輪(脈に合わせて広がる) */}
        {!open && <span aria-hidden className="xl-ring absolute bottom-[10px] left-1/2 h-[120px] w-[200px] -translate-x-1/2 rounded-full" style={{ background: "radial-gradient(closest-side, rgba(255,216,74,0.55), rgba(255,216,74,0.15) 60%, transparent)" }} />}
        {/* 箱 */}
        <span className={`absolute bottom-0 left-1/2 z-10 h-[86px] w-[150px] -translate-x-1/2 rounded-md bg-gradient-to-b from-[#e3283a] to-[#9b0f19] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.7)] sm:w-[170px]`}>
          <span className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-[#ffcf5a]" />
          <span className="absolute left-3 top-3 h-2 w-2 rounded-full bg-white/50" />
        </span>
        {/* ふた(あけると飛ぶ) */}
        <motion.span
          className="absolute bottom-[80px] left-1/2 z-20 h-[30px] w-[166px] rounded-md bg-gradient-to-b from-[#ff4d5e] to-[#c8202f] shadow-md sm:w-[186px]"
          style={{ x: "-50%" }}
          animate={open ? { y: -120, x: "-10%", rotate: 28, opacity: 0 } : { y: 0, x: "-50%", rotate: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 18 }}
        >
          <span className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-[#ffcf5a]" />
          {/* リボン */}
          <svg viewBox="0 0 60 30" className="absolute -top-6 left-1/2 h-8 w-16 -translate-x-1/2" aria-hidden>
            <path d="M30 26 C18 4 2 4 6 18 C8 26 20 26 30 26Z" fill="#ffcf5a" stroke="#c98a00" />
            <path d="M30 26 C42 4 58 4 54 18 C52 26 40 26 30 26Z" fill="#ffcf5a" stroke="#c98a00" />
            <circle cx="30" cy="25" r="5" fill="#ffe08a" stroke="#c98a00" />
          </svg>
        </motion.span>
        </span>
        <ParticleBurst particles={particles} variant="snow" onDone={(id) => setParticles((p) => p.filter((x) => x.id !== id))} />
      </button>
      <div className="mt-2 min-h-[3.4rem] text-center" aria-live="polite">
        <AnimatePresence mode="wait">
          {open ? (
            <motion.p
              key={msg}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="whitespace-pre-line rounded-2xl border border-border bg-background-elevated px-4 py-2 text-sm font-bold leading-relaxed text-pink-soft"
            >
              {GIFTS[msg]}
            </motion.p>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`rounded-full px-4 py-1.5 text-sm font-black ${seen ? "text-muted" : "bg-pink text-white shadow-[0_0_24px_rgba(227,40,58,0.6)]"}`}
            >
              {seen ? "あけると ひとことがもらえるよ" : "🎁 なにが入ってるかな? 🎁"}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function XmasCorner() {
  // 大きく開いている絵の番号(閉じているときは null)
  const [view, setView] = useState<number | null>(null);
  return (
    <section id="xmas-corner" className="mx-auto max-w-4xl px-6 pt-20 sm:pt-28">
      <div className="relative overflow-hidden rounded-[28px] border border-border bg-[radial-gradient(120%_90%_at_50%_0%,#173a2c_0%,#0f2620_55%,#0a1a16_100%)] px-5 pb-10 pt-10 shadow-[0_0_0_1px_rgba(255,207,90,0.15),0_30px_80px_-30px_rgba(0,0,0,0.8)] sm:px-10">
        <p className={`${script.className} text-center text-[min(13vw,4.2rem)] leading-none text-pink-light drop-shadow-[0_0_20px_rgba(255,207,90,0.4)]`}>
          Merry Christmas
        </p>
        <div className="mt-4 text-center">
          <Countdown />
        </div>

        <div className="mt-8 flex flex-wrap items-end justify-center gap-x-10 gap-y-8 sm:gap-x-20">
          <TapTree />
          <GiftBox />
        </div>

        {/* 絵本の絵(横にすべらせる) */}
        <div className="mt-12">
          <p className="text-center text-xs font-black tracking-[0.25em] text-pink-light">✦ ベルがなったら の 絵本の世界 ✦</p>
          <div className="-mx-5 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-3 [scrollbar-width:none] sm:-mx-10 sm:px-10 [&::-webkit-scrollbar]:hidden">
            {PICS.map(([file, caption], i) => (
              <button
                key={file}
                type="button"
                onClick={() => setView(i)}
                aria-label={`${caption}を大きく見る・送る`}
                className="group relative w-[132px] shrink-0 snap-start overflow-hidden rounded-xl border-2 border-[#ffd66e]/70 text-left shadow-[0_8px_24px_-10px_rgba(0,0,0,0.8)] sm:w-[160px]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/xmas/${file}.webp`} alt={caption} loading="lazy" className="aspect-[9/16] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute right-1.5 top-1.5 rounded-full bg-[#06c755] px-2 py-0.5 text-[10px] font-black text-white shadow">📤 送れる</span>
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2 pb-2 pt-6 text-[11px] font-bold leading-snug text-white">
                  {caption}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-1 text-center text-[11px] text-muted">← 横にすべらせて見てね・タップすると大きく見て LINE で送れます →</p>
          {view !== null && <EhonViewer pics={PICS} index={view} onClose={() => setView(null)} onMove={setView} />}
        </div>
      </div>
    </section>
  );
}
