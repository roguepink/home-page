"use client";
// 2027-01-01 ノブさん:「本年最初の MV。このホームページのテーマソングを作りました、を すごく かっこいい形で 1つのカードに。
//   初めてのテーマソングで、曲は長く使う。大事にしたいので しっかりした感じのカードに。ここだけは お正月モードと違う、がっちりした感じで。
//   お正月モードが終わってからも しばらく置いておく」
//   → 鉄の枠に ボルトで止めた 黒い板。まん中に 立体の題字(12枚を 奥へ重ねた 本物の厚み)が ネオンの舞台に立つ。
//     題字は はじめて見えたとき・スクロール・さわったときに 向きが変わる(止まったら 何も計算しない)。
//   色は お正月の着せかえに 左右されないよう、ここに じかに書く(サイトの色の名前は使わない)。
//   ぼかしのフィルターは使わない(iPhone で黒い四角になる)。外の部品・字のファイルは使わない(題字は 線のデータ themeSongTitle.ts)。押すまで YouTube を読みこまない。
//   中身(動画の番号・長さ・絵)は src/lib/theme-song.ts。期限は無い。
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import YouTubeEmbed from "@/components/YouTubeEmbed";
import { announcePlay } from "@/lib/mediaBus";
import { THEME_SONG } from "@/lib/theme-song";
import { TS_L1, TS_L2 } from "./themeSongTitle";

const MAI = 15; // 題字の厚み(重ねる枚数)
const clamp = (v: number) => Math.max(-1, Math.min(1, v));
// 奥へ行くほど 深い色に(手前 = 明るいピンク → 奥 = 暗い赤むらさき)
const iro = (k: number) => {
  const t = (k - 1) / (MAI - 2);
  const c = (a: number, b: number) => Math.round(a + (b - a) * t);
  return `rgb(${c(255, 110)},${c(46, 8)},${c(136, 62)})`;
};
const BEAM = [-34, -19, -7, 8, 21, 35];
// 床の線(奥の1点へ 集まる たての線と、手前ほど 間が広い よこの線)。立体の計算を使わず 線で描くので、どの端末でも同じ形
const YUKA_TATE = Array.from({ length: 17 }, (_, i) => i - 8);
const YUKA_YOKO = [1, 6, 14, 26, 42, 63, 88];
// 題字の下の 立体の三角(再生ボタン)。2027-01-02 ノブさん「題字のところにも、普通に押せる 3D の三角を。動きのある形で。
//   全体を押せるようにすると 音が流れてしまうので、三角だけ」→ 押せるのは 三角のまわりだけ。流すのは いつもの動画(下の枠)
const SANKAKU = "M30 17 L30 83 Q30 92 38 87.5 L90 56 Q98 50 90 44 L38 12.5 Q30 8 30 17 Z";
const SANKAKU_ATSUMI = 12; // 三角の厚み(重ねる枚数)

