import type { Metadata } from "next";
import Link from "next/link";
import BackgroundFX from "@/components/BackgroundFX";
import BusinessIcon, { type BusinessIconName } from "@/components/BusinessIcon";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import { BOTTOM, BOX, INNER, OUTER, TOP } from "@/components/intro/rMark";

// ページが見つからないときの画面(2026-11-30 ノブさん「英語のそっけない画面を、日本語の かっこいい画面に」)
//
// 出るとき: アドレスの打ちまちがい / 消した・名前を変えたページの古いリンク / よそのサイトのまちがったリンク / 途中で切れたアドレス
// → 責めない言い方で「見つからなかった」と伝え、トップと 主なページへ すぐ行けるようにする。
// ★ 決まり(トップと同じ): 動くのは 出てくる瞬間だけ。読んでいる間は 何も動かない

export const metadata: Metadata = {
  title: "ページが見つかりません | ROGUE PINK",
  description: "お探しのページは見つかりませんでした。ROGUE PINK のトップや、主なページからどうぞ。",
};

const PLACES: { href: string; en: string; ja: string; icon: BusinessIconName }[] = [
  { href: "/writing", en: "WRITING", ja: "執筆", icon: "pen" },
  { href: "/journal", en: "JOURNAL", ja: "制作日誌", icon: "book" },
  { href: "/music", en: "MUSIC", ja: "音楽", icon: "music" },
  { href: "/games", en: "GAMES", ja: "ゲーム", icon: "game" },
  { href: "/apps", en: "APPS", ja: "アプリ", icon: "app" },
  { href: "/travel", en: "TRAVEL", ja: "旅", icon: "travel" },
];

// 「404」の文字に重ねる影。少しずつ ずらして重ね、厚みのある 立体の文字に見せる
const DEPTH_SHADOW = [
  ...Array.from({ length: 10 }, (_, i) => `${i + 1}px ${i + 1}px 0 hsl(334 62% ${30 - i * 1.6}%)`),
  "12px 14px 24px rgba(0,0,0,0.55)",
  "0 0 60px rgba(255,46,136,0.35)",
].join(", ");

export default function NotFound() {
  return (
    <>
      <BackgroundFX />
      <Header />
      <main className="relative mx-auto flex min-h-[100svh] max-w-3xl flex-col items-center px-6 pb-28 pt-36 text-center sm:pt-44">
        {/* ほどけた ピンクの糸(トップの「一本の糸」が、ここで切れている) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 120"
          className="pointer-events-none absolute left-1/2 top-24 w-[min(110vw,760px)] -translate-x-1/2 opacity-60 sm:top-28"
        >
          <defs>
            <linearGradient id="nf-thread" x1="0" x2="1">
              <stop offset="0" stopColor={TOP} stopOpacity="0" />
              <stop offset="0.2" stopColor={TOP} />
              <stop offset="0.8" stopColor={BOTTOM} />
              <stop offset="1" stopColor={BOTTOM} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M 0 78 C 90 30, 170 30, 240 64 C 262 75, 272 84, 280 92" fill="none" stroke="url(#nf-thread)" strokeWidth="3" strokeLinecap="round" />
          <path d="M 322 30 C 330 38, 342 46, 360 54 C 430 86, 510 92, 600 44" fill="none" stroke="url(#nf-thread)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="280" cy="92" r="3.5" fill={TOP} />
          <circle cx="322" cy="30" r="3.5" fill={BOTTOM} />
        </svg>

        <Reveal y={10}>
          <svg viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`} className="mx-auto h-14 w-auto drop-shadow-[0_6px_18px_rgba(255,46,136,0.45)] sm:h-16" role="img" aria-label="ROGUE PINK">
            <defs>
              <linearGradient id="nf-pink" x1="0" y1={BOX.y} x2="0" y2={BOX.y + BOX.h} gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor={TOP} />
                <stop offset="1" stopColor={BOTTOM} />
              </linearGradient>
            </defs>
            <path d={OUTER} fill="url(#nf-pink)" />
            <path d={INNER} fill="url(#nf-pink)" />
          </svg>
        </Reveal>

        <Reveal delay={0.08} y={18}>
          {/* うしろ: 厚み(ずらした影を重ねる)。前: ピンクの面。2枚を重ねて 立体の文字にする */}
          <p aria-hidden="true" className="relative mt-6 select-none text-[min(34vw,10rem)] font-black leading-none tracking-tight">
            <span className="block" style={{ color: "hsl(334 62% 32%)", textShadow: DEPTH_SHADOW }}>
              404
            </span>
            <span
              className="absolute inset-0 block bg-gradient-to-b from-pink-soft via-pink-light to-pink bg-clip-text text-transparent"
              style={{ WebkitTextStroke: "1px rgba(255,209,232,0.4)" }}
            >
              404
            </span>
          </p>
        </Reveal>

        <Reveal delay={0.16}>
          <p className="mt-8 text-xs font-black tracking-[0.35em] text-pink sm:text-sm">PAGE NOT FOUND</p>
          <h1 className="mt-4 text-[min(6.4vw,2.25rem)] font-black leading-snug text-foreground">
            <span className="inline-block">お探しのページは、</span>
            <span className="inline-block">見つかりませんでした。</span>
          </h1>
          <p className="mx-auto mt-6 max-w-md text-sm leading-loose text-muted sm:text-base">
            <span className="inline-block">アドレスがまちがっているか、</span>
            <span className="inline-block">ページが移動・終了した</span>
            <span className="inline-block">のかもしれません。</span>
          </p>
        </Reveal>

        <Reveal delay={0.24} className="mt-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-pink px-8 py-4 text-base font-bold text-white shadow-[0_0_40px_rgba(255,46,136,0.45)] transition-transform hover:scale-105 focus-visible:scale-105 sm:text-lg"
          >
            トップへもどる
            <span aria-hidden="true">→</span>
          </Link>
        </Reveal>

        <Reveal delay={0.32} className="mt-16 w-full">
          <p className="text-xs font-black tracking-[0.3em] text-muted">または、こちらから</p>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {PLACES.map((place) => (
              <li key={place.href}>
                <Link
                  href={place.href}
                  className="group flex h-full items-center gap-2.5 rounded-2xl border border-border bg-background-elevated/60 px-3 py-3.5 text-left sm:gap-3 sm:px-4 sm:py-4 transition-colors hover:border-pink/60 hover:bg-background-elevated focus-visible:border-pink/60"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pink/10 text-pink-light sm:h-10 sm:w-10">
                    <BusinessIcon name={place.icon} className="h-6 w-6" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[9px] font-black tracking-[0.14em] text-pink sm:text-[10px] sm:tracking-[0.2em]">{place.en}</span>
                    <span className="block whitespace-nowrap text-sm font-bold text-foreground sm:text-base">{place.ja}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </main>
      <Footer />
    </>
  );
}
