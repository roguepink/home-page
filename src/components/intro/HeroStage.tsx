"use client";

import { useEffect, useRef, useState } from "react";
import { DURATION, WORD_RATIO, createStage, restAt, stateAt, type Skin, type StageLayout, type StageState } from "./stage3d";
import { shogatsuNow } from "@/lib/toki";

// 最初の画面の舞台(立体のロゴ・題字・黒い鏡の床)を、最初の画面いっぱいのキャンバスに描く。
//   play が "long" / "short" のときは 出てくる動きを流し、終わったら 最後のコマを 止まった絵として残す。"none" なら 止まった絵だけ。
//   ★ 決まり: 動くのは 出てくる瞬間だけ。止まったら 立体の道具は片づける(電池を使わない・iPhone で絵が消えない)
//   置く場所は、ページの中の 枠(logoRef・wordRef)の位置から決める

export type Play = "long" | "short" | "none";
type Props = {
  play: Play;
  /** 変わると、もう一度 はじめから流す */
  runKey: number;
  logoRef: React.RefObject<HTMLElement | null>;
  wordRef: React.RefObject<HTMLElement | null>;
  /** お正月版(絵の具は oshougatsu/butai.js。期間中だけ読みこむ) */
  haru: boolean;
  onDone: () => void;
  onFail: () => void;
};

/** 祖先 root から見た位置(スクロールの動きに左右されない) */
function place(el: HTMLElement, root: HTMLElement) {
  let x = 0, y = 0;
  let e: HTMLElement | null = el;
  while (e && e !== root) {
    x += e.offsetLeft;
    y += e.offsetTop;
    e = e.offsetParent as HTMLElement | null;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

export default function HeroStage({ play, runKey, logoRef, wordRef, haru, onDone, onFail }: Props) {
  const [kise, setKise] = useState<{ skin: Skin; yoake: (st: StageState) => StageState } | null>(null);
  const glRef = useRef<HTMLDivElement>(null);
  const stillRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!haru) return;
    let dead = false;
    import("@/components/oshougatsu/butai").then(
      (m) => !dead && setKise({ skin: m.skin, yoake: m.yoake }),
      () => !dead && onFail(),
    );
    return () => {
      dead = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [haru]);

  useEffect(() => {
    // 開いた直後は いつもの版として始まる(組み立て済みのページのため)。お正月なら、絵の具がそろうまで待つ
    if (haru !== shogatsuNow() || (haru && !kise)) return;
    const mise = (st: StageState) => (kise ? kise.yoake(st) : st);
    const holder = glRef.current, still = stillRef.current;
    const root = holder?.closest("section");
    if (!holder || !still || !root) return;
    let raf = 0, dead = false, kaita = ""; // kaita = 描いたときの 題字の場所
    const layout = (dpr: number): { lay: StageLayout; W: number; H: number } | null => {
      const l = logoRef.current && place(logoRef.current, root), w = wordRef.current && place(wordRef.current, root);
      if (!l || !w || !l.h || !w.w) return null;
      return {
        W: Math.round(root.clientWidth * dpr),
        H: Math.round(root.clientHeight * dpr),
        lay: { logo: { cx: (l.x + l.w / 2) * dpr, cy: (l.y + l.h / 2) * dpr, h: l.h * dpr }, word: { x: w.x * dpr, y: w.y * dpr, h: (w.w / WORD_RATIO) * dpr } },
      };
    };
    // 毎回 新しいキャンバスで作る(片づけた道具は 使い回せないため)
    const open = () => {
      const c = document.createElement("canvas");
      c.className = "absolute inset-0 h-full w-full";
      const stage = createStage(c, kise?.skin);
      return stage ? { c, stage } : null;
    };
    const keep = (stage: NonNullable<ReturnType<typeof createStage>>, c: HTMLCanvasElement) => {
      // 止まった絵は 画面の細かさ いっぱいで描く(大きい画面では 重くなりすぎない所まで)
      const area = root.clientWidth * root.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 3, Math.sqrt(5.5e6 / area));
      const p = layout(dpr);
      if (!p) return false;
      stage.size(p.W, p.H);
      stage.draw(mise(restAt(p.lay, p.W, p.H)));
      if (stage.lost()) return false;
      const ctx = still.getContext("2d");
      if (!ctx) return false;
      still.width = p.W;
      still.height = p.H;
      ctx.drawImage(c, 0, 0);
      kaita = basho();
      return true;
    };
    const paintStill = () => {
      const s = open();
      const ok = s ? keep(s.stage, s.c) : false;
      s?.stage.dispose();
      return ok;
    };

    // 大きさが変わったとき・字があとから届いて 題字の場所がずれたときは、描きなおす
    const basho = () => JSON.stringify(layout(1));
    let timer = 0, running = false;
    const onResize = () => {
      if (running || kaita === "" || kaita === basho()) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => !running && paintStill(), 180);
    };
    window.addEventListener("resize", onResize);
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(onResize);
    if (wordRef.current?.parentElement) ro?.observe(wordRef.current.parentElement);

    const ready = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 600))]);
    if (play === "none") {
      ready.then(() => {
        if (dead) return;
        if (paintStill()) onDone();
        else onFail();
      });
    } else {
      running = true;
      document.documentElement.dataset.intro = "1"; // 出てくる間は 上の帯をかくす(globals.css)
      const s = open();
      const finish = (ok: boolean) => {
        running = false;
        delete document.documentElement.dataset.intro;
        const kept = ok && s ? keep(s.stage, s.c) : false;
        s?.stage.dispose();
        s?.c.remove();
        if (kept || paintStill()) onDone();
        else onFail();
      };
      if (!s) {
        finish(false);
      } else {
        const short = play === "short", total = DURATION[play];
        const area = root.clientWidth * root.clientHeight;
        let dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / area));
        let t0 = 0, last = 0, slow = 0, n = 0;
        holder.appendChild(s.c);
        still.style.opacity = "0";
        const frame = (now: number) => {
          if (dead) return;
          if (!t0) t0 = now;
          // 重い端末では 細かさを落として なめらかさを守る
          if (last && n++ < 40 && now - last > 34 && ++slow === 8) dpr = Math.max(1, dpr * 0.6);
          last = now;
          const t = (now - t0) / 1000;
          const p = layout(dpr);
          if (s.stage.lost() || !p || t >= total) {
            still.style.opacity = "1";
            finish(!s.stage.lost() && Boolean(p));
            return;
          }
          s.stage.size(p.W, p.H);
          s.stage.draw(mise(stateAt(t, short, p.lay, p.W, p.H)));
          raf = requestAnimationFrame(frame);
        };
        ready.then(() => {
          if (!dead) raf = requestAnimationFrame(frame);
        });
        return () => {
          dead = true;
          cancelAnimationFrame(raf);
          window.clearTimeout(timer);
          window.removeEventListener("resize", onResize);
      ro?.disconnect();
          delete document.documentElement.dataset.intro;
          still.style.opacity = "1";
          s.stage.dispose();
          s.c.remove();
        };
      }
    }
    return () => {
      dead = true;
      window.clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
      delete document.documentElement.dataset.intro;
    };
    // 流しなおすのは play と runKey が変わったときだけ
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, runKey, haru, kise]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <canvas ref={stillRef} className="absolute inset-0 h-full w-full" />
      <div ref={glRef} className="absolute inset-0" />
    </div>
  );
}
