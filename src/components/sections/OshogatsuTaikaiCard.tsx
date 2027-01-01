"use client";
// 2027-01-01 ノブさん:「お正月用の3つの簡単なゲームを ひとまとめにしたアプリに。点を競い合う形で。
//   ホームページに 1つのカードとして。ちょっと可愛らしく」
//   → お正月 ゲーム大会(roguepink/oshogatsu)。除夜の鐘・初夢だこ・鏡もちタワーの3つで、みんなで点数しょうぶ。
//   カードは 明るい色の1枚(ほかの暗いカードと 並んでも 目に入るように)。絵は アプリの中と同じ 鏡もち・鐘・たこ。
//   動くのは 見えたときに1回と、さわったときだけ(2026-12-10「ずっと動き続けてるものは いらない」)。
//   つなぐ線は ホームページ → ゲーム の一方通行。ゲームの中には ホームページへの道を入れない(2026-12-31 の決まり)。
//   2027-01-02 かるた早取りを足して4つに。幼稚園児でも 絵と声だけで 遊べる形に。
//   同じ日の夜、たこ(3Dで前へ飛ぶ)と おもち(30段)を 作り直したので 写真を差しかえ(かるた・たこ・おもち)。
//   1月15日(小正月)が終わると 自分で消える。ゲーム一覧(/games)には 残る。
import { useEffect, useRef, useState } from "react";
import { maru } from "@/lib/fonts";
import { useAida } from "@/lib/toki";
import "./oshogatsuTaikai.css";

const URL = "https://roguepink.github.io/oshogatsu/";
const END = "2027-01-16T00:00:00+09:00";
const SHOTS = [
  { src: "/games/oshogatsu/s1.webp", alt: "大きな読み札と 同じ絵の札を さがす、かるたの 立体のゲームの画面", k: "おなじ絵は?", tf: "rotate(-4deg)" },
  { src: "/games/oshogatsu/tako.webp", alt: "富士山へ向かって 飛ぶ たこ。奥から 金色の台にのった なすびや 鷹が 近づいてくる 立体のゲームの画面", k: "空を とぶ!", tf: "translateY(-8px) scale(1.05)" },
  { src: "/games/oshogatsu/mochi.webp", alt: "雲の上まで 高く積み上がった 鏡もちのタワー。うしろに ひこうきと ロケットが 見える画面", k: "30だん!", tf: "rotate(4deg)" },
];
const GAMES: { id: Who; name: string }[] = [
  { id: "kane", name: "除夜の鐘" },
  { id: "tako", name: "初夢だこ" },
  { id: "mochi", name: "鏡もちタワー" },
  { id: "karuta", name: "かるた早取り" },
];
type Who = "kane" | "mochi" | "tako" | "karuta";
const KOE: Record<Who, string> = { kane: "ゴーン", mochi: "ぷにっ", tako: "ひゅ〜", karuta: "はいっ!" };

