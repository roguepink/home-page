"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { Shippori_Mincho_B1 } from "next/font/google";
import HeroStage, { type Play } from "@/components/intro/HeroStage";
import { LOGO_H, LOGO_W, WORD_RATIO, svgPath } from "@/components/intro/stage3d";
import { SgAisatsu, SgHero } from "@/components/oshougatsu";
import { useShogatsu } from "@/lib/toki";
import { IS_XMAS } from "@/lib/season";
import { RMon } from "@/components/oshougatsu/e";
import { gatePending, subscribeGate } from "@/lib/installGate";
import { XmasHeroGreeting, XmasHeroScenery } from "@/components/season/XmasHeroDeco";

// 最初の画面。
// ★ 決まり(前から変わらない): 動くのは「出てくる瞬間」だけ。読んでいる間は何も動かない。
//   毎回この入り方をする。ただし、その日の2回目からは短い版
//
// ★ 2026-12-26 ノブさん「3D の感じを最大限使って デザインを一新。もっとかっこよく美しく。最初の画面のロゴを がっちり いいものに」
//   → ロゴを大きくし、題字(ROGUE PINK)も同じ金属の立体に。黒い鏡の床に立たせる。
//     出方は「光る R の枠のトンネル → 枠が重なる → 金属が満ちて R になる → 正面」。中身は intro/stage3d.js
//   前の「一本の糸」(logo3d.js・IntroCanvas)は 入れ替えたので消した(git の歴史にある)
//   ロゴをさわると、短い版が もう一度流れる(さわったときだけ)
//   立体が出せない端末では 平らなロゴと ふつうの文字

// 2026-12-31 ノブさん「普通のピンクだと面白みに欠けるから、色か形を変えて」
//   → 「ありがとう」だけ 大きな金色の明朝体に。ほかの言葉は白。文は変えていない。色と光は globals.css の .hero-arigato
const mincho = Shippori_Mincho_B1({ weight: "800", subsets: ["latin"], display: "swap", preload: false });

const EASE_GLIDE = [0.22, 1, 0.36, 1] as const;
// 小さいスマホで「ブラン/ド。」と折れないように、かたまりごとに分けておく(2026-11-30)
const TAGLINE = ["ひとりから始まる、", "なんでもありのブランド。"];

// 文字の出る時刻(秒)。題字(立体)が出たあと
function timing(play: Play) {
  if (play === "none") return { kana: 0, line1: 0, line2: 0, tagline: 0, slow: 0.6 };
  if (play === "short") return { kana: 2.0, line1: 2.1, line2: 2.4, tagline: 2.7, slow: 0.8 };
  return { kana: 4.6, line1: 4.8, line2: 5.2, tagline: 5.7, slow: 1.1 };
}

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

// 左から右へ、幕を開けるように見せる(ぼかしを使わない)
const wipe = {
  maskImage: "linear-gradient(90deg, #000 0%, #000 40%, transparent 60%, transparent 100%)",
  maskSize: "260% 100%",
};

/** お正月版(1月1日0時〜10日)に切りかわるときは、最初の画面を まるごと作り直す(初日の出の入り方が もう一度流れる) */
export default function HeroIntro() {
  const haru = useShogatsu();
  return <Hero key={haru ? "haru" : "itsumo"} haru={haru} />;
}

