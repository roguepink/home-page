"use client";
// 2026-12-31 ノブさん:「ほかのカードと同じように 3D で表したカードを。今回は いちばん力を入れた感じで。いきなり 3D が現れて
//   『アップデートしました』という形で。ほかのカードとは ひと味ちがう見た目で、面白さ・ポップ・3D を織りまぜた 迫力のある形に」
//   → 平らなナンプレの盤から 数字が いっせいに飛び出して サイコロに → 「ナ・ン・プ・レ」の立体の札が 空から どーん → ねこが ぴょん
//     → 「大型アップデート!」の札が はね上がる。色は アプリの 新しい見た目(ピンク・黄・ミント・水色・ぶどう・藍)と そろえた。
//   立体の中身は nanpure/pop3d.js(外の部品なし・約 25KB。近づいたときに はじめて読みこむ)。
//   動くのは 見えたときの 5秒と、さわったとき・スクロールしたとき だけ。止まったら 何も計算しない。
//   遊ぶ先は ホームページの写し /games/nanpure/index.html(末尾が / だと 中の絵が読めない)。
import { useCallback, useEffect, useRef, useState } from "react";
import type { PopStage } from "@/components/nanpure/pop3d";
import { maru, pop } from "@/lib/fonts";

const URL = "/games/nanpure/index.html";
const COLORS = ["#ff5c8a", "#f5b800", "#2fd08f", "#3fb6ff", "#8b6cff"];
const DARK = ["#c2335f", "#b98600", "#17985f", "#1f82c4", "#5d43c9"];
const SHOTS = [
  { src: "/nanpure-update/pop-home.webp", alt: "ねこと 色つきの立体の「ナ・ン・プ・レ」が並ぶ、新しい はじめの画面", k: "新しい 見た目", tf: "rotateY(16deg)" },
  { src: "/nanpure-update/pop-play.webp", alt: "盤の中に きらきら光る 宝さがしのマスがある、遊んでいる画面", k: "光る 宝さがし", tf: "translateY(-10px) scale(1.06)" },
  { src: "/nanpure-update/pop-niwa.webp", alt: "花や生きものが ふえていく、なかまの庭の画面", k: "なかまの 庭", tf: "rotateY(-16deg)" },
];
const NEWS = [
  { icon: "✨", bg: "#fff1b8", lip: "#f2cf55", t: "宝さがしマス", s: ["光るマスを", "うめると、", "たねが 手に入る"] },
  { icon: "🌱", bg: "#c9f5e2", lip: "#6fd9aa", t: "なかまの庭", s: ["たねを 植えて", "育てる。", "生きもの図鑑", "22種・", "季節の 着がえ"] },
  { icon: "🎨", bg: "#ffd6e2", lip: "#f592b0", t: "見た目を 一新", s: ["ぷっくり", "立体的。", "見やすく、", "楽しく"] },
  { icon: "🎵", bg: "#d6ecff", lip: "#86c4f2", t: "BGM つき", s: ["場面ごとの", "音楽。", "流す・", "流さないを", "選べる"] },
];
const TITLE = ["まるごと", "新しく なりました!"];
const START = [0, TITLE[0].length]; // 見出しの字の 通し番号(色と はねる順)の はじまり

