"use client";
// オブラ・エテルナのカードを 少しだけ立体に見せる係(2027-01-01 ノブさん「カード自身を少しだけ 3D 化させて」)。
// 外の部品は使わない。カードの傾き(--ox 左右 / --oy 上下、どちらも -1〜1)を CSS に わたすだけ。
// 動くのは はじめて見えたときの 1回・スクロールしたとき・さわったとき だけ。止まったら 何も計算しない。
// 動きを減らす設定の人と 古い端末では、傾かない 重ねた絵のまま見える。
import { useEffect, useRef, type ReactNode } from "react";

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

export default function ObraTilt({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, seen = false, greeted = false, back = 0;

    const step = () => {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      const done = Math.abs(tx - x) < 0.002 && Math.abs(ty - y) < 0.002;
      if (done) { x = tx; y = ty; }
      el.style.setProperty("--ox", x.toFixed(4));
      el.style.setProperty("--oy", y.toFixed(4));
      raf = done ? 0 : requestAnimationFrame(step);
    };
    const go = () => { if (!raf && seen) raf = requestAnimationFrame(step); };
    const scroll = () => {
      if (!seen) return;
      const e = el.querySelector(".ob-stage");
      if (!e) return;
      const r = e.getBoundingClientRect();
      ty = clamp(((r.top + r.height / 2) / window.innerHeight - 0.5) * 1.6);
      go();
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2);
      go();
      window.clearTimeout(back);
      if (e.pointerType !== "mouse") back = window.setTimeout(leave, 900);
    };
    const leave = () => { tx = 0; go(); };

    const io = new IntersectionObserver((es) => {
      const e = es[es.length - 1];
      seen = e.isIntersecting;
      if (!seen) { cancelAnimationFrame(raf); raf = 0; return; }
      scroll();
      if (!greeted && e.intersectionRatio >= 0.2) {
        greeted = true;            // はじめて見えたとき、左から正面へ 1回だけ ゆっくり向きなおる
        x = -1;
        go();
      }
    }, { threshold: [0, 0.2] });
    io.observe(el);

    // 4つのボタンは、見えたときに 1つずつ せり上がる(1回だけ)
    const keys = el.querySelector(".ob-keys");
    const kio = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { keys?.classList.add("is-in"); kio.disconnect(); }
    }, { threshold: 0.35 });
    if (keys) kio.observe(keys);

    window.addEventListener("scroll", scroll, { passive: true });
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerdown", move, { passive: true });
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(back);
      io.disconnect();
      kio.disconnect();
      window.removeEventListener("scroll", scroll);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <div ref={ref} className="ob-tilt">{children}</div>;
}
