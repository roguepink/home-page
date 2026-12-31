"use client";
// 2026-12-26 ノブさん:「オープニングテーマは なるべく全部流したい。前のように 曲を流すボタンを置いて、画像に音楽を流して、テロップだけは ちゃんと入れて。
//   ボタンが今まで小さすぎて 目立たなかったので、そこを調整して」
//   → 元日0時に自分で出る、お正月だけの1枚。まん中の大きな再生ボタンと、下の大きな横長のボタン(どちらを押しても同じ曲)。
//     曲に合わせて絵が切りかわり、歌詞が1行ずつ ぽんぽんと出る。下の線で 好きな所へ進める。本編の動画も このカードの中で見られる。
// 2027-01-01 ノブさん:「曲を聴くものがメインで、動画を見るのが小さくなっている。逆にして、動画を見るボタンを 3D で。もう少し分かりやすく」
//   → 主役は動画。表紙の絵の上に、サイコロが転がってきて乗る 立体の台のボタン(sugoroku/saikoro3d.ts)。表紙のどこを押しても動画が始まる。
//     曲は 下の小さなボタンに。曲を流している間は、同じ枠に 絵と歌詞が出る。
//   中身(曲・絵の順番・歌詞の時刻・YouTube の番号・出す日)は src/lib/anime30en-oshougatsu.ts。
//   曲は押したときだけ鳴る。「動きを減らす」設定では 絵の寄り・ぽんぽんは止まる。

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { SgWaku } from "@/components/oshougatsu";
import { useAida } from "@/lib/toki";
import { pop } from "@/lib/fonts";
import YouTubeEmbed from "@/components/YouTubeEmbed";
import type { Saikoro } from "@/components/sugoroku/saikoro3d";
import { announcePlay, onOtherPlay } from "@/lib/mediaBus";
import { OSHOUGATSU as O, OSHOUGATSU_LYRICS as LYRICS, OSHOUGATSU_SCENES as SCENES } from "@/lib/anime30en-oshougatsu";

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

// 動画の表紙。押すと動画。立体のボタンは 見えたときに1回だけ転がり、もう一度見えたときは 小さくはねる(止まったら計算しない)
function Hyoushi({ onOpen }: { onOpen: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const sai = useRef<Saikoro | null>(null);
  const [katachi, setKatachi] = useState<"" | "rittai" | "taira">(""); // 立体が使えるか分かるまで ""
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    let off = false;
    let io: IntersectionObserver | null = null;
    const lost = () => setKatachi("taira");
    c.addEventListener("saikoro-lost", lost);
    import("@/components/sugoroku/saikoro3d").then(
      ({ makeSaikoro }) => {
        if (off) return;
        const s = makeSaikoro(c, pop.style.fontFamily);
        if (!s) return setKatachi("taira");
        sai.current = s;
        setKatachi("rittai");
        if (typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return s.still();
        let first = true;
        // 絵の下のほう(ボタンの所)が見えたら 動かす
        io = new IntersectionObserver((es) => {
          if (!es[es.length - 1].isIntersecting) return;
          if (first) s.play();
          else s.hop();
          first = false;
        }, { threshold: 0.75 });
        io.observe(c);
      },
      () => !off && setKatachi("taira"),
    );
    return () => {
      off = true;
      io?.disconnect();
      c.removeEventListener("saikoro-lost", lost);
      sai.current?.dispose();
      sai.current = null;
    };
  }, []);
  const osu = () => sai.current?.press(true);
  const hanasu = () => sai.current?.press(false);
  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerDown={osu}
      onPointerUp={hanasu}
      onPointerLeave={hanasu}
      onPointerCancel={hanasu}
      onPointerEnter={(e) => e.pointerType === "mouse" && sai.current?.hop()}
      aria-label="特別編の動画を見る(約11分)"
      className="absolute inset-0 z-10 h-full w-full cursor-pointer overflow-hidden"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={O.COVER} alt="" width={720} height={1280} className="absolute inset-0 h-full w-full object-cover" style={{ transform: "translateY(-4.5%) scale(1.5)", transformOrigin: "55% 100%" }} />
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-[#3a0d1c]/80 to-transparent" />
      <span className={`${pop.className} absolute left-3 top-3 rounded-full bg-[#b3162a] px-4 py-2 text-[clamp(14px,4.2vw,18px)] leading-none text-white shadow-[0_4px_12px_-3px_rgba(0,0,0,0.6)]`}>アニメ 約11分</span>
      <canvas ref={cv} aria-hidden className={`absolute inset-0 block h-full w-full ${katachi === "taira" ? "hidden" : ""}`} />
      {katachi === "taira" && (
        <span className={`${pop.className} absolute inset-x-[6%] bottom-[7%] flex min-h-[84px] items-center justify-center gap-3 rounded-2xl border-[3px] border-[#ffd56b] bg-[linear-gradient(180deg,#f04a45,#c4152a)] text-[clamp(24px,7.4vw,32px)] text-white shadow-[0_8px_0_#7c0d1c,0_20px_30px_-8px_rgba(0,0,0,0.7)]`}>
          <PlayIcon className="h-10 w-10 shrink-0 fill-white" />
          動画を見る
        </span>
      )}
    </button>
  );
}

