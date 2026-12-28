"use client";
// フラワーレターの見た目をそろえる部品(2026-12-28 ノブさん「見せ方もおしゃれな感じに統一して、かっこよく」)
// トップのカード(FlowerLetterCard)と同じ「贈り物の紙」: アイボリーの紙・金の二重のふち・ワインレッド・明朝・筆記体の英字。
// RinRing … 一輪のお花10本が、立体の輪になって ゆっくり回る(さわると回せる・押すと そのお花をえらぶ)。
//   WebGL は使わず、1枚ずつの位置と大きさを計算して動かす(古い iPhone でも動く・軽い)。動きをへらす設定の人には回さない。
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { RIN, rinMini } from "@/lib/hana-rin";

export const FL = {
  paper: "#fffdf8",
  bg: "#fbf6ee",
  gold: "#b08d4a",
  goldL: "#e2c690",
  wine: "#8e2c48",
  wineD: "#5e1a2e",
  ink: "#3a2a26",
  sub: "#6b5a4e",
};

/** 紙の細かい目(トップのカードと同じ) */
export const PAPER_GRID =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='6' height='6'%3E%3Cpath d='M0 3h6M3 0v6' stroke='%23e6d8bf' stroke-width='.4'/%3E%3C/svg%3E\")";

/** 金の二重のふち + 四すみの ひし形。親に relative を付けて、中に置く */
export function Kakomi({ inset = 10, soft = false }: { inset?: number; soft?: boolean }) {
  const d = (s: React.CSSProperties) => <span aria-hidden className="pointer-events-none absolute h-[7px] w-[7px] rotate-45 bg-[#b08d4a]" style={s} />;
  return (
    <>
      <div aria-hidden className="pointer-events-none absolute rounded-[8px] border-[1.5px] border-[#b08d4a]" style={{ inset, opacity: soft ? 0.55 : 0.8 }} />
      <div aria-hidden className="pointer-events-none absolute rounded-[5px] border border-[#b08d4a]/40" style={{ inset: inset + 5 }} />
      {d({ left: inset - 4, top: inset - 4 })}
      {d({ right: inset - 4, top: inset - 4 })}
      {d({ left: inset - 4, bottom: inset - 4 })}
      {d({ right: inset - 4, bottom: inset - 4 })}
    </>
  );
}

/** 細い金の線ではさんだ小さな見出し */
export function KinSen({ children, className = "", light = false }: { children: React.ReactNode; className?: string; light?: boolean }) {
  const c = light ? "#e2c690" : "#b08d4a";
  return (
    <p className={`flex items-center justify-center gap-3 text-[10.5px] font-semibold tracking-[0.4em] ${className}`} style={{ color: c }}>
      <span aria-hidden className="h-px w-8" style={{ background: `linear-gradient(to right, transparent, ${c})` }} />
      {children}
      <span aria-hidden className="h-px w-8" style={{ background: `linear-gradient(to left, transparent, ${c})` }} />
    </p>
  );
}

