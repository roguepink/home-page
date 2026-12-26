"use client";
// 2026-12-26 ノブさん:「オープニングテーマは なるべく全部流したい。前のように 曲を流すボタンを置いて、画像に音楽を流して、テロップだけは ちゃんと入れて。
//   ボタンが今まで小さすぎて 目立たなかったので、そこを調整して」
//   → 元日0時に自分で出る、お正月だけの1枚。まん中の大きな再生ボタンと、下の大きな横長のボタン(どちらを押しても同じ曲)。
//     曲に合わせて絵が切りかわり、歌詞が1行ずつ ぽんぽんと出る。下の線で 好きな所へ進める。本編の動画も このカードの中で見られる。
//   中身(曲・絵の順番・歌詞の時刻・YouTube の番号・出す日)は src/lib/anime30en-oshougatsu.ts。
//   曲は押したときだけ鳴る。「動きを減らす」設定では 絵の寄り・ぽんぽんは止まる。

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { Mochiy_Pop_One } from "next/font/google";
import YouTubeEmbed from "@/components/YouTubeEmbed";
import { announcePlay, onOtherPlay } from "@/lib/mediaBus";
import { OSHOUGATSU as O, OSHOUGATSU_LYRICS as LYRICS, OSHOUGATSU_SCENES as SCENES } from "@/lib/anime30en-oshougatsu";

