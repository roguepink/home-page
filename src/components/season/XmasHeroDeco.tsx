"use client";

import { motion } from "framer-motion";
import XmasTree from "./XmasTree";
import { script } from "./fonts";
import { ACTIVE } from "@/lib/season";

// 最初の画面のクリスマスのかざり: 左右のツリーと、下の雪の丘。
// ロゴが出きってから(文字が出そろうころに)ふわっと出る。ロゴにはかぶせない
export function XmasHeroScenery({ delay }: { delay: number }) {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[42vh] max-h-[360px] min-h-[200px]"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.4, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* 雪の丘(2枚重ね) */}
      <svg viewBox="0 0 1200 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-24 w-full sm:h-32">
        <path d="M0 120 C200 60 380 70 560 110 C760 150 960 60 1200 90 V200 H0 Z" fill="#dfeaf2" opacity="0.18" />
        <path d="M0 150 C180 110 420 120 620 145 C820 170 1000 120 1200 135 V200 H0 Z" fill="#eef5fb" opacity="0.32" />
      </svg>
      {/* 左右のツリー(大きいのと小さいの) */}
      <XmasTree id="hero-l1" className="absolute bottom-6 left-[-14px] h-[150px] sm:left-[3%] sm:h-[260px]" />
      <XmasTree id="hero-l2" className="absolute bottom-3 left-[62px] h-[90px] opacity-80 sm:left-[16%] sm:h-[150px]" />
      <XmasTree id="hero-r1" className="absolute bottom-6 right-[-14px] h-[150px] sm:right-[3%] sm:h-[260px]" />
      <XmasTree id="hero-r2" className="absolute bottom-3 right-[62px] h-[90px] opacity-80 sm:right-[16%] sm:h-[150px]" />
    </motion.div>
  );
}

// 一言の下の「Merry Christmas」
export function XmasHeroGreeting({ delay }: { delay: number }) {
  return (
    <motion.p
      className={`${script.className} mt-5 text-[min(11vw,3.4rem)] leading-none text-pink-light drop-shadow-[0_0_18px_rgba(255,207,90,0.45)]`}
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1.2, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {ACTIVE!.greeting}
    </motion.p>
  );
}
