"use client";
// 2026-12-31 ノブさん:「第6話を YouTube にアップして ホームページにも。今までとちょっと違う感じで、年末なので イメージをちょっと変えた感じで。表面のカードのところを」
//   → いつもの「30円の先生」のカードとは別に、第6話だけの大きな1枚を 一番上に出す。
//   絵: 第6話の最初の場面(夕やけのグラウンド)。絵の中のボールは消してあり、立体のボールが 颯太の足もとから飛んできて、
//       カードの外まで とびだす。止まると 中から数字がはじける(題名の「数字の魔法」)。押すと もう一度ける。
// 2026-12-31 ノブさん(同じ日)「カードの中で 1話から、2話とか3話とかからも見れるように。今の絵とかは そのままで」
//   → 「第1話から見る」「第6話を見る」のボタンと、全部の話の表紙。押した話から 最新話まで続けて流れる(anime30enChain)。
//   外の部品なし・canvas に自分で描く立体(切頂二十面体=サッカーボールの形)。動くのは 見えたときと押したときの 5秒だけ。
//   「動きを減らす」設定では、とびだした形のまま止まっている。1月10日が終わると 自分で消える(アニメのカードには ずっと載っている)。
import { useCallback, useEffect, useRef, useState } from "react";
import YouTubeEmbed from "@/components/YouTubeEmbed";
import { pop, maru } from "@/lib/fonts";
import { useAida } from "@/lib/toki";
import { announcePlay } from "@/lib/mediaBus";
import { chiisai } from "@/lib/chiisai";
import { ANIME30EN_EPISODES as EPISODES, anime30enChain } from "@/lib/anime30en-episodes";

const NO = 6;
const OTO = "ep06-card"; // 下の「30円の先生」のカードと 音が重ならないようにする名前
const NEWYEAR = "2027-01-01T00:00:00+09:00";
const END = "2027-01-11T00:00:00+09:00";
const E = "/anime-30en/ep06_goal.webp"; // 1080x1560
const HI = 1560 / 1080;

type V = [number, number, number];
const norm = (v: V): V => {
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
};
const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

type Men = { c: V; ten: V[]; kuro: boolean; ji: string };
// サッカーボールの面(五角形12・六角形20)を、正二十面体の角を けずって作る
function makeBall(): Men[] {
  const p = (1 + Math.sqrt(5)) / 2;
  const v: V[] = [];
  for (const a of [-1, 1]) for (const b of [-p, p]) v.push([0, a, b], [a, b, 0], [b, 0, a]);
  const near = (a: V, b: V) => Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) - 2) < 0.01;
  // 面のまわりに 点を順番にならべ、辺を細かく分けて 球の上にのせる(まるく見える)
  const ring = (pts: V[]): { c: V; ten: V[] } => {
    const c = norm(pts.reduce<V>((s, q) => [s[0] + q[0], s[1] + q[1], s[2] + q[2]], [0, 0, 0]));
    const u = norm([pts[0][0] - c[0] * 2, pts[0][1] - c[1] * 2, pts[0][2] - c[2] * 2]);
    const d = u[0] * c[0] + u[1] * c[1] + u[2] * c[2];
    const x = norm([u[0] - c[0] * d, u[1] - c[1] * d, u[2] - c[2] * d]);
    const y: V = [c[1] * x[2] - c[2] * x[1], c[2] * x[0] - c[0] * x[2], c[0] * x[1] - c[1] * x[0]];
    const ang = (q: V) => Math.atan2(q[0] * y[0] + q[1] * y[1] + q[2] * y[2], q[0] * x[0] + q[1] * x[1] + q[2] * x[2]);
    const s = [...pts].sort((a, b) => ang(a) - ang(b));
    const ten: V[] = [];
    s.forEach((q, i) => {
      for (let k = 0; k < 4; k++) ten.push(norm(mix(q, s[(i + 1) % s.length], k / 4)));
    });
    return { c, ten };
  };
  const men: Men[] = [];
  v.forEach((a) => men.push({ ...ring(v.filter((b) => near(a, b)).map((b) => mix(a, b, 1 / 3))), kuro: true, ji: "" }));
  const JI = ["7", "+", "3", "28", "×", "5", "60", "÷", "9", "1", "=", "4", "24", "2", "%", "8", "11", "6", "−", "0"];
  let n = 0;
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++)
      for (let k = j + 1; k < 12; k++)
        if (near(v[i], v[j]) && near(v[j], v[k]) && near(v[i], v[k])) {
          const t = [v[i], v[j], v[k]];
          const pts = t.flatMap((a) => t.filter((b) => b !== a).map((b) => mix(a, b, 1 / 3)));
          men.push({ ...ring(pts), kuro: false, ji: JI[n++ % JI.length] });
        }
  return men;
}

