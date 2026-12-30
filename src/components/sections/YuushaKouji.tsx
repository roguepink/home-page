"use client";
// 2026-12-30 ノブさん:「作り込み中です、という形で止めておいて。中には入れなくて、進めているようすを 3D で見せたり、一部だけ見せたり。
//   作り終わったら もうすぐ遊べる形にしたいので、その報告も書いて」
//   → 設計図の線だけの巨大なボスを、4人が下から組み立てている立体の工事現場。進みぐあいは yuusha/susumi.ts の1か所で直す。
//   立体の動かし方の決まりは もとのカード(YuushaCard)と同じ: 動くのは 見えたとき・さわったとき・スクロールしたとき だけ。
import { useCallback, useEffect, useRef, useState } from "react";
import type { YuuStage } from "@/components/yuusha/yuu3d";
import { DEKITA, NEWS, SUSUMI, WARIAI } from "@/components/yuusha/susumi";
import { maru, mincho, pop } from "@/lib/fonts";

const NOZOKI = [
  { src: "/yuusha-kouji/hashiru.webp", alt: "4人の勇者が草原の道を走り、青い門をめざしている、作りかけの画面", k: "走る", tf: "rotateY(18deg)" },
  { src: "/yuusha-kouji/kage.webp", alt: "暗やみの中で目だけが赤く光る、角のはえた何かの影", k: "うらの ボス?", tf: "translateY(-10px) scale(1.06)" },
  { src: "/yuusha-kouji/tobu.webp", alt: "勇者たちが草原の道から空へ飛び立ったところの、作りかけの画面", k: "そのまま 飛ぶ", tf: "rotateY(-18deg)" },
];
const SHIRUSHI = {
  ok: { j: "できた", c: "bg-[#2fbf71] text-[#04240f]" },
  ima: { j: "作っています", c: "bg-[#ffc53d] text-[#4a2300]" },
  mada: { j: "これから", c: "border border-[#8d80b8] text-[#c9bfe6]" },
};
const DEKA = { textShadow: `${Array.from({ length: 6 }, (_, i) => `0 ${i + 1}px 0 #b23a06`).join(",")},0 8px 0 #3d0f3a,0 16px 20px rgba(0,0,0,.6)` };

export default function YuushaKouji() {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const stage = useRef<YuuStage | null>(null);
  const [mode, setMode] = useState<"wait" | "3d" | "e">("wait"); // e = 立体が使えない端末(1枚の絵)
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
        if (!hintT) hintT = window.setTimeout(() => setHint(true), 7800);
      }
    };
    const load = async () => {
      if (asked) return;
      asked = true;
      try {
        const sora = new Image();
        sora.src = "/games/yuusha/sora.webp";
        const [{ createKouji }] = await Promise.all([
          import("@/components/yuusha/kouji3d"),
          new Promise((ok, ng) => {
            sora.onload = ok;
            sora.onerror = ng;
          }),
        ]);
        if (dead) return;
        const s = createKouji(
          c,
          () => {
            const a = box.getBoundingClientRect(), b = c.getBoundingClientRect();
            return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height, r: 24 };
          },
          sora,
          WARIAI,
        );
        if (!s) throw new Error("no webgl");
        stage.current = s;
        setMode("3d");
        begin();
      } catch {
        if (!dead) setMode("e");
      }
    };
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
          <div ref={wrap} className={`relative rounded-t-[24px] sm:h-[430px] ${mode === "e" ? "aspect-[342/352] sm:aspect-auto" : "h-[352px] bg-[linear-gradient(180deg,#0a0d2c_0%,#101640_72%,#140d2e_100%)]"}`}>
            <canvas ref={cv} aria-hidden className={`pointer-events-none absolute -left-6 -top-[70px] h-[422px] w-[calc(100%+48px)] sm:-left-14 sm:h-[500px] sm:w-[calc(100%+112px)] ${mode === "e" ? "hidden" : ""}`} />
            {mode === "e" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src="/yuusha-kouji/poster.webp" alt="" className="pointer-events-none absolute -left-6 top-[-19.9%] h-auto w-[calc(100%+48px)] max-w-none sm:left-1/2 sm:top-[-70px] sm:w-[462px] sm:-translate-x-1/2" />
            )}
            <button type="button" onClick={again} onPointerMove={point} onPointerLeave={() => stage.current?.tilt(0, 0)} aria-label="勇者たちが 巨大なボスを組み立てているところを もう一度見る" className="absolute inset-0 cursor-pointer rounded-t-[24px] [-webkit-tap-highlight-color:transparent]" />
          </div>

          {/* 工事現場の 黄色と黒の帯 */}
          <p className={`${pop.className} pointer-events-none relative z-10 -mx-3 -mt-1 -rotate-2 bg-[repeating-linear-gradient(-45deg,#1b1630_0_14px,#ffc53d_14px_28px)] py-[7px] text-center shadow-[0_10px_18px_-6px_rgba(0,0,0,0.8)] sm:-mx-5`}>
            <span className="block whitespace-nowrap bg-[#ffc53d] py-1 text-[clamp(18px,5.8vw,30px)] leading-tight tracking-[0.06em] text-[#1b1630]">{DEKITA ? "もうすぐ 遊べます!" : "ただいま 作り込み中です"}</span>
          </p>

          <div className="relative px-4 pb-9 pt-5 text-center sm:px-10 sm:pb-12">
            <p aria-hidden className={`${maru.className} pointer-events-none h-5 text-[11px] font-bold tracking-[0.16em] text-[#ffd98a] transition-opacity duration-700 ${hint ? "opacity-90" : "opacity-0"}`}>
              さわると もう一度 組み立てます
            </p>
            <h2 className={`${pop.className} mt-3 whitespace-nowrap text-[clamp(22px,7.6vw,56px)] leading-tight text-[#ffd23c]`} style={DEKA}>
              ゆうしゃの たいれつ
            </h2>
            <p className={`${mincho.className} mt-6 text-[clamp(17px,4.9vw,24px)] font-bold leading-relaxed tracking-[0.06em] text-[#ffe9b0]`}>
              <span className="inline-block">もっと すごい冒険に、</span>
              <span className="inline-block">{DEKITA ? "作りなおしました。" : "作りなおしています。"}</span>
            </p>
            <p className={`${maru.className} mt-4 text-[14px] font-medium leading-loose text-[#ddd4f5] sm:text-base`}>
              <span className="inline-block">地面を 走って 仲間と強くなり、</span>
              <span className="inline-block">そのまま 空へ 飛び立つ。</span>
              <br />
              <span className="inline-block">{DEKITA ? "あと すこしだけ、" : "できあがるまで、"}</span>
              <span className="inline-block">{DEKITA ? "お待ちください。" : "中へは 入れません。"}</span>
              <span className="inline-block">{DEKITA ? "いまは ここから のぞけます。" : "少しだけ、のぞいてみてください。"}</span>
            </p>

            <ul className="mx-auto mt-9 flex max-w-[460px] justify-center gap-2.5 [perspective:700px] sm:gap-4">
              {NOZOKI.map((s) => (
                <li key={s.src} className="min-w-0 flex-1" style={{ transform: s.tf }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.src} alt={s.alt} width={360} height={640} loading="lazy" className="block h-auto w-full rounded-[10px] shadow-[0_14px_26px_-10px_rgba(0,0,0,0.9)] ring-1 ring-[#ffd24a]/80" />
                  <p className={`${maru.className} mt-2 whitespace-nowrap text-[11px] font-bold text-[#ffd98a] sm:text-[13px]`}>{s.k}</p>
                </li>
              ))}
            </ul>

            {/* いまの ようす(中身は yuusha/susumi.ts) */}
            <div className={`${maru.className} mx-auto mt-10 max-w-[460px] rounded-[16px] border border-[#5a4a8c] bg-[#1d1440] px-4 py-5 text-left sm:px-6`}>
              <h3 className="text-center text-[15px] font-bold tracking-[0.1em] text-[#ffd98a]">いまの ようす</h3>
              <ul className="mt-4 space-y-2.5">
                {SUSUMI.map((s) => (
                  <li key={s.na} className="flex items-center justify-between gap-3 text-[13px] font-medium leading-snug text-[#eee8ff] sm:text-[15px]">
                    <span>{s.na}</span>
                    <span className={`w-[6.6em] shrink-0 rounded-full py-1 text-center text-[11px] font-bold ${SHIRUSHI[s.jotai].c}`}>{SHIRUSHI[s.jotai].j}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 border-t border-[#4a3c78] pt-4">
                {NEWS.slice(0, 2).map((n) => (
                  <p key={n.hi + n.bun} className="text-[13px] leading-relaxed text-[#d6ccf2]">
                    <b className="mr-2 text-[#ffd98a]">{n.hi}</b>
                    {n.bun}
                  </p>
                ))}
                <p className="mt-3 text-[13px] font-bold leading-relaxed text-white">{DEKITA ? "作り込みが おわりました。もうすぐ ここから 遊べるようになります。" : "できあがったら、ここで お知らせします。"}</p>
              </div>
            </div>

            <p className={`${maru.className} mt-7 text-[13px] font-medium tracking-[0.06em] text-[#b9acd9]`}>
              待っている あいだに{" "}
              <a href="/games" className="inline-block py-1 underline decoration-[#ffc53d]/60 underline-offset-4">
                ほかの ゲーム
              </a>
            </p>
          </div>
        </div>
      </article>
    </section>
  );
}
