"use client";

// 2026-12-07 ノブさん: アニメ「30円の先生」を ホームページの一番上のカードに。
// 「連載アニメ はじまります」「超短編アニメ(1話 3分〜10分くらい)」「テーマソングも聴けるように」
// 「4人とこはるちゃんとコロンの5人+1の表紙の絵で、ほかのカードと並べて いい感じに」
// 絵は public/anime-30en/cover.jpg(AI で作ったアニメの表紙。人の手で文字は入れていない)。
// 題名・帯・ひとことは文字として載せている(読み上げ・検索にも効く)。
// ここは私(書記)が足した文: 「『なんで?』から はじまる…」の説明と「第1話は制作中」「絵・声・曲は AI といっしょに」。
// 曲は押したときだけ鳴る(勝手には鳴らない)。動くのは 表紙のきらきらだけ(「動きを減らす」設定では止まる)。

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Mochiy_Pop_One } from "next/font/google";

const pop = Mochiy_Pop_One({ weight: "400", subsets: ["latin"], display: "swap", preload: false });

const COVER = "/anime-30en/cover.jpg";
const SONG = "/anime-30en/shudaika.mp3";
const SONG_SECONDS = 130; // 2分10秒(読みこむ前の表示用)

// 表紙の上で光る星(場所・大きさ・間は決め打ち。毎回同じ形)
const STARS = Array.from({ length: 9 }, (_, i) => ({
  left: (i * 41 + 9) % 92,
  top: (i * 23 + 6) % 58,
  size: 9 + ((i * 5) % 10),
  delay: -((i * 0.9) % 4),
}));

function mmss(s: number) {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}

function ThemeSong() {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState(0);
  const [total, setTotal] = useState(SONG_SECONDS);

  useEffect(() => {
    const a = ref.current;
    return () => {
      a?.pause();
    };
  }, []);

  function toggle() {
    const a = ref.current;
    if (!a) return;
    if (a.paused) {
      void a.play().catch(() => setPlaying(false));
    } else {
      a.pause();
    }
  }

  return (
    <div className="rounded-2xl border border-[#9fd0ff]/70 bg-white/80 p-4 shadow-[0_6px_24px_-12px_rgba(60,120,200,0.45)] backdrop-blur-sm">
      <p className="text-[11px] font-bold tracking-[0.25em] text-[#4a8fe0]">THEME SONG ・ 主題歌</p>
      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "主題歌を止める" : "主題歌を再生する"}
          className="flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gradient-to-b from-[#ff5aa5] to-[#e0207a] text-white shadow-[0_0_0_3px_#fff,0_8px_20px_-6px_rgba(224,32,122,0.7)] transition-transform hover:scale-105 focus-visible:scale-105 active:scale-95 motion-reduce:transition-none"
        >
          {playing ? (
            <svg viewBox="0 0 24 24" className="h-6 w-6 fill-white" aria-hidden>
              <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="ml-0.5 h-6 w-6 fill-white" aria-hidden>
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-black text-[#26304f]">30円の先生</p>
          <input
            type="range"
            min={0}
            max={Math.max(1, Math.floor(total))}
            step={1}
            value={Math.min(Math.floor(now), Math.floor(total))}
            onChange={(e) => {
              const a = ref.current;
              if (a) a.currentTime = Number(e.target.value);
              setNow(Number(e.target.value));
            }}
            aria-label="主題歌の再生位置"
            className="mt-1 block h-5 w-full cursor-pointer accent-[#e0207a]"
          />
          <p className="flex justify-between text-[11px] tabular-nums text-[#5b6a8c]">
            <span>{mmss(now)}</span>
            <span>{mmss(total)}</span>
          </p>
        </div>
      </div>
      <audio
        ref={ref}
        src={SONG}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setNow(0);
        }}
        onTimeUpdate={(e) => setNow(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setTotal(d);
        }}
      />
    </div>
  );
}