// はじける数字(字・横・縦・大きさ・かたむき)。横と大きさは絵の幅、縦は絵の高さを1とした場所。颯太と 下の文章に かからない所に置く
const TOBU = (
  [
    ["28", 0.15, 0.735, 0.125, -0.16], ["60", 0.385, 0.965, 0.15, -0.12], ["24", 0.135, 0.915, 0.13, 0.1], ["7", 0.71, 0.635, 0.12, 0.18],
    ["3", 0.93, 0.61, 0.13, 0.2], ["+", 0.29, 0.835, 0.095, 0.2], ["5", 0.1, 0.575, 0.1, -0.24], ["×", 0.4, 0.8, 0.085, -0.2],
    ["÷", 0.82, 0.515, 0.085, 0.12], ["9", 0.26, 0.62, 0.075, 0.22], ["1", 0.055, 0.83, 0.075, -0.14], ["=", 0.94, 0.43, 0.075, -0.2],
    ["8", 0.71, 0.45, 0.07, -0.22], ["4", 0.055, 0.67, 0.065, 0.26], ["11", 0.3, 0.72, 0.075, 0.2], ["2", 0.97, 0.52, 0.06, 0.3],
  ] as [string, number, number, number, number][]
).map(([ji, x, y, s, k], i) => ({ ji, x, y, s, k, d: (i % 5) * 0.06 }));

const T_TOBI = 0.95; // けってから とびだすまで(秒)
const T_OWARI = 5.2; // 止まるまで(秒)

const BTN = `${pop.className} inline-flex min-h-[68px] w-full max-w-[400px] cursor-pointer items-center justify-center gap-2 rounded-full px-3 text-[clamp(18px,5.6vw,25px)] transition-transform active:translate-y-1`;
const Sankaku = () => (
  <svg viewBox="0 0 24 24" className="h-8 w-8 shrink-0 fill-current" aria-hidden>
    <path d="M8 5v14l11-7z" />
  </svg>
);

