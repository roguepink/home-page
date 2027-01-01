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

export default function ThemeSongCard() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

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
          <div ref={ref} className="ts-stage" role="img" aria-label="立体の題字「なんでもあり!」">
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

            <div className="mt-6">
              {open ? (
                <YouTubeEmbed id={THEME_SONG.VIDEO} vertical autoPlay poster={THEME_SONG.POSTER} busKey="theme-song-card" />
              ) : (
                <button
                  type="button"
                  onClick={() => setOpen(true)}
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
                  <span className="absolute inset-x-0 bottom-[5%] flex justify-center">
                    <span className="ts-play transition-transform group-hover:scale-105 group-active:translate-y-[2px]">
                      <svg viewBox="0 0 24 24" className="h-6 w-6 fill-white" aria-hidden>
                        <path d="M8 5v14l11-7z" />
                      </svg>
                      MV を見る
                    </span>
                  </span>
                </button>
              )}
            </div>

            <ul className="ts-spec" aria-label="この動画について">
              <li>{THEME_SONG.HI} 公開</li>
              <li>{THEME_SONG.NAGASA}</li>
              <li>音が出ます</li>
            </ul>
            <Link href="/music" className="mt-5 inline-block text-[13px] font-bold text-[#ff8fc4] underline decoration-[#ff8fc4]/50 underline-offset-4">
              ほかの歌も聴く(歌のページへ)
            </Link>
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

        .ts-stage { --tx: -0.5; --ty: 0; position: relative; height: clamp(200px, 62vw, 340px); touch-action: pan-y; }
        .ts-pop { position: absolute; inset: 0; opacity: 0; }
        .ts-beams { position: absolute; inset: 0; overflow: hidden; }
        .ts-beams span { position: absolute; left: 50%; top: -18%; width: 3px; height: 150%; margin-left: -1.5px; transform-origin: 50% 0; opacity: 0;
          background: linear-gradient(180deg, rgba(255,255,255,.9), rgba(255,143,196,.5) 45%, transparent 88%); }
        .is-in .ts-beams span { animation: ts-beam 1.5s cubic-bezier(.2,.8,.2,1) both; }
        @keyframes ts-beam { 0% { opacity: 0; height: 0; } 35% { opacity: .95; } 100% { opacity: .6; height: 150%; } }
        .ts-floor { position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: 26%; overflow: hidden;
          -webkit-mask-image: linear-gradient(180deg, rgba(0,0,0,.35) 0%, #000 60%); mask-image: linear-gradient(180deg, rgba(0,0,0,.35) 0%, #000 60%); }
        .ts-floor line { stroke: #ff2e88; stroke-width: 1.4; stroke-opacity: .7; vector-effect: non-scaling-stroke; }
        .ts-glow { position: absolute; left: 6%; right: 6%; top: 8%; bottom: 22%; border-radius: 50%;
          background: radial-gradient(closest-side, rgba(255,46,136,.5), rgba(255,46,136,.14) 58%, transparent 74%); }
        .ts-title { position: absolute; left: 50%; top: 42%; width: min(80%, 390px); aspect-ratio: 4100 / 2130; margin-left: calc(min(80%, 390px) / -2);
          transform: perspective(640px) translateY(-50%) rotateX(calc(7deg + var(--ty) * -10deg)) rotateY(calc(var(--tx) * 22deg)); }
        .is-in .ts-pop { opacity: 1; animation: ts-don .7s cubic-bezier(.2,1.5,.35,1) both; }
        @keyframes ts-don { 0% { opacity: 0; transform: scale(2.3); } 55% { opacity: 1; transform: scale(.94); } 100% { opacity: 1; transform: scale(1); } }
        .ts-l { position: absolute; inset: 0; }
        .ts-l svg { display: block; width: 100%; height: 100%; overflow: visible; }

        .ts-first { display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 12px; font-weight: 900; letter-spacing: .3em; color: #ff5fa5; text-shadow: 0 0 12px rgba(255,46,136,.6); white-space: nowrap; }
        .ts-first-line { display: block; height: 1px; width: 34px; background: linear-gradient(90deg, transparent, #ff2e88); }
        .ts-first-line:last-child { transform: scaleX(-1); }
        .ts-em { background: linear-gradient(transparent 62%, rgba(255,46,136,.85) 62%); padding: 0 .08em; }
        .ts-screen { box-shadow: 0 0 0 1px #000, 0 0 0 4px #2b2d38, 0 0 0 5px #5d6270, 0 0 34px -4px rgba(255,46,136,.6), 0 24px 44px -22px #000; }
        .ts-play { display: inline-flex; align-items: center; gap: 8px; padding: 13px 26px 13px 20px; border-radius: 999px; font-size: 16px; font-weight: 900; letter-spacing: .06em; color: #fff;
          background: linear-gradient(180deg,#ff5fa5,#ff2e88 52%,#c80f62); box-shadow: 0 0 0 2px #fff, 0 0 0 5px rgba(0,0,0,.55), 0 5px 0 5px #7a0a45, 0 16px 30px -8px rgba(0,0,0,.8); }
        .ts-spec { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 18px; list-style: none; padding: 0; }
        .ts-spec li { padding: 5px 11px; border-radius: 6px; font-size: 10.5px; font-weight: 900; letter-spacing: .14em; color: #c9ccd8;
          background: linear-gradient(180deg,#2b2d38,#191a21); box-shadow: inset 0 1px 0 rgba(255,255,255,.12), inset 0 0 0 1px rgba(0,0,0,.6); }
        @media (prefers-reduced-motion: reduce) {
          .ts-pop { opacity: 1; } .is-in .ts-pop { animation: none; }
          .ts-beams span { opacity: .6; } .is-in .ts-beams span { animation: none; }
        }
      `}</style>
    </section>
  );
}
