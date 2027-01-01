"use client";
// 2026-12-31 ノブさん:「年末ということもあって、いつもの執筆の出し方と違って、3D を使って ちょっと大きめに。デザインも一新したい」
//   → 執筆「くだらない話が、宝物だ」を、トップに大きな1枚で出す。
//   立体の絵: 大みそかの夜、丸いテーブルを 形も色も ばらばらの仲間が囲んでいる(文章の「男か女か、どんな仕事か…関係がない」を絵にした)。
//   外の部品なし・CSS の立体だけ(軽い・古い iPhone でも出る)。動くのは 見えたときの 6秒と、さわったとき・スクロールしたときだけ。
//   本文はこのカードの中で全部読める・ノブの声で聞ける(ReadAloud。段落タップで読み直しも)。執筆の一覧(/writing)にも ふつうに載っている。
//   1月15日(小正月)が終わると 自分で消える(年賀状・はねつきのカードと同じ日)。
import { useCallback, useEffect, useRef, useState } from "react";
import ReadAloud from "@/components/ReadAloud";
import { WRITING_ENTRIES } from "@/app/writing/entries";
import { maru, mincho } from "@/lib/fonts";
import { useAida } from "@/lib/toki";

const SLUG = "2026-12-31-kudaranai-hanashi-ga-takaramono";
const END = "2027-01-16T00:00:00+09:00";

// テーブルを囲む仲間(形・色・ふきだし)。角度は テーブルの上の位置
const NAKAMA = [
  { a: 90, kata: "maru", iro: "#ff8fb8", fuki: "♪" },
  { a: 135, kata: "shikaku", iro: "#7fd3ff", fuki: "!" },
  { a: 180, kata: "sankaku", iro: "#ffd36b", fuki: "w" },
  { a: 225, kata: "hoshi", iro: "#b9a2ff", fuki: "…" },
  { a: 270, kata: "rokkaku", iro: "#8ff0c0", fuki: "?" },
  { a: 315, kata: "hishi", iro: "#ffb37a", fuki: "♡" },
  { a: 0, kata: "kapuseru", iro: "#ff7a7a", fuki: "!!" },
  { a: 45, kata: "hart", iro: "#ffe6f0", fuki: "♪" },
] as const;

// テーブルの上の小さな物(グラス・お皿)
const MONO = [
  { x: 50, y: 50, s: 30, t: "sara" },
  { x: 36, y: 40, s: 12, t: "glass" },
  { x: 64, y: 42, s: 12, t: "glass" },
  { x: 40, y: 63, s: 12, t: "glass" },
  { x: 61, y: 61, s: 12, t: "glass" },
  { x: 50, y: 33, s: 16, t: "sara" },
  { x: 33, y: 52, s: 14, t: "sara" },
  { x: 67, y: 53, s: 14, t: "sara" },
];

