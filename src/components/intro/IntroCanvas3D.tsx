"use client";

import { useEffect, useRef } from "react";
import { BOTTOM, BOX, INNER, OUTER, TOP } from "./rMark";
import { runIntro3D } from "./logo3d";

// 開いた瞬間の動きの 立体版(2026-11-30 ノブさん「形は今のままで、出方を3Dに」)。
// 一本の糸(立体の管)が 6つの形をなぞって一周し、まん中で 2本の帯が 回りながら組み上がって R になる。
// 立体が出せない端末では onFail → 呼ぶ側が 前の平面の動き(IntroCanvas)に切りかえる。
// 中身は logo3d.js(外の部品は使わない)

type Props = {
  short: boolean;
  /** 最後にロゴが収まる場所(ページの中のロゴの枠) */
  targetRef: React.RefObject<HTMLElement | null>;
  onDone: () => void;
  onFail: () => void;
};

export default function IntroCanvas3D({ short, targetRef, onDone, onFail }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      onFail();
      return;
    }
    return runIntro3D(canvas, {
      data: { OUTER, INNER, BOX, TOP, BOTTOM },
      short,
      getTarget: () => targetRef.current?.getBoundingClientRect() ?? null,
      onDone,
      onFail,
    });
    // 開いたときに一度だけ動かす
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] h-full w-full"
      // 動き出す前の一瞬も、最初の1コマと同じピンクにしておく
      style={{ background: short ? "transparent" : TOP }}
    />
  );
}
