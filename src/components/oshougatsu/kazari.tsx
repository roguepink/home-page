"use client";
// お正月版の飾り・コーナー(期間中だけ読みこむ。ふだんの日は 1バイトも読まない)。入口は index.tsx
import { useCallback, useEffect, useRef, useState } from "react";
import { Yuji_Syuku, Zen_Old_Mincho } from "next/font/google";
import { Fuukei, Hagoita, Hitsuji, Kadomatsu, Kagamimochi, Mizuhiki, Shishi, Tsuru, Ume, UmeEda } from "./e";

const fude = Yuji_Syuku({ weight: "400", subsets: ["latin"], display: "swap", preload: false, variable: "--sg-fude" });
const mincho = Zen_Old_Mincho({ weight: "500", subsets: ["latin"], display: "swap", preload: false, variable: "--sg-mincho" });

/** お正月の文字を ページ全体に効かせる */
export function Moji() {
  useEffect(() => {
    const c = document.documentElement.classList;
    const v = [fude.variable, mincho.variable];
    c.add(...v);
    return () => c.remove(...v);
  }, []);
  return null;
}

/** 上の帯の下: しめ縄と紙垂(しで) */
export function Shimenawa() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-full h-10 overflow-hidden">
      <div className="sg-nawa absolute inset-x-0 top-0 h-[11px]" />
      <div className="absolute inset-x-0 top-[8px] flex justify-around px-3">
        {Array.from({ length: 7 }, (_, i) => (
          <svg key={i} viewBox="0 0 20 34" className={`h-7 w-4 ${i > 4 ? "hidden sm:block" : ""}`}>
            {i % 2 ? (
              <path d="M10 0v8M6 8h8l1 20H5z M8 10v17M12 10v17" stroke="#b88637" strokeWidth="1.2" fill="#ecc978" />
            ) : (
              <path d="M7 0h7v9h5l-7 9h5L7 34l3-12H4l4-10H4z" fill="#fff" stroke="#d8cbb2" strokeWidth=".8" />
            )}
          </svg>
        ))}
      </div>
    </div>
  );
}

/** 最初の画面: 左右の門松と あいさつ */
export function HeroKazari({ delay }: { delay: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-3 mx-auto flex max-w-5xl items-end justify-between px-1 sm:bottom-6 sm:px-10">
      <span className="sg-deru block" style={{ animationDelay: `${delay}s` }}><Kadomatsu className="h-[min(23svh,150px)] w-auto sm:h-[260px]" /></span>
      <span className="sg-deru block" style={{ animationDelay: `${delay + 0.18}s` }}><Kadomatsu className="h-[min(23svh,150px)] w-auto -scale-x-100 sm:h-[260px]" /></span>
    </div>
  );
}
export function Aisatsu({ delay }: { delay: number }) {
  return (
    <div className="sg-deru mt-5" style={{ animationDelay: `${delay}s` }}>
      <p className="sg-fude text-[min(9.4vw,2.6rem)] leading-none text-pink">謹賀新年</p>
      <p className="mt-2 text-[11px] font-bold tracking-[0.3em] text-pink-light sm:text-sm">2027 ・ ひつじ年</p>
    </div>
  );
}

/** カードの まわりの飾り(上の水引と、角の朱印) */
export function WakuKazari({ kanji }: { kanji: string }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10">
      <Mizuhiki className="absolute -top-[52px] left-1/2 h-[66px] w-auto -translate-x-1/2" />
      <span className="sg-in sg-fude absolute -bottom-5 right-3 flex h-[52px] w-[52px] rotate-[-8deg] items-center justify-center rounded-[14px] text-[30px] leading-none text-[#fff6e6]">{kanji}</span>
    </div>
  );
}

/** カードと カードの間 */
export function Kugiri({ e }: { e: "ume" | "tsuru" | "hitsuji" | "hane" }) {
  return (
    <div aria-hidden className="pointer-events-none mb-12 flex items-end justify-center gap-5">
      {e === "ume" && <UmeEda className="h-20 w-auto" />}
      {e === "tsuru" && (<><Tsuru className="sg-tobu h-14 w-auto" /><Tsuru className="sg-tobu h-10 w-auto" iro="#1f7a47" /><Tsuru className="sg-tobu h-8 w-auto" iro="#d99a22" /></>)}
      {e === "hitsuji" && (<><Hitsuji className="sg-hane h-20 w-auto" /><Hitsuji className="sg-hane sg-okure h-14 w-auto" /></>)}
      {e === "hane" && <Hagoita className="h-24 w-auto" />}
    </div>
  );
}

