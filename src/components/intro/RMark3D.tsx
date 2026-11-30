"use client";

import { forwardRef, useEffect, useRef, useState } from "react";
import { BOTTOM, BOX, INNER, OUTER, TOP } from "./rMark";
import { STILL_PAD, renderStill } from "./logo3d";

// 動き終わったあとに置いておく、立体のロゴ(止まった絵)。
// 枠(ref がつく div)の大きさは 平らなロゴと同じ。立体の絵は 厚みのぶん 枠より少し はみ出す。
// 立体が出せない端末では、前と同じ平らなロゴ(線の形)を出す。
// ★ 決まり: 読んでいる間は何も動かない → この絵は動かさない(1回描くだけ)

const RMark3D = forwardRef<HTMLDivElement, { className?: string; visible: boolean }>(
  function RMark3D({ className, visible }, ref) {
    const boxRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const shadowRef = useRef<HTMLCanvasElement>(null);
    const [ok, setOk] = useState(false);

    useEffect(() => {
      const box = boxRef.current;
      const canvas = canvasRef.current;
      if (!box || !canvas) return;
      let last = "";
      const paint = () => {
        const r = box.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const key = `${Math.round(r.width)}x${Math.round(r.height)}@${dpr}`;
        if (key === last || !r.width) return;
        last = key;
        setOk(renderStill(canvas, { OUTER, INNER, BOX, TOP, BOTTOM }, r.width, r.height, dpr, shadowRef.current));
      };
      paint();
      // 画面の向きや大きさが変わったら、その大きさで描き直す
      window.addEventListener("resize", paint);
      return () => window.removeEventListener("resize", paint);
    }, []);

    return (
      <div
        ref={(el) => {
          boxRef.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
        className={`relative ${className ?? ""}`}
        style={{ aspectRatio: `${BOX.w} / ${BOX.h}` }}
        role="img"
        aria-label="ROGUE PINK"
      >
        {/* 影と にじむ光。動きが終わってから ふわっと出す(動きの最後のコマと 絵がずれないように) */}
        <canvas
          ref={shadowRef}
          aria-hidden="true"
          className="pointer-events-none absolute max-w-none transition-opacity duration-700"
          style={{
            left: `${-STILL_PAD.x * 100}%`,
            top: `${-STILL_PAD.y * 100}%`,
            width: `${(1 + STILL_PAD.x * 2) * 100}%`,
            height: `${(1 + STILL_PAD.y * 2) * 100}%`,
            opacity: ok && visible ? 1 : 0,
          }}
        />
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute max-w-none"
          style={{
            left: `${-STILL_PAD.x * 100}%`,
            top: `${-STILL_PAD.y * 100}%`,
            width: `${(1 + STILL_PAD.x * 2) * 100}%`,
            height: `${(1 + STILL_PAD.y * 2) * 100}%`,
            opacity: ok && visible ? 1 : 0,
          }}
        />
        {!ok && visible && (
          // 平らなロゴ(線の形。拡大してもぼやけない)
          <svg viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`} className="h-full w-full" aria-hidden="true">
            <defs>
              <linearGradient id="rmark-pink" x1="0" y1={BOX.y} x2="0" y2={BOX.y + BOX.h} gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor={TOP} />
                <stop offset="1" stopColor={BOTTOM} />
              </linearGradient>
            </defs>
            <path d={OUTER} fill="url(#rmark-pink)" />
            <path d={INNER} fill="url(#rmark-pink)" />
          </svg>
        )}
      </div>
    );
  },
);

export default RMark3D;