export default function ThemeSongCard() {
  const [open, setOpen] = useState(false);
  const [kai, setKai] = useState(0); // 上の三角を押した回数(動画が閉じていたら はじめから流しなおす)
  const ref = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLDivElement>(null);

  const play = () => {
    announcePlay("theme-song-card"); // ほかの音(BGM など)を止める
    setOpen(true);
  };
  // 上の三角: いつもの動画を流して、動画の所まで 画面を動かす。もう流れているときは 動かすだけ(はじめに もどさない)
  const playFromTop = () => {
    if (!videoRef.current?.querySelector("iframe")) {
      play();
      setKai((n) => n + 1);
    }
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => requestAnimationFrame(() =>
      videoRef.current?.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" })));
  };

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const REST = -0.5; // ふだんの向き(少し左を向いて、厚みが見える)
    let x = REST, y = 0, tx = REST, ty = 0, raf = 0, seen = false, greeted = false, back = 0;
    const step = () => {
      x += (tx - x) * 0.1;
      y += (ty - y) * 0.1;
      const done = Math.abs(tx - x) < 0.002 && Math.abs(ty - y) < 0.002;
      if (done) { x = tx; y = ty; }
      el.style.setProperty("--tx", x.toFixed(4));
      el.style.setProperty("--ty", y.toFixed(4));
      raf = done ? 0 : requestAnimationFrame(step);
    };
    const go = () => { if (!raf && seen) raf = requestAnimationFrame(step); };
    const scroll = () => {
      if (!seen) return;
      const r = el.getBoundingClientRect();
      ty = clamp(((r.top + r.height / 2) / window.innerHeight - 0.5) * 1.8);
      go();
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2);
      go();
      window.clearTimeout(back);
      if (e.pointerType !== "mouse") back = window.setTimeout(leave, 1200);
    };
    const leave = () => { tx = REST; go(); };
    const io = new IntersectionObserver((es) => {
      const e = es[es.length - 1];
      seen = e.isIntersecting;
      el.classList.toggle("is-mi", seen); // 見えている間だけ 三角を動かす
      if (!seen) { cancelAnimationFrame(raf); raf = 0; return; }
      if (!greeted && e.intersectionRatio >= 0.35) {
        greeted = true; // はじめて見えたとき: ドンと出て、右から ふだんの向きへ 1回だけ 向きなおる
        el.classList.add("is-in");
        if (!calm) x = 1;
      }
      if (calm) return;
      scroll();
      go();
    }, { threshold: [0, 0.35] });
    io.observe(el);
    if (calm) return () => io.disconnect();
    window.addEventListener("scroll", scroll, { passive: true });
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerdown", move, { passive: true });
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(back);
      io.disconnect();
      window.removeEventListener("scroll", scroll);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  if (!THEME_SONG.ON || !THEME_SONG.VIDEO) return null;

  return (
    <section id="theme-song" className="mx-auto max-w-xl px-5 pt-16 sm:px-6 sm:pt-24">
      <div className="ts-frame">
        <div className="ts-body">
          {/* 四すみのボルト */}
          {["left-2 top-2", "right-2 top-2", "left-2 bottom-2", "right-2 bottom-2"].map((p) => (
            <span key={p} aria-hidden className={`ts-bolt absolute ${p}`} />
          ))}
          {/* 名札(鉄の板に 打ちこんだ字) */}
          <div className="ts-plate">
            <span>ROGUE PINK</span>
            <span aria-hidden className="ts-plate-ten" />
            <span className="ts-plate-mid">OFFICIAL THEME SONG</span>
          </div>

          {/* 舞台: 光の筋・ネオンの床・立体の題字 */}
          <div ref={ref} className="ts-stage">
            <div className="absolute inset-0" role="img" aria-label="立体の題字「なんでもあり!」">
            <div aria-hidden className="ts-beams">
              {BEAM.map((d, i) => (
                <span key={d} style={{ transform: `rotate(${d}deg)`, animationDelay: `${i * 0.07}s` }} />
              ))}
            </div>
            <svg aria-hidden className="ts-floor" viewBox="0 0 400 100" preserveAspectRatio="none">
              {YUKA_TATE.map((i) => (
                <line key={`t${i}`} x1={200 + i * 13} y1={0} x2={200 + i * 74} y2={100} />
              ))}
              {YUKA_YOKO.map((y) => (
                <line key={`y${y}`} x1={0} y1={y} x2={400} y2={y} />
              ))}
            </svg>
            <div aria-hidden className="ts-glow" />
            {/* 題字の形は ここに1回だけ書き、12枚で使いまわす */}
            <svg aria-hidden width="0" height="0" className="absolute">
              <symbol id="ts-ji" viewBox="0 0 4100 2130">
                <path d={TS_L1} transform="translate(35 800)" />
                <path d={TS_L2} transform="translate(289 2086) scale(1.5)" />
              </symbol>
            </svg>
            {/* 厚みは「奥行き」を使わず、1枚ずつ 少しずらして重ねて出す(iPhone のしくみで 奥行きの重ねが 平らに写ることがあったため)。向きが変わると ずらす方向も変わる */}
            <div aria-hidden className="ts-pop">
            <div className="ts-title">
              {Array.from({ length: MAI }, (_, i) => {
                const k = MAI - 1 - i; // 奥から順に描く(0 = いちばん手前)
                return (
                  <div key={k} className="ts-l" style={{ transform: `translate(calc(var(--tx) * ${(-2.5 * k).toFixed(1)}px), calc(${(0.75 * k).toFixed(2)}px + var(--ty) * ${(-1.4 * k).toFixed(1)}px))`, color: k === 0 ? "#fff" : iro(k) }}>
                    <svg viewBox="0 0 4100 2130">
                      <use href="#ts-ji" xlinkHref="#ts-ji" fill="currentColor" stroke={k === 0 ? "none" : "currentColor"} strokeWidth={k === 0 ? 0 : 30} strokeLinejoin="round" />
                    </svg>
                  </div>
                );
              })}
            </div>
            </div>
            </div>
            {/* 立体の三角の再生ボタン。押せるのは この三角のまわりだけ */}
            <button type="button" onClick={playFromTop} className="ts-san" aria-label="テーマソング「なんでもあり!」の MV を再生する(音が出ます)">
              <span aria-hidden className="ts-san-kage" />
              <span aria-hidden className="ts-san-wa" />
              <span aria-hidden className="ts-san-yure">
                <svg viewBox="0 0 124 116">
                  <defs>
                    <linearGradient id="ts-san-g" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#ffa6cf" />
                      <stop offset=".42" stopColor="#ff3d92" />
                      <stop offset="1" stopColor="#d90f6c" />
                    </linearGradient>
                  </defs>
                  {Array.from({ length: SANKAKU_ATSUMI }, (_, i) => {
                    const k = SANKAKU_ATSUMI - i; // 奥から順に
                    return <path key={k} d={SANKAKU} transform={`translate(${(k * 0.5).toFixed(1)} ${(k * 1.15).toFixed(2)})`} fill={iro(k + 1)} stroke={iro(k + 1)} strokeWidth="7" strokeLinejoin="round" />;
                  })}
                  <g className="ts-san-men">
                    <path d={SANKAKU} fill="url(#ts-san-g)" stroke="#fff" strokeWidth="7" strokeLinejoin="round" />
                    <path d="M38 21 L38 47 Q58 45 76 45 Z" fill="#fff" fillOpacity=".38" />
                  </g>
                </svg>
              </span>
            </button>
          </div>

          <div className="relative px-4 pb-7 text-center sm:px-9">
            <p className="ts-first mt-4">
              <span aria-hidden className="ts-first-line" />
              <span>2027年 最初の一本</span>
              <span aria-hidden className="ts-first-line" />
            </p>
            <h3 className="mt-3 text-[clamp(14px,5.2vw,30px)] font-black leading-[1.5] tracking-[0.02em] text-white">
              <span className="inline-block">このホームページの</span>{" "}
              <span className="inline-block">
                <span className="ts-em">テーマソング</span>が できました。
              </span>
            </h3>
            <p className="mx-auto mt-4 max-w-[26em] text-[clamp(11.5px,3.6vw,15px)] font-medium leading-[2] text-[#c9c7d6]">
              <span className="inline-block">映画も、歌も、ゲームも、アプリも。</span>{" "}
              <span className="inline-block">ぜんぶ本気で、ぜんぶ遊ぶ。</span>
              <br />
              <span className="inline-block">ここにある作品を まるごと つめこんだ</span>{" "}
              <span className="inline-block">{THEME_SONG.NAGASA}の ミュージックビデオです。</span>
            </p>

            <div ref={videoRef} className="mt-6">
              {open ? (
                <YouTubeEmbed id={THEME_SONG.VIDEO} vertical autoPlay poster={THEME_SONG.POSTER} restartKey={kai} busKey="theme-song-card" />
              ) : (
                <button
                  type="button"
                  onClick={play}
                  aria-label="テーマソング「なんでもあり!」の MV を見る(音が出ます)"
                  className="ts-screen group relative mx-auto block w-full max-w-[380px] cursor-pointer overflow-hidden rounded-[14px]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={THEME_SONG.POSTER}
                    alt="MV の題名の場面。ホームページの作品が 輪になって飛ぶ中に「なんでもあり!」の字"
                    width={720}
                    height={1280}
                    loading="lazy"
                    decoding="async"
                    className="block h-auto w-full"
                  />
                  {/* 押しボタン: 台(くぼみ)の上に 厚みのある ふた。押すと しずむ。厚みは 影を重ねて出す(ぼかしのフィルターは使わない) */}
                  <span className="ts-btn-wrap">
                    <span className="ts-btn">
                      <span className="ts-btn-top">
                        <span className="ts-btn-icon" aria-hidden>
                          <svg viewBox="0 0 24 24">
                            <path d="M8.5 5.2v13.6a.6.6 0 0 0 .92.5l10.4-6.8a.6.6 0 0 0 0-1L9.42 4.7a.6.6 0 0 0-.92.5z" />
                          </svg>
                        </span>
                        <span className="ts-btn-txt">
                          <span className="ts-btn-main">MV を見る</span>
                          <span className="ts-btn-sub">{THEME_SONG.NAGASA}・音が出ます</span>
                        </span>
                      </span>
                    </span>
                  </span>
                </button>
              )}
            </div>

            <ul className="ts-spec" aria-label="この動画について">
              <li>{THEME_SONG.HI} 公開</li>
              <li>たて長の動画</li>
            </ul>
            {/* ほかの歌へ: ひかえめに。主役は「MV を見る」(ノブさん 2027-01-01) */}
            <div className="mt-5">
              <Link href="/music" className="ts-sub2">
                ほかの歌も聴く
                <span aria-hidden className="ts-sub2-ya">›</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        .ts-frame { position: relative; padding: 6px; border-radius: 24px;
          background: linear-gradient(145deg,#a9afbf 0%,#2b2d38 20%,#6a7080 42%,#15161c 60%,#8a90a0 82%,#2b2d38 100%);
          box-shadow: 0 0 0 1px #000, 0 0 46px -4px rgba(255,46,136,.45), 0 34px 80px -34px rgba(255,46,136,.7); }
        .ts-body { position: relative; overflow: hidden; border-radius: 18px; color: #f5f3f7; font-family: var(--font-noto-sans-jp), system-ui, sans-serif; font-weight: 500;
          background:
            radial-gradient(120% 60% at 50% 0%, rgba(255,46,136,.16), transparent 60%),
            repeating-linear-gradient(135deg, rgba(255,255,255,.022) 0 2px, transparent 2px 6px),
            linear-gradient(180deg,#0b0b11 0%,#111119 46%,#08080c 100%);
          box-shadow: inset 0 0 0 1px rgba(255,46,136,.75), inset 0 0 0 2px #000, inset 0 0 34px rgba(255,46,136,.16); }
        /* お正月モードは h3 などの字を筆・明朝に変えるので、このカードの中だけ いつもの角ゴシックにもどす */
        html .ts-body :is(h3, p, li, a, span, button) { font-family: var(--font-noto-sans-jp), system-ui, sans-serif; }
        .ts-bolt { z-index: 3; width: 11px; height: 11px; border-radius: 50%;
          background: radial-gradient(circle at 35% 30%, #f2f4fa 0%, #9299aa 38%, #3a3d49 72%, #15161c 100%);
          box-shadow: 0 1px 2px rgba(0,0,0,.9), inset 0 0 0 1px rgba(0,0,0,.45); }
        .ts-bolt::after { content: ""; position: absolute; left: 2px; right: 2px; top: 5px; height: 1px; background: rgba(0,0,0,.6); transform: rotate(-32deg); }
        .ts-plate { position: relative; z-index: 2; display: flex; align-items: center; justify-content: center; gap: 10px;
          margin: 0 30px; padding: 9px 12px 8px; border-radius: 0 0 10px 10px;
          background: linear-gradient(180deg,#3b3e4b 0%,#20222b 55%,#2d3039 100%);
          box-shadow: inset 0 -1px 0 rgba(255,255,255,.14), inset 0 1px 0 rgba(0,0,0,.6), 0 6px 14px -6px #000;
          font-size: 10px; font-weight: 900; letter-spacing: .16em; color: #d9dce6; text-shadow: 0 -1px 0 rgba(0,0,0,.8), 0 1px 0 rgba(255,255,255,.12); white-space: nowrap; }
        .ts-plate-ten { width: 5px; height: 5px; border-radius: 50%; background: #ff2e88; box-shadow: 0 0 8px #ff2e88; }
        .ts-plate-mid { color: #ff5fa5; text-shadow: 0 0 10px rgba(255,46,136,.7), 0 -1px 0 rgba(0,0,0,.8); letter-spacing: .2em; }
        @media (max-width: 380px) { .ts-plate { margin: 0 24px; gap: 7px; font-size: 8.5px; letter-spacing: .1em; } .ts-plate-mid { letter-spacing: .12em; } }

        .ts-stage { --tx: -0.5; --ty: 0; --h0: clamp(200px, 62vw, 340px); position: relative; height: calc(var(--h0) + 74px); touch-action: pan-y; }
        .ts-pop { position: absolute; inset: 0; opacity: 0; }
        .ts-beams { position: absolute; inset: 0; overflow: hidden; }
        .ts-beams span { position: absolute; left: 50%; top: -18%; width: 3px; height: 150%; margin-left: -1.5px; transform-origin: 50% 0; opacity: 0;
          background: linear-gradient(180deg, rgba(255,255,255,.9), rgba(255,143,196,.5) 45%, transparent 88%); }
        .is-in .ts-beams span { animation: ts-beam 1.5s cubic-bezier(.2,.8,.2,1) both; }
        @keyframes ts-beam { 0% { opacity: 0; height: 0; } 35% { opacity: .95; } 100% { opacity: .6; height: 150%; } }
        .ts-floor { position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: calc(var(--h0) * .26 + 30px); overflow: hidden;
          -webkit-mask-image: linear-gradient(180deg, rgba(0,0,0,.35) 0%, #000 60%); mask-image: linear-gradient(180deg, rgba(0,0,0,.35) 0%, #000 60%); }
        .ts-floor line { stroke: #ff2e88; stroke-width: 1.4; stroke-opacity: .7; vector-effect: non-scaling-stroke; }
        .ts-glow { position: absolute; left: 6%; right: 6%; top: 6%; height: calc(var(--h0) * .7); border-radius: 50%;
          background: radial-gradient(closest-side, rgba(255,46,136,.5), rgba(255,46,136,.14) 58%, transparent 74%); }
        .ts-title { position: absolute; left: 50%; top: calc(var(--h0) * .42); width: min(80%, 390px); aspect-ratio: 4100 / 2130; margin-left: calc(min(80%, 390px) / -2);
          transform: perspective(640px) translateY(-50%) rotateX(calc(7deg + var(--ty) * -10deg)) rotateY(calc(var(--tx) * 22deg)); }
        .is-in .ts-pop { opacity: 1; animation: ts-don .7s cubic-bezier(.2,1.5,.35,1) both; }
        @keyframes ts-don { 0% { opacity: 0; transform: scale(2.3); } 55% { opacity: 1; transform: scale(.94); } 100% { opacity: 1; transform: scale(1); } }
        .ts-l { position: absolute; inset: 0; }
        .ts-l svg { display: block; width: 100%; height: 100%; overflow: visible; }

        /* 立体の三角の再生ボタン。動かすのは transform と opacity だけ(軽い) */
        .ts-san { position: absolute; z-index: 2; left: 50%; bottom: 8px; width: 124px; height: 116px; margin-left: -62px; padding: 0; border: 0; background: none; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
        .ts-san-kage { position: absolute; left: 20px; right: 16px; bottom: -2px; height: 20px; border-radius: 50%; background: radial-gradient(closest-side, rgba(0,0,0,.85), transparent); }
        .ts-san-wa { position: absolute; left: 8px; top: 4px; width: 108px; height: 108px; border-radius: 50%; border: 2px solid #ff8fc4; opacity: 0; }
        .ts-san-yure, .ts-san-yure svg { position: absolute; inset: 0; display: block; width: 100%; height: 100%; overflow: visible; }
        .ts-san-men { transition: transform .09s ease-out; }
        .ts-san:active .ts-san-men { transform: translate(5px, 11.5px); }
        .ts-san:focus-visible { outline: 3px solid #fff; outline-offset: 2px; border-radius: 18px; }
        .is-mi .ts-san-yure { animation: ts-yure 2.8s ease-in-out infinite; }
        .is-mi .ts-san-wa { animation: ts-wa 2.8s ease-out infinite; }
        .ts-san:active .ts-san-yure { animation-play-state: paused; }
        @keyframes ts-yure { 0%, 100% { transform: perspective(360px) rotateY(-24deg) translateY(0); } 50% { transform: perspective(360px) rotateY(24deg) translateY(-6px) scale(1.06); } }
        @keyframes ts-wa { 0% { opacity: .9; transform: scale(.62); } 70%, 100% { opacity: 0; transform: scale(1.22); } }

        .ts-first { display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 12px; font-weight: 900; letter-spacing: .3em; color: #ff5fa5; text-shadow: 0 0 12px rgba(255,46,136,.6); white-space: nowrap; }
        .ts-first-line { display: block; height: 1px; width: 34px; background: linear-gradient(90deg, transparent, #ff2e88); }
        .ts-first-line:last-child { transform: scaleX(-1); }
        .ts-em { background: linear-gradient(transparent 62%, rgba(255,46,136,.85) 62%); padding: 0 .08em; }
        .ts-screen { box-shadow: 0 0 0 1px #000, 0 0 0 4px #2b2d38, 0 0 0 5px #5d6270, 0 0 34px -4px rgba(255,46,136,.6), 0 24px 44px -22px #000; }
        .ts-screen::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 34%; pointer-events: none;
          background: linear-gradient(180deg, transparent, rgba(8,4,10,.82) 62%, rgba(8,4,10,.94)); }
        .ts-btn-wrap { position: absolute; left: 0; right: 0; bottom: 5.5%; z-index: 1; display: flex; justify-content: center; padding: 0 7%; }
        /* 台(黒い くぼみ)。ふたの下に 見える */
        .ts-btn { display: block; width: 100%; max-width: 320px; padding: 5px 5px 17px; border-radius: 999px;
          background: linear-gradient(180deg, #050306, #1b1017);
          box-shadow: 0 0 0 1px #6b7080, 0 0 0 3px #23242d, inset 0 3px 6px #000, 0 0 26px -2px rgba(255,46,136,.75), 0 18px 26px -12px #000; }
        /* ふた。下に 厚み(こい赤むらさき)を 9px。押すと 7px しずんで 厚みが 2px になる */
        .ts-btn-top { position: relative; display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 66px; padding: 9px 28px 9px 11px; border-radius: 999px; color: #fff;
          background: linear-gradient(180deg, #ff9cc9 0%, #ff4a99 30%, #ff2e88 56%, #d3116a 100%);
          box-shadow: inset 0 2px 0 rgba(255,255,255,.75), inset 0 -3px 0 rgba(120,0,60,.45), inset 0 0 0 1px rgba(255,255,255,.28),
            0 3px 0 #cf1470, 0 6px 0 #a90f5b, 0 9px 0 #830b46, 0 11px 0 #5e0630, 0 15px 14px -2px rgba(0,0,0,.8);
          transition: transform .09s ease-out, box-shadow .09s ease-out; }
        .ts-btn-top::before { content: ""; position: absolute; left: 14px; right: 14px; top: 4px; height: 42%; border-radius: 999px; pointer-events: none;
          background: linear-gradient(180deg, rgba(255,255,255,.55), rgba(255,255,255,0)); }
        .ts-screen:hover .ts-btn-top { transform: translateY(-1px); }
        .ts-screen:active .ts-btn-top { transform: translateY(9px);
          box-shadow: inset 0 2px 0 rgba(255,255,255,.55), inset 0 -2px 0 rgba(120,0,60,.45), inset 0 0 0 1px rgba(255,255,255,.2), 0 2px 0 #5e0630, 0 3px 4px rgba(0,0,0,.7); }
        .ts-screen:focus-visible { outline: 3px solid #fff; outline-offset: 4px; }
        /* 再生のしるし: 白い もり上がった 丸に ピンクの三角 */
        .ts-btn-icon { position: relative; flex: none; display: grid; place-items: center; width: 48px; height: 48px; border-radius: 50%;
          background: linear-gradient(180deg, #fff, #ffe3f0 60%, #f5b9d4);
          box-shadow: inset 0 2px 0 #fff, inset 0 -3px 0 rgba(190,40,110,.35), 0 2px 0 #a50d55, 0 4px 6px rgba(70,0,35,.55); }
        .ts-btn-icon svg { width: 26px; height: 26px; margin-left: 2px; fill: #e0157a; }
        .ts-btn-txt { position: relative; display: flex; flex-direction: column; align-items: flex-start; line-height: 1.15; text-align: left; }
        .ts-btn-main { font-size: clamp(17px, 5.2vw, 21px); font-weight: 900; letter-spacing: .06em; white-space: nowrap; text-shadow: 0 2px 0 rgba(140,0,70,.75); }
        .ts-btn-sub { margin-top: 3px; font-size: 10.5px; font-weight: 800; letter-spacing: .08em; white-space: nowrap; color: rgba(255,255,255,.92); text-shadow: 0 1px 0 rgba(140,0,70,.7); }
        @media (max-width: 350px) { .ts-btn-top { gap: 9px; min-height: 58px; padding-right: 18px; } .ts-btn-icon { width: 40px; height: 40px; } .ts-btn-icon svg { width: 22px; height: 22px; } }
        /* ほかの歌へ: 細いふちどりだけ。少しだけ 押せると分かる形 */
        .ts-sub2 { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 16px; border-radius: 999px; font-size: 12.5px; font-weight: 800; letter-spacing: .06em; color: #cdb4c2; white-space: nowrap;
          border: 1px solid rgba(255,143,196,.34); background: rgba(255,255,255,.035); box-shadow: inset 0 1px 0 rgba(255,255,255,.07), 0 2px 0 rgba(0,0,0,.45);
          transition: transform .09s ease-out; }
        .ts-sub2:active { transform: translateY(2px); box-shadow: inset 0 1px 0 rgba(255,255,255,.05); }
        .ts-sub2:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
        .ts-sub2-ya { font-size: 16px; line-height: 1; color: #ff8fc4; }
        .ts-spec { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 18px; list-style: none; padding: 0; }
        .ts-spec li { padding: 5px 11px; border-radius: 6px; font-size: 10.5px; font-weight: 900; letter-spacing: .14em; color: #c9ccd8;
          background: linear-gradient(180deg,#2b2d38,#191a21); box-shadow: inset 0 1px 0 rgba(255,255,255,.12), inset 0 0 0 1px rgba(0,0,0,.6); }
        @media (prefers-reduced-motion: reduce) {
          .ts-pop { opacity: 1; } .is-in .ts-pop { animation: none; }
          .ts-beams span { opacity: .6; } .is-in .ts-beams span { animation: none; }
          .is-mi .ts-san-yure, .is-mi .ts-san-wa { animation: none; }
          .ts-btn-top, .ts-sub2, .ts-san-men { transition: none; }
        }
      `}</style>
    </section>
  );
}