type RingItem = { id: string; name: string; src: string };
export function RinRing({ items, onPick, label = "お花をえらぶ" }: { items: RingItem[]; onPick?: (id: string) => void; label?: string }) {
  const stage = useRef<HTMLDivElement | null>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const cap = useRef<HTMLParagraphElement | null>(null);
  const moved = useRef(0);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const n = items.length;
    const step = 360 / n;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const BASE = reduce ? 0 : 9; // 1秒に何度まわるか
    let ang = 0;
    let vel = BASE;
    let drag = false;
    let lastX = 0;
    let lastT = 0;
    let raf = 0;
    let seen = true;
    let prev = performance.now();
    let front = -1;
    const draw = () => {
      const W = el.clientWidth;
      const r = W * 0.33;
      let best = -2;
      let bi = 0;
      for (let i = 0; i < n; i++) {
        const c = cards.current[i];
        if (!c) continue;
        const t = ((i * step + ang) * Math.PI) / 180;
        const cos = Math.cos(t);
        const sin = Math.sin(t);
        const k = (cos + 1) / 2; // 0 = いちばん奥, 1 = いちばん手前
        const s = 0.5 + 0.5 * k;
        c.style.transform = `translate(-50%, -50%) translate(${sin * r}px, ${(1 - k) * -W * 0.13}px) perspective(700px) rotateY(${(-sin * 42).toFixed(1)}deg) scale(${s.toFixed(3)})`;
        c.style.zIndex = String(Math.round(k * 100));
        c.style.opacity = (0.35 + 0.65 * k).toFixed(2);
        c.style.filter = "";
        if (cos > best) {
          best = cos;
          bi = i;
        }
      }
      if (bi !== front && cap.current) {
        front = bi;
        cap.current.textContent = items[bi].name;
      }
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (!drag) {
        vel += (BASE - vel) * Math.min(1, dt * 2.2);
        ang += vel * dt;
      }
      draw();
      raf = seen && !document.hidden ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (!raf && seen && !document.hidden) {
        prev = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const down = (e: PointerEvent) => {
      drag = true;
      moved.current = 0;
      lastX = e.clientX;
      lastT = performance.now();
      vel = 0;
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - lastX;
      const now = performance.now();
      moved.current += Math.abs(dx);
      const d = (dx / el.clientWidth) * 160;
      ang += d;
      vel = (d / Math.max(8, now - lastT)) * 1000;
      lastX = e.clientX;
      lastT = now;
      if (!raf) draw();
    };
    const up = () => {
      drag = false;
      start();
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver((es) => {
      seen = es.some((x) => x.isIntersecting);
      if (seen) start();
    }) : null;
    io?.observe(el);
    const vis = () => start();
    document.addEventListener("visibilitychange", vis);
    const ro = new ResizeObserver(() => draw());
    ro.observe(el);
    draw();
    start();
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      document.removeEventListener("visibilitychange", vis);
      io?.disconnect();
      ro.disconnect();
    };
  }, [items]);
  return (
    <div>
      <div ref={stage} className="relative isolate mx-auto w-full max-w-[420px] touch-pan-y select-none" style={{ height: "clamp(190px, 54vw, 250px)" }} role="group" aria-label={label}>
        {/* 床の光と影 */}
        <div aria-hidden className="pointer-events-none absolute inset-x-[8%] bottom-[2%] h-[24%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(176,141,74,0.28),rgba(176,141,74,0.08)_60%,transparent)]" />
        {items.map((it, i) => (
          <button
            key={it.id}
            ref={(b) => {
              cards.current[i] = b;
            }}
            type="button"
            aria-label={it.name}
            onClick={() => {
              if (moved.current < 8) onPick?.(it.id);
            }}
            className="absolute left-1/2 top-[60%] w-[29%] max-w-[118px] rounded-[6px] bg-white p-[3px] shadow-[0_10px_22px_-10px_rgba(60,30,20,0.55)] ring-1 ring-[#b08d4a]/50 will-change-transform"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={it.src} alt="" draggable={false} className="pointer-events-none aspect-[3/4] w-full rounded-[3px] object-cover" loading="lazy" />
          </button>
        ))}
      </div>
      <p ref={cap} aria-live="off" className="-mt-1 text-center text-[13px] font-bold tracking-[0.12em] text-[#8e2c48]" />
    </div>
  );
}

const RING_ITEMS = RIN.map((x) => ({ id: x.id, name: x.name, src: rinMini(x.id) }));
/** 紹介のページ用: 押すと /hana の一輪のシートが そのお花で開く */
export function RinRingLink() {
  const router = useRouter();
  return <RinRing items={RING_ITEMS} onPick={(id) => router.push(`/hana#rin-${id}`)} label="一輪のお花(押すと そのお花で つくれます)" />;
}