export function UmeMark() {
  return (
    <svg viewBox="-12 -12 24 24" className="mx-1 inline-block h-4 w-4 align-[-3px]" aria-hidden>
      <Ume r={10} />
    </svg>
  );
}

/** いちばん下 */
export function Ashimoto() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0">
      <Fuukei className="h-52 w-full sm:h-72" />
      <div className="sg-nami h-6" />
    </div>
  );
}

// ───── お年賀のコーナー(獅子舞・おみくじ・鏡餅)
// ★ ここの言葉は Claude が書いたもの。凶は入れない(お正月に来てくれた人が みんな笑って帰れるように)
const KUJI = [
  { na: "大吉", uta: "思ったことを、全部やってみる年。", koto: "はじめの一歩は、小さくて大丈夫。" },
  { na: "大吉", uta: "「ありがとう」が、何度も返ってくる年。", koto: "先に言った人から、うれしくなる。" },
  { na: "中吉", uta: "のんびり歩いて、いい景色に会う年。", koto: "寄り道に、当たりがある。" },
  { na: "小吉", uta: "小さな「できた」が、積み重なる年。", koto: "きのうの自分に、拍手を。" },
  { na: "吉", uta: "なつかしい人と、また笑える年。", koto: "ひとこと送ってみると、吉。" },
  { na: "末吉", uta: "あとから じわじわ、良くなる年。", koto: "あせらず、あたたかい物を。" },
];

function kamifubuki() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.createElement("canvas");
  c.className = "pointer-events-none fixed inset-0 z-[60] h-full w-full";
  c.setAttribute("aria-hidden", "true");
  const g = c.getContext("2d");
  if (!g) return;
  const W = window.innerWidth, H = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = W * dpr;
  c.height = H * dpr;
  g.scale(dpr, dpr);
  document.body.appendChild(c);
  const IRO = ["#d99a22", "#ffd34d", "#c8202c", "#ffffff", "#1f7a47", "#f3a5b1"];
  const n = Math.min(170, Math.round(W / 3.2));
  const ps = Array.from({ length: n }, (_, i) => ({ x: W / 2 + (Math.random() - 0.5) * 70, y: H * 0.6, vx: (Math.random() - 0.5) * W * 1.7, vy: -H * (0.5 + Math.random() * 1.15), r: 4 + Math.random() * 6, a: Math.random() * 6, w: 3 + Math.random() * 8, c: IRO[i % 6], m: i % 4 === 0 }));
  let t0 = 0, last = 0;
  const loop = (now: number) => {
    if (!t0) t0 = last = now;
    const dt = Math.min(0.04, (now - last) / 1000), t = (now - t0) / 1000;
    last = now;
    g.clearRect(0, 0, W, H);
    g.globalAlpha = Math.max(0, Math.min(1, (3.8 - t) / 0.7));
    for (const p of ps) {
      p.vx *= 1 - 1.6 * dt;
      p.vy = Math.min(p.vy + H * 1.5 * dt, 170 + p.r * 9);
      p.x += p.vx * dt + Math.sin(t * 3 + p.a) * 0.8;
      p.y += p.vy * dt;
      p.a += p.w * dt;
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.a * 0.5);
      g.scale(1, 0.25 + 0.75 * Math.abs(Math.sin(p.a)));
      g.fillStyle = p.c;
      if (p.m) for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(Math.cos(k * 1.2566) * p.r * 0.7, Math.sin(k * 1.2566) * p.r * 0.7, p.r * 0.62, 0, 7); g.fill(); }
      else g.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.3);
      g.restore();
    }
    if (t < 3.8) requestAnimationFrame(loop);
    else c.remove();
  };
  requestAnimationFrame(loop);
}