export default function Ep06Card() {
  const over = useAida(END, "2100-01-01T00:00:00+09:00");
  const aketa = useAida(NEWYEAR, "2100-01-01T00:00:00+09:00");
  const ep = EPISODES.find((e) => e.no === NO);
  const cv = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLButtonElement>(null);
  const ball = useRef<Men[] | null>(null);
  const raf = useRef(0);
  const last = useRef(0); // いま描いてある時刻(秒)
  const frame = useRef<HTMLDivElement>(null);
  // 押した話(流しはじめの話)と、いま流れている話。key は 同じ話を もう一度押したとき はじめから流すため
  const [nagasu, setNagasu] = useState<{ from: number; now: number; key: number } | null>(null);
  const playFrom = (i: number) => {
    announcePlay(OTO); // ほかの音(BGM・下のカードの動画)を止める
    setNagasu((p) => ({ from: i, now: i, key: (p?.key ?? 0) + 1 }));
  };
  const nagasuKey = nagasu?.key;
  useEffect(() => {
    if (nagasuKey) frame.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [nagasuKey]);

  const draw = useCallback((t: number) => {
    const c = cv.current;
    const st = stage.current;
    const g = c?.getContext("2d");
    if (!c || !st || !g) return;
    last.current = t;
    ball.current ??= makeBall();
    const W = st.clientWidth;
    const H = W * HI;
    const cw = c.clientWidth;
    const ch = c.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (c.width !== Math.round(cw * dpr) || c.height !== Math.round(ch * dpr)) {
      c.width = Math.round(cw * dpr);
      c.height = Math.round(ch * dpr);
    }
    const base = () => g.setTransform(dpr, 0, 0, dpr, 0, 0);
    base();
    g.clearRect(0, 0, cw, ch);
    const f = Math.min(1, t / T_TOBI);
    // 遠く(13)から 目の前(1)へ、まっすぐ近づく。近いほど 急に大きくなる
    const z = 13 - 12 * f;
    const s = (1 / z - 1 / 13) / (1 - 1 / 13);
    const after = Math.max(0, t - T_TOBI);
    const boyon = f < 1 ? 1 : 1 + 0.09 * Math.exp(-after * 5) * Math.cos(after * 17);
    const R = W * 0.29 * (1 / z) * boyon;
    const x = W * (0.575 + (0.745 - 0.575) * s);
    const y = H * (0.6 + (0.9 - 0.6) * s) - Math.sin(Math.PI * f) * H * 0.05;
    // 回り方: 飛ぶあいだは速く、止まるにつれて ゆっくり
    const nokori = Math.min(1, after / (T_OWARI - T_TOBI));
    const kaiten = f * 5.2 + (1 - Math.pow(1 - nokori, 3)) * 2.4;
    const ax = -kaiten - 0.35;
    const ay = kaiten * 0.45 + 0.5;
    const [sx, kx, sy, ky] = [Math.sin(ax), Math.cos(ax), Math.sin(ay), Math.cos(ay)];
    const rot = (v: V): V => {
      const y1 = v[1] * kx - v[2] * sx;
      const z1 = v[1] * sx + v[2] * kx;
      return [v[0] * ky + z1 * sy, y1, -v[0] * sy + z1 * ky];
    };

    // 飛んでくる あと(光のすじ)
    if (t > 0.05 && after < 0.35) {
      const a = f < 1 ? 0.75 : 0.75 * (1 - after / 0.35);
      const x0 = W * 0.575;
      const y0 = H * 0.6;
      const l = Math.hypot(x - x0, y - y0) || 1;
      const nx = (-(y - y0) / l) * R * 0.8;
      const ny = ((x - x0) / l) * R * 0.8;
      const gr = g.createLinearGradient(x0, y0, x, y);
      gr.addColorStop(0, "rgba(255,226,120,0)");
      gr.addColorStop(1, `rgba(255,236,160,${a})`);
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x + nx, y + ny);
      g.lineTo(x - nx, y - ny);
      g.closePath();
      g.fill();
    }

    // 数字: ボールの中から はじけて、まわりに うかぶ
    const suuji = (mae: boolean) => {
      if (after <= 0) return;
      TOBU.forEach((q, i) => {
        if (i % 2 === (mae ? 0 : 1)) return;
        const u = Math.min(1, Math.max(0, (after - q.d) / 1.1));
        if (u <= 0) return;
        const e = 1 - Math.pow(1 - u, 4);
        const px = x + (q.x * W - x) * e;
        const py = y + (q.y * H - y) * e - Math.sin(Math.PI * u) * W * 0.07;
        const size = W * q.s * (0.4 + 0.6 * e);
        g.save();
        g.translate(px, py);
        g.rotate(q.k + (1 - e) * 2.5);
        g.font = `900 ${size.toFixed(1)}px ${pop.style.fontFamily}, sans-serif`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.lineJoin = "round";
        g.globalAlpha = Math.min(1, u * 4) * 0.35;
        g.strokeStyle = "#ffb52e";
        g.lineWidth = size * 0.42;
        g.strokeText(q.ji, 0, 0);
        g.globalAlpha = Math.min(1, u * 4);
        g.strokeStyle = "#7a2b12";
        g.lineWidth = size * 0.2;
        g.strokeText(q.ji, 0, size * 0.05);
        g.fillStyle = "#fff2b0";
        g.fillText(q.ji, 0, 0);
        g.restore();
      });
    };
    suuji(false);

    // 止まった瞬間の 光の輪
    if (after > 0 && after < 0.6) {
      g.strokeStyle = `rgba(255,240,170,${0.9 * (1 - after / 0.6)})`;
      g.lineWidth = W * 0.02 * (1 - after / 0.6);
      g.beginPath();
      g.arc(x, y, R * (1 + after * 2.2), 0, Math.PI * 2);
      g.stroke();
    }

    // ボール
    const K = 3.4; // 目までの距離(ボールの半径の何倍か)
    const pers = (v: V): [number, number] => {
      const q = (K - 0.3) / (K - v[2] * 0.75);
      return [x + v[0] * R * q, y + v[1] * R * q];
    };
    g.lineJoin = "round";
    for (const m of ball.current) {
      const mc = rot(m.c);
      if (mc[2] < -0.12) continue;
      const hi = Math.max(0, mc[0] * -0.45 + mc[1] * -0.6 + mc[2] * 0.66);
      g.beginPath();
      m.ten.forEach((v, i) => {
        const [a, b] = pers(rot(v));
        if (i) g.lineTo(a, b);
        else g.moveTo(a, b);
      });
      g.closePath();
      const L = 0.62 + 0.46 * hi;
      g.fillStyle = m.kuro
        ? `rgb(${Math.round(20 + 46 * hi)},${Math.round(16 + 34 * hi)},${Math.round(34 + 40 * hi)})`
        : `rgb(${Math.min(255, Math.round(262 * L))},${Math.min(252, Math.round(244 * L))},${Math.min(246, Math.round(232 * L + 14))})`;
      g.fill();
      g.strokeStyle = "rgba(38,24,46,0.85)";
      g.lineWidth = Math.max(0.6, R * 0.022);
      g.stroke();
      // 白い面の数字(面の向きに合わせて ゆがめる)
      if (m.ji && R > 26 && mc[2] > 0.45) {
        const up: V = Math.abs(m.c[1]) > 0.9 ? [1, 0, 0] : [0, -1, 0];
        const d = up[0] * m.c[0] + up[1] * m.c[1] + up[2] * m.c[2];
        const uy = norm([up[0] - m.c[0] * d, up[1] - m.c[1] * d, up[2] - m.c[2] * d]);
        const ux: V = [m.c[1] * uy[2] - m.c[2] * uy[1], m.c[2] * uy[0] - m.c[0] * uy[2], m.c[0] * uy[1] - m.c[1] * uy[0]];
        const [ox, oy] = pers(mc);
        const rx = rot(ux);
        const ry = rot(uy);
        // 裏がえしの字にならないよう、面の外から見た向きにそろえる
        const det = rx[0] * -ry[1] - rx[1] * -ry[0];
        const sg = det < 0 ? -1 : 1;
        const px = (R * dpr) / 100;
        g.setTransform(rx[0] * px * sg, rx[1] * px * sg, -ry[0] * px, -ry[1] * px, ox * dpr, oy * dpr);
        g.font = `900 ${m.ji.length > 1 ? 34 : 44}px ${pop.style.fontFamily}, sans-serif`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillStyle = `rgba(214,96,24,${(0.5 + 0.5 * hi).toFixed(2)})`;
        g.fillText(m.ji, 0, 2);
        base();
      }
    }
    // 夕日の光と、下がわの かげ
    const kage = g.createRadialGradient(x - R * 0.4, y - R * 0.5, R * 0.1, x, y, R * 1.03);
    kage.addColorStop(0, "rgba(255,240,196,0.42)");
    kage.addColorStop(0.5, "rgba(255,176,96,0.06)");
    kage.addColorStop(1, "rgba(52,18,74,0.46)");
    g.fillStyle = kage;
    g.beginPath();
    g.arc(x, y, R * 0.945, 0, Math.PI * 2);
    g.fill();
    suuji(true);
  }, []);

  const keru = useCallback(() => {
    cancelAnimationFrame(raf.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(T_OWARI);
      return;
    }
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(T_OWARI, Math.max(0, (now - t0) / 1000));
      draw(t);
      if (t < T_OWARI) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [draw]);

  useEffect(() => {
    const el = stage.current;
    if (over || !el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(
      (es) => {
        if (es[es.length - 1].intersectionRatio < 0.5) return;
        io?.disconnect();
        keru();
      },
      { threshold: [0, 0.5] },
    );
    draw(calm || !io ? T_OWARI : 0);
    if (!calm) io?.observe(el);
    const re = () => draw(last.current);
    window.addEventListener("resize", re);
    return () => {
      io?.disconnect();
      window.removeEventListener("resize", re);
      cancelAnimationFrame(raf.current);
    };
  }, [over, draw, keru]);

  if (over || !ep) return null;
  const chain = nagasu && anime30enChain(nagasu.from);

  return (
    <section id="ep06" className="mx-auto max-w-xl px-6 pt-28 sm:pt-36">
      <article className="e6-card relative rounded-[28px] p-[3px]">
        <div className="rounded-[25px] overflow-visible bg-[#1a1440] text-white">
          <div className={`${maru.className} flex items-center justify-between gap-2 px-4 py-4 text-[clamp(9.5px,2.9vw,12px)] font-bold tracking-[0.08em] min-[380px]:px-5 min-[380px]:tracking-[0.14em] sm:px-7`}>
            <span className="whitespace-nowrap rounded-full bg-[linear-gradient(180deg,#ffe58a,#ffb93c)] px-3 py-1 text-[#5a2408]">{aketa ? "年末の 新作アニメ" : "今年さいごの 新作アニメ"}</span>
            <span className="whitespace-nowrap text-[#ffd9a0]">2026.12.31 公開</span>
          </div>

          <div className="relative">
            {/* 夕やけのグラウンド(押すと もう一度ける) */}
            <button ref={stage} type="button" onClick={keru} aria-label="もう一度 ボールをける" className="relative block w-full cursor-pointer overflow-hidden [-webkit-tap-highlight-color:transparent]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={E} width={1080} height={1560} alt="夕やけのグラウンドで、赤いシャツの颯太が 思いきりボールをけったところ" className="block h-auto w-full" />
              <span aria-hidden className="absolute inset-x-0 top-0 h-[34%] bg-gradient-to-b from-[#1a1440]/85 via-[#3a1c55]/45 to-transparent" />
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-[22%] bg-gradient-to-t from-[#12281c] via-[#12281c]/70 to-transparent" />
            </button>
            {/* 題名(空の所) */}
            <div className="pointer-events-none absolute inset-x-0 top-[1.2%] px-3 text-center">
              <p className={`${maru.className} text-[clamp(12px,3.5vw,17px)] font-bold tracking-[0.12em] text-[#ffe9b8] [text-shadow:0_2px_8px_rgba(20,8,50,0.9)]`}>連載アニメ「30円の先生」第6話</p>
              <h2 className={`${pop.className} e6-dai mt-1 leading-[1.16]`}>
                <span className="block whitespace-nowrap text-[clamp(25px,7.9vw,48px)]">サッカーボールと、</span>
                <span className="e6-kin block whitespace-nowrap text-[clamp(41px,13.2vw,80px)]">数字の魔法</span>
              </h2>
            </div>
            {/* 立体のボールと数字。カードの外まで とびだすので、絵より ひとまわり大きい */}
            <canvas ref={cv} aria-hidden className="pointer-events-none absolute left-0 top-0 z-10 block h-[calc(100%+130px)] w-[calc(100%+20px)] sm:h-[calc(100%+190px)]" />
          </div>

          <div className="relative rounded-b-[25px] bg-[linear-gradient(180deg,#12281c_0%,#15264a_38%,#1d1650_72%,#120c38_100%)] px-5 pb-9 pt-[clamp(66px,19vw,118px)] text-center sm:px-10 sm:pb-12">
            <p className={`${pop.className} text-left text-[clamp(17px,5vw,25px)] leading-[1.7] text-[#ffe9b8]`}>
              <span className="block">算数のテストは、28点。</span>
              <span className="block">
                <span className="inline-block">60点とるまで、</span>
                <span className="inline-block">サッカーは おあずけ。</span>
              </span>
            </p>
            <p className={`${maru.className} mt-4 text-left text-[15px] font-bold leading-[2] text-[#e8e4ff]`}>
              <span className="inline-block">落ちこむ颯太に、</span>
              <span className="inline-block">嵐が見つけた 教え方は——</span>
            </p>

            <div ref={frame} className="relative z-20 mt-7">
              {nagasu && chain ? (
                <>
                  <p className={`${pop.className} mb-3 text-[clamp(16px,4.8vw,22px)] leading-snug text-[#ffe9b8]`} aria-live="polite">
                    <span className="inline-block">第{EPISODES[nagasu.now].no}話</span>{" "}
                    {EPISODES[nagasu.now].title.replace(/、/g, "、 ").split(/ +/).map((w, i) => (
                      <span key={i} className="inline-block">
                        {w}
                      </span>
                    ))}
                  </p>
                  <div className="mx-auto max-w-[340px]">
                    <YouTubeEmbed
                      id={chain[0]}
                      playlist={chain.slice(1)}
                      onIndex={(k) => setNagasu((p) => p && { ...p, now: Math.min(EPISODES.length - 1, p.from + k) })}
                      vertical
                      autoPlay
                      restartKey={nagasu.key}
                      busKey={OTO}
                      poster={EPISODES[nagasu.from].poster}
                    />
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-8">
                  <button type="button" onClick={() => playFrom(0)} className={`${BTN} bg-[linear-gradient(180deg,#ff8a4a,#e23b2e)] text-white shadow-[0_0_0_4px_#ffe58a,0_7px_0_4px_#8a1f1a,0_22px_40px_-12px_rgba(0,0,0,0.8)]`}>
                    <Sankaku />
                    第1話から見る
                  </button>
                  <button type="button" onClick={() => playFrom(EPISODES.indexOf(ep))} className={`${BTN} bg-[linear-gradient(180deg,#ffe58a,#ffb93c)] text-[#5a2408] shadow-[0_0_0_4px_#fff6d6,0_7px_0_4px_#a8641a,0_22px_40px_-12px_rgba(0,0,0,0.8)]`}>
                    <Sankaku />
                    新しい 第6話を見る
                  </button>
                </div>
              )}
            </div>

            {/* 話の一覧。押した話から 最新話まで 続けて流れる */}
            <div className="mt-9 border-t border-white/20 pt-6">
              <p className={`${pop.className} text-[clamp(17px,5vw,23px)] text-white`}>
                <span className="inline-block">どの話からでも</span> <span className="inline-block">見られます</span>
              </p>
              <p className={`${maru.className} mt-1 text-[13px] font-bold leading-relaxed text-[#cfc8f5]`}>
                <span className="inline-block">押した話から、</span>
                <span className="inline-block">続けて流れます ・ 音が出ます</span>
              </p>
              <ol className="mx-auto mt-4 grid max-w-[420px] grid-cols-3 gap-2 sm:gap-3">
                {EPISODES.map((e, i) => {
                  const cur = nagasu?.now === i;
                  return (
                    <li key={e.id}>
                      <button
                        type="button"
                        onClick={() => playFrom(i)}
                        aria-current={cur ? "true" : undefined}
                        aria-label={`第${e.no}話「${e.title}」から見る`}
                        className={`relative block w-full cursor-pointer overflow-hidden rounded-xl transition active:scale-[0.97] ${cur ? "ring-4 ring-[#ff8a4a]" : "ring-2 ring-[#ffe58a]/70 hover:ring-[#ffe58a]"}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={e.poster} {...chiisai(e.poster, "130px")} alt="" loading="lazy" className="block aspect-[9/16] w-full object-cover" />
                        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#120c38] via-[#120c38]/85 to-transparent pb-2 pt-9 text-center">
                          {i === EPISODES.length - 1 && <span className="mb-1.5 inline-block rounded-full bg-[#ffdf5e] px-2 py-0.5 text-[10px] font-black leading-tight text-[#7a1f3a]">新しい</span>}
                          <span className={`${pop.className} block text-[clamp(16px,5vw,21px)] leading-none text-white`}>第{e.no}話</span>
                          <span className={`${maru.className} mt-1 block whitespace-nowrap text-[11px] font-bold text-[#ffe58a]`}>{cur ? "いま ここ" : "▶ ここから"}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
            <a href="#anime-30en" className={`${maru.className} mt-6 inline-block py-2 text-[14px] font-bold text-[#ffd98a] underline decoration-[#ffd98a]/50 underline-offset-4`}>
              主題歌と アニメの紹介はこちら
            </a>
          </div>
        </div>
      </article>
      <style>{`
        .e6-card { background: linear-gradient(160deg,#ffe58a,#ff8a4a 34%,#8a5cff 68%,#ffe58a); box-shadow: 0 0 54px -8px rgba(255,170,80,.5), 0 34px 80px -30px rgba(20,8,60,.9); }
        .e6-dai { color: #fff; -webkit-text-stroke: .16em #2a1250; paint-order: stroke fill; text-shadow: 0 .05em 0 #2a1250, 0 .1em 0 #2a1250, 0 .22em .3em rgba(20,6,50,.65); }
        .e6-kin { color: #ffdf5e; -webkit-text-stroke-color: #7a1f3a; text-shadow: 0 .03em 0 #7a1f3a, 0 .06em 0 #7a1f3a, 0 .09em 0 #5a1230, 0 .18em .24em rgba(20,6,50,.7); }
      `}</style>
    </section>
  );
}