/** にっこり顔(目・口・ほっぺ) */
function Kao({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <>
      <circle cx={x - 7 * s} cy={y} r={2.3 * s} fill="#3d2b22" />
      <circle cx={x + 7 * s} cy={y} r={2.3 * s} fill="#3d2b22" />
      <path d={`M${x - 3.4 * s} ${y + 3.6 * s}q${3.4 * s} ${3.6 * s} ${6.8 * s} 0`} fill="none" stroke="#3d2b22" strokeWidth={1.6 * s} strokeLinecap="round" />
      <ellipse cx={x - 12.5 * s} cy={y + 4 * s} rx={3.6 * s} ry={2.2 * s} fill="#ff9d9d" opacity={0.75} />
      <ellipse cx={x + 12.5 * s} cy={y + 4 * s} rx={3.6 * s} ry={2.2 * s} fill="#ff9d9d" opacity={0.75} />
    </>
  );
}
function Kane() {
  return (
    <svg viewBox="0 0 100 110" aria-hidden>
      <path d="M38 14q12-14 24 0" fill="none" stroke="#c98a12" strokeWidth="6" strokeLinecap="round" />
      <path d="M16 98q0-76 34-82 34 6 34 82z" fill="#63ad95" />
      <path d="M17 78h66" stroke="#f3b73b" strokeWidth="6" />
      <path d="M24 40h52" stroke="#8fcdb8" strokeWidth="3" strokeLinecap="round" />
      <rect x="8" y="94" width="84" height="15" rx="7.5" fill="#3f7a66" />
      <Kao x={50} y={58} s={1.55} />
    </svg>
  );
}
function Mochi() {
  return (
    <svg viewBox="0 0 140 160" aria-hidden>
      <path d="M14 160l10-34h92l10 34z" fill="#e4bd84" />
      <rect x="6" y="116" width="128" height="14" rx="5" fill="#f0d3a2" stroke="#d5a566" strokeWidth="2" />
      <path d="M70 130l-24 16h48z" fill="#fffaf0" stroke="#d8392b" strokeWidth="2" />
      <ellipse cx="70" cy="96" rx="62" ry="28" fill="#fff" stroke="#ead9c4" strokeWidth="2.5" />
      <ellipse cx="70" cy="60" rx="45" ry="24" fill="#fff" stroke="#ead9c4" strokeWidth="2.5" />
      <circle cx="70" cy="24" r="19" fill="#f7941d" />
      <circle cx="64" cy="18" r="4.5" fill="#ffc46b" />
      <path d="M70 6q12-15 25-6-9 12-25 6z" fill="#2f7d5c" />
      <Kao x={70} y={58} s={2} />
    </svg>
  );
}
function Tako() {
  return (
    <svg viewBox="0 0 90 170" aria-hidden>
      <path d="M41 88q-16 14-4 26t-8 24q-10 10-2 22" fill="none" stroke="#d8392b" strokeWidth="3" strokeLinecap="round" />
      <path d="M32 113l-9-3 4 9zM34 139l-10 1 7 7z" fill="#f3b73b" />
      <path d="M45 4 83 44 45 90 7 44z" fill="#fffaf0" stroke="#d8392b" strokeWidth="5" strokeLinejoin="round" />
      <path d="M45 4v86M7 44h76" stroke="#f3cdbb" strokeWidth="2" />
      <circle cx="45" cy="22" r="6" fill="#ef4b35" />
      <Kao x={45} y={44} s={1.5} />
    </svg>
  );
}
function Karuta() {
  return (
    <svg viewBox="0 0 100 110" aria-hidden>
      <rect x="10" y="22" width="50" height="70" rx="8" transform="rotate(-10 35 57)" fill="#fffaf0" stroke="#2f7d5c" strokeWidth="5" />
      <rect x="36" y="20" width="54" height="76" rx="8" transform="rotate(8 63 58)" fill="#fffaf0" stroke="#d8392b" strokeWidth="5" />
      <circle cx="62" cy="62" r="18" fill="#f7941d" />
      <path d="M63 45q9-10 18-4-7 9-18 4z" fill="#2f7d5c" />
      <Kao x={62} y={61} s={0.95} />
    </svg>
  );
}
const E: Record<Who, () => React.ReactElement> = { kane: Kane, mochi: Mochi, tako: Tako, karuta: Karuta };

