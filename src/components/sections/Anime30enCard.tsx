"use client";

// 2026-12-07 ノブさん: アニメ「30円の先生」を ホームページの一番上のカードに。
// 「連載アニメ はじまります」「超短編アニメ(1話 3分〜10分くらい)」「テーマソングも聴けるように」
// 「4人とこはるちゃんとコロンの表紙の絵で、ほかのカードと並べて いい感じに」
// 同じ日に「主題歌は、表紙の絵にテロップを入れて、アニメの主題歌(オープニング)らしく。動画ではないけど、少しアニメーションも足して作りこんで」
// → 表紙を押す(または ▶)と、曲に合わせて 表紙がゆっくり寄っていき、歌詞が1行ずつ ぽんぽんと出る。
//    歌詞の時刻は src/lib/anime30en-lyrics.ts(歌の文字起こしと歌詞を照らして出したもの。手で直さない)。
// 絵は public/anime-30en/cover.jpg(AI で作ったアニメの表紙。人の手で文字は入れていない)。題名・帯・ひとことは文字として載せている。
// ここは私(書記)が足した文: 「『なんで?』から はじまる…」の説明と「第2話は制作中」(12-08 に第1話を公開して書きかえ)「絵・声・曲は AI といっしょに」。
//   歌詞は 画面では漢字まじり(歌のことばは同じ。書き方だけ見やすく)。
// 2026-12-09 ノブさん: 第2話を公開。「カードはそのままの位置で、新しい話が出たのを すごく表現して。ちょっと光る・ちょっと動く、何かしらのアクションを」
//   → 上の帯に光が流れる・NEW がはねる・カードのまわりの光が ゆっくり息をする・第2話の動画のふちを光が回る・
//     第2話が画面に入ったとき1回だけ紙ふぶき。第1話はその下に小さめに残す。「動きを減らす」設定では全部止まる。
// 曲は押したときだけ鳴る(勝手には鳴らない)。「動きを減らす」設定のときは、寄る動き・きらきら・ぽんぽんは止まり、歌詞だけ出る。

import YouTubeEmbed from "@/components/YouTubeEmbed";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Mochiy_Pop_One } from "next/font/google";
import { ANIME30EN_LYRICS as LYRICS } from "@/lib/anime30en-lyrics";
import { ANIME30EN_EPISODES, ANIME30EN_NEXT_COMING, anime30enChain } from "@/lib/anime30en-episodes";
import { NENMATSU } from "@/lib/anime30en-nenmatsu";
import { announcePlay } from "@/lib/mediaBus";

// 年末の表紙・年末の色にするか。年末の MV は別のカード(NenmatsuCard)にしたので、このカードは いつものまま(2026-12-26)
const NEN_KISEKAE = false as boolean;

// 話の一覧は src/lib/anime30en-episodes.ts(新しい話はそこに1行足す)
const EPISODES = ANIME30EN_EPISODES;
// 第2話のまわりで はじける紙ふぶき(形・色・飛ぶ向きは決め打ち)
const CONFETTI = Array.from({ length: 22 }, (_, i) => ({
  x: Math.round(Math.cos((i / 22) * Math.PI * 2) * (110 + ((i * 37) % 70))),
  y: Math.round(Math.sin((i / 22) * Math.PI * 2) * (90 + ((i * 53) % 80)) - 30),
  rot: (i * 67) % 360,
  color: ["var(--a30-p1)", "var(--a30-s1)", "#ffe066", "#7be0a8", "#ffffff"][i % 5],
  delay: (i % 6) * 0.04,
  round: i % 3 === 0,
}));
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
// 曲が流れているあいだ、下から ふわっと上がっていく光の粒
const MOTES = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37 + 5) % 96,
  size: 4 + ((i * 3) % 7),
  delay: -((i * 1.3) % 8),
  dur: 7 + ((i * 5) % 6),
  drift: ((i % 5) - 2) * 14,
}));

function mmss(s: number) {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}

// 歌詞を、歌いはじめの少し前(LEAD 秒)から出す。文字が ぽんぽんと出きるまでの時間をふくめて、耳に ちょうどよくなる
const LEAD = 0.3;