function PlayIcon({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

export default function OshougatsuCard() {
  const show = useAida(O.START, O.END);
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
  const song = started && !ended; // 曲を開いている間は、同じ枠に 絵と歌詞を出す
  const openMovie = () => {
    audio.current?.pause();
    if (audio.current) audio.current.currentTime = 0;
    setStarted(false);
    announcePlay(`yt-${O.VIDEO}`);
    setMovie(true);
  };
  const near = started ? [scene - 1, scene, scene + 1].filter((i) => i >= 0 && i < SCENES.length) : [];
  let n = 0;

  return (
    <section id="oshougatsu" className="mx-auto max-w-xl px-6 pt-16 sm:pt-24">
      <SgWaku mon="shippo" kanji="寿">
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
                {!song && O.VIDEO ? (
                  <Hyoushi onOpen={openMovie} />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={O.POSTER} alt="灯台のある港で、みんなが初日の出を見ている" width={720} height={1280} className="absolute inset-0 h-full w-full object-cover" />
                )}
                {song && near.map((i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={i}
                    src={SCENES[i].src}
                    alt=""
                    className={`absolute inset-0 h-full w-full object-cover ${i <= scene ? `osc-now ${i % 2 ? "osc-out" : "osc-in"}` : "opacity-0"}`}
                    style={{ transformOrigin: SCENES[i].at, animationPlayState: playing ? "running" : "paused" }}
                  />
                ))}
                {(song || !O.VIDEO) && (
                  <>
                    <div aria-hidden className={`absolute inset-0 transition-colors duration-500 ${playing ? "bg-transparent" : "bg-[#2a0d1e]/35"}`} />
                    <div aria-hidden className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-[#1c0a24]/85 to-transparent" />
                    {/* 絵のどこを押しても 流す・止める */}
                    <button type="button" onClick={toggle} aria-label={playing ? "曲を止める" : "オープニング曲を流す"} className="absolute inset-0 z-10 flex h-full w-full cursor-pointer items-center justify-center">
                      {!playing && <span className={`${pop.className} rounded-full bg-white px-6 py-3 text-[clamp(17px,5.2vw,23px)] leading-tight text-[#b3162a] shadow-[0_8px_24px_-6px_rgba(0,0,0,0.6)]`}>♪ つづきを 聴く</span>}
                    </button>
                  </>
                )}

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

            <div className="mx-auto mt-5 flex w-full max-w-[400px] flex-col gap-3">
              {/* 曲を聴いている間も、動画の入り口は大きく残す */}
              {song && O.VIDEO && (
                <button
                  type="button"
                  onClick={openMovie}
                  className={`${pop.className} flex min-h-[64px] w-full cursor-pointer items-center justify-center gap-3 rounded-2xl bg-[linear-gradient(180deg,#ffe99a,#ffc53d)] px-2 text-[clamp(18px,5.8vw,24px)] text-[#8d1226] shadow-[0_5px_0_#b97a12,0_14px_30px_-10px_rgba(0,0,0,0.6)] active:translate-y-[3px] active:shadow-[0_2px_0_#b97a12]`}
                >
                  <PlayIcon className="h-9 w-9 shrink-0 fill-current" />
                  動画を見る
                </button>
              )}
              {song && (
                <div className="flex items-center gap-3 px-1 text-[13px] font-bold tabular-nums">
                  <span>{mmss(sec)}</span>
                  <input type="range" min={0} max={O.SONG_SECONDS} step={1} value={Math.min(sec, O.SONG_SECONDS)} onChange={(e) => seek(Number(e.target.value))} aria-label="曲の好きな所へ進める" className="osc-range h-11 min-w-0 flex-1" />
                  <span>{mmss(O.SONG_SECONDS)}</span>
                </div>
              )}
              {/* 曲は わき役。小さめの ふちだけのボタン */}
              <button
                type="button"
                onClick={toggle}
                className="mx-auto min-h-[46px] cursor-pointer rounded-full border border-[#ffe08a]/70 px-5 text-[14px] font-bold leading-tight text-[#ffe08a] active:bg-white/10"
              >
                {playing ? "曲を とめる" : song ? "♪ つづきを 聴く" : ended ? "♪ オープニング曲を もう一度" : "♪ オープニング曲だけ聴く(2分37秒)"}
              </button>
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
      </SgWaku>
      <style>{`
        .osc-card { background: linear-gradient(160deg,#fff1b8,#e8b85a 40%,#fff1b8 60%,#c98a1e); box-shadow: 0 0 60px -6px rgba(255,190,90,.5), 0 30px 70px -30px rgba(200,32,44,.7); }
        .osc-frame { box-shadow: 0 0 0 3px #ffe08a; }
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
        @media (prefers-reduced-motion: reduce) { .osc-ch { animation: none; } .osc-now { animation: osc-fade .3s both; } }
      `}</style>
    </section>
  );
}