export default function NanpurePopCard() {
  const wrap = useRef<HTMLDivElement>(null); // カードの 舞台の四角
  const cv = useRef<HTMLCanvasElement>(null);
  const stage = useRef<PopStage | null>(null);
  const [mode, setMode] = useState<"wait" | "3d" | "e">("wait"); // e = 立体が使えない端末(1枚の絵)
  const [hint, setHint] = useState(false);
  const [on, setOn] = useState(false); // 見えたら 見出しの字が はねる

  useEffect(() => {
    const box = wrap.current, c = cv.current;
    if (!box || !c) return;
    if (typeof IntersectionObserver === "undefined") {
      const t = window.setTimeout(() => {
        setMode("e");
        setOn(true);
      }, 0);
      return () => window.clearTimeout(t);
    }
    let dead = false, asked = false, seen = false, hintT = 0, titleT = 0;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const begin = () => {
      const s = stage.current;
      if (!s || !seen) return;
      if (calm) s.still();
      else {
        s.start();
        if (!hintT) hintT = window.setTimeout(() => setHint(true), 6000);
      }
    };
    const load = async () => {
      if (asked) return;
      asked = true;
      try {
        const { createPop } = await import("@/components/nanpure/pop3d");
        if (dead) return;
        const s = createPop(
          c,
          () => {
            const a = box.getBoundingClientRect(), b = c.getBoundingClientRect();
            return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height, r: 27 };
          },
          { pop: pop.style.fontFamily, maru: maru.style.fontFamily },
        );
        if (!s) throw new Error("no webgl");
        stage.current = s;
        setMode("3d");
        begin();
      } catch {
        if (!dead) setMode("e");
      }
    };
    // 近づいたら 読みこむ / 見えたら 動かす / 見えなくなったら 止める
    const near = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && (near.disconnect(), load()), { rootMargin: "500px 0px" });
    near.observe(box);
    const look = new IntersectionObserver(
      (es) => {
        const e = es[es.length - 1];
        if (e.intersectionRatio >= 0.45) {
          if (!seen) titleT = window.setTimeout(() => setOn(true), calm ? 0 : 2600);
          seen = true;
          begin();
        }
        if (seen) stage.current?.show(e.isIntersecting);
      },
      { threshold: [0, 0.45] },
    );
    look.observe(box);
    // スクロールすると 少しずつ角度がかわる
    const lean = () => {
      if (calm || !stage.current) return;
      const r = box.getBoundingClientRect(), k = (r.top + r.height / 2) / window.innerHeight - 0.5;
      if (k > -0.9 && k < 0.9) stage.current.tilt(-k * 0.7, k * 1.1);
    };
    window.addEventListener("scroll", lean, { passive: true });
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => stage.current?.resize());
    ro?.observe(c);
    const lost = (e: Event) => {
      e.preventDefault();
      setMode("e");
    };
    c.addEventListener("webglcontextlost", lost);
    return () => {
      dead = true;
      window.clearTimeout(hintT);
      window.clearTimeout(titleT);
      near.disconnect();
      look.disconnect();
      ro?.disconnect();
      window.removeEventListener("scroll", lean);
      c.removeEventListener("webglcontextlost", lost);
      stage.current?.dispose();
      stage.current = null;
    };
  }, []);

  const point = useCallback((e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    stage.current?.tilt(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 1.4);
  }, []);
  const again = useCallback(() => {
    if (stage.current?.again()) setHint(false);
  }, []);

  return (
    <section id="nanpure-pop" className="mx-auto max-w-3xl px-6 pt-28 sm:pt-36">
      <style>{`
        .npc-ji { display: inline-block; }
        .npc-on .npc-ji { animation: npc-hop .62s cubic-bezier(.3,1.6,.5,1) both; }
        @keyframes npc-hop { 0% { transform: translateY(0) scale(1) } 30% { transform: translateY(-9px) scale(1.1,.93) } 60% { transform: translateY(2px) scale(.95,1.06) } 100% { transform: none } }
        .npc-btn { transition: transform .35s cubic-bezier(.3,1.8,.5,1), box-shadow .2s; }
        .npc-btn:hover { transform: translateY(-3px) scale(1.03); }
        .npc-btn:active { transform: translateY(6px) scale(.97); box-shadow: 0 2px 0 #13804f, 0 8px 16px -8px rgba(0,0,0,.4); transition-duration: .08s; }
        @media (prefers-reduced-motion: reduce) { .npc-on .npc-ji { animation: none } .npc-btn, .npc-btn:hover, .npc-btn:active { transition: none; transform: none } }
      `}</style>
      <article className="relative rounded-[30px] bg-[linear-gradient(135deg,#ff5c8a,#ffcf3a_28%,#2fd08f_52%,#3fb6ff_76%,#8b6cff)] p-[3px] text-[#23277e] shadow-[0_10px_0_#2c2f9e,0_36px_60px_-18px_rgba(0,0,0,0.8)]">
        <div className="relative rounded-[27px] bg-[#fffaf6]">
          {/* 立体の舞台。キャンバスは カードより一回り大きく、札やサイコロが 枠から はみ出す */}
          <div ref={wrap} className={`relative h-[360px] rounded-t-[27px] sm:h-[440px] ${mode === "3d" ? "" : "overflow-hidden bg-[linear-gradient(160deg,#ffe3ec,#fffaf6_45%,#dff1ff)]"}`}>
            <canvas ref={cv} aria-hidden className={`pointer-events-none absolute -left-6 -top-[90px] h-[450px] w-[calc(100%+48px)] sm:-left-14 sm:-top-[100px] sm:h-[540px] sm:w-[calc(100%+112px)] ${mode === "e" ? "hidden" : ""}`} />
            {mode === "e" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src="/nanpure-update/pop-poster.webp" alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top" />
            )}
            <button type="button" onClick={again} onPointerMove={point} onPointerLeave={() => stage.current?.tilt(0, 0)} aria-label="ナンプレの札を もう一度 はねさせる" className="absolute inset-0 cursor-pointer rounded-t-[27px] [-webkit-tap-highlight-color:transparent]" />
            <p aria-hidden className={`${maru.className} pointer-events-none absolute inset-x-0 bottom-1 text-center text-[12px] font-bold tracking-[0.12em] text-[#6b62d9] transition-opacity duration-700 ${hint ? "opacity-90" : "opacity-0"}`}>
              さわると もう一度 はねます
            </p>
          </div>

          <div className="relative px-5 pb-10 pt-4 text-center max-[359px]:px-3 sm:px-10 sm:pb-12">
            <p className={`${maru.className} inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-[14px] font-bold text-[#4a50d6] shadow-[0_4px_0_#dcd6fb]`}>
              <span aria-hidden>🐱</span>やさしいナンプレ
            </p>
            <h2 className={`${pop.className} ${on ? "npc-on" : ""} mt-4 leading-[1.25]`} aria-label={TITLE.join(" ")}>
              {TITLE.map((line, li) => (
                <span key={line} aria-hidden className={`block whitespace-nowrap ${li ? "text-[clamp(26px,8.1vw,52px)]" : "text-[clamp(20px,6vw,32px)]"}`}>
                  {[...line].map((ch, i) => {
                    const k = START[li] + i;
                    return ch === " " ? (
                      <span key={i} className="inline-block w-[0.3em]" />
                    ) : (
                      <span key={i} className="npc-ji" style={{ color: COLORS[k % 5], textShadow: `0 3px 0 ${DARK[k % 5]}, 0 6px 10px rgba(35,39,126,.18)`, animationDelay: `${k * 0.05}s` }}>
                        {ch}
                      </span>
                    );
                  })}
                </span>
              ))}
            </h2>
            <p className={`${maru.className} mx-auto mt-4 max-w-[30em] text-[15px] font-bold leading-loose text-[#3b3f8f] max-[359px]:text-[14px] sm:text-base`}>
              <span className="inline-block">ぷっくり 立体の</span> <span className="inline-block">新しい見た目に、</span>
              <span className="inline-block">宝さがしと 庭そだて。</span>
              <span className="inline-block">音楽も つきました。</span>
            </p>

            <ul className="mx-auto mt-6 grid max-w-[520px] grid-cols-2 gap-3 text-left max-[359px]:gap-2 sm:gap-4">
              {NEWS.map((x) => (
                <li key={x.t} className="rounded-[20px] bg-white p-3 max-[359px]:p-2.5 shadow-[0_5px_0_#e6e1fb,0_10px_20px_-12px_rgba(35,39,126,.35)] sm:p-4">
                  <span aria-hidden className="grid h-11 w-11 place-items-center rounded-[14px] text-[24px]" style={{ background: x.bg, boxShadow: `0 4px 0 ${x.lip}` }}>
                    {x.icon}
                  </span>
                  <p className={`${maru.className} mt-2.5 whitespace-nowrap text-[16px] font-bold leading-snug text-[#23277e] max-[359px]:text-[14.5px]`}>{x.t}</p>
                  <p className={`${maru.className} mt-1 text-[13.5px] font-medium leading-relaxed text-[#545899] max-[359px]:text-[12.5px]`}>
                    {x.s.map((w) => (
                      <span key={w} className="inline-block">
                        {w}
                      </span>
                    ))}
                  </p>
                </li>
              ))}
            </ul>

            <ul className="mx-auto mt-8 flex max-w-[460px] justify-center gap-2.5 [perspective:700px] sm:gap-4">
              {SHOTS.map((s) => (
                <li key={s.src} className="min-w-0 flex-1" style={{ transform: s.tf }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.src} alt={s.alt} width={300} height={533} loading="lazy" className="block h-auto w-full rounded-[14px] shadow-[0_14px_24px_-12px_rgba(35,39,126,0.7)] ring-[3px] ring-white" />
                  <p className={`${maru.className} mt-2 whitespace-nowrap text-[12px] font-bold text-[#4a50d6] sm:text-[14px]`}>{s.k}</p>
                </li>
              ))}
            </ul>

            <a
              href={URL}
              className={`${maru.className} npc-btn mt-9 inline-flex items-center gap-3 rounded-full bg-[linear-gradient(180deg,#5fe6ad,#22b877)] px-11 py-4 text-[19px] font-bold text-white shadow-[0_8px_0_#13804f,0_18px_26px_-10px_rgba(0,0,0,0.45)] [text-shadow:0_2px_0_rgba(10,90,55,.45)]`}
            >
              あそんでみる <span aria-hidden>→</span>
            </a>
            <p className={`${maru.className} mt-5 text-[13px] font-bold tracking-[0.04em] text-[#7a7cb8]`}>
              <span className="inline-block">無料・広告なし・登録いらず</span>
              <span className="hidden px-2 min-[380px]:inline-block" aria-hidden>
                /
              </span>
              <a href="/games" className="mx-auto block w-fit underline decoration-[#8b6cff]/50 underline-offset-4 min-[380px]:inline-block">
                ほかの ゲーム
              </a>
            </p>
          </div>
        </div>
      </article>
    </section>
  );
}