export default function OshogatsuTaikaiCard() {
  const over = useAida(END, "2100-01-01T00:00:00+09:00");
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [pop, setPop] = useState<{ who: Who; n: number } | null>(null);

  useEffect(() => {
    if (over) return;
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const t = window.setTimeout(() => setSeen(true), 0);
      return () => window.clearTimeout(t);
    }
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && (io.disconnect(), setSeen(true)), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [over]);
  if (over) return null;
  const tap = (who: Who) => setPop((p) => ({ who, n: (p?.n ?? 0) + 1 }));

  return (
    <section id="oshogatsu-taikai" className="mx-auto max-w-3xl px-6 pt-16 sm:pt-24">
      <article className={`${maru.className} ogt-waku relative rounded-[28px] p-[7px] shadow-[0_24px_50px_-26px_rgba(120,30,20,0.7)]`}>
        <div className="ogt-kami relative overflow-hidden rounded-[22px] pb-9 text-center text-[#3d2b22] sm:pb-12">
          <p className="pt-6">
            <span className="inline-block rounded-full bg-[#d8392b] px-5 py-1 text-[13px] font-bold tracking-[0.16em] text-white">新しく 入荷しました</span>
          </p>
          <h2 className="mt-3 px-5 text-[clamp(16px,4.6vw,22px)] font-bold leading-relaxed">
            <span className="inline-block">お正月に みんなで 遊べる</span>
            <span className="inline-block">ゲーム大会、できました。</span>
          </h2>

          {/* 絵: 初日の出と富士山の前に、鐘・鏡もち・たこ。さわると ぴょこんと はねる */}
          <div ref={box} className={`ogt-e relative mx-4 mt-5 aspect-[360/236] overflow-hidden rounded-[22px] sm:mx-10 ${seen ? "ogt-mieta" : ""}`}>
            <svg viewBox="0 0 360 236" className="absolute inset-0 h-full w-full" aria-hidden>
              <defs>
                <linearGradient id="ogt-sora" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#ffe9c9" />
                  <stop offset=".62" stopColor="#ffd0b0" />
                  <stop offset="1" stopColor="#ffb59a" />
                </linearGradient>
              </defs>
              <rect width="360" height="236" fill="url(#ogt-sora)" />
              <circle cx="180" cy="128" r="76" fill="#ef4b35" />
              <circle cx="180" cy="128" r="92" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="6" strokeDasharray="2 16" strokeLinecap="round" />
              <path d="M-10 236 96 132q10-9 20 0l34 34 26-22q8-6 16 0l178 92z" fill="#6f95cf" />
              <path d="M75 153 96 132q10-9 20 0l21 21-12 8-10-9-9 10-11-9z" fill="#fff" />
              <g fill="#fff" opacity=".92">
                <rect x="16" y="34" width="74" height="16" rx="8" />
                <rect x="40" y="46" width="70" height="14" rx="7" />
                <rect x="262" y="150" width="80" height="16" rx="8" />
                <rect x="240" y="162" width="62" height="14" rx="7" />
              </g>
              <g fill="#f3b73b" opacity=".7">
                <rect x="26" y="38" width="44" height="5" rx="2.5" />
                <rect x="272" y="154" width="48" height="5" rx="2.5" />
              </g>
            </svg>
            {(["kane", "mochi", "tako"] as Who[]).map((w) => {
              const Pic = E[w];
              return (
                <button key={w} type="button" onClick={() => tap(w)} aria-label={`${w === "kane" ? "鐘" : w === "mochi" ? "鏡もち" : "たこ"}を さわる`} className={`ogt-c ogt-${w}`}>
                  <span key={pop?.who === w ? pop.n : 0} className={pop?.who === w ? "ogt-haneru" : ""}>
                    <Pic />
                  </span>
                  {pop?.who === w && (
                    <i key={pop.n} aria-hidden className="ogt-koe">
                      {KOE[w]}
                    </i>
                  )}
                </button>
              );
            })}
          </div>

          <p className="mt-6 leading-[1.15]">
            <span className="ogt-dai block text-[clamp(40px,13vw,72px)] font-bold tracking-[0.04em] text-[#a92419]">お正月</span>
            <span className="ogt-dai block text-[clamp(38px,12.4vw,68px)] font-bold tracking-[0.02em] text-[#c98a12]">ゲーム大会</span>
          </p>
          <ul className="mt-5 flex flex-wrap justify-center gap-2 px-4">
            {GAMES.map((g) => {
              const Pic = E[g.id];
              return (
                <li key={g.id} className="flex items-center gap-1.5 rounded-full border-2 border-[#f0c9b6] bg-[#fffaf0] py-1 pl-1.5 pr-3.5 text-[13px] font-bold text-[#a92419] sm:text-[15px]">
                  <span className="ogt-maru">
                    <Pic />
                  </span>
                  {g.name}
                </li>
              );
            })}
          </ul>
          <p className="mt-5 px-5 text-[14px] font-medium leading-loose sm:text-base">
            <span className="inline-block">絵と 声で わかる 4つのゲームで、</span>
            <span className="inline-block">みんなで 点数しょうぶ。</span>
            <br />
            <span className="inline-block">スマホ1台を 順番に 回すだけ。</span>
            <span className="inline-block">順位は 自動で 計算します。</span>
          </p>

          <ul className="mx-auto mt-8 flex max-w-[460px] justify-center gap-3 px-5 sm:gap-5">
            {SHOTS.map((s) => (
              <li key={s.src} className="min-w-0 flex-1" style={{ transform: s.tf }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.src} alt={s.alt} width={300} height={649} loading="lazy" className="block h-auto w-full rounded-[12px] shadow-[0_10px_20px_-10px_rgba(120,60,20,0.7)] ring-2 ring-[#f0c9b6]" />
                <p className="mt-2 whitespace-nowrap text-[11px] font-bold text-[#a92419] sm:text-[13px]">{s.k}</p>
              </li>
            ))}
          </ul>

          <a
            href={URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#d8392b] px-10 py-4 text-[18px] font-bold text-white shadow-[0_6px_0_#a92419,0_14px_22px_-8px_rgba(170,40,25,0.55)] transition active:translate-y-[3px] active:shadow-[0_3px_0_#a92419]"
          >
            いますぐ 遊ぶ <span aria-hidden>→</span>
          </a>
          <p className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-1 px-4 text-[12px] font-medium tracking-[0.06em] text-[#8a6a50]">
            <span>無料・広告なし・登録いらず</span>
            <a href="/games" className="underline decoration-[#d8392b]/50 underline-offset-4">
              ほかの ゲーム
            </a>
          </p>
        </div>
      </article>
    </section>
  );
}