export function OnengaCorner() {
  const [kami, setKami] = useState(0);
  const [kuji, setKuji] = useState<(typeof KUJI)[number] | null>(null);
  const [furu, setFuru] = useState(false);
  const mae = useRef(-1);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const gabu = () => {
    setKami((n) => n + 1);
    kamifubuki();
  };
  const hiku = useCallback(() => {
    if (furu) return;
    setKuji(null);
    setFuru(true);
    timer.current = window.setTimeout(() => {
      let i = Math.floor(Math.random() * KUJI.length);
      if (i === mae.current) i = (i + 1) % KUJI.length;
      mae.current = i;
      setFuru(false);
      setKuji(KUJI[i]);
      if (KUJI[i].na === "大吉") kamifubuki();
    }, 1150);
  }, [furu]);

  return (
    <section id="onenga" className="mx-auto max-w-3xl px-6 pt-24">
      <div className="sg-onenga relative rounded-[26px] px-5 pb-10 pt-14 text-center sm:px-12">
        <Mizuhiki className="absolute -top-[44px] left-1/2 h-[88px] w-auto -translate-x-1/2" />
        <h2 className="sg-fude text-[min(6.5vw,2.3rem)] leading-snug text-[#ffe9b8]"><span className="inline-block">明けまして</span><span className="inline-block">おめでとうございます</span></h2>
        <p className="mt-3 text-sm leading-loose text-[#ffe9d6]"><span className="inline-block">去年は ありがとうございました。</span><span className="inline-block">今年も よろしくお願いします。</span></p>

        <div className="mt-9 grid gap-8 sm:grid-cols-2">
          <div>
            <button type="button" onClick={gabu} aria-label="獅子舞に かんでもらう" className="sg-osu mx-auto block">
              <span key={kami} className={`block ${kami ? "sg-gabu" : ""}`}><Shishi className="mx-auto h-44 w-auto" /></span>
            </button>
            <p className="sg-fude mt-3 min-h-[1.6em] text-xl text-[#ffd98a]" aria-live="polite">{kami ? (kami % 5 === 0 ? "もう じゅうぶん 福が来た!" : "がぶっ! 福が来た") : "タップすると、かんでくれます"}</p>
            <p className="mt-1 text-xs text-[#ffdfc8]">獅子舞に かまれると、一年元気に過ごせるそうです</p>
          </div>
          <div>
            <button type="button" onClick={hiku} aria-label="おみくじを引く" className="sg-osu mx-auto block">
              <span className={`sg-hako ${furu ? "sg-furu" : ""}`}>
                {[0, 1, 2, 3, 4, 5].map((k) => <span key={k} className="sg-men sg-fude" style={{ transform: `rotateY(${k * 60}deg) translateZ(41.6px)` }}>{k % 2 ? "" : "おみくじ"}</span>)}
                <span className="sg-futa" />
              </span>
            </button>
            <p className="sg-fude mt-3 min-h-[1.6em] text-xl text-[#ffd98a]">{furu ? "ガラガラ…" : kuji ? "もう一度 引いてみる?" : "タップして おみくじ"}</p>
          </div>
        </div>

        <div aria-live="polite">
          {kuji && (
            <div className="sg-fuda mx-auto mt-6 max-w-[300px] px-6 py-7 text-[#3a1c14]">
              <p className="text-[11px] font-bold tracking-[0.3em] text-[#a3162a]">ROGUE PINK おみくじ</p>
              <p className="sg-fude mt-2 text-6xl leading-tight text-[#c8202c]">{kuji.na}</p>
              <p className="mt-3 text-[15px] font-bold leading-relaxed [word-break:auto-phrase]">{kuji.uta}</p>
              <p className="mt-2 text-sm leading-relaxed text-[#6b4a38] [word-break:auto-phrase]">{kuji.koto}</p>
            </div>
          )}
        </div>
        <Kagamimochi className="mx-auto mt-9 h-32 w-auto" />
      </div>
    </section>
  );
}

/** 0時をまたいだ瞬間だけ: 紅白の幕がしまって ひらく */
export function Maku({ onEnd }: { onEnd: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onEnd, 3400);
    return () => window.clearTimeout(t);
  }, [onEnd]);
  return (
    <div aria-hidden className="sg-maku pointer-events-none fixed inset-0 z-[70] overflow-hidden">
      <span className="sg-maku-l" /><span className="sg-maku-r" />
      <p className="sg-maku-ji sg-fude absolute inset-0 flex flex-col items-center justify-center text-center text-[min(20vw,8rem)] leading-tight">謹賀新年<span className="mt-3 text-[min(7vw,2.4rem)]">2027</span></p>
    </div>
  );
}
