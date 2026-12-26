"use client";
// 2026-12-26 ノブさん: オブラ・エテルナの 年末年始の花火を、ホームページでも いつでも見られるカード(1月10日まで)。
//   中身(YouTube の番号・終わる日)は src/lib/hanabi.ts。番号が無い間と、終わる日をすぎたら 何も出さない。
//   押すまで YouTube を読み込まない(YouTubeEmbed)。開いただけで音は鳴らない。

import { useEffect, useState } from "react";
import YouTubeEmbed from "@/components/YouTubeEmbed";
import { HANABI } from "@/lib/hanabi";

const MINCHO = "'Hiragino Mincho ProN','Yu Mincho','Noto Serif JP',serif";
const DIDOT = "Didot,'Bodoni 72','Bodoni MT','Playfair Display','Times New Roman',serif";
const GOLD = "#e3c27a";

export function hanabiShown(now: number) {
  return Boolean(HANABI.youtubeId) && now < Date.parse(HANABI.end);
}

export default function HanabiCard() {
  // 日付は 見ている人の端末で決める(ページは前もって作ってあるので、作った日では決めない)
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(hanabiShown(Date.now()));
  }, []);
  if (!show || !HANABI.youtubeId) return null;

  return (
    <div className="pt-16 sm:pt-24">
    <div
      className="relative overflow-hidden rounded-3xl p-[3px]"
      style={{
        background: "linear-gradient(135deg,#ff5fa2,#ffd36a 30%,#7ad7ff 60%,#c58bff 85%,#ff5fa2)",
        boxShadow: "0 20px 60px rgba(255,95,162,.25)",
      }}
    >
      <div
        className="overflow-hidden rounded-[21px] px-5 pb-8 pt-7 text-center sm:px-10"
        style={{ background: "radial-gradient(120% 80% at 50% 0%,#1a1440 0%,#070818 55%,#03040c 100%)", color: "#f4ecd8" }}
      >
        <p className="text-[11px] tracking-[0.38em]" style={{ fontFamily: DIDOT, color: GOLD, opacity: 0.85 }}>
          — OBRA ETERNA —
        </p>
        <h3
          className="mt-3"
          style={{
            fontFamily: MINCHO,
            fontWeight: 600,
            fontSize: "clamp(28px,8vw,44px)",
            letterSpacing: "0.12em",
            paddingLeft: "0.12em",
            lineHeight: 1.25,
            background: "linear-gradient(180deg,#fff6d8 0%,#ffd36a 50%,#ff8fc0 100%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          年末年始の花火
        </h3>
        <p className="mt-2 text-xs tracking-[0.2em]" style={{ fontFamily: MINCHO, color: "#cdbf9c" }}>
          <span className="inline-block">島の夜空に上がる</span>{" "}
          <span className="inline-block">10分間のスターマイン</span>
        </p>
        <div className="mt-6">
          <YouTubeEmbed
            id={HANABI.youtubeId}
            vertical={HANABI.vertical}
            poster={HANABI.poster ?? undefined}
            label="年末年始の花火"
          />
        </div>
        <a
          href={HANABI.shima}
          target="_blank"
          rel="noopener"
          className="mt-6 inline-block rounded-full px-6 py-3 text-sm font-bold tracking-[0.12em]"
          style={{ background: "linear-gradient(180deg,#ffe8a8,#e3c27a)", color: "#1a1206" }}
        >
          <span className="inline-block">島で本物を見る</span>
          <span className="inline-block">(毎晩 夜8時)</span>
        </a>
        <p className="mt-3 text-[11px] tracking-[0.15em]" style={{ color: "#9d927a" }}>
          1月10日まで
        </p>
      </div>
    </div>
    </div>
  );
}
