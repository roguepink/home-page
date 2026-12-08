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
// 曲は押したときだけ鳴る(勝手には鳴らない)。「動きを減らす」設定のときは、寄る動き・きらきら・ぽんぽんは止まり、歌詞だけ出る。

import YouTubeEmbed from "@/components/YouTubeEmbed";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Mochiy_Pop_One } from "next/font/google";
import { ANIME30EN_LYRICS as LYRICS } from "@/lib/anime30en-lyrics";

const EP01_ID = "LkjTL06M8OE"; // 第1話(YouTube・ROGUE PINK・2026-12-08 公開)
const EP01_POSTER = "/anime-30en/ep01_poster.jpg";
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

export default function Anime30enCard() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const reduceRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState(0);
  const [total, setTotal] = useState(SONG_SECONDS);
  const [line, setLine] = useState(-2); // -2 = まだ一度も流していない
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
          第1話 スタートしました!
        </div>

        {/* 表紙(押すと主題歌が流れて、オープニングのように動く) */}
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
                WebkitTextStroke: "0.06em #e0207a",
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
              <span className="pointer-events-none inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#ff5aa5] to-[#e0207a] px-5 py-3 text-sm font-black text-white shadow-[0_0_0_3px_#fff,0_10px_26px_-8px_rgba(224,32,122,0.8)] sm:text-base">
                <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5 fill-white" aria-hidden>
                  <path d="M8 5v14l11-7z" />
                </svg>
                {started ? "つづきを聴く" : "主題歌を聴く"}
              </span>
            )}
          </div>

          {/* 進み具合(表紙の いちばん下) */}
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1.5 bg-white/30">
            <div ref={barRef} className="h-full w-0 bg-gradient-to-r from-[#5db7ff] to-[#ff5aa5]" />
          </div>
        </div>

        {/* 中身 */}
        <div className="bg-[linear-gradient(180deg,#fff9fc_0%,#eaf5ff_100%)] px-5 pb-8 pt-6 sm:px-10">
          {/* 2026-12-08 ノブさん: 第1話を YouTube に公開。「1話目スタートしました」の形で。その場で全画面にできるように */}
          <div className="mb-7">
            <p className="text-center">
              <span className="inline-block rounded-full bg-gradient-to-r from-[#ff5aa5] to-[#e0207a] px-3 py-1 text-[11px] font-black tracking-[0.2em] text-white shadow-[0_6px_16px_-6px_rgba(224,32,122,0.8)]">
                ▶ 第1話 配信中
              </span>
            </p>
            <h4 className={`${pop.className} mt-3 text-center text-[clamp(18px,5.2vw,26px)] leading-snug text-[#26304f]`}>
              <span className="inline-block">第1話「お手伝いするから、</span>
              <span className="inline-block">30円ちょうだい」</span>
            </h4>
            <div className="mx-auto mt-4 w-full max-w-[300px]">
              <YouTubeEmbed id={EP01_ID} vertical poster={EP01_POSTER} label="第1話 お手伝いするから、30円ちょうだい" />
            </div>
          </div>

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

          {/* 主題歌のプレーヤー(上の表紙と同じ曲・同じ再生) */}
          <div className="mx-auto mt-6 max-w-md">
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
                      const a = audioRef.current;
                      if (a) a.currentTime = Number(e.target.value);
                      setNow(Number(e.target.value));
                      paint();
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

          <p className="mt-5 text-center text-xs font-bold tracking-[0.12em] text-[#4a8fe0]">
            第2話は、ただいま制作中です。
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
        .a30-mote { opacity: 0; animation-name: a30-up; animation-timing-function: ease-in; animation-iteration-count: infinite; }
        @keyframes a30-up {
          0% { opacity: 0; transform: translate3d(0, 0, 0); }
          15% { opacity: 0.85; }
          100% { opacity: 0; transform: translate3d(var(--drift), -760px, 0); }
        }
        .a30-telop { filter: drop-shadow(0 3px 0 rgba(20, 30, 100, 0.55)) drop-shadow(0 0 14px rgba(255, 255, 255, 0.35)); }
        .a30-ch {
          display: inline-block;
          -webkit-text-stroke: 0.2em #e0207a;
          paint-order: stroke fill;
          animation: a30-pop 0.4s cubic-bezier(0.2, 1.5, 0.4, 1) both;
          animation-delay: calc(var(--i) * 14ms);
        }
        .a30-hi { color: #ffe066; -webkit-text-stroke-color: #c2185b; }
        @keyframes a30-pop {
          0% { opacity: 0; transform: translateY(18px) scale(0.5) rotate(-8deg); }
          60% { opacity: 1; transform: translateY(-3px) scale(1.12) rotate(2deg); }
          100% { opacity: 1; transform: none; }
        }
        .a30-fade { animation: a30-in 0.8s ease both; }
        @keyframes a30-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) {
          .a30-twinkle { animation: none; opacity: 0.55; }
          .a30-mote { display: none; }
          .a30-ch, .a30-fade { animation: none; }
          .a30-zoom { transform: none !important; }
        }
      `}</style>
    </div>
  );
}