// いま出す歌詞の番号。-1 = つなぎ(出さない)、-3 = まえおき、-4 = おわり
function lineAt(t: number) {
  let k = -1;
  for (let i = 0; i < LYRICS.length; i++) {
    if (t >= LYRICS[i].t0 - LEAD) k = i;
    else break;
  }
  if (k < 0) return -3; // まえおき(最初の歌詞の前)
  const next = k + 1 < LYRICS.length ? LYRICS[k + 1].t0 - LEAD : Infinity;
  if (t > LYRICS[k].t1 + 0.7 && t < next) return k === LYRICS.length - 1 ? -4 : -1; // -4 = おわり
  return k;
}

const HIGHLIGHT = ["30", "先生", "ひかり坂", "24"];

function Telop({ text, id }: { text: string; id: number }) {
  let n = 0;
  return (
    <p
      key={id}
      className={`${pop.className} a30-telop mx-auto max-w-[92%] text-center leading-[1.35] text-white`}
      style={{
        fontSize: "clamp(21px, 6.4vw, 38px)",
        letterSpacing: "0.03em",
        textWrap: "balance",
      }}
    >
      {text.split(" ").map((w, wi) => {
        const hi = HIGHLIGHT.some((h) => w.includes(h));
        return (
          <span key={wi} className="inline-block whitespace-nowrap">
            {Array.from(w).map((c, ci) => (
              <span
                key={ci}
                className={`a30-ch ${hi ? "a30-hi" : ""}`}
                style={{ "--i": n++ } as CSSProperties}
              >
                {c}
              </span>
            ))}
            {" "}
          </span>
        );
      })}
    </p>
  );
}

/** 年末の表紙: 6人とコロンの大みそかの絵。押すと「主題歌 大みそか版」の動画(絵が曲に合わせて動く)が流れる */
function NenmatsuTop() {
  return (
    <div className="relative">
      {NENMATSU.VIDEO ? (
        <YouTubeEmbed id={NENMATSU.VIDEO} vertical poster={NENMATSU.POSTER} label="主題歌 大みそか版を聴く" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={NENMATSU.POSTER} alt="大みそかの夜、ちょうちんの道に冬服で集まった6人とコロン" width={1080} height={1920} className="block h-auto w-full" />
      )}
    </div>
  );
}

