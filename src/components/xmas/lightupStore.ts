// ライトアップ(ツリーにさわると ホームページ全体が光る)の「いま光っているか」(2026-12-10 ノブさん)
// ページの中のどこからでも読める。光っている間は <html data-lit="1"> になり、色が 赤 → 緑と金 に変わる
type Listener = () => void;
let lit = false;
let burst = 0; // ライトアップした回数(演出を毎回やり直すため)
let origin = { x: 0.5, y: 0.5 }; // 星がはじける場所(画面の割合)
const listeners = new Set<Listener>();

export function subscribeLit(fn: Listener) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export const getLit = () => lit;
export const getBurst = () => burst;
export const getOrigin = () => origin;

export function setLit(next: boolean, from?: { x: number; y: number }) {
  lit = next;
  if (next) {
    burst += 1;
    if (from) origin = from;
  }
  document.documentElement.dataset.lit = next ? "1" : "";
  listeners.forEach((f) => f());
}
