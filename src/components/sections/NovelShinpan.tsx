"use client";

import { motion } from "framer-motion";

// 2026-12-27 ノブさん「小説をコンクールに出すために、根本から最初から作り直していることを公表したい。
//   今のものはそのまま読める。1月31日を目処に完成をめざしている、という形で、小説のカードの中に かっこよく」
// → 本のカードの下に、赤ペンの入った原稿用紙を1枚 敷いた。
// 守ること: コンクールの名前は出さない・新版の中身(筋・変えた所)は書かない。
// ⚠ 完成したら(または目標の 2027-01-31 をすぎたら)、この紙の言葉を書きかえるか、NovelSpotlight から外す。

const KEI = "rgba(178,84,66,0.42)"; // 原稿用紙の罫線
const INK = "#1d2420";
const SEAL = "#a8323e"; // 赤ペン
const MINCHO =
  '"Hiragino Mincho ProN", "Hiragino Mincho Pro", "Yu Mincho", YuMincho, "Noto Serif JP", "Noto Serif CJK JP", serif';

// 縦書きの2行。右の行から読む
const GYOU = ["根っこから、", "作り直し中。"];

// 知らせの文。iPhone は言葉の途中で行を変えるので、切れてよい所で分けてある
const BUN = [
  ["小説のコンクールに", "出すために、", "この物語を、", "いちばん最初から", "作り直しています。"],
  ["物語の土台も、", "本文には書かない", "裏の設定も、", "大きく変えながら", "作りこんで", "いるところです。"],
  ["いま公開している版は、", "このまま読めます。"],
];

// 赤ペンの丸。紙が見えたときに、1回だけ すっと引かれる
function AkaPen() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 60 150"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -left-[14%] -top-[3%] h-[56%] w-[130%] overflow-visible"
      fill="none"
    >
      <motion.path
        d="M38 5C16 1 4 30 4 74c0 42 9 71 27 71 19 0 26-33 25-74C55 30 47 6 27 9"
        stroke={SEAL}
        strokeWidth="2.2"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ pathLength: { duration: 1, delay: 0.35, ease: [0.5, 0, 0.2, 1] }, opacity: { duration: 0.01, delay: 0.35 } }}
      />
    </svg>
  );
}

function Genkou() {
  return (
    <div className="flex flex-row-reverse gap-[9px]" style={{ fontFamily: MINCHO, color: INK }}>
      <p className="sr-only">{GYOU.join("")}</p>
      {GYOU.map((g, i) => (
        <div key={g} aria-hidden className="relative border" style={{ borderColor: KEI }}>
          {[...g].map((c, j) => (
            <span
              key={j}
              className="flex h-[38px] w-[38px] items-center justify-center text-[25px] leading-none max-[359px]:h-[32px] max-[359px]:w-[32px] max-[359px]:text-[21px] sm:h-[56px] sm:w-[56px] sm:text-[38px]"
              style={{ borderTop: j ? `1px solid ${KEI}` : undefined, writingMode: "vertical-rl" }}
            >
              {c}
            </span>
          ))}
          {i === 0 && <AkaPen />}
        </div>
      ))}
    </div>
  );
}

export default function NovelShinpan() {
  return (
    <section
      aria-label="新版のお知らせ"
      className="relative mx-3 mb-3 rounded-[3px] px-5 py-8 sm:mx-10 sm:mb-10 sm:px-12 sm:py-12"
      style={{
        color: INK,
        background: "linear-gradient(170deg, #f8f4ea 0%, #f1ebdd 100%)",
        boxShadow: "0 24px 50px -24px rgba(0,0,0,0.9)",
      }}
    >
      <div className="mx-auto grid max-w-[46rem] grid-cols-[1fr_auto] items-center gap-x-4 gap-y-7 sm:gap-x-12 sm:gap-y-8">
        <div className="min-w-0" style={{ fontFamily: MINCHO }}>
          <p className="text-[13px] font-bold tracking-[0.2em]" style={{ color: SEAL }}>
            新版、制作中
          </p>
          <p className="mt-6 text-[13px] tracking-[0.15em] opacity-75">
            <span className="inline-block">完成目標&nbsp;</span>
            <span className="inline-block">2027年</span>
          </p>
          <p className="mt-1 whitespace-nowrap leading-none">
            <span className="text-[46px] max-[359px]:text-[38px] sm:text-[68px]">1</span>
            <span className="mx-[2px] text-[17px] sm:text-[22px]">月</span>
            <span className="text-[46px] max-[359px]:text-[38px] sm:text-[68px]">31</span>
            <span className="ml-[2px] text-[17px] sm:text-[22px]">日</span>
          </p>
        </div>

        <div className="sm:row-span-2">
          <Genkou />
        </div>

        <div
          className="col-span-2 space-y-3 text-[15px] leading-[2] sm:col-span-1 sm:max-w-[31em]"
          style={{ fontFamily: MINCHO }}
        >
          {BUN.map((b) => (
            <p key={b[0]}>
              {b.map((c) => (
                <span key={c} className="inline-block">
                  {c}
                </span>
              ))}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