export default function Anime30enCard() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const reduceRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState(0);
  const [total, setTotal] = useState(SONG_SECONDS);
  const [line, setLine] = useState(-2); // -2 = まだ一度も流していない
  const ep2Ref = useRef<HTMLDivElement>(null);
  // どの話から流しはじめるか(最初は いちばん新しい話)と、いま流れている話。押したら そこから最新話まで止まらずに流れる
  const [startIdx, setStartIdx] = useState(EPISODES.length - 1);
  const [epIdx, setEpIdx] = useState(EPISODES.length - 1);
  const [autoPlay, setAutoPlay] = useState(false);
  const [restart, setRestart] = useState(0);
  const chain = anime30enChain(startIdx);
  const ep = EPISODES[epIdx];
  const isNew = epIdx === EPISODES.length - 1;
  const playFrom = (i: number) => {
    announcePlay(`yt-${anime30enChain(i)[0]}`); // 主題歌などが鳴っていたら止める
    setAutoPlay(true);
    setStartIdx(i);
    setEpIdx(i);
    setRestart((n) => n + 1);
    ep2Ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const [burst, setBurst] = useState(false); // 第2話が画面に入ったら1回だけ紙ふぶき
  useEffect(() => {
    const el = ep2Ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setBurst(true);
          io.disconnect();
        }
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const lineRef = useRef(-2);

  useEffect(() => {
    reduceRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const a = audioRef.current;
    return () => {
      a?.pause();
    };
  }, []);

  // 流れているあいだ、表紙をゆっくり寄せ、歌詞を切りかえる(1秒に何十回も動く所は React を通さない)
  const paint = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    const t = a.currentTime;
    const dur = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : SONG_SECONDS;
    const p = Math.min(1, t / dur);
    if (zoomRef.current && !reduceRef.current) {
      zoomRef.current.style.transform = `scale(${1 + 0.13 * p}) translateY(${-2.5 * p}%)`;
    }
    if (barRef.current) barRef.current.style.width = `${p * 100}%`;
    const k = lineAt(t);
    if (k !== lineRef.current) {
      lineRef.current = k;
      setLine(k);
    }
  }, []);

  useEffect(() => {
    if (!playing) return;
    let id = 0;
    const loop = () => {
      paint();
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [playing, paint]);

  function toggle() {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      void a.play().catch(() => setPlaying(false));
    } else {
      a.pause();
    }
  }

  const started = line !== -2;
  const phase = !started ? "none" : line >= 0 ? "line" : line === -3 ? "intro" : line === -4 ? "outro" : "gap";

  return (
    <div className={`a30-iro relative ${NEN_KISEKAE ? "a30-nen" : ""}`}>
      {/* うしろで ほんのり光る 朝の空の色 */}
      <div
        aria-hidden
        className="a30-breathe pointer-events-none absolute -inset-3 -z-10 rounded-[34px] shadow-[-10px_-10px_46px_6px_var(--a30-g1),10px_10px_46px_6px_var(--a30-g2)]"
      />

      <article className={`${NEN_KISEKAE ? "a30-nen" : ""} anime30-card relative overflow-hidden rounded-[26px] bg-[var(--a30-bg1)] text-[var(--a30-ink)] shadow-[0_0_0_3px_#ffffff,0_0_0_6px_var(--a30-ring),0_30px_80px_-28px_var(--a30-glow)]`}>
        {/* 上の帯 */}
        <div className="a30-band relative flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap bg-gradient-to-r from-[var(--a30-b1)] via-[var(--a30-b2)] to-[var(--a30-b1)] px-3 py-2.5 text-center text-[11px] font-black tracking-[0.1em] text-white min-[360px]:text-xs min-[360px]:tracking-[0.16em] sm:text-sm sm:tracking-[0.22em]">
          <span className="a30-newbadge rounded-full bg-[#ffe066] px-2 py-0.5 text-[10px] tracking-[0.2em] text-[#7a4a00] sm:text-xs">
            NEW
          </span>
          第{EPISODES[EPISODES.length - 1].no}話 配信スタート!
        </div>

        {NEN_KISEKAE ? (
          <NenmatsuTop />
        ) : (
        /* 表紙(押すと主題歌が流れて、オープニングのように動く) */
        <div className="relative overflow-hidden bg-[#9fd2f7]">
          <div ref={zoomRef} className="a30-zoom origin-[50%_62%] will-change-transform">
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
          </div>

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
                WebkitTextStroke: "0.06em var(--a30-p3)",
                paintOrder: "stroke fill",
                textShadow: "0 5px 0 rgba(224,32,122,0.55), 0 10px 28px rgba(40,90,170,0.45)",
              }}
            >
              30円の先生
            </h3>
          </div>

          {/* きらきらと、曲のあいだだけ上がっていく光の粒 */}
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
            {playing &&
              MOTES.map((m, i) => (
                <span
                  key={`m${i}`}
                  className="a30-mote absolute bottom-[-12px] rounded-full bg-white"
                  style={
                    {
                      left: `${m.left}%`,
                      width: m.size,
                      height: m.size,
                      animationDelay: `${m.delay}s`,
                      animationDuration: `${m.dur}s`,
                      "--drift": `${m.drift}px`,
                    } as CSSProperties
                  }
                />
              ))}
          </div>

          {/* 下をすこし暗く(歌詞が読めるように) */}
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-[#1d2a63]/70 via-[#1d2a63]/25 to-transparent transition-opacity duration-500 ${started && playing ? "opacity-100" : "opacity-0"}`}
          />

          {/* 表紙をさわると 再生・一時停止 */}
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "主題歌を止める" : "主題歌を再生する"}
            className="absolute inset-0 h-full w-full cursor-pointer"
          />

          {/* 歌詞のテロップ(オープニングのように、1行ずつ ぽんぽんと) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-[5%] flex min-h-[4.5rem] flex-col items-center justify-end px-3 text-center">
            {playing && phase === "line" && line >= 0 && <Telop id={line} text={LYRICS[line].text} />}
            {playing && phase === "intro" && (
              <p className={`${pop.className} a30-fade text-[clamp(14px,4vw,22px)] tracking-[0.18em] text-white [text-shadow:0_2px_8px_rgba(30,40,100,0.8)]`}>
                ♪ 主題歌「30円の先生」
              </p>
            )}
            {playing && phase === "outro" && (
              <p className={`${pop.className} a30-fade text-[clamp(14px,4.2vw,24px)] tracking-[0.14em] text-white [text-shadow:0_2px_8px_rgba(30,40,100,0.8)]`}>
                連載アニメ はじまります
              </p>
            )}
            {!playing && (
              <span className="pointer-events-none inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[var(--a30-p1)] to-[var(--a30-p3)] px-5 py-3 text-sm font-black text-white shadow-[0_0_0_3px_#fff,0_10px_26px_-8px_rgba(224,32,122,0.8)] sm:text-base">
                <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5 fill-white" aria-hidden>
                  <path d="M8 5v14l11-7z" />
                </svg>
                {started ? "つづきを聴く" : "主題歌を聴く"}
              </span>
            )}
          </div>

          {/* 進み具合(表紙の いちばん下) */}
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1.5 bg-white/30">
            <div ref={barRef} className="h-full w-0 bg-gradient-to-r from-[var(--a30-s1)] to-[var(--a30-p1)]" />
          </div>
        </div>
        )}

        {/* 中身 */}
        <div className="bg-[linear-gradient(180deg,var(--a30-bg1)_0%,var(--a30-bg2)_100%)] px-5 pb-8 pt-6 sm:px-10">
          {/* 2026-12-09 話のプレーヤー。いちばん新しい話を最初に出し、下の一覧から ほかの話も選べる。
              どの話を押しても、そこから最新話まで YouTube の中で止まらずに続けて流れる(途中の話はエンディングなしの版)。
              新しい話を出したら src/lib/anime30en-episodes.ts を直すだけ */}
          <div ref={ep2Ref} className="relative mb-8 scroll-mt-24">
            <p className="text-center">
              {isNew ? (
                <span className="a30-newpill relative inline-block overflow-hidden rounded-full bg-gradient-to-r from-[var(--a30-p1)] via-[var(--a30-p2)] to-[var(--a30-p3)] px-4 py-1.5 text-xs font-black tracking-[0.2em] text-white shadow-[0_6px_16px_-6px_rgba(224,32,122,0.8)]">
                  NEW ▶ 第{ep.no}話 配信スタート
                </span>
              ) : (
                <span className="inline-block rounded-full border border-[var(--a30-p2)]/60 bg-[var(--a30-chip)] px-3 py-1 text-[11px] font-black tracking-[0.2em] text-[var(--a30-p4)]">
                  ▶ 第{ep.no}話 配信中
                </span>
              )}
            </p>
            <h4 className={`${pop.className} mt-3 text-center text-[clamp(20px,5.8vw,30px)] leading-snug text-[var(--a30-ink)]`}>
              <span className="inline-block">第{ep.no}話</span>
              {/* 題名は空白の所でだけ折る(「前編」が途中で折れないように 2026-12-25) */}
              <span className="inline-block">
                {`「${ep.title}」`.split(" ").map((w, i) => (
                  <span key={i} className="inline-block whitespace-nowrap">
                    {i > 0 ? "\u00a0" : ""}
                    {w}
                  </span>
                ))}
              </span>
            </h4>
            {ep.catch && (
              <p className="mt-1 text-center text-[13px] font-bold text-[var(--a30-sub)]">
                {ep.catch.map((c, i) => (
                  <span key={i} className="inline-block">
                    {c}
                    {i < ep.catch!.length - 1 ? " " : ""}
                  </span>
                ))}
              </p>
            )}
            <div className="relative mx-auto mt-4 w-full max-w-[300px]">
              {/* 新しい話のときだけ、動画のふちが 色をかえながら光る */}
              <div className={isNew ? "a30-ep2 relative" : "relative"}>
                <YouTubeEmbed
                  id={chain[0]}
                  playlist={chain.slice(1)}
                  onIndex={(k) => setEpIdx(Math.min(EPISODES.length - 1, startIdx + k))}
                  vertical
                  poster={EPISODES[startIdx].poster}
                  label={`第${EPISODES[startIdx].no}話から`}
                  autoPlay={autoPlay}
                  restartKey={restart}
                />
              </div>
              {isNew && (
                <>
                  {/* 角の NEW のリボン */}
                  <span
                    aria-hidden
                    className={`${pop.className} a30-ribbon pointer-events-none absolute -right-3 -top-3 z-10 rounded-full bg-[#ffe066] px-3 py-1.5 text-sm text-[#8a1626] shadow-[0_0_0_3px_#fff,0_6px_14px_-4px_rgba(0,0,0,0.35)]`}
                  >
                    NEW!
                  </span>
                  {/* まわりの きらきら */}
                  {[
                    { l: "-8%", t: "12%", s: 18, d: 0 },
                    { l: "100%", t: "30%", s: 14, d: -1.2 },
                    { l: "-6%", t: "70%", s: 12, d: -2.1 },
                    { l: "98%", t: "82%", s: 20, d: -0.6 },
                  ].map((k, i) => (
                    <svg
                      key={i}
                      aria-hidden
                      viewBox="0 0 24 24"
                      className="a30-twinkle pointer-events-none absolute fill-[#ffcf3f]"
                      style={{ left: k.l, top: k.t, width: k.s, height: k.s, animationDelay: `${k.d}s` } as CSSProperties}
                    >
                      <path d="M12 0c.6 5.4 2.6 9.2 12 12-9.4 2.8-11.4 6.6-12 12-.6-5.4-2.6-9.2-12-12 9.4-2.8 11.4-6.6 12-12z" />
                    </svg>
                  ))}
                </>
              )}
              {/* 画面に入ったとき1回だけの紙ふぶき */}
              {burst && (
                <div aria-hidden className="pointer-events-none absolute left-1/2 top-[38%] z-20">
                  {CONFETTI.map((c, i) => (
                    <span
                      key={i}
                      className="a30-confetti absolute block"
                      style={
                        {
                          width: c.round ? 9 : 7,
                          height: c.round ? 9 : 13,
                          borderRadius: c.round ? 999 : 2,
                          background: c.color,
                          "--x": `${c.x}px`,
                          "--y": `${c.y}px`,
                          "--r": `${c.rot}deg`,
                          animationDelay: `${c.delay}s`,
                        } as CSSProperties
                      }
                    />
                  ))}
                </div>
              )}
            </div>

            {/* 続けて流れることの ひとこと */}
            <p className="mt-4 text-center text-xs font-bold leading-relaxed text-[var(--a30-sub)]">
              {startIdx < EPISODES.length - 1 ? (
                <>
                  <span className="inline-block">第{EPISODES[startIdx].no}話から 第{EPISODES[EPISODES.length - 1].no}話まで、</span>
                  <span className="inline-block">止まらずに続けて流れます</span>
                </>
              ) : (
                <span className="inline-block">いちばん新しい話です</span>
              )}
            </p>
            <p className="mt-2 text-center text-xs font-bold tracking-[0.1em] text-[var(--a30-s2)]">
              <span className="inline-block">第{ANIME30EN_NEXT_COMING.no}話「{ANIME30EN_NEXT_COMING.title}」は、</span>
              <span className="inline-block">ただいま制作中です。</span>
            </p>

            {/* 話の一覧(押すと上のプレーヤーで見られる) */}
            <div className="mt-6 border-t border-[var(--a30-p2)]/25 pt-5">
              <p className="text-center text-[11px] font-black tracking-[0.25em] text-[var(--a30-p4)]">EPISODES ・ 話の一覧</p>
              <p className="mt-1 text-center text-[11px] text-[var(--a30-sub)]">押すと、その話から続けて流れます</p>
              {/* 4つのときは 2つずつ並べる。3つ+1つ だと半端に見えるため(2026-12-25) */}
              <ol className={`mt-3 flex flex-wrap justify-center gap-3 ${EPISODES.length === 4 ? "mx-auto max-w-[270px]" : ""}`}>
                {EPISODES.map((e, i) => {
                  const cur = i === epIdx;
                  return (
                    <li key={e.id} className="w-[30%] min-w-[92px] max-w-[120px]">
                      <button
                        type="button"
                        onClick={() => playFrom(i)}
                        aria-current={cur ? "true" : undefined}
                        aria-label={`第${e.no}話「${e.title}」から続けて見る`}
                        className={`group relative block w-full cursor-pointer overflow-hidden rounded-xl text-left transition ${cur ? "ring-[3px] ring-[var(--a30-p1)]" : "ring-1 ring-[var(--a30-s3)] hover:ring-2 hover:ring-[var(--a30-p2)]"}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={e.poster} alt="" loading="lazy" className="block aspect-[9/16] w-full object-cover" />
                        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1d2a63]/85 to-transparent px-1.5 pb-1.5 pt-6 text-center text-[11px] font-black leading-tight text-white">
                          第{e.no}話
                          <span className="mt-0.5 block text-[10px] font-bold text-[#ffe066]">{cur ? "▶ いまここ" : "▶ ここから見る"}</span>
                        </span>
                        {i === EPISODES.length - 1 && (
                          <span className="absolute right-1 top-1 rounded-full bg-[#ffe066] px-1.5 py-0.5 text-[9px] font-black text-[#8a1626]">NEW</span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ol>
              {startIdx !== 0 && (
                <p className="mt-3 text-center">
                  <button type="button" onClick={() => playFrom(0)} className="cursor-pointer text-xs font-bold text-[var(--a30-s2)] underline underline-offset-4">
                    <span className="inline-block">はじめて見る方は 第1話から</span>
                    <span className="inline-block">(続けて流れます)</span>
                  </button>
                </p>
              )}
            </div>
          </div>

          <ul className="flex flex-wrap justify-center gap-2">
            {["連載アニメ", "1話 3分〜10分くらい", "主題歌つき"].map((p) => (
              <li
                key={p}
                className="rounded-full border border-[var(--a30-p2)]/60 bg-[var(--a30-chip)] px-3 py-1 text-xs font-bold text-[var(--a30-p4)]"
              >
                {p}
              </li>
            ))}
          </ul>

          <p className="mt-5 text-center text-[15px] font-bold leading-loose text-[var(--a30-ink)]">
            <span className="inline-block">「なんで?」から はじまる、</span>
            <span className="inline-block">小学生と AI の相棒の物語。</span>
            <br />
            <span className="inline-block">答えをくれるのは AI じゃない。</span>
            <span className="inline-block">決めるのは、いつも自分たち。</span>
          </p>

          {/* 主題歌のプレーヤー(上の表紙と同じ曲・同じ再生) */}
          <div className="mx-auto mt-6 max-w-md">
            <div className="rounded-2xl border border-[var(--a30-s3)]/70 bg-[var(--a30-chip)] p-4 shadow-[0_6px_24px_-12px_rgba(60,120,200,0.45)]">
              <p className="text-[11px] font-bold tracking-[0.25em] text-[var(--a30-s2)]">{NEN_KISEKAE ? "いつもの主題歌" : "THEME SONG ・ 主題歌"}</p>
              <div className="mt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggle}
                  aria-label={playing ? "主題歌を止める" : "主題歌を再生する"}
                  className="flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gradient-to-b from-[var(--a30-p1)] to-[var(--a30-p3)] text-white shadow-[0_0_0_3px_#fff,0_8px_20px_-6px_rgba(224,32,122,0.7)] transition-transform hover:scale-105 focus-visible:scale-105 active:scale-95 motion-reduce:transition-none"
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
                  <p className="truncate text-base font-black text-[var(--a30-ink)]">30円の先生</p>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(1, Math.floor(total))}
                    step={1}
                    value={Math.min(Math.floor(now), Math.floor(total))}
                    onChange={(e) => {
                      const a = audioRef.current;
                      if (a) a.currentTime = Number(e.target.value);
                      setNow(Number(e.target.value));
                      paint();
                    }}
                    aria-label="主題歌の再生位置"
                    className="mt-1 block h-5 w-full cursor-pointer accent-[var(--a30-p3)]"
                  />
                  <p className="flex justify-between text-[11px] tabular-nums text-[var(--a30-sub)]">
                    <span>{mmss(now)}</span>
                    <span>{mmss(total)}</span>
                  </p>
                </div>
              </div>
            </div>
            <audio
              ref={audioRef}
              src={SONG}
              preload="none"
              onPlay={() => {
                setPlaying(true);
                const k = lineAt(audioRef.current?.currentTime ?? 0);
                lineRef.current = k;
                setLine(k);
              }}
              onPause={() => setPlaying(false)}
              onEnded={() => {
                setPlaying(false);
                setNow(0);
                lineRef.current = -2;
                setLine(-2);
                if (zoomRef.current) zoomRef.current.style.transform = "";
                if (barRef.current) barRef.current.style.width = "0%";
              }}
              onTimeUpdate={(e) => {
                setNow(e.currentTarget.currentTime);
                if (!playing) paint();
              }}
              onLoadedMetadata={(e) => {
                const d = e.currentTarget.duration;
                if (Number.isFinite(d) && d > 0) setTotal(d);
              }}
            />
          </div>

          <p className="mt-5 text-center text-[11px] leading-relaxed tracking-[0.1em] text-[var(--a30-sub)]">
            ROGUE PINK
            <br />
            <span className="inline-block">絵・声・曲は</span> <span className="inline-block">AI といっしょに作っています</span>
          </p>
        </div>
      </article>

      <style>{`
        .a30-iro { --a30-p1:#ff5aa5; --a30-p2:#ff7ab8; --a30-p3:#e0207a; --a30-p4:#c2185b; --a30-s1:#5db7ff; --a30-s2:#4a8fe0; --a30-s3:#9fd0ff;
          --a30-ink:#26304f; --a30-sub:#5b6a8c; --a30-bg1:#fff9fc; --a30-bg2:#eaf5ff; --a30-chip:#ffffff; --a30-b1:#5db7ff; --a30-b2:#ff7ab8;
          --a30-ring:rgba(120,190,255,0.85); --a30-glow:rgba(255,120,180,0.7); --a30-g1:rgba(125,200,255,0.45); --a30-g2:rgba(255,140,190,0.4); }
        /* 年末: 夜空の紺・金の明かり・ちょうちんの赤 */
        .a30-iro.a30-nen { --a30-p1:#d8434a; --a30-p2:#e8b04a; --a30-p3:#a81f2c; --a30-p4:#ffd986; --a30-s1:#e8b04a; --a30-s2:#ffd986; --a30-s3:#b98a3a;
          --a30-ink:#fff4dc; --a30-sub:#c9c3dc; --a30-bg1:#151c47; --a30-bg2:#2a1636; --a30-chip:rgba(255,236,196,0.08); --a30-b1:#101845; --a30-b2:#a81f2c;
          --a30-ring:#e8b04a; --a30-glow:rgba(8,12,40,0.9); --a30-g1:rgba(255,196,92,0.35); --a30-g2:rgba(200,50,50,0.3); }
        .a30-twinkle { animation: a30-tw 3.2s ease-in-out infinite; }
        @keyframes a30-tw {
          0%, 100% { opacity: 0.1; transform: scale(0.6) rotate(0deg); }
          50% { opacity: 0.95; transform: scale(1.1) rotate(20deg); }
        }
        .a30-mote { opacity: 0; animation-name: a30-up; animation-timing-function: ease-in; animation-iteration-count: infinite; }
        @keyframes a30-up {
          0% { opacity: 0; transform: translate3d(0, 0, 0); }
          15% { opacity: 0.85; }
          100% { opacity: 0; transform: translate3d(var(--drift), -760px, 0); }
        }
        .a30-telop { filter: drop-shadow(0 3px 0 rgba(20, 30, 100, 0.55)) drop-shadow(0 0 14px rgba(255, 255, 255, 0.35)); }
        .a30-ch {
          display: inline-block;
          -webkit-text-stroke: 0.2em var(--a30-p3);
          paint-order: stroke fill;
          animation: a30-pop 0.4s cubic-bezier(0.2, 1.5, 0.4, 1) both;
          animation-delay: calc(var(--i) * 14ms);
        }
        .a30-hi { color: #ffe066; -webkit-text-stroke-color: var(--a30-p4); }
        @keyframes a30-pop {
          0% { opacity: 0; transform: translateY(18px) scale(0.5) rotate(-8deg); }
          60% { opacity: 1; transform: translateY(-3px) scale(1.12) rotate(2deg); }
          100% { opacity: 1; transform: none; }
        }
        .a30-fade { animation: a30-in 0.8s ease both; }
        /* 新しい話が出た合図 */
        .a30-breathe { animation: a30-br 3.6s ease-in-out infinite; }
        @keyframes a30-br { 0%, 100% { opacity: 0.65; transform: scale(0.99); } 50% { opacity: 1; transform: scale(1.02); } }
        .a30-band::after, .a30-newpill::after {
          content: ""; position: absolute; top: 0; bottom: 0; width: 40%; left: -60%;
          background: linear-gradient(100deg, transparent, rgba(255,255,255,0.75), transparent);
          animation: a30-shine 3.2s ease-in-out infinite;
        }
        .a30-newpill::after { animation-delay: 1.1s; }
        @keyframes a30-shine { 0% { left: -60%; } 55%, 100% { left: 130%; } }
        .a30-newbadge, .a30-ribbon { display: inline-block; animation: a30-hop 2.4s ease-in-out infinite; }
        .a30-ribbon { animation-name: a30-hop-r; }
        @keyframes a30-hop { 0%, 70%, 100% { transform: translateY(0) scale(1); } 80% { transform: translateY(-3px) scale(1.12); } 90% { transform: translateY(0) scale(0.97); } }
        @keyframes a30-hop-r { 0%, 70%, 100% { transform: rotate(12deg) scale(1); } 80% { transform: rotate(4deg) scale(1.18); } 90% { transform: rotate(14deg) scale(0.96); } }
        .a30-ep2 .rounded-xl.border { animation: a30-glow 3s linear infinite; }
        @keyframes a30-glow {
          0%, 100% { box-shadow: 0 0 0 3px var(--a30-p1), 0 0 22px 4px rgba(255, 90, 165, 0.6); }
          25% { box-shadow: 0 0 0 3px #ffcf3f, 0 0 22px 4px rgba(255, 207, 63, 0.6); }
          50% { box-shadow: 0 0 0 3px var(--a30-s1), 0 0 22px 4px rgba(93, 183, 255, 0.6); }
          75% { box-shadow: 0 0 0 3px #7be0a8, 0 0 22px 4px rgba(123, 224, 168, 0.6); }
        }
        .a30-confetti { opacity: 0; animation: a30-pop2 1.5s cubic-bezier(0.15, 0.7, 0.3, 1) both; }
        @keyframes a30-pop2 {
          0% { opacity: 1; transform: translate(0, 0) rotate(0deg) scale(0.4); }
          70% { opacity: 1; }
          100% { opacity: 0; transform: translate(var(--x), calc(var(--y) + 60px)) rotate(var(--r)) scale(1); }
        }
        @keyframes a30-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) {
          .a30-twinkle { animation: none; opacity: 0.55; }
          .a30-mote { display: none; }
          .a30-ch, .a30-fade { animation: none; }
          .a30-zoom { transform: none !important; }
          .a30-breathe, .a30-newbadge, .a30-ribbon { animation: none; }
          .a30-ep2 .rounded-xl.border { animation: none; box-shadow: 0 0 0 3px var(--a30-p1); }
          .a30-band::after, .a30-newpill::after, .a30-confetti { display: none; }
        }
      `}</style>
    </div>
  );
}