export default function NenmatsuShippitsuCard() {
  const over = useAida(END, "2100-01-01T00:00:00+09:00");
  const entry = WRITING_ENTRIES.find((e) => e.slug === SLUG);
  const stage = useRef<HTMLDivElement>(null);
  const [play, setPlay] = useState(0); // 数が変わるたびに ふきだしが もう一度出る
  const [open, setOpen] = useState(false);

  // テーブルを ゆっくり回す(6秒で止まる)・スクロールで のぞきこむ角度が少しかわる。
  //   テーブルは CSS の立体(--spin・--tilt)。仲間は テーブルの中に入れず、同じ計算で 画面の位置を出して立たせる
  //   (iPhone の Safari は 立体の入れ子を平らにつぶすことがあり、仲間が寝てしまったため・2026-12-31)
  const now = useRef({ spin: 0, tilt: 62 });
  const hito = useRef<(HTMLDivElement | null)[]>([]);
  const place = useCallback(() => {
    const el = stage.current;
    if (!el) return;
    const { spin, tilt } = now.current;
    el.style.setProperty("--spin", `${spin}deg`);
    el.style.setProperty("--tilt", `${tilt}deg`);
    const W = el.clientWidth, H = el.clientHeight;
    const R = Math.min(430, W * 0.78) * 0.4; // 仲間の座る輪(テーブルの半径の 8割)
    const cx = W / 2, cy = H * 0.6, ox = W / 2, oy = H * 0.18, d = 900; // 透視の中心と距離(CSS と同じ)
    const t = (tilt * Math.PI) / 180;
    NAKAMA.forEach((n, i) => {
      const h = hito.current[i];
      if (!h) return;
      const th = ((n.a + spin) * Math.PI) / 180;
      const X = R * Math.cos(th), Y = R * Math.sin(th);
      const yy = Y * Math.cos(t), zz = Y * Math.sin(t);
      const k = d / (d - zz);
      const x = ox + (cx + X - ox) * k, y = oy + (cy + yy - oy) * k;
      h.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%) scale(${k.toFixed(3)})`;
      h.style.zIndex = String(100 + Math.round(zz));
    });
  }, []);
  const spin = useCallback(
    (add: number) => {
      setPlay((n) => n + 1);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const from = now.current.spin, to = from + add, t0 = performance.now(), len = 6000;
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / len), e = 1 - Math.pow(1 - k, 3);
        now.current.spin = from + (to - from) * e;
        place();
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
    [place],
  );

  useEffect(() => {
    if (over) return;
    const el = stage.current;
    if (!el) return;
    place();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    ro?.observe(el);
    let seen = false;
    const look =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            (es) => {
              if (!seen && es[es.length - 1].intersectionRatio >= 0.45) {
                seen = true;
                spin(45);
              }
            },
            { threshold: [0, 0.45] },
          );
    look?.observe(el);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lean = () => {
      if (calm) return;
      const r = el.getBoundingClientRect(), k = (r.top + r.height / 2) / window.innerHeight - 0.5;
      if (k > -0.9 && k < 0.9) {
        now.current.tilt = 62 - k * 10;
        place();
      }
    };
    window.addEventListener("scroll", lean, { passive: true });
    return () => {
      ro?.disconnect();
      look?.disconnect();
      window.removeEventListener("scroll", lean);
    };
  }, [over, spin, place]);

  if (over || !entry) return null;
  const [lead, ...rest] = entry.paragraphs;

  return (
    <section id="nenmatsu-shippitsu" className="mx-auto max-w-3xl px-6 pt-16 sm:pt-24">
      <article className="ns-card relative rounded-[28px] p-[2px] shadow-[0_30px_70px_-26px_rgba(10,6,40,0.9)]">
        <div className="ns-naka relative overflow-hidden rounded-[26px] bg-[linear-gradient(180deg,#0a0f2e_0%,#151a46_42%,#2b1638_78%,#1a0f24_100%)] text-[#fdf3e3]">
          {/* 上の札 */}
          <div className={`${maru.className} relative z-10 flex items-center justify-between px-5 pt-5 text-[11px] font-bold tracking-[0.2em] sm:px-8 sm:pt-7 sm:text-xs`}>
            <span className="rounded-full border border-[#f3cf7c]/60 bg-[#f3cf7c]/10 px-3 py-1 text-[#f6d58a]">年末の 執筆</span>
            <span className="text-[#c9b8e6]">2026.12.31 ・ NOBU</span>
          </div>

          {/* 立体の舞台: 大みそかの夜の 丸いテーブル */}
          <div
            ref={stage}
            className="ns-stage relative h-[330px] sm:h-[420px]"
            style={{ ["--spin" as string]: "0deg", ["--tilt" as string]: "62deg" }}
          >
            <span aria-hidden className="ns-lamp" />
            {Array.from({ length: 14 }, (_, i) => (
              <span key={i} aria-hidden className="ns-chiri" style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 70}%`, animationDelay: `${(i % 7) * 0.9}s` }} />
            ))}
            <div className="ns-table">
              <svg aria-hidden viewBox="0 0 100 100" className="ns-ito">
                {NAKAMA.map((p, i) =>
                  NAKAMA.slice(i + 1).map((q) => {
                    const r = (d: number) => (d * Math.PI) / 180;
                    return (
                      <line key={`${p.a}-${q.a}`} x1={50 + 40 * Math.cos(r(p.a))} y1={50 + 40 * Math.sin(r(p.a))} x2={50 + 40 * Math.cos(r(q.a))} y2={50 + 40 * Math.sin(r(q.a))} />
                    );
                  }),
                )}
              </svg>
              {MONO.map((m, i) => (
                <span key={i} aria-hidden className={`ns-${m.t}`} style={{ left: `${m.x}%`, top: `${m.y}%`, width: `${m.s}%`, height: `${m.s}%` }} />
              ))}
            </div>
            {NAKAMA.map((p, i) => (
              <div key={p.a} ref={(e) => { hito.current[i] = e; }} className="ns-seat">
                <div className="ns-hito" style={{ animationDelay: `${i * 0.35}s` }} data-play={play % 2}>
                  <span key={play} className={`${maru.className} ns-fuki`} style={{ animationDelay: `${0.6 + i * 0.55}s` }}>
                    {p.fuki}
                  </span>
                  <span className={`ns-kata ns-${p.kata}`} style={{ background: p.iro }}>
                    <span className="ns-me" />
                    <span className="ns-kuchi" />
                  </span>
                </div>
                <span className="ns-kage" />
              </div>
            ))}
            <button type="button" onClick={() => spin(90)} aria-label="テーブルを回す" className="absolute inset-0 cursor-pointer [-webkit-tap-highlight-color:transparent]" />
          </div>

          {/* 題名(立体の文字) */}
          <div className="relative px-5 pb-10 text-center sm:px-12 sm:pb-14">
            <h2 className={`${mincho.className} ns-dai -mt-4 font-bold leading-[1.25]`}>
              <span className="block whitespace-nowrap text-[clamp(24px,7.4vw,58px)] tracking-[0.02em]">くだらない話が、</span>
              <span className="block text-[clamp(52px,17vw,104px)] tracking-[0.12em] [text-indent:0.12em]">宝物だ</span>
            </h2>
            <span aria-hidden className="mx-auto mt-5 block h-px w-48 bg-[linear-gradient(90deg,transparent,#f3cf7c,transparent)]" />

            {!open && (
              <>
            <p className="mx-auto mt-6 max-w-xl text-left text-[15px] leading-[2.1] text-[#efe4f5] sm:text-base">{lead}</p>
            <blockquote className={`${mincho.className} mx-auto mt-6 max-w-xl border-l-2 border-[#f3cf7c]/70 pl-4 text-left text-[16px] leading-[2] text-[#f6d58a] sm:text-lg`}>
              そういうことは、あまり関係がないような気がした。
            </blockquote>
              </>
            )}

            {!open ? (
              <button
                type="button"
                onClick={() => setOpen(true)}
                className={`${maru.className} mt-9 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[linear-gradient(180deg,#fff3d6,#f0bf62)] px-6 py-4 text-[15px] sm:px-9 sm:text-[16px] font-bold text-[#3a1446] shadow-[0_6px_0_#9a6a1e,0_14px_26px_-8px_rgba(0,0,0,0.8)] transition active:translate-y-[3px] active:shadow-[0_3px_0_#9a6a1e]`}
              >
                全文を読む・ノブの声で聞く <span aria-hidden>↓</span>
              </button>
            ) : (
              <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-[#f3cf7c]/30 bg-[#0b0d26]/70 p-5 text-left sm:p-7">
                <ReadAloud title={entry.title} paragraphs={[lead, ...rest]} jump />
              </div>
            )}

            <p className={`${maru.className} mt-7 text-[12px] font-medium tracking-[0.08em] text-[#c9b8e6]`}>
              <a href={`/writing#${SLUG}`} className="underline decoration-[#f3cf7c]/60 underline-offset-4">
                執筆の一覧へ
              </a>
            </p>
          </div>
        </div>
      </article>

      <style>{`
        /* 2027-01-01 ノブさん「読み上げ中の文字が浮き上がってこない」→ お正月版は文字の色をこげ茶にするので、
           このカードの中だけは いつも 夜の色の文字にそろえる(読み上げの段落・ボタンもこの色を使う) */
        .ns-naka { --foreground: #fff8ec; --muted: #e6dcef; --pink: #ff8fb8; --pink-light: #f6d58a; --pink-soft: #ffe3b0; --border: rgba(243,207,124,.38); --background: #0b0d26; --background-elevated: #151a46; }
        .ns-naka [role=button][aria-label$="から読み直す"] { color: #e6dcef; }
        .ns-naka .bg-pink\/10 { background: rgba(246,213,138,.16) !important; color: #fffdf6 !important; box-shadow: inset 3px 0 0 #f6d58a; }
        .ns-card { background: linear-gradient(150deg,#fff1c9,#c98f34 26%,#ff8fb8 52%,#7a5cff 76%,#f6d58a); }
        .ns-stage { perspective: 900px; perspective-origin: 50% 18%; overflow: hidden; }
        .ns-lamp { position:absolute; left:50%; top:-40px; width:360px; height:300px; transform:translateX(-50%);
          background: radial-gradient(closest-side, rgba(255,214,140,0.45), rgba(255,170,120,0.12) 60%, transparent); pointer-events:none; }
        .ns-chiri { position:absolute; width:3px; height:3px; border-radius:50%; background:#fff3c4; opacity:.0;
          animation: ns-kira 6s ease-in-out infinite; pointer-events:none; }
        @keyframes ns-kira { 0%,100% { opacity:0 } 50% { opacity:.8 } }
        .ns-table { position:absolute; left:50%; top:60%; width:min(430px,78%); aspect-ratio:1; border-radius:50%;
          transform: translate(-50%,-50%) rotateX(var(--tilt)) rotateZ(var(--spin)); transform-style: preserve-3d;
          background: radial-gradient(circle at 50% 45%, #c98a4c 0%, #9a5a2a 55%, #6b3618 78%, #4a230f 100%);
          box-shadow: 0 0 0 6px #3a1c0c, 0 0 0 9px rgba(243,207,124,.55), 0 30px 60px rgba(0,0,0,.6), inset 0 0 40px rgba(0,0,0,.35); }
        .ns-ito { position:absolute; inset:0; width:100%; height:100%; }
        .ns-ito line { stroke: #ffe3a1; stroke-width: .35; opacity: .55; stroke-linecap: round; }
        .ns-sara, .ns-glass { position:absolute; transform: translate(-50%,-50%); border-radius:50%; }
        .ns-sara { background: radial-gradient(circle, #fffaf0 0 55%, #e8dccb 56% 70%, #fffaf0 71%); box-shadow: 0 2px 4px rgba(0,0,0,.35); }
        .ns-glass { background: radial-gradient(circle, rgba(255,220,120,.95) 0 45%, rgba(255,255,255,.7) 46% 60%, rgba(255,255,255,.25) 61%);
          box-shadow: 0 0 10px rgba(255,214,120,.7); }
        .ns-seat { position:absolute; left:0; top:0; transform-origin: 50% 100%; display:flex; flex-direction:column; align-items:center; will-change: transform; }
        .ns-hito { display:flex; flex-direction:column; align-items:center; }
        .ns-hito[data-play] { animation: ns-hop 1.1s ease-in-out 2; }
        .ns-hito[data-play="1"] { animation-name: ns-hop2; }
        @keyframes ns-hop { 0%,100% { transform: none } 40% { transform: translateY(-14%) } }
        @keyframes ns-hop2 { 0%,100% { transform: none } 40% { transform: translateY(-14%) } }
        .ns-kata { position:relative; display:block; width: clamp(34px,9.5vw,52px); height: clamp(34px,9.5vw,52px);
          box-shadow: inset -6px -8px 0 rgba(0,0,0,.16), inset 5px 6px 0 rgba(255,255,255,.35); }
        .ns-maru { border-radius:50%; }
        .ns-shikaku { border-radius:22%; }
        .ns-sankaku { clip-path: polygon(50% 2%, 100% 98%, 0 98%); box-shadow:none; }
        .ns-hoshi { clip-path: polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%); box-shadow:none; }
        .ns-rokkaku { clip-path: polygon(25% 5%,75% 5%,100% 50%,75% 95%,25% 95%,0 50%); box-shadow:none; }
        .ns-hishi { clip-path: polygon(50% 0,100% 50%,50% 100%,0 50%); box-shadow:none; }
        .ns-kapuseru { border-radius: 999px; width: clamp(26px,7vw,38px); height: clamp(44px,12vw,64px); }
        .ns-hart { clip-path: polygon(50% 96%,8% 55%,2% 30%,14% 10%,34% 6%,50% 22%,66% 6%,86% 10%,98% 30%,92% 55%); box-shadow:none; }
        .ns-me { position:absolute; left:50%; top:46%; width:46%; height:9%; transform:translate(-50%,-50%);
          background: radial-gradient(circle at 12% 50%, #241232 0 18%, transparent 20%), radial-gradient(circle at 88% 50%, #241232 0 18%, transparent 20%); }
        .ns-kuchi { position:absolute; left:50%; top:60%; width:22%; height:11%; transform:translateX(-50%);
          border-bottom: 2px solid #241232; border-radius: 0 0 50% 50%; }
        .ns-fuki { margin-bottom:4px; min-width:24px; padding:1px 7px; border-radius:999px; background:#fffaf0; color:#3a1446;
          font-size:12px; font-weight:700; line-height:20px; text-align:center; box-shadow:0 3px 8px rgba(0,0,0,.35); opacity:0;
          animation: ns-fuki 2.4s ease-out both; }
        @keyframes ns-fuki { 0% { opacity:0; transform: translateY(6px) scale(.6) } 15% { opacity:1; transform: none } 75% { opacity:1 } 100% { opacity:0; transform: translateY(-6px) } }
        .ns-kage { display:block; margin-top:-6px; width: clamp(30px,8vw,46px); height: clamp(8px,2.2vw,12px); border-radius:50%; background: radial-gradient(closest-side, rgba(0,0,0,.5), rgba(0,0,0,0)); }
        .ns-dai { color:#fff3d6;
          text-shadow: .012em .012em 0 #f0c46a, .024em .024em 0 #d9a441, .036em .036em 0 #c08a32, .048em .048em 0 #a5722a, .06em .06em 0 #8a5c22,
            .09em .14em .2em rgba(0,0,0,.55), 0 0 .5em rgba(255,190,120,.3); }
        @media (prefers-reduced-motion: reduce) {
          .ns-hito[data-play], .ns-chiri { animation: none; }
          .ns-fuki { animation: none; opacity: 1; }
        }
      `}</style>
    </section>
  );
}
