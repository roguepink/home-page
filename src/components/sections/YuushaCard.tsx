"use client";
// 2026-12-30 ノブさん:「羽子板アプリの1個下に。伝説の あのアプリが 3D になって帰ってきた、みたいな ちょっと大げさな形で。3D なイメージのカードで」
//   → むかしのドット絵の4人が はじけて 金の「3D」の字になり、立体になった4人が カードの枠から 飛び出す。
//   立体の中身は yuusha/yuu3d.js(外の部品なし。近づいたときに はじめて読みこむ)。羽子板のカードと同じく、
//   動くのは 見えたときの 7秒と、さわったとき・スクロールしたとき だけ。止まったら 何も計算しない。
import { useCallback, useEffect, useRef, useState } from "react";
import type { YuuStage } from "@/components/yuusha/yuu3d";
import { maru, mincho, pop } from "@/lib/fonts";

const URL = "/games/yuusha/index.html";
const SHOTS = [
  { src: "/games/yuusha/s1.webp", alt: "光の玉に守られて、草原の「こうげき +36%」の門へ走っていく画面", k: "走って 強くなる", tf: "rotateY(18deg)" },
  { src: "/games/yuusha/s2.webp", alt: "火山の前で、巨大な竜のボスと戦っている画面", k: "巨大な ボス", tf: "translateY(-10px) scale(1.06)" },
  { src: "/games/yuusha/s3.webp", alt: "目玉の月の下で、バリアを張って、角のあるどくろの悪魔と戦っている裏ステージの画面", k: "裏ステージ", tf: "rotateY(-18deg)" },
];
// 字の厚み: 1px ずつ ずらした影を重ねる
const atsumi = (n: number, c: string, last: string) => [...Array.from({ length: n }, (_, i) => `0 ${i + 1}px 0 ${c}`), last].join(",");
const DEKA = { textShadow: atsumi(8, "#b23a06", "0 10px 0 #3d0f3a, 0 18px 22px rgba(0,0,0,.6)") };
const NAMAE = { textShadow: atsumi(4, "#3b2a9c", "0 9px 14px rgba(0,0,0,.6)") };