export default function Anime30enCard() {
  return (
    <div className="relative">
      {/* うしろで ほんのり光る 朝の空の色 */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-3 -z-10 rounded-[34px] bg-[radial-gradient(60%_60%_at_25%_25%,rgba(125,200,255,0.55),transparent_70%),radial-gradient(60%_60%_at_80%_80%,rgba(255,140,190,0.5),transparent_70%)] blur-2xl"
      />

      <article className="anime30-card relative overflow-hidden rounded-[26px] bg-[#fff9fc] text-[#26304f] shadow-[0_0_0_3px_#ffffff,0_0_0_6px_rgba(120,190,255,0.85),0_30px_80px_-28px_rgba(255,120,180,0.7)]">
        {/* 上の帯 */}
        <div className="flex items-center justify-center gap-2 whitespace-nowrap bg-gradient-to-r from-[#5db7ff] via-[#ff7ab8] to-[#5db7ff] px-3 py-2.5 text-center text-[11px] font-black tracking-[0.1em] text-white min-[360px]:text-xs min-[360px]:tracking-[0.16em] sm:text-sm sm:tracking-[0.22em]">
          <span className="rounded-full bg-[#ffe066] px-2 py-0.5 text-[10px] tracking-[0.2em] text-[#7a4a00] sm:text-xs">
            NEW
          </span>
          連載アニメ はじまります
        </div>

        {/* 表紙 */}
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={COVER}
            alt="アニメ「30円の先生」の表紙。ひかり坂の港町で、嵐くん・颯太くん・陽菜ちゃん・鈴ちゃん・こはるちゃんが集まり、AI のコロンが光りながらそばに浮かんでいる"
            width={1400}
            height={2015}
            className="block h-auto w-full"
            loading="eager"
            decoding="async"
          />
          {/* 空の部分に題名 */}
          <div className="pointer-events-none absolute inset-x-0 top-[5%] px-4 text-center">
            <p className="text-[11px] font-black tracking-[0.3em] text-white [text-shadow:0_1px_6px_rgba(40,90,170,0.7)] sm:text-sm">
              超短編アニメ
            </p>
            <h3
              className={`${pop.className} mt-1 whitespace-nowrap leading-none text-white`}
              style={{
                fontSize: "clamp(38px, 12vw, 80px)",
                letterSpacing: "0.04em",
                WebkitTextStroke: "0.06em #e0207a",
                paintOrder: "stroke fill",
                textShadow: "0 5px 0 rgba(224,32,122,0.55), 0 10px 28px rgba(40,90,170,0.45)",
              }}
            >
              30円の先生
            </h3>
          </div>
          {/* きらきら */}
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            {STARS.map((s, i) => (
              <svg
                key={i}
                viewBox="0 0 24 24"
                className="a30-twinkle absolute fill-white"
                style={
                  { left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` } as CSSProperties
                }
              >
                <path d="M12 0c.6 5.4 2.6 9.2 12 12-9.4 2.8-11.4 6.6-12 12-.6-5.4-2.6-9.2-12-12 9.4-2.8 11.4-6.6 12-12z" />
              </svg>
            ))}
          </div>
        </div>

        {/* 中身 */}
        <div className="bg-[linear-gradient(180deg,#fff9fc_0%,#eaf5ff_100%)] px-5 pb-8 pt-6 sm:px-10">
          <ul className="flex flex-wrap justify-center gap-2">
            {["連載アニメ", "1話 3分〜10分くらい", "主題歌つき"].map((p) => (
              <li
                key={p}
                className="rounded-full border border-[#ff7ab8]/60 bg-white px-3 py-1 text-xs font-bold text-[#c2185b]"
              >
                {p}
              </li>
            ))}
          </ul>

          <p className="mt-5 text-center text-[15px] font-bold leading-loose text-[#26304f]">
            <span className="inline-block">「なんで?」から はじまる、</span>
            <span className="inline-block">小学生と AI の相棒の物語。</span>
            <br />
            <span className="inline-block">答えをくれるのは AI じゃない。</span>
            <span className="inline-block">決めるのは、いつも自分たち。</span>
          </p>

          <div className="mx-auto mt-6 max-w-md">
            <ThemeSong />
          </div>

          <p className="mt-5 text-center text-xs font-bold tracking-[0.12em] text-[#4a8fe0]">
            第1話は、ただいま制作中です。
          </p>
          <p className="mt-3 text-center text-[11px] leading-relaxed tracking-[0.1em] text-[#6b7694]">
            ROGUE PINK
            <br />
            絵・声・曲は AI といっしょに作っています
          </p>
        </div>
      </article>

      <style>{`
        .a30-twinkle { animation: a30-tw 3.2s ease-in-out infinite; }
        @keyframes a30-tw {
          0%, 100% { opacity: 0.1; transform: scale(0.6) rotate(0deg); }
          50% { opacity: 0.95; transform: scale(1.1) rotate(20deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .a30-twinkle { animation: none; opacity: 0.55; }
        }
      `}</style>
    </div>
  );
}