function Hero({ haru }: { haru: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLHeadingElement>(null);
  // 立体が出せない端末では 平らなロゴに切りかえる
  const [flat, setFlat] = useState(false);
  const reduced = useReducedMotion();
  const seenKey = haru ? "rp-intro-seen-haru" : "rp-intro-seen-stage";
  const [short] = useState(() => {
    try {
      return typeof window !== "undefined" && window.localStorage.getItem(seenKey) === today();
    } catch {
      return false;
    }
  });
  const first: Play = reduced ? "none" : short ? "short" : "long";
  const t = timing(first);
  // ロゴをさわったら もう一度(短い版)
  const [again, setAgain] = useState(0);
  // はじめの画面(インストール / このまま見る)が出ている間は、ロゴの動きを始めない。閉じたら始める(2026-12-09)
  // 組み立てのときは「出ていない」として作り、画面で開いたときに決める(食いちがいを起こさない)
  const waitGate = useSyncExternalStore(subscribeGate, gatePending, () => false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(seenKey, today());
    } catch {
      // 保存できない端末では、毎回長い入り方になるだけ
    }
  }, [seenKey]);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const fade = useTransform(scrollYProgress, [0, 0.65], [1, 0]);
  const lift = useTransform(scrollYProgress, [0, 1], [0, -120]);

  // 動きを減らす設定なら、文字はすぐ出す
  const at = (sec: number) => (reduced ? 0 : sec);

  if (waitGate) {
    return <section id="top" ref={sectionRef} className="relative min-h-screen" />;
  }

  return (
    <section
      id="top"
      ref={sectionRef}
      className={`${haru ? "pt-[21svh]" : "pt-24"} relative flex min-h-screen flex-col items-center justify-center px-6 pb-6 text-center`}
    >
      {!flat && (
        <motion.div style={{ opacity: fade, y: lift }} className="absolute inset-0">
          <HeroStage play={again ? "short" : first} runKey={again} logoRef={logoRef} wordRef={wordRef} haru={haru} onDone={() => { window.__rpHero = true; setDone(true); }} onFail={() => { window.__rpHero = true; setFlat(true); }} />
        </motion.div>
      )}

      {/* クリスマス版: 左右のツリーと雪の丘(ロゴが出きってから) */}
      {IS_XMAS && <XmasHeroScenery delay={at(t.tagline)} />}

      {/* お正月版: 左右の門松 */}
      {haru && <SgHero delay={at(t.tagline)} />}

      <motion.div style={{ opacity: fade, y: lift }} className="relative z-10 flex flex-col items-center">
        {/* ロゴと題字の場所。絵は うしろの HeroStage が ここに合わせて描く */}
        <div ref={logoRef} className={haru ? "h-[min(27svh,60vw)] sm:h-[min(33svh,380px)]" : "h-[min(31svh,66vw)] sm:h-[min(37svh,420px)]"} style={{ aspectRatio: `${LOGO_W} / ${LOGO_H}` }}>
          {flat ? (
            haru ? <RMon className="h-full w-full" outer={svgPath("outer")} inner={svgPath("inner")} /> : <FlatLogo />
          ) : (
            <button
              type="button"
              aria-label="ロゴの動きを もう一度見る"
              disabled={!done || !!reduced}
              onClick={() => {
                setDone(false);
                setAgain((n) => n + 1);
              }}
              className="block h-full w-full cursor-pointer rounded-3xl"
            />
          )}
        </div>
        <h1
          ref={wordRef}
          className="mt-[min(5svh,11vw)] w-[min(88vw,340px)] sm:mt-[5.4svh] sm:w-[min(70vw,600px)]"
          style={{ aspectRatio: String(WORD_RATIO) }}
        >
          <span className={flat ? "block whitespace-nowrap text-[min(12vw,3.2rem)] font-black leading-none tracking-tight text-pink-light" : "sr-only"}>ROGUE PINK</span>
        </h1>

        {/* もう一度 流している間は、ロゴと重ならないように 文字をかくす */}
        <div className="flex flex-col items-center transition-opacity duration-500" style={{ opacity: again && !done && !flat ? 0 : 1 }}>
        {/* 2026-12-19 ノブさん「初めて来た人が読み方で迷わないように、題字の下にふりがなを」。両側に細い線をつけた かっこいい読み仮名 */}
        <motion.p
          aria-hidden="true"
          className="mt-5 flex items-center gap-3 text-xs font-bold tracking-[0.5em] text-pink-light sm:text-sm"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 0.9, y: 0 }}
          transition={{ duration: 0.9, delay: at(t.kana), ease: EASE_GLIDE }}
        >
          <span className="h-px w-8 bg-current opacity-60 sm:w-12" />
          <span className="pl-[0.5em]">ローグピンク</span>
          <span className="h-px w-8 bg-current opacity-60 sm:w-12" />
        </motion.p>

        <p className="hero-kotoba mt-5">
          {/* 1行目は外側の帯と同じ左から、2行目は内側の帯と同じ右から */}
          <motion.span
            className="block whitespace-nowrap"
            initial={{ x: "-22vw", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: t.slow, delay: at(t.line1), ease: EASE_GLIDE }}
          >
            <Arigato delay={at(t.line1 + t.slow * 0.6)} />と言ってもらいたい。
          </motion.span>
          <motion.span
            className="block whitespace-nowrap"
            initial={{ x: "22vw", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: t.slow, delay: at(t.line2), ease: EASE_GLIDE }}
          >
            そして、<Arigato delay={at(t.line2 + t.slow * 0.6)} />と言いたい。
          </motion.span>
        </p>

        <motion.p
          className="mt-4 max-w-md text-sm text-muted sm:text-base"
          style={wipe}
          initial={{ maskPosition: "100% 0%", y: 6 }}
          animate={{ maskPosition: "0% 0%", y: 0 }}
          transition={{ duration: t.slow, delay: at(t.tagline), ease: EASE_GLIDE }}
        >
          {TAGLINE.map((part) => (
            <span key={part} className="inline-block">
              {part}
            </span>
          ))}
        </motion.p>

        {IS_XMAS && <XmasHeroGreeting delay={at(t.tagline + 0.5)} />}
        {/* 高さは先に取っておく(あとから出ても 題字が動かないように) */}
        {haru && (
          <div className="min-h-[88px]">
            <SgAisatsu delay={at(t.tagline + 0.3)} />
          </div>
        )}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: at(t.tagline + t.slow * 0.6) }}
          className={haru ? "mt-6" : "mt-10"}
        >
          <Link href="/#concept" className="flex flex-col items-center gap-2 text-xs font-medium text-muted">
            <span className="tracking-[0.3em]">SCROLL</span>
            {/* 2回だけ動いて止まる */}
            <motion.span
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 1.6, repeat: 1, ease: "easeInOut", delay: at(t.tagline + t.slow) }}
              className="h-8 w-px bg-gradient-to-b from-pink to-transparent"
            />
          </Link>
        </motion.div>
        </div>
      </motion.div>
    </section>
  );
}

/** 金色の「ありがとう」。出てくるときに1回だけ光が通る */
function Arigato({ delay }: { delay: number }) {
  return (
    <span className={`${mincho.className} hero-arigato`} style={{ animationDelay: `${delay}s` }}>
      ありがとう
    </span>
  );
}

/** 立体が出せない端末で出す 平らなロゴ(形は立体と同じ) */
function FlatLogo() {
  return (
    <svg viewBox={`122 10 ${LOGO_W} ${LOGO_H}`} className="h-full w-full" role="img" aria-label="ROGUE PINK のロゴ">
      <defs>
        <linearGradient id="rmark-pink" x1="0" y1="10" x2="0" y2="488" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f7a0c5" />
          <stop offset="1" stopColor="#cc3f7a" />
        </linearGradient>
      </defs>
      <path d={svgPath("outer")} fill="url(#rmark-pink)" />
      <path d={svgPath("inner")} fill="url(#rmark-pink)" />
    </svg>
  );
}
