"use client";
// 2026-12-31 ノブさん(1回目):「いきなり 3D が現れて『アップデートしました』という形で。面白さ・ポップ・3D を織りまぜた 迫力のある形に」
// 2026-12-31 ノブさん(2回目):「羽子板のカードの下に。なんと! ナンプレのアプリが ものすごいアップデートをしました! みたいな表現で。
//   重たくない程度に がっちり 3D で、新しくアップデートした仕組みを表現して。スクロールして現れた瞬間に すぐ。でも激しくなく 徐々に。
//   とにかくポップに、楽しさ満開に」
//   → 「なんと!」の ふきだし → 盤から数字が飛び出す → 「ナ・ン・プ・レ」の ぷっくり札(1 見た目)→ 光るマスから たね(2 宝さがし)
//     → 庭で 芽 → 花(3 なかまの庭)→ 札が はねて 音符(4 BGM)→ 鬼が出て ねこが豆まき → お多福(5 節分)→「大型アップデート!」
//   舞台の下の字幕が 動きに合わせて 1〜5 を順に出す。下の 5つの箱も 同じ番号で光る。
//   立体の中身は nanpure/pop3d.js(外の部品なし・送るとき 約10KB。近づいたときに はじめて読みこむ)。ねこ・鬼・お多福は アプリの絵(1枚の webp)。
//   動くのは 見えたときの 約9秒と、さわったとき・スクロールしたとき だけ。止まったら 何も計算しない。
//   遊ぶ先は ホームページの写し /games/nanpure/index.html(末尾が / だと 中の絵が読めない)。
import { useCallback, useEffect, useRef, useState } from "react";
import type { PopStage } from "@/components/nanpure/pop3d";
import { maru, pop } from "@/lib/fonts";

const URL = "/games/nanpure/index.html";
const SHEET = "/nanpure-update/pop-setsubun.webp"; // ねこ・鬼・逃げる鬼・お多福(アプリの絵を 1枚に)
const COLORS = ["#ff5c8a", "#f5b800", "#2fd08f", "#3fb6ff", "#8b6cff"];
const DARK = ["#c2335f", "#b98600", "#17985f", "#1f82c4", "#5d43c9"];
const SHOTS = [
  { src: "/nanpure-update/pop-home.webp", alt: "ねこと 色つきの立体の「ナ・ン・プ・レ」が並ぶ、新しい はじめの画面", k: "新しい 見た目", tf: "rotateY(16deg)" },
  { src: "/nanpure-update/pop-play.webp", alt: "盤の中に きらきら光る 宝さがしのマスがある、遊んでいる画面", k: "光る 宝さがし", tf: "translateY(-10px) scale(1.06)" },
  { src: "/nanpure-update/pop-niwa.webp", alt: "花や生きものが ふえていく、なかまの庭の画面", k: "なかまの 庭", tf: "rotateY(-16deg)" },
];
// 6つの 新しい しかけ。n = 立体の動きの番号(字幕と同じ)。oni = 絵文字のかわりに 鬼の絵
const NEWS = [
  // 2027-01-01 星座めぐりを いちばん上に足した(n: 0 = 立体の動きには出てこない)
  { n: 0, icon: "⭐", bg: "#1d2466", lip: "#e3b94f", t: "星座めぐり", s: ["1回クリアで 星が3つ。", "お話つきの 88星座"], tag: "いちばん 新しい" },
  { n: 2, icon: "✨", bg: "#fff1b8", lip: "#f2cf55", t: "宝さがしマス", s: ["光るマスで", "たねが もらえる"] },
  { n: 3, icon: "🌱", bg: "#c9f5e2", lip: "#6fd9aa", t: "なかまの庭", s: ["花を 育てて", "生きもの 22種"] },
  { n: 1, icon: "🎨", bg: "#ffd6e2", lip: "#f592b0", t: "見た目を 一新", s: ["ぷっくり 立体の", "ボタンが はねる"] },
  { n: 4, icon: "🎵", bg: "#d6ecff", lip: "#86c4f2", t: "BGM つき", s: ["場面ごとの 音楽", "オフも できる"] },
  { n: 5, icon: "", bg: "#ffe0d6", lip: "#f5a58a", t: "節分の おまつり", s: ["ねこが 豆まき、", "鬼は外・福は内"], tag: "1月16日から" },
];
// 舞台の下の字幕(立体の動きと同じ番号)
const CAP: Record<number, { c: string; t: string }> = {
  1: { c: "#ff5c8a", t: "ぷっくり 立体の 新しい見た目" },
  2: { c: "#e0a800", t: "光るマスから たねが ぽん!" },
  3: { c: "#22b877", t: "植えると 芽が出て 花が さく" },
  4: { c: "#3fb6ff", t: "場面ごとに 音楽が 流れる" },
  5: { c: "#8b6cff", t: "節分は 鬼は外・福は内!" },
};
const TITLE = [
  { t: "なんと!", cls: "text-[clamp(34px,11vw,60px)]", rain: true },
  { t: "ナンプレのアプリが", cls: "text-[clamp(18px,5.4vw,30px)] text-[#4a50d6]", rain: false },
  { t: "ものすごい", cls: "text-[clamp(30px,9.4vw,54px)]", rain: true },
  { t: "アップデートを しました!", cls: "text-[clamp(18px,5.6vw,36px)]", rain: true },
];
const START = TITLE.reduce<number[]>((a, l, i) => [...a, i ? a[i - 1] + TITLE[i - 1].t.length : 0], []); // 字の通し番号(色と はねる順)

