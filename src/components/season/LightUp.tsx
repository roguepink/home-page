"use client";

// ライトアップの演出(2026-12-10 ノブさん「押すとものすごく変わるように。ゴージャスに。全体の色が変わる。
// 花火ぐらいのインパクトで電気を光らせて。電球がいっぱい現れる。かわいらしく」)
//  ・さわった瞬間: 画面いっぱいの光 → 電球のひもが上から何本も下りる → かわいい電球が画面じゅうにポンポン →
//    星がはじける → 「Merry Christmas!」(約3秒で消える)
//  ・そのあと(光っている間): 色が緑と金に。上に大きな電球のひも・画面のふちで星がきらきら・うしろに金と緑の光
// ★ ぼかしのフィルター(blur)は使わない(iPhone で黒い四角が出た)。光は色のグラデーションで描く
// ★「動きを減らす」設定の人には、色が変わるだけ

import { useEffect, useState, useSyncExternalStore, type CSSProperties } from "react";
import { getBurst, getLit, getOrigin, subscribeLit } from "./lightupStore";
import { script } from "./fonts";
import { ACTIVE } from "@/lib/season";

// 色・はじける粒・字は 季節のファイル(src/seasons/)から
const S = ACTIVE!;
const COLORS = S.lightup.colors;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

// かわいい電球1こ(口金つき・まわりに光の輪)
function Bulb({ color, size, style, className = "" }: { color: string; size: number; style?: CSSProperties; className?: string }) {
  return (
    <span className={`absolute block ${className}`} style={{ width: size, height: size * 1.45, ...style }}>
      <span
        className="absolute left-1/2 top-[55%] block -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ width: size * 3.2, height: size * 3.2, background: `radial-gradient(circle, ${color}88 0%, ${color}33 35%, transparent 68%)` }}
      />
      <span className="absolute left-1/2 top-0 block -translate-x-1/2 rounded-[2px] bg-[#cfd8c8]" style={{ width: size * 0.5, height: size * 0.32 }} />
      <span
        className="absolute bottom-0 left-0 block w-full rounded-[50%_50%_50%_50%/45%_45%_55%_55%]"
        style={{ height: size * 1.15, background: `radial-gradient(circle at 35% 30%, #fff 0%, ${color} 38%, ${color} 70%)` }}
      />
    </span>
  );
}

// 弓なりに下がる電球のひも(top と 幅は呼ぶ側で決める)
function Garland({ count, size, style, className = "", drop = 34 }: { count: number; size: number; style?: CSSProperties; className?: string; drop?: number }) {
  return (
    <div className={`pointer-events-none absolute inset-x-0 ${className}`} style={{ height: drop + size * 2, ...style }}>
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-full w-full">
        {/* 弓の一番下が 電球の並び(4t(1-t)·drop)と重なるように、曲がりの点は 2·drop */}
        <path d={`M0 1 Q 50 ${((2 * drop) / (drop + size * 2)) * 40} 100 1`} fill="none" stroke="#1f5a3a" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: count }, (_, i) => {
        const t = (i + 0.5) / count;
        const y = 4 * t * (1 - t) * drop; // ひもの弓なりに合わせる
        return (
          <Bulb
            key={i}
            color={COLORS[i % COLORS.length]}
            size={size}
            className="xs-bulb"
            style={{ left: `calc(${t * 100}% - ${size / 2}px)`, top: y, animationDelay: `${(i % 4) * 0.35}s`, color: COLORS[i % COLORS.length] }}
          />
        );
      })}
    </div>
  );
}

