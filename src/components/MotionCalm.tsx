"use client";

import { useEffect } from "react";

// ★ 2026-12-10 ノブさん「ずっと動き続けてるものは いらない。明かりがつくのも その一瞬だけ。それ以外は 押すと動く」
// トップページの くり返しの動き(電球の点滅・星のキラキラ・光のゆらぎ など)を、まとめて見張る係。
//  - 開いたとき・そのカードが はじめて画面に入ったときに、少しだけ動いて止まる(止まると いちばん明るい形にもどる)
//  - カードを さわると、そのカードだけ また少し動く
//  - 音なしの動画は、画面に見えている間だけ 少し流して止める(さわると また流れる)。画面の外では止める
//  - ツリーのライトアップ中(data-lit)は 止めない
// 1回で終わる動き(ポンと出る など)や、音楽の棒(BGM を鳴らしている間)は さわらない
const FIRST_MS = 3500; // はじめて見えたとき、動く長さ
const TAP_MS = 4500; // さわったとき、動く長さ
const VIDEO_MS = 12000; // 音なしの動画を 流しておく長さ
const KEEP = new Set(["xs-eq"]);

export default function MotionCalm() {
  useEffect(() => {
    if (typeof document.getAnimations !== "function") return;
    const root = document.documentElement;
    const until = new Map<Element, number>(); // 動いてよい場所 → いつまで
    const stopped = new Set<Animation>(); // 止めた動き(さわったら また動かす)
    const zoneOf = (el: Element) => el.closest("section, header, footer") ?? root;
    const start = performance.now();
    until.set(root, start + FIRST_MS);

    const targetOf = (a: Animation) => {
      const e = a.effect as KeyframeEffect | null;
      return e && e.target ? (e.target as Element) : null;
    };
    const isLoop = (a: Animation) => {
      const t = a.effect?.getTiming();
      if (!t || t.iterations !== Infinity) return false;
      const name = (a as CSSAnimation).animationName;
      return !(name && KEEP.has(name));
    };

    const sweep = () => {
      if (root.dataset.lit === "1") return;
      const now = performance.now();
      for (const a of document.getAnimations()) {
        if (!isLoop(a)) continue;
        const el = targetOf(a);
        if (!el) continue;
        const z = zoneOf(el);
        // まだ見ていない場所も止めておく(はじめて見えたときに 少し動かす)
        if (now < (until.get(z) ?? 0)) continue;
        a.cancel();
        stopped.add(a);
      }
    };

    const wake = (zone: Element, ms: number) => {
      until.set(zone, performance.now() + ms);
      for (const a of Array.from(stopped)) {
        const el = targetOf(a);
        if (!el || !el.isConnected) { stopped.delete(a); continue; }
        if (zone === root || zone.contains(el)) { stopped.delete(a); a.play(); }
      }
      setTimeout(sweep, ms + 50);
    };

    // はじめて画面に入った場所は、少しだけ動く
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver((list) => {
      for (const en of list) {
        if (!en.isIntersecting || seen.has(en.target)) continue;
        seen.add(en.target);
        wake(en.target, FIRST_MS);
      }
    }, { threshold: 0.12 });
    document.querySelectorAll("section, header, footer").forEach((s) => io.observe(s));

    // さわった場所は、また少し動く
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (t instanceof Element) wake(zoneOf(t), TAP_MS);
    };
    document.addEventListener("pointerdown", onDown, { passive: true });

    // ライトアップが終わったら、すぐ止める
    const mo = new MutationObserver(() => {
      if (root.dataset.lit === "1") { for (const a of Array.from(stopped)) { stopped.delete(a); a.play(); } }
      else setTimeout(sweep, 200);
    });
    mo.observe(root, { attributes: true, attributeFilter: ["data-lit"] });

    // 音なしの動画: 見えている間だけ、少し流して止める
    const vtimer = new WeakMap<HTMLVideoElement, number>();
    const visible = new WeakSet<HTMLVideoElement>();
    const vio = new IntersectionObserver((list) => {
      for (const en of list) {
        const v = en.target as HTMLVideoElement;
        if (en.isIntersecting) { visible.add(v); if (v.muted && v.paused && !vtimer.has(v)) v.play().catch(() => {}); }
        else { visible.delete(v); if (v.muted) v.pause(); }
      }
    }, { threshold: 0.2 });
    const onPlay = (e: Event) => {
      const v = e.target as HTMLVideoElement;
      if (!(v instanceof HTMLVideoElement) || !v.muted) return;
      if (!visible.has(v)) { v.pause(); return; }
      clearTimeout(vtimer.get(v));
      vtimer.set(v, window.setTimeout(() => { if (v.muted) v.pause(); }, VIDEO_MS));
    };
    const onVideoTap = (e: PointerEvent) => {
      const z = (e.target as Element | null)?.closest?.("section, article, div");
      if (!z) return;
      z.querySelectorAll("video").forEach((v) => { if (v.muted && v.paused) { vtimer.delete(v); v.play().catch(() => {}); } });
    };
    document.querySelectorAll("video").forEach((v) => { v.preload = "metadata"; vio.observe(v); });
    document.addEventListener("play", onPlay, true);
    document.addEventListener("pointerdown", onVideoTap, { passive: true });

    const timer = window.setInterval(sweep, 800);
    return () => {
      clearInterval(timer); io.disconnect(); vio.disconnect(); mo.disconnect();
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerdown", onVideoTap);
      document.removeEventListener("play", onPlay, true);
    };
  }, []);
  return null;
}