/** 節分の絵の 1こま(0 ねこ / 1 鬼 / 2 逃げる鬼 / 3 お多福) */
const Koma = ({ i, className }: { i: number; className: string }) => (
  <span aria-hidden className={`inline-block bg-no-repeat ${className}`} style={{ backgroundImage: `url(${SHEET})`, backgroundSize: "400% 100%", backgroundPosition: `${(i / 3) * 100}% 0` }} />
);

export default function NanpurePopCard() {
  const wrap = useRef<HTMLDivElement>(null); // カードの 舞台の四角
  const cv = useRef<HTMLCanvasElement>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const stage = useRef<PopStage | null>(null);
  const [mode, setMode] = useState<"wait" | "3d" | "e">("wait"); // e = 立体が使えない端末(1枚の絵)
  const [near, setNear] = useState(false); // 近づいたら 絵を読む
  const [step, setStep] = useState(0); // 字幕の番号
  const [wow, setWow] = useState(false); // 「なんと!」の ふきだし
  const [hint, setHint] = useState(false);
  const [on, setOn] = useState(false); // 見出しが見えたら 字が はねる
  const wowT = useRef(0);

  const nanto = useCallback(() => {
    setWow(true);
    window.clearTimeout(wowT.current);
    wowT.current = window.setTimeout(() => setWow(false), 1900);
  }, []);

  useEffect(() => {
    const box = wrap.current, c = cv.current, h = head.current;
    if (!box || !c || !h) return;
    if (typeof IntersectionObserver === "undefined") {
      const t = window.setTimeout(() => {
        setMode("e");
        setNear(true);
        setOn(true);
      }, 0);
      return () => window.clearTimeout(t);
    }
    let dead = false, asked = false, seen = false, began = false, hintT = 0;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const begin = () => {
      const s = stage.current;
      if (!s || !seen || began) return;
      began = true;
      if (calm) s.still();
      else {
        s.start();
        nanto();
        hintT = window.setTimeout(() => setHint(true), 9500);
      }
    };
    const sheet = () =>
      new Promise<HTMLImageElement | null>((ok) => {
        const im = new Image();
        im.onload = () => ok(im);
        im.onerror = () => ok(null);
        im.src = SHEET;
      });
    const load = async () => {
      if (asked) return;
      asked = true;
      setNear(true);
      try {
        const [{ createPop }, im] = await Promise.all([import("@/components/nanpure/pop3d"), sheet()]);
        if (dead) return;
        const s = createPop(
          c,
          () => {
            const a = box.getBoundingClientRect(), b = c.getBoundingClientRect();
            return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height, r: 27 };
          },
          { pop: pop.style.fontFamily, maru: maru.style.fontFamily },
          im,
          (n) => setStep(n),
        );
        if (!s) throw new Error("no webgl");
        stage.current = s;
        setMode("3d");
        begin();
      } catch {
        if (!dead) setMode("e");
      }
    };
    // 近づいたら 読みこむ / 少しでも見えたら すぐ動かす / 見えなくなったら 止める
    const nearIO = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && (nearIO.disconnect(), load()), { rootMargin: "800px 0px" });
    nearIO.observe(box);
    const look = new IntersectionObserver(
      (es) => {
        const e = es[es.length - 1];
        if (e.intersectionRatio >= 0.3) {
          seen = true;
          begin();
        }
        if (seen) stage.current?.show(e.isIntersecting);
      },
      { threshold: [0, 0.3] },
    );
    look.observe(box);
    // 見出しは 見出しが見えたときに はねる
    const hop = new IntersectionObserver((es) => es.some((e) => e.intersectionRatio >= 0.6) && (hop.disconnect(), setOn(true)), { threshold: [0.6] });
    hop.observe(h);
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
      setStep(0);
    };
    c.addEventListener("webglcontextlost", lost);
    return () => {
      dead = true;
      window.clearTimeout(hintT);
      window.clearTimeout(wowT.current);
      nearIO.disconnect();
      look.disconnect();
      hop.disconnect();
      ro?.disconnect();
      window.removeEventListener("scroll", lean);
      c.removeEventListener("webglcontextlost", lost);
      stage.current?.dispose();
      stage.current = null;
    };
  }, [nanto]);

  const point = useCallback((e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    stage.current?.tilt(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 1.4);
  }, []);
  const again = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // 動きを減らす設定の人には 動かさない
    if (stage.current?.again()) {
      setHint(false);
      nanto();
    }
  }, [nanto]);

  const cap = CAP[step];
  return (
    <section id="nanpure-pop" className="mx-auto max-w-3xl px-6 pt-28 sm:pt-36">
      <style>{`
        .npc-ji { display: inline-block; transform-origin: 50% 80%; }
        .npc-on .npc-ji { animation: npc-hop .7s cubic-bezier(.3,1.5,.5,1) both; }
        @keyframes npc-hop { 0% { transform: scale(1) } 35% { transform: scale(1.14,.9) } 65% { transform: scale(.95,1.07) } 100% { transform: none } }
        .npc-wow { transition: transform .5s cubic-bezier(.3,1.7,.5,1), opacity .35s; }
        .npc-cap { animation: npc-cap .45s cubic-bezier(.3,1.6,.5,1) both; }
        @keyframes npc-cap { 0% { opacity: 0; transform: translateY(8px) scale(.85) } 100% { opacity: 1; transform: none } }
        .npc-new { transition: box-shadow .4s, transform .4s cubic-bezier(.3,1.7,.5,1); }
        .npc-btn { transition: transform .35s cubic-bezier(.3,1.8,.5,1), box-shadow .2s; }
        .npc-btn:hover { transform: translateY(-3px) scale(1.03); }
        .npc-btn:active { transform: translateY(6px) scale(.97); box-shadow: 0 2px 0 #13804f, 0 8px 16px -8px rgba(0,0,0,.4); transition-duration: .08s; }
        @media (prefers-reduced-motion: reduce) { .npc-on .npc-ji, .npc-cap { animation: none } .npc-wow, .npc-new, .npc-btn, .npc-btn:hover, .npc-btn:active { transition: none; transform: none } }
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
            {/* 「なんと!」の ふきだし(動き始めに ぽんっと出て 消える) */}
            <p aria-hidden className={`${pop.className} npc-wow pointer-events-none absolute left-1/2 top-[34%] -ml-[90px] w-[180px] -rotate-6 rounded-[28px] border-[4px] border-white bg-[#ff5c8a] py-2 text-center text-[40px] leading-none text-white shadow-[0_6px_0_#c2335f,0_16px_30px_-10px_rgba(35,39,126,.6)] [text-shadow:0_3px_0_#c2335f] ${wow ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}>
              なんと!
            </p>
            <button type="button" onClick={again} onPointerMove={point} onPointerLeave={() => stage.current?.tilt(0, 0)} aria-label="ナンプレの 新しい しかけを もう一度 見る" className="absolute inset-0 cursor-pointer rounded-t-[27px] [-webkit-tap-highlight-color:transparent]" />
          </div>
          {/* 字幕: 動きに合わせて 1〜5(舞台のすぐ下) */}
          <div aria-hidden className="pointer-events-none relative -mt-1 flex h-11 items-center justify-center">
            {cap ? (
              <p key={step} className={`${maru.className} npc-cap inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-white py-1.5 pl-1.5 pr-4 text-[15px] font-bold text-[#23277e] shadow-[0_4px_0_#e2dcfb,0_8px_16px_-8px_rgba(35,39,126,.45)] max-[359px]:text-[13.5px]`}>
                <span className={`${pop.className} grid h-6 w-6 place-items-center rounded-full text-[13px] text-white`} style={{ background: cap.c }}>
                  {step}
                </span>
                {cap.t}
              </p>
            ) : (
              <p className={`${maru.className} text-[12px] font-bold tracking-[0.12em] text-[#6b62d9] transition-opacity duration-700 ${hint ? "opacity-90" : "opacity-0"}`}>さわると もう一度 見られます</p>
            )}
          </div>

          <div className="relative px-5 pb-10 pt-2 text-center max-[359px]:px-3 sm:px-10 sm:pb-12">
            <p className={`${maru.className} inline-flex items-center gap-1.5 rounded-full bg-white py-1 pl-1.5 pr-4 text-[14px] font-bold text-[#4a50d6] shadow-[0_4px_0_#dcd6fb]`}>
              {near ? <Koma i={0} className="h-7 w-7" /> : <span className="inline-block h-7 w-7" />}
              やさしいナンプレ
            </p>
            <h2 ref={head} className={`${pop.className} ${on ? "npc-on" : ""} mt-4 leading-[1.32]`} aria-label="なんと! ナンプレのアプリが ものすごい アップデートを しました!">
              {TITLE.map((line, li) => (
                <span key={line.t} aria-hidden className={`block whitespace-nowrap ${line.cls} ${li === 0 ? "-rotate-3" : ""}`}>
                  {[...line.t].map((ch, i) => {
                    const k = START[li] + i;
                    return ch === " " ? (
                      <span key={i} className="inline-block w-[0.3em]" />
                    ) : (
                      <span key={i} className="npc-ji" style={{ ...(line.rain ? { color: COLORS[k % 5], textShadow: `0 3px 0 ${DARK[k % 5]}, 0 6px 10px rgba(35,39,126,.18)` } : {}), animationDelay: `${k * 0.04}s` }}>
                        {ch}
                      </span>
                    );
                  })}
                </span>
              ))}
            </h2>
            <p className={`${maru.className} mx-auto mt-4 max-w-[30em] text-[15px] font-bold leading-loose text-[#3b3f8f] max-[359px]:text-[14px] sm:text-base`}>
              <span className="inline-block">遊ぶたびに 楽しみが ふえる、</span>
              <span className="inline-block">6つの 新しい しかけ。</span>
            </p>

            <ul className="mx-auto mt-6 grid max-w-[520px] grid-cols-2 gap-3 text-left max-[359px]:gap-2 sm:gap-4">
              {NEWS.map((x) => {
                const lit = x.n > 0 && step === x.n;
                return (
                  <li
                    key={x.t}
                    className={`npc-new relative rounded-[20px] bg-white p-3 max-[359px]:p-2.5 sm:p-4 ${x.tag ? "col-span-2 flex items-center gap-3" : ""} ${lit ? "-translate-y-1" : ""}`}
                    style={{ boxShadow: lit ? `0 5px 0 ${x.lip}, 0 0 0 3px ${x.lip}, 0 12px 22px -10px rgba(35,39,126,.4)` : "0 5px 0 #e6e1fb, 0 10px 20px -12px rgba(35,39,126,.35)" }}
                  >
                    <span aria-hidden className={`grid shrink-0 place-items-center rounded-[14px] text-[24px] ${x.tag ? "h-14 w-14" : "h-11 w-11"}`} style={{ background: x.bg, boxShadow: `0 4px 0 ${x.lip}` }}>
                      {x.icon ? x.icon : near ? <Koma i={1} className="h-12 w-12" /> : null}
                    </span>
                    {x.n > 0 && (
                      <span aria-hidden className={`${pop.className} absolute right-2.5 top-2.5 grid h-5 w-5 place-items-center rounded-full text-[11px] text-white`} style={{ background: CAP[x.n].c }}>
                        {x.n}
                      </span>
                    )}
                    <div className="min-w-0">
                      {x.tag && <span className={`${maru.className} mb-1 block w-fit rounded-full bg-[#ff5c8a] px-2.5 py-0.5 text-[12px] font-bold text-white`}>{x.tag}</span>}
                      <p className={`${maru.className} ${x.tag ? "" : "mt-2.5"} whitespace-nowrap text-[16px] font-bold leading-snug text-[#23277e] max-[359px]:text-[14.5px]`}>{x.t}</p>
                      <p className={`${maru.className} mt-1 text-[13.5px] font-medium leading-relaxed text-[#545899] max-[359px]:text-[12.5px]`}>
                        {x.s.map((w) => (
                          <span key={w} className="inline-block">
                            {w}
                          </span>
                        ))}
                      </p>
                    </div>
                  </li>
                );
              })}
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
