"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { SgUme } from "@/components/oshougatsu";
import { IS_XMAS } from "@/lib/season";

// クリスマス版: 見出しの英字の左右に、ひいらぎ(葉2枚と赤い実)
function Holly({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 40 24" aria-hidden className={`inline-block h-4 w-7 align-[-3px] ${flip ? "-scale-x-100" : ""}`}>
      <path d="M20 13 C14 4 6 3 2 6 C5 7 5 10 3 12 C7 12 8 15 7 18 C11 15 16 16 20 13Z" fill="#2f9a5c" />
      <path d="M20 13 C24 5 31 2 36 4 C33 6 34 9 36 11 C32 11 31 14 32 17 C28 14 24 16 20 13Z" fill="#1f7a47" />
      <circle cx="18" cy="15" r="3" fill="#e3283a" />
      <circle cx="23" cy="16" r="3" fill="#ff4d5e" />
      <circle cx="20.5" cy="11.5" r="2.6" fill="#c8202f" />
    </svg>
  );
}

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  children?: ReactNode;
  /**
   * 見出しの後ろに、画面より大きな薄い英字を置く(トップページだけ)。
   * スクロールに合わせて横に流れ、指を止めれば止まる。勝手には動かない。
   * 全部の見出しに付けると模様になってうるさいので、1〜2か所だけ(今は CONCEPT と CONTACT)
   */
  backdrop?: boolean;
};

// すっと出て、なめらかに止まる
const EASE = [0.25, 1, 0.5, 1] as const;

function Backdrop({ word }: { word: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const x = useTransform(scrollYProgress, [0, 1], ["18%", "-18%"]);

  return (
    <div
      ref={ref}
      aria-hidden
      // 見出し(日本語)の高さに合わせる。下の説明文の後ろには重ねない
      className="pointer-events-none absolute inset-x-0 top-[3.4rem] -z-10 flex -translate-y-1/2 justify-center sm:top-[3.8rem]"
    >
      <motion.span
        style={{ x, WebkitTextStroke: IS_XMAS ? "1px rgba(255,207,90,0.2)" : "1px var(--rp-ura, rgba(255,143,196,0.22))" }}
        className="whitespace-nowrap text-[28vw] font-black leading-none tracking-tight text-transparent sm:text-[18vw]"
      >
        {word}
      </motion.span>
    </div>
  );
}

export default function SectionHeading({
  eyebrow,
  title,
  children,
  backdrop = false,
}: SectionHeadingProps) {
  return (
    <div className="relative isolate">
      {backdrop && <Backdrop word={eyebrow} />}

      <motion.p
        className="text-center text-xs font-bold tracking-[0.4em] text-pink-light"
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        {IS_XMAS && <Holly />}<SgUme /> {eyebrow} <SgUme />{IS_XMAS && <Holly flip />}
      </motion.p>

      {/* 見出しは、幕の裏からせり上がる。下の端で切ってあるので、下から湧いて出るように見える。
          ⚠ 見えたかどうかは h2(外枠)で判定する。中の文字で判定すると、
            幕の裏に隠れている間は「画面に無い」扱いになり、いつまでも出てこない */}
      <motion.h2
        className="mt-4 overflow-hidden pb-1 text-center text-3xl font-black tracking-tight text-foreground sm:text-4xl"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.6 }}
      >
        <motion.span
          className="block"
          variants={{ hidden: { y: "110%" }, show: { y: "0%" } }}
          transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
        >
          {title}
        </motion.span>
      </motion.h2>

      {children && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
        >
          {children}
        </motion.div>
      )}
    </div>
  );
}