export default function YuushaCard() {
  const wrap = useRef<HTMLDivElement>(null); // カードの 舞台の四角
  const cv = useRef<HTMLCanvasElement>(null);
  const stage = useRef<YuuStage | null>(null);
  const [mode, setMode] = useState<"wait" | "3d" | "e">("wait"); // e = 立体が使えない端末(1枚の絵)
  const [mukashi, setMukashi] = useState(false); // むかしのドット絵の場面
  const [hint, setHint] = useState(false);

  useEffect(() => {
    const box = wrap.current, c = cv.current;
    if (!box || !c) return;
    if (typeof IntersectionObserver === "undefined") {
      const t = window.setTimeout(() => setMode("e"), 0);
      return () => window.clearTimeout(t);
    }
    let dead = false, asked = false, seen = false, hintT = 0;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const begin = () => {
      const s = stage.current;
      if (!s || !seen) return;
      if (calm) s.still();
      else {
        s.start();
        if (!hintT) hintT = window.setTimeout(() => setHint(true), 7400);
      }
    };
    const load = async () => {
      if (asked) return;
      asked = true;
      try {
        const sora = new Image();
        sora.src = "/games/yuusha/sora.webp";
        const [{ createYuu }] = await Promise.all([
          import("@/components/yuusha/yuu3d"),
          new Promise((ok, ng) => {
            sora.onload = ok;
            sora.onerror = ng;
          }),
        ]);
        if (dead) return;
        const s = createYuu(
          c,
          () => {
            const a = box.getBoundingClientRect(), b = c.getBoundingClientRect();
            return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height, r: 24 };
          },
          sora,
          setMukashi,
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
      if (k > -0.9 && k < 0.9) stage.current.tilt(k * 1.1, -k * 1.2);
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
    <section id="yuusha" className="mx-auto max-w-3xl px-6 pt-32 sm:pt-36">
      <article className="relative rounded-[26px] bg-[linear-gradient(150deg,#ffe27a,#ff8a1e_26%,#8a4ad8_58%,#3a6cf0_80%,#ffd24a)] p-[2px] text-[#f4efff] shadow-[0_26px_60px_-24px_rgba(40,12,90,0.8)]">
        <div className="relative rounded-[24px] bg-[#140d2e]">
          {/* 立体の舞台。キャンバスは カードより一回り大きく、「3D」の字と 勇者たちが 枠から はみ出す */}
          <div ref={wrap} className={`relative rounded-t-[24px] sm:h-[430px] ${mode === "e" ? "aspect-[342/352] sm:aspect-auto" : "h-[352px] bg-[linear-gradient(180deg,#0a0d2c_0%,#101640_72%,#140d2e_100%)]"}`}>
            <canvas ref={cv} aria-hidden className={`pointer-events-none absolute -left-6 -top-[70px] h-[422px] w-[calc(100%+48px)] sm:-left-14 sm:h-[500px] sm:w-[calc(100%+112px)] ${mode === "e" ? "hidden" : ""}`} />
            {mode === "e" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src="/games/yuusha/poster.webp" alt="" className="pointer-events-none absolute -left-6 top-[-19.9%] h-auto w-[calc(100%+48px)] max-w-none sm:left-1/2 sm:top-[-70px] sm:w-[462px] sm:-translate-x-1/2 sm:[-webkit-mask-image:linear-gradient(90deg,transparent_4%,#000_16%,#000_84%,transparent_96%)]" />
            )}
            {/* むかしのゲームの せりふの窓 */}
            <p aria-hidden className={`${maru.className} pointer-events-none absolute inset-x-5 top-5 mx-auto max-w-[380px] rounded-[8px] border-[3px] border-white bg-[#05071c] px-4 py-3 text-[14px] font-bold leading-relaxed tracking-[0.06em] text-white transition-opacity duration-200 sm:text-[16px] ${mode === "3d" && mukashi ? "opacity-100" : "opacity-0"}`}>
              あれから 2か月半……
              <br />
              4人の ようすが おかしい!
            </p>
            <button type="button" onClick={again} onPointerMove={point} onPointerLeave={() => stage.current?.tilt(0, 0)} aria-label="勇者たちが ドット絵から 3D に変わるところを もう一度見る" className="absolute inset-0 cursor-pointer rounded-t-[24px] [-webkit-tap-highlight-color:transparent]" />
          </div>

          <div className="relative px-4 pb-9 pt-1 text-center sm:px-10 sm:pb-12">
            <p aria-hidden className={`${maru.className} pointer-events-none h-5 text-[11px] font-bold tracking-[0.16em] text-[#ffd98a] transition-opacity duration-700 ${hint ? "opacity-90" : "opacity-0"}`}>
              さわると もう一度 変身します
            </p>
            <p className={`${mincho.className} mt-3 text-[clamp(18px,5.4vw,27px)] font-bold tracking-[0.1em] text-[#ffe9b0]`}>伝説の あのアプリが……</p>
            <h2 className={`${pop.className} mt-2 [perspective:500px]`}>
              <span className="block [transform:rotateX(16deg)]" style={DEKA}>
                <span className="block whitespace-nowrap text-[clamp(34px,11.6vw,76px)] leading-[1.12] text-[#ffd23c]">3Dになって</span>
                <span className="block whitespace-nowrap text-[clamp(38px,13.2vw,90px)] leading-[1.14] tracking-[-0.02em] text-[#fff3c9]">帰ってきた!!</span>
              </span>
            </h2>
            <span aria-hidden className="mx-auto mt-8 block h-px w-44 bg-[linear-gradient(90deg,transparent,#ffc53d,transparent)]" />
            <p className={`${pop.className} mt-5 whitespace-nowrap text-[clamp(25px,7.6vw,42px)] tracking-[0.04em] text-white`} style={NAMAE}>
              ゆうしゃの たいれつ
            </p>
            <p className={`${maru.className} mt-4 inline-block rounded-full border-2 border-white bg-[#e8453a] px-5 py-1.5 text-[13px] font-bold tracking-[0.06em] text-white sm:text-[15px]`}>走って、飛ぶ 3D シューティング</p>
            <p className={`${maru.className} mt-5 text-[14px] font-medium leading-loose text-[#ddd4f5] sm:text-base`}>
              <span className="inline-block">ドット絵だった 4人が、</span>
              <span className="inline-block">ついに 画面から 飛び出した。</span>
              <br />
              <span className="inline-block">めざすは 空のかなた、</span>
              <span className="inline-block">魔王の城。</span>
            </p>

            <ul className="mx-auto mt-9 flex max-w-[460px] justify-center gap-2.5 [perspective:700px] sm:gap-4">
              {SHOTS.map((s) => (
                <li key={s.src} className="min-w-0 flex-1" style={{ transform: s.tf }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.src} alt={s.alt} width={360} height={640} loading="lazy" className="block h-auto w-full rounded-[10px] shadow-[0_14px_26px_-10px_rgba(0,0,0,0.9)] ring-1 ring-[#ffd24a]/80" />
                  <p className={`${maru.className} mt-2 whitespace-nowrap text-[11px] font-bold text-[#ffd98a] sm:text-[13px]`}>{s.k}</p>
                </li>
              ))}
            </ul>

            <a
              href={URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`${maru.className} mt-8 inline-flex items-center gap-3 rounded-full bg-[linear-gradient(180deg,#ffe88a,#ffa51f)] px-10 py-4 text-[17px] font-bold text-[#5a1c00] shadow-[0_6px_0_#a4480a,0_14px_26px_-8px_rgba(0,0,0,0.8)] transition active:translate-y-[3px] active:shadow-[0_3px_0_#a4480a]`}
            >
              いますぐ 旅立つ <span aria-hidden>→</span>
            </a>
            <p className={`${maru.className} mt-5 text-[12px] font-medium tracking-[0.06em] text-[#b9acd9]`}>
              <span className="inline-block">無料・広告なし・登録いらず</span>
              <span className="hidden px-2 min-[380px]:inline-block" aria-hidden>
                /
              </span>
              <a href="/games" className="inline-block underline decoration-[#ffc53d]/60 underline-offset-4">
                ほかの ゲーム
              </a>
            </p>
            <p className={`${maru.className} mt-3 text-[11px] text-[#9d90c0]`}>※「伝説」は、作った本人が 言っています。</p>
          </div>
        </div>
      </article>
    </section>
  );
}
