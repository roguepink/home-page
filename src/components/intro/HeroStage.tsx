"use client";

import { useEffect, useRef, useState } from "react";
import * as itsumo from "./stage3d";
import { WORD_RATIO, type StageLayout } from "./stage3d";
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
  /** お正月版(富士山の舞台は oshougatsu/fuji.js。期間中だけ読みこむ) */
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
  const [haruButai, setHaruButai] = useState<typeof import("@/components/oshougatsu/fuji") | null>(null);
  const glRef = useRef<HTMLDivElement>(null);
  const stillRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!haru) return;
    let dead = false;
    import("@/components/oshougatsu/fuji").then(
      (m) => !dead && setHaruButai(m),
      () => !dead && onFail(),
    );
    return () => {
      dead = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [haru]);

  useEffect(() => {
    // 開いた直後は いつもの版として始まる(組み立て済みのページのため)。お正月なら、絵の具がそろうまで待つ
    if (haru !== shogatsuNow() || (haru && !haruButai)) return;
    const { DURATION, createStage, restAt, stateAt } = haruButai ?? itsumo;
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
      const stage = createStage(c);
      return stage ? { c, stage } : null;
    };
    const keep = (stage: NonNullable<ReturnType<typeof createStage>>, c: HTMLCanvasElement) => {
      // 止まった絵は 画面の細かさ いっぱいで描く(大きい画面では 重くなりすぎない所まで)
      const area = root.clientWidth * root.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 3, Math.sqrt(5.5e6 / area));
      const p = layout(dpr);
      if (!p) return false;
      stage.size(p.W, p.H);
      stage.draw(restAt(p.lay, p.W, p.H));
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
        let t = 0, last = 0, slow = 0, n = 0, sage = 0;
        // 本番の前に いちばん重いコマを 見えない所で描いて、この端末に合う細かさを決める(途中で カクッとしないように)
        const tameshi = () => {
          for (let i = 0; i < 3; i++) {
            const p = layout(dpr);
            if (!p) return;
            s.stage.size(p.W, p.H);
            const a = performance.now();
            s.stage.draw(stateAt(short ? 1.2 : 2.8, short, p.lay, p.W, p.H));
            s.stage.wait();
            const ms = performance.now() - a;
            if (i === 0) continue; // 1回目は 準備の時間が まざる
            if (ms > 10) dpr = Math.max(1, dpr * Math.max(0.55, Math.sqrt(9 / ms)));
            else break;
          }
        };
        holder.appendChild(s.c);
        still.style.opacity = "0";
        const frame = (now: number) => {
          if (dead) return;
          // 遅れたコマがあっても、動きは とばさない(1コマで進むのは 最大 1/30 秒)
          const dt = last ? now - last : 0;
          last = now;
          t += Math.min(dt, 34) / 1000;
          // それでも重い端末では 細かさを落として なめらかさを守る(2回まで)
          if (++n > 4 && dt > 24 && dt < 200 && ++slow > 6 && sage < 2) {
            dpr = Math.max(0.9, dpr * 0.7);
            slow = 0;
            sage++;
          }
          const p = layout(dpr);
          if (s.stage.lost() || !p || t >= total) {
            still.style.opacity = "1";
            finish(!s.stage.lost() && Boolean(p));
            return;
          }
          s.stage.size(p.W, p.H);
          s.stage.draw(stateAt(t, short, p.lay, p.W, p.H));
          raf = requestAnimationFrame(frame);
        };
        // ページの組み立てが 落ちついてから始める(長くても 0.5秒)
        const hima = new Promise<void>((ok) => (typeof requestIdleCallback === "function" ? requestIdleCallback(() => ok(), { timeout: 500 }) : setTimeout(ok, 120)));
        ready.then(() => hima).then(() => {
          if (dead) return;
          tameshi();
          raf = requestAnimationFrame(frame);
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
  }, [play, runKey, haru, haruButai]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <canvas ref={stillRef} className="absolute inset-0 h-full w-full" />
      <div ref={glRef} className="absolute inset-0" />
    </div>
  );
}
