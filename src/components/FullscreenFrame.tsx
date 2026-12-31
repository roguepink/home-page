"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

type FullscreenFrameProps = {
  /** 縦長(9:16)なら true、横長(16:9)なら false */
  vertical?: boolean;
  /** ふだんの枠の見た目(角の丸み・ふち・影など) */
  className?: string;
  /** 全画面にするとき、まだ再生していなければ再生を始める */
  onEnter?: () => void;
  /** 中身(iframe か、再生ボタン) */
  children: ReactNode;
  /** 読み上げ用の名前 */
  label?: string;
};

/**
 * 2026-12-08 ノブさん: 「YouTube に飛ぶのではなく、その画面の上で全画面にしたい」。
 * 縦長の動画(ショートなど)は YouTube の埋め込みに全画面ボタンが出ないことがあるので、
 * こちらで「全画面」ボタンをつける。
 * - Android・パソコン: 本当の全画面(requestFullscreen)。
 * - iPhone(本当の全画面が使えない): 画面いっぱいに広げる(黒い背景の上に動画)。
 * iframe は同じ場所のまま大きくするだけなので、再生は止まらない。
 *
 * ★ 2027-01-01 ノブさん: 「閉じるボタンが右上だと YouTube の設定ボタンが押せない。左上に。全部・今後も」。
 * 閉じるボタンの場所は下の TOJIRU_BASHO の1か所だけで決める(右上に戻さない)。
 * ホームページの動画は、かならずこの枠(または YouTubeEmbed)を通す。自分で全画面の枠を作らない。
 */
export const TOJIRU_BASHO = "left-3 top-3";
export default function FullscreenFrame({
  vertical = false,
  className = "",
  onEnter,
  children,
  label,
}: FullscreenFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);

  const close = useCallback(() => {
    if (typeof document !== "undefined" && document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    setFull(false);
  }, []);

  const open = useCallback(() => {
    onEnter?.();
    setFull(true);
    const el = ref.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
    if (!el) return;
    try {
      if (el.requestFullscreen) {
        el.requestFullscreen().catch(() => {});
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      }
    } catch {
      /* 使えない端末は、画面いっぱいに広げるだけ */
    }
  }, [onEnter]);

  // 本当の全画面を ESC やジェスチャーで抜けたら、こちらも戻す
  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setFull(false);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // 広げている間は、うしろのページが動かないようにする。ESC で閉じる
  useEffect(() => {
    if (!full) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [full, close]);

  const box = vertical ? "aspect-[9/16]" : "aspect-video";

  return (
    <div
      ref={ref}
      className={
        full
          ? "fixed inset-0 z-[1000] flex items-center justify-center bg-black"
          : "relative"
      }
    >
      <div
        className={
          full
            ? `relative bg-black ${box} ${vertical ? "h-[100dvh] max-w-full" : "w-full max-h-[100dvh]"}`
            : `relative overflow-hidden bg-black ${box} ${className}`
        }
      >
        {children}
      </div>

      {full ? (
        <button
          type="button"
          onClick={close}
          aria-label="全画面を閉じる"
          className={`absolute ${TOJIRU_BASHO} z-[1001] flex items-center gap-1 rounded-full bg-black/70 px-3 py-2 text-sm font-bold text-white ring-1 ring-white/40`}
          style={{ marginTop: "env(safe-area-inset-top, 0px)", marginLeft: "env(safe-area-inset-left, 0px)" }}
        >
          ✕ とじる
        </button>
      ) : (
        <button
          type="button"
          onClick={open}
          aria-label={label ? `${label}を全画面で見る` : "全画面で見る"}
          className="mx-auto mt-2 flex items-center gap-1.5 rounded-full bg-black/75 px-3.5 py-1.5 text-xs font-bold tracking-wider text-white ring-1 ring-white/30 transition hover:bg-black"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 fill-none stroke-white" strokeWidth={2.4}>
            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          </svg>
          全画面で見る
        </button>
      )}
    </div>
  );
}
