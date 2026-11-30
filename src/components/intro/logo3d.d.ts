// logo3d.js の型(中身は logo3d.js。ふつうの JavaScript で書いてある)
export type LogoData = { OUTER: string; INNER: string; BOX: { x: number; y: number; w: number; h: number }; TOP: string; BOTTOM: string };
export const STILL_PAD: { x: number; y: number };
export const DURATION: { long: number; short: number };
/** 止まった立体のロゴを target に描く。描けたら true */
export function renderStill(target: HTMLCanvasElement, data: LogoData, cssW: number, cssH: number, dpr: number, shadowTarget?: HTMLCanvasElement | null): boolean;
/** 出てくる動きを流す。止める関数を返す */
export function runIntro3D(
  canvas: HTMLCanvasElement,
  opt: {
    data: LogoData;
    short: boolean;
    getTarget: () => { left: number; top: number; width: number; height: number } | null;
    onDone: () => void;
    onFail: () => void;
  },
): () => void;
