"use client";
// 2026-12-30 ノブさん:「カードの一番上に。お正月に遊べるアプリ 作ってみました、みたいな形で、かっこいい形で。今回は 3D を駆使して。あまり重くならない程度で」
//   → 立体の羽子板2枚(黒漆の「新」・朱漆の「春」)が、カードの枠から はみ出して 羽根を打ち合う。うしろは 初日の出の富士山。
//   立体の中身は hanetsuki/hane3d.js(外の部品なし・約 30KB。近づいたときに はじめて読みこむ)。
//   動くのは 見えたときの 5秒と、さわったとき・スクロールしたとき だけ。止まったら 何も計算しない(2026-12-10「ずっと動き続けてるものは いらない」)。
//   1月15日(小正月)が終わると 自分で消える(年賀状のカードと同じ日)。ゲーム一覧(/games)には 残る。
import { useCallback, useEffect, useRef, useState } from "react";
import { Yuji_Syuku } from "next/font/google";
import type { HaneStage } from "@/components/hanetsuki/hane3d";
import { maru, mincho } from "@/lib/fonts";
import { useAida } from "@/lib/toki";

const fude = Yuji_Syuku({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
const URL = "https://roguepink.github.io/hanetsuki/";
const END = "2027-01-16T00:00:00+09:00";
const GOLD = "linear-gradient(180deg,#fff6d6 0%,#f3cf7c 38%,#c98f34 62%,#ffe9ad 100%)";
const SHOTS = [
  { src: "/games/hanetsuki/s1.webp", alt: "夜の縁日で、獅子舞と羽根を打ち合っている画面", k: "ねらって 打つ", tf: "rotateY(16deg)" },
  { src: "/games/hanetsuki/s2.webp", alt: "獅子舞の顔に 墨で落書きが入った画面", k: "顔に 墨!", tf: "translateY(-10px) scale(1.06)" },
  { src: "/games/hanetsuki/s3.webp", alt: "1台のスマホを はさんで、ふたりで対戦している画面", k: "ふたりで 対戦", tf: "rotateY(-16deg)" },
];

export default function HanetsukiCard() {
  const over = useAida(END, "2100-01-01T00:00:00+09:00");
  const wrap = useRef<HTMLDivElement>(null); // カードの 舞台の四角
  const cv = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HaneStage | null>(null);
  const [mode, setMode] = useState<"wait" | "3d" | "e">("wait"); // e = 立体が使えない端末(1枚の絵)
  const [hint, setHint] = useState(false);

  useEffect(() => {
    if (over) return;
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
        if (!hintT) hintT = window.setTimeout(() => setHint(true), 6200);
      }
    };
    const load = async () => {
      if (asked) return;
      asked = true;
      try {
        const { createHane } = await import("@/components/hanetsuki/hane3d");
        if (dead) return;
        const s = createHane(c, () => {
          const a = box.getBoundingClientRect(), b = c.getBoundingClientRect();
          return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height, r: 24 };
        });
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
  }, [over]);

  const point = useCallback((e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    stage.current?.tilt(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 1.4);
  }, []);
  const again = useCallback(() => {
    if (stage.current?.rally()) setHint(false);
  }, []);
  if (over) return null;

  return (
    <section id="hanetsuki" className="mx-auto max-w-3xl px-6 pt-28 sm:pt-36">
      <article className="relative rounded-[26px] bg-[linear-gradient(150deg,#ffeeb8,#b87a26_30%,#ffe9ad_55%,#8f5a18_80%,#f6d58a)] p-[2px] text-[#fdf3df] shadow-[0_26px_60px_-24px_rgba(60,5,12,0.75)]">
        <div className="relative rounded-[24px] bg-[#120a0c]">
          {/* 立体の舞台。キャンバスは カードより一回り大きく、羽子板が 枠から はみ出す */}
          <div ref={wrap} className={`relative rounded-t-[24px] sm:h-[430px] ${mode === "e" ? "aspect-[342/352] sm:aspect-auto" : "h-[352px] bg-[linear-gradient(180deg,#150713_0%,#5c0d18_55%,#b0361a_78%,#120a0c_100%)]"}`}>
            <canvas ref={cv} aria-hidden className={`pointer-events-none absolute -left-6 -top-[70px] h-[422px] w-[calc(100%+48px)] sm:-left-14 sm:h-[500px] sm:w-[calc(100%+112px)] ${mode === "e" ? "hidden" : ""}`} />
            {mode === "e" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src="/games/hanetsuki/poster.webp" alt="" className="pointer-events-none absolute -left-6 top-[-18%] h-auto w-[calc(100%+48px)] max-w-none sm:left-1/2 sm:top-[-70px] sm:w-[460px] sm:-translate-x-1/2 sm:[-webkit-mask-image:linear-gradient(90deg,transparent_4%,#000_16%,#000_84%,transparent_96%)]" />
            )}
            <button type="button" onClick={again} onPointerMove={point} onPointerLeave={() => stage.current?.tilt(0, 0)} aria-label="羽子板で 羽根を打ち合う" className="absolute inset-0 cursor-pointer rounded-t-[24px] [-webkit-tap-highlight-color:transparent]" />
            <p aria-hidden className={`${maru.className} pointer-events-none absolute inset-x-0 bottom-1 text-center text-[11px] font-bold tracking-[0.16em] text-[#f6d58a] transition-opacity duration-700 ${hint ? "opacity-90" : "opacity-0"}`}>
              さわると 打ち合います
            </p>
          </div>

          <div className="relative px-5 pb-9 pt-5 text-center sm:px-10 sm:pb-12">
            <h2 className={`${mincho.className} text-[clamp(17px,5vw,24px)] font-bold leading-relaxed tracking-[0.06em] text-[#fdf3df]`}>
              <span className="inline-block">お正月に 遊べるアプリ、</span>
              <span className="inline-block">作ってみました。</span>
            </h2>
            <p className={`${fude.className} mt-3 whitespace-nowrap leading-[1.12]`}>
              <span className="block bg-clip-text text-[clamp(54px,19vw,104px)] tracking-[-0.06em] text-transparent" style={{ backgroundImage: GOLD }}>
                はねつき
              </span>
              <span className="block bg-clip-text text-[clamp(38px,12.4vw,68px)] tracking-[0.12em] text-transparent [text-indent:0.12em]" style={{ backgroundImage: GOLD }}>
                大勝負
              </span>
            </p>
            <span aria-hidden className="mx-auto mt-4 block h-px w-44 bg-[linear-gradient(90deg,transparent,#e6b85c,transparent)]" />
            <p className={`${maru.className} mt-4 text-[14px] font-medium leading-loose text-[#f3e2cc] sm:text-base`}>
              <span className="inline-block">タップひとつで 打ち合う、</span>
              <span className="inline-block">お正月の はねつき。</span>
              <br />
              <span className="inline-block">打ちそこなうと、</span>
              <span className="inline-block">顔に 墨を ぬられます。</span>
            </p>

            <ul className="mx-auto mt-8 flex max-w-[460px] justify-center gap-2.5 [perspective:700px] sm:gap-4">
              {SHOTS.map((s) => (
                <li key={s.src} className="min-w-0 flex-1" style={{ transform: s.tf }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.src} alt={s.alt} width={300} height={533} loading="lazy" className="block h-auto w-full rounded-[10px] shadow-[0_14px_26px_-10px_rgba(0,0,0,0.9)] ring-1 ring-[#e6b85c]/80" />
                  <p className={`${maru.className} mt-2 whitespace-nowrap text-[11px] font-bold text-[#f6d58a] sm:text-[13px]`}>{s.k}</p>
                </li>
              ))}
            </ul>

            <a
              href={URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`${maru.className} mt-8 inline-flex items-center gap-3 rounded-full bg-[linear-gradient(180deg,#fff3c4,#e9b949)] px-10 py-4 text-[17px] font-bold text-[#6e0a16] shadow-[0_6px_0_#8a5a12,0_14px_26px_-8px_rgba(0,0,0,0.8)] transition active:translate-y-[3px] active:shadow-[0_3px_0_#8a5a12]`}
            >
              いますぐ 遊ぶ <span aria-hidden>→</span>
            </a>
            <p className={`${maru.className} mt-5 text-[12px] font-medium tracking-[0.06em] text-[#d9bf9c]`}>
              <span className="inline-block">無料・広告なし・登録いらず</span>
              <span className="hidden px-2 min-[380px]:inline-block" aria-hidden>
                /
              </span>
              <a href="/games" className="inline-block underline decoration-[#e6b85c]/60 underline-offset-4">
                ほかの ゲーム
              </a>
            </p>
          </div>
        </div>
      </article>
    </section>
  );
}
