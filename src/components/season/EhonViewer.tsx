"use client";

// 絵本の絵を大きく見て、LINE などで送る(2026-12-10 ノブさん)
//  ・タップすると その場で大きく開く(上へは戻らない)
//  ・「📤 LINE などで送る」= スマホの共有の画面で、絵そのものを送る(相手は そこで選ぶ。いきなり送らない)
//  ・「💾 画像を保存」= スマホに保存
//  ・スマホの「戻る」ボタンでは、絵が閉じるだけ(ホームページは閉じない)。大きな「× 閉じる」も置く
// 送るのは 絵だけ(ノブさんが A を選んだ。ROGUE PINK の文字は入れない)

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ACTIVE } from "@/lib/season";

type Pic = readonly [file: string, caption: string];

export default function EhonViewer({ pics, index, onClose, onMove }: { pics: readonly Pic[]; index: number; onClose: () => void; onMove: (i: number) => void }) {
  const [file, caption] = pics[index];
  const { dir, savePrefix } = ACTIVE!.pics;
  const big = `${dir}/${file}-big.jpg`;
  const [note, setNote] = useState("");
  const closingRef = useRef(false);

  // 開いたら「戻る」の行き先を1つ足す → 戻るボタンを押すと、ここが閉じるだけになる
  useEffect(() => {
    history.pushState({ ...(history.state ?? {}), ehon: true }, "");
    const onPop = () => {
      closingRef.current = true;
      onClose();
    };
    window.addEventListener("popstate", onPop);
    // うしろのページが動かないように
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("popstate", onPop);
      document.body.style.overflow = prev;
    };
    // 開いたときに1回だけ
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 「× 閉じる」: 足した行き先を消して閉じる(戻るボタンと同じ動き)
  const close = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    history.back();
  }, []);

  // となりの絵へ(ボタン・スライド・パソコンの ← → キー)
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const go = useCallback((d: number) => onMove((index + d + pics.length) % pics.length), [index, onMove, pics.length]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, close]);

  const flash = (t: string) => {
    setNote(t);
    setTimeout(() => setNote(""), 2600);
  };

  const share = async () => {
    try {
      const blob = await (await fetch(big)).blob();
      const f = new File([blob], `${savePrefix}-${file}.jpg`, { type: "image/jpeg" });
      if (navigator.canShare?.({ files: [f] })) {
        await navigator.share({ files: [f] });
        return;
      }
    } catch (e) {
      if ((e as DOMException)?.name === "AbortError") return; // 共有の画面を閉じただけ
    }
    // 共有できない(パソコンなど) → 保存してもらう
    flash("この端末では送れないので、「画像を保存」してから送ってください");
  };

  const btn =
    "flex-1 rounded-full px-4 py-3.5 text-center text-[15px] font-black shadow-[0_6px_20px_-6px_rgba(0,0,0,0.6)] transition-transform active:scale-95 sm:text-base";

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${caption}(絵本の絵)`} className="fixed inset-0 z-[80] flex flex-col bg-[#05100b]/95">
      {/* 上: 閉じる */}
      <div className="flex shrink-0 items-center justify-between px-4 pb-2 pt-[max(12px,env(safe-area-inset-top))]">
        <p className="text-xs font-bold text-[#ffe3a8]">
          {index + 1} / {pics.length}
        </p>
        <button type="button" onClick={close} className="flex items-center gap-1.5 rounded-full border-2 border-white/80 bg-white/10 px-4 py-2 text-[15px] font-black text-white active:scale-95">
          <span aria-hidden className="text-xl leading-none">×</span> 閉じる
        </button>
      </div>

      {/* まん中: 大きな絵(左右の ‹ › で となりの絵へ) */}
      {/* 指で左右にスライドすると となりの絵へ(2026-12-10 ノブさん) */}
      <div
        className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center px-12"
        onClick={(e) => e.target === e.currentTarget && close()}
        onTouchStart={(e) => {
          touchRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }}
        onTouchEnd={(e) => {
          const t = touchRef.current;
          touchRef.current = null;
          if (!t) return;
          const dx = e.changedTouches[0].clientX - t.x;
          const dy = e.changedTouches[0].clientY - t.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) go(dx < 0 ? 1 : -1);
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={big} alt={caption} className="max-h-full max-w-full rounded-xl border-2 border-[#ffd66e]/80 object-contain shadow-[0_20px_60px_-20px_rgba(0,0,0,0.9)]" />
        <button type="button" aria-label="前の絵" onClick={() => go(-1)} className="absolute left-1 top-1/2 -translate-y-1/2 rounded-full bg-white/15 px-3 py-4 text-2xl font-black text-white active:scale-90">
          ‹
        </button>
        <button type="button" aria-label="次の絵" onClick={() => go(1)} className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full bg-white/15 px-3 py-4 text-2xl font-black text-white active:scale-90">
          ›
        </button>
      </div>

      {/* 下: 題と ボタン */}
      <div className="shrink-0 px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-3">
        <p className="text-center text-sm font-bold text-[#fff3d0]">{caption}</p>
        <div className="mx-auto mt-3 flex max-w-md gap-3">
          <button type="button" onClick={share} className={`${btn} bg-[#06c755] text-white`}>
            📤 LINE などで送る
          </button>
          <a href={big} download={`${savePrefix}-${file}.jpg`} className={`${btn} border-2 border-[#ffd66e] bg-[#ffd66e]/10 text-[#ffe3a8]`}>
            💾 画像を保存
          </a>
        </div>
        <p className="mt-2 min-h-[1.2em] text-center text-[11px] text-[#cfe6d4]" aria-live="polite">
          {note || "左右にスライドで となりの絵へ。絵だけが送られます(送る相手は このあと選べます)"}
        </p>
      </div>
    </div>,
    document.body,
  );
}