// さわった瞬間の演出(約3秒)
function Burst({ id }: { id: number }) {
  const [parts] = useState(() => {
    const o = getOrigin();
    return {
      o,
      bulbs: Array.from({ length: 70 }, (_, i) => ({ x: rnd(3, 97), y: rnd(10, 95), s: rnd(10, 22), c: COLORS[i % COLORS.length], d: rnd(0.15, 1.3) })),
      stars: Array.from({ length: 36 }, (_, i) => {
        const a = (i / 36) * Math.PI * 2 + rnd(-0.1, 0.1);
        const r = rnd(28, 60);
        return { dx: Math.cos(a) * r, dy: Math.sin(a) * r, s: rnd(14, 26), c: COLORS[i % COLORS.length], d: rnd(0, 0.25), ch: S.lightup.sparks[i % S.lightup.sparks.length] };
      }),
      garlands: Array.from({ length: 6 }, (_, i) => ({ top: 6 + i * 14, d: 0.1 + i * 0.12, drop: rnd(26, 50) })),
    };
  });
  return (
    <div key={id} aria-hidden className="xl-burst pointer-events-none fixed inset-0 z-[70] overflow-hidden">
      {/* 光のフラッシュ */}
      <div className="xl-flash absolute inset-0" style={{ background: `radial-gradient(circle at ${parts.o.x * 100}% ${parts.o.y * 100}%, rgba(255,250,220,0.95) 0%, rgba(255,214,90,0.55) 22%, rgba(60,200,120,0.25) 45%, transparent 70%)` }} />
      {/* 上から下りてくる電球のひも */}
      {parts.garlands.map((g, i) => (
        <Garland key={i} count={9 + (i % 3) * 2} size={14 + (i % 2) * 4} drop={g.drop} className="xl-drop" style={{ top: `${g.top}%`, animationDelay: `${g.d}s` }} />
      ))}
      {/* 画面じゅうに ポンポン現れる電球 */}
      {parts.bulbs.map((b, i) => (
        <Bulb key={i} color={b.c} size={b.s} className="xl-pop" style={{ left: `${b.x}%`, top: `${b.y}%`, animationDelay: `${b.d}s` }} />
      ))}
      {/* 星とハートが はじける */}
      {parts.stars.map((s, i) => (
        <span
          key={i}
          className="xl-star absolute font-black leading-none"
          style={{ left: `${parts.o.x * 100}%`, top: `${parts.o.y * 100}%`, fontSize: s.s, color: s.c, animationDelay: `${s.d}s`, "--dx": `${s.dx}vmin`, "--dy": `${s.dy}vmin` } as CSSProperties}
        >
          {s.ch}
        </span>
      ))}
      {/* 大きなひとこと */}
      <div className="xl-title absolute inset-x-0 top-[38%] text-center">
        <p className={`${script.className} text-[min(17vw,7rem)] leading-none`} style={{ backgroundImage: "linear-gradient(180deg,#fffbe6 0%,#ffe08a 40%,#ffb800 75%,#c98a00 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", textShadow: "0 0 0 transparent" }}>
          {S.greeting}!
        </p>
        <p className="mt-3 text-[min(5vw,1.4rem)] font-black tracking-[0.3em] text-white" style={{ textShadow: "0 2px 0 #0d4a2c, 0 0 18px rgba(255,214,90,0.9)" }}>
          {S.lightup.label}
        </p>
      </div>
    </div>
  );
}

// 光っている間ずっと出ているもの
function LitDecor() {
  return (
    <div aria-hidden className="xl-decor pointer-events-none fixed inset-0 z-[35]">
      {/* うしろの金と緑の光(ページの上にうすく重ねる) */}
      <div className="absolute inset-0" style={{ background: "radial-gradient(60% 40% at 15% 20%, rgba(255,214,90,0.2), transparent 70%), radial-gradient(55% 45% at 85% 70%, rgba(120,255,170,0.14), transparent 70%)" }} />
      {/* 上の大きな電球のひも(ヘッダーの下) */}
      <Garland count={11} size={16} drop={30} style={{ top: 64 }} />
      {/* 画面の左右のふちで星がきらきら */}
      {Array.from({ length: 16 }, (_, i) => (
        <span
          key={i}
          className="xs-twinkle absolute text-[#ffe08a]"
          style={{ [i % 2 ? "right" : "left"]: `${4 + ((i * 7) % 9)}px`, top: `${18 + i * 5}%`, fontSize: 10 + ((i * 5) % 9), animationDelay: `${(i % 5) * 0.4}s` } as CSSProperties}
        >
          ✦
        </span>
      ))}
    </div>
  );
}

export default function LightUp() {
  const lit = useSyncExternalStore(subscribeLit, getLit, () => false);
  const burst = useSyncExternalStore(subscribeLit, getBurst, () => 0);
  const [showBurst, setShowBurst] = useState(0);

  useEffect(() => {
    if (!burst) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const a = setTimeout(() => setShowBurst(burst), 0);
    const b = setTimeout(() => setShowBurst(0), 3400);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [burst]);

  return (
    <>
      {lit && <LitDecor />}
      {showBurst > 0 && lit && <Burst id={showBurst} />}
    </>
  );
}