const pop = Mochiy_Pop_One({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
const everyTick = (cb: () => void) => {
  const t = window.setInterval(cb, 5000);
  return () => window.clearInterval(t);
};
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const LEAD = 0.25;
const HIGHLIGHT = ["30円", "先生", "ひかり坂", "初日の出", "「なんで?」", "おめでとう"];

const sceneAt = (t: number) => {
  let k = 0;
  SCENES.forEach((s, i) => {
    if (t >= s.t) k = i;
  });
  return k;
};
const lineAt = (t: number) => LYRICS.findIndex((l, i) => t >= l.t0 - LEAD && t < Math.min(l.t1 + 0.35, (LYRICS[i + 1]?.t0 ?? Infinity) - LEAD));

function PlayIcon({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

export default function OshougatsuCard() {
  const show = useSyncExternalStore(
    everyTick,
    () => Date.now() >= Date.parse(O.START) && Date.now() < Date.parse(O.END),
    () => false,
  );
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [sec, setSec] = useState(0);
  const [scene, setScene] = useState(0);
  const [line, setLine] = useState(-1);
  const [movie, setMovie] = useState(false);

  const sync = useCallback(() => {
    const t = audio.current?.currentTime ?? 0;
    setSec(Math.floor(t));
    setScene(sceneAt(t));
    setLine(lineAt(t));
  }, []);
  useEffect(() => {
    if (!playing) return;
    let id = 0;
    const loop = () => {
      sync();
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [playing, sync]);
  useEffect(() => onOtherPlay("oshougatsu-op", () => audio.current?.pause()), []);

  if (!O.ON || !show) return null;

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) {
      setMovie(false);
      setEnded(false);
      setStarted(true);
      void a.play().catch(() => setPlaying(false));
    } else a.pause();
  };
  const seek = (t: number) => {
    if (audio.current) audio.current.currentTime = t;
    sync();
  };
  // 前の絵を下に残したまま 次の絵を重ねる(残さないと、切りかわりで一瞬 うしろの表紙が見える)。次の絵は先に読んでおく
  const near = started ? [scene - 1, scene, scene + 1].filter((i) => i >= 0 && i < SCENES.length) : [];
  let n = 0;

  return (
    <section id="oshougatsu" className="mx-auto max-w-xl px-6 pt-16 sm:pt-24">
      <div className="osc-card relative overflow-hidden rounded-[26px] p-[3px]">
        <div className="overflow-hidden rounded-[23px] bg-[linear-gradient(180deg,#a3162a_0%,#c8202c_34%,#8d1226_100%)] pb-7 text-center text-[#fff6df]">
          <p className="pt-6 text-[12px] font-bold tracking-[0.2em] text-[#ffe08a]">アニメ「30円の先生」年末年始 特別編</p>
          <h3 className={`${pop.className} mt-2 px-3 text-[clamp(24px,7.4vw,40px)] leading-snug text-white`}>
            <span className="inline-block">ひかり坂</span> <span className="inline-block">お正月すごろく</span>
          </h3>

          <div className="mt-5 px-4 sm:px-10">
            {movie && O.VIDEO ? (
              <YouTubeEmbed id={O.VIDEO} vertical autoPlay poster={O.POSTER} />
            ) : (
              <div className="osc-frame relative mx-auto aspect-[9/16] w-full max-w-[400px] overflow-hidden rounded-2xl bg-[#2a1230]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={O.POSTER} alt="灯台のある港で、みんなが初日の出を見ている" width={720} height={1280} className="absolute inset-0 h-full w-full object-cover" />
                {near.map((i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={i}
                    src={SCENES[i].src}
                    alt=""
                    className={`absolute inset-0 h-full w-full object-cover ${i <= scene ? `osc-now ${i % 2 ? "osc-out" : "osc-in"}` : "opacity-0"}`}
                    style={{ transformOrigin: SCENES[i].at, animationPlayState: playing ? "running" : "paused" }}
                  />
                ))}
                <div aria-hidden className={`absolute inset-0 transition-colors duration-500 ${playing ? "bg-transparent" : "bg-[#2a0d1e]/35"}`} />
                <div aria-hidden className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-[#1c0a24]/85 to-transparent" />

                {/* 絵のどこを押しても 流す・止める */}
                <button type="button" onClick={toggle} aria-label={playing ? "曲を止める" : "オープニング曲を流す"} className="absolute inset-0 z-10 flex h-full w-full cursor-pointer flex-col items-center justify-center">
                  {!playing && (
                    <>
                      <span className="osc-play relative flex h-[clamp(104px,33vw,140px)] w-[clamp(104px,33vw,140px)] items-center justify-center rounded-full bg-[linear-gradient(180deg,#ff6a55,#d01f30)]">
                        <PlayIcon className="ml-2 h-[52%] w-[52%] fill-white" />
                      </span>
                      <span className={`${pop.className} mt-5 rounded-full bg-white px-5 py-2.5 text-[clamp(17px,5.2vw,23px)] leading-tight text-[#b3162a] shadow-[0_8px_24px_-6px_rgba(0,0,0,0.6)]`}>
                        {ended ? "♪ もう一度 聴く" : started ? "♪ つづきを 聴く" : "♪ 曲を 流す"}
                      </span>
                    </>
                  )}
                </button>

                {/* 歌詞 */}
                <div className="pointer-events-none absolute inset-x-0 bottom-[6%] z-20 flex min-h-[5rem] items-end justify-center px-3">
                  {playing && line >= 0 && (
                    <p key={line} className={`${pop.className} osc-telop text-center text-[clamp(23px,7vw,34px)] leading-[1.35] text-white`} style={{ textWrap: "balance" }}>
                      {LYRICS[line].text.split(" ").map((w, wi) => (
                        <span key={wi} className="inline-block whitespace-nowrap">
                          {Array.from(w).map((c, ci) => (
                            <span key={ci} className={`osc-ch ${HIGHLIGHT.some((h) => w.includes(h)) ? "osc-hi" : ""}`} style={{ "--i": n++ } as CSSProperties}>
                              {c}
                            </span>
                          ))}
                          {" "}
                        </span>
                      ))}
                    </p>
                  )}
                  {playing && line < 0 && sec < 19 && (
                    <p className={`${pop.className} text-[clamp(15px,4.6vw,22px)] leading-relaxed text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.9)]`}>
                      <span className="inline-block">♪ 特別編 オープニング曲</span>
                      <br />
                      <span className="inline-block">「30円の先生 お正月版」</span>
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* 大きいボタン2つ */}
            <div className="mx-auto mt-5 flex w-full max-w-[400px] flex-col gap-3">
              <button
                type="button"
                onClick={toggle}
                className={`${pop.className} osc-btn flex min-h-[68px] w-full cursor-pointer items-center justify-center gap-3 rounded-2xl bg-[linear-gradient(180deg,#ffe99a,#ffc53d)] px-2 text-[clamp(15px,5vw,23px)] whitespace-nowrap leading-tight text-[#8d1226] shadow-[0_5px_0_#b97a12,0_14px_30px_-10px_rgba(0,0,0,0.6)] active:translate-y-[3px] active:shadow-[0_2px_0_#b97a12]`}
              >
                {playing ? (
                  <svg viewBox="0 0 24 24" className="h-8 w-8 shrink-0 fill-current" aria-hidden>
                    <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
                  </svg>
                ) : (
                  <PlayIcon className="h-9 w-9 shrink-0 fill-current" />
                )}
                <span>
                  <span className="block">{playing ? "曲を とめる" : started && !ended ? "つづきを 聴く" : "オープニング曲を聴く"}</span>
                  {!started && <span className="mt-0.5 block text-[12px] tracking-wide text-[#a24a12]">2分37秒・歌詞つき</span>}
                </span>
              </button>
              {started && (
                <div className="flex items-center gap-3 px-1 text-[13px] font-bold tabular-nums">
                  <span>{mmss(sec)}</span>
                  <input type="range" min={0} max={O.SONG_SECONDS} step={1} value={Math.min(sec, O.SONG_SECONDS)} onChange={(e) => seek(Number(e.target.value))} aria-label="曲の好きな所へ進める" className="osc-range h-11 min-w-0 flex-1" />
                  <span>{mmss(O.SONG_SECONDS)}</span>
                </div>
              )}
              {O.VIDEO && !movie && (
                <button
                  type="button"
                  onClick={() => {
                    audio.current?.pause();
                    announcePlay(`yt-${O.VIDEO}`);
                    setMovie(true);
                  }}
                  className={`${pop.className} flex min-h-[68px] w-full cursor-pointer items-center justify-center gap-3 rounded-2xl bg-white px-2 text-[clamp(15px,5vw,23px)] whitespace-nowrap leading-tight text-[#b3162a] shadow-[0_5px_0_#d9b8b8,0_14px_30px_-10px_rgba(0,0,0,0.6)] active:translate-y-[3px]`}
                >
                  <PlayIcon className="h-9 w-9 shrink-0 fill-current" />
                  <span>
                    <span className="block">特別編の動画を見る</span>
                    <span className="mt-0.5 block text-[12px] tracking-wide text-[#a25a5a]">約11分</span>
                  </span>
                </button>
              )}
            </div>
            <audio
              ref={audio}
              src={O.SONG}
              preload="none"
              onPlay={() => {
                announcePlay("oshougatsu-op");
                setPlaying(true);
              }}
              onPause={() => setPlaying(false)}
              onEnded={() => {
                setPlaying(false);
                setEnded(true);
                setLine(-1);
              }}
            />
          </div>
          <a href="#anime-30en" className="mt-6 inline-block py-2 text-[13px] font-bold text-[#ffe08a] underline decoration-[#ffe08a]/50 underline-offset-4">
            アニメ本編を見る
          </a>
        </div>
      </div>
      <style>{`
        .osc-card { background: linear-gradient(160deg,#fff1b8,#e8b85a 40%,#fff1b8 60%,#c98a1e); box-shadow: 0 0 60px -6px rgba(255,190,90,.5), 0 30px 70px -30px rgba(200,32,44,.7); }
        .osc-frame { box-shadow: 0 0 0 3px #ffe08a; }
        .osc-play { box-shadow: 0 0 0 5px #fff, 0 0 0 10px rgba(255,224,138,.9), 0 16px 40px -8px rgba(0,0,0,.7); }
        .osc-play::after { content: ""; position: absolute; inset: -10px; border-radius: 9999px; border: 4px solid #ffe08a; animation: osc-wa 1.5s ease-out 5 both; }
        @keyframes osc-wa { 0% { transform: scale(1); opacity: .9; } 100% { transform: scale(1.45); opacity: 0; } }
        .osc-now { animation-duration: .5s, 9s; animation-timing-function: ease, linear; animation-fill-mode: both; }
        .osc-in { animation-name: osc-fade, osc-yoru; }
        .osc-out { animation-name: osc-fade, osc-hiku; }
        @keyframes osc-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes osc-yoru { from { transform: scale(1.02); } to { transform: scale(1.22); } }
        @keyframes osc-hiku { from { transform: scale(1.24); } to { transform: scale(1.03); } }
        .osc-telop { filter: drop-shadow(0 3px 0 rgba(60,10,40,.6)); }
        .osc-ch { display: inline-block; -webkit-text-stroke: .2em #d6285a; paint-order: stroke fill; animation: osc-pop .4s cubic-bezier(.2,1.5,.4,1) both; animation-delay: calc(var(--i) * 16ms); }
        .osc-hi { color: #ffe066; }
        @keyframes osc-pop { 0% { opacity: 0; transform: translateY(18px) scale(.5) rotate(-8deg); } 60% { opacity: 1; transform: translateY(-3px) scale(1.12) rotate(2deg); } 100% { opacity: 1; transform: none; } }
        .osc-range { accent-color: #ffe08a; cursor: pointer; }
        @media (prefers-reduced-motion: reduce) { .osc-play::after, .osc-ch { animation: none; } .osc-now { animation: osc-fade .3s both; } }
      `}</style>
    </section>
  );
}
