// サイトの時計(2026-12-27)。決まった時刻に「ちょうど」切りかわる物は、みんな この時計を見る。
//   前は カードごとに 5秒おきに時刻を見ていたので、0時の切りかわりが ばらばらになった。ここは 次の切りかわりの時刻に ぴったり知らせる。
//   ・使い方: useAida(START, END) … その間だけ true / tokiNow() … いまの時刻(ミリ秒)
//   ・見本を見るとき: アドレスに ?toki=2027-01-01T00:00:00 を付けると、その時刻から始まる(タブを閉じるまで)。?toki=ima で もどす
//   ・時刻のずれは layout の <head> の小さな命令(TOKI_HEAD)が、絵が出る前に決めておく
import { useSyncExternalStore } from "react";

type TokiWindow = Window & { __zure?: number };
/** いまの時刻(ミリ秒)。見本のときは ずらした時刻 */
export const tokiNow = () => Date.now() + (typeof window === "undefined" ? 0 : ((window as TokiWindow).__zure ?? 0));

const marks = new Set<number>(); // 切りかわりの時刻
const subs = new Set<() => void>();
let timer = 0;
let started = false;
const tell = () => {
  subs.forEach((f) => f());
  plan();
};
function plan() {
  window.clearTimeout(timer);
  const now = tokiNow();
  let next = Infinity;
  marks.forEach((m) => {
    if (m > now && m < next) next = m;
  });
  // 長く待つと ずれるので、遠いときは1分ごとに見なおす
  if (next < Infinity) timer = window.setTimeout(tell, Math.min(next - now + 5, 60000));
}
/** 時刻 at を通りすぎた瞬間に知らせてもらう */
export function subscribeToki(at: number[], cb: () => void) {
  at.forEach((m) => marks.add(m));
  subs.add(cb);
  if (!started) {
    started = true;
    // スマホで画面を消していた・ほかのアプリを見ていた あとは、もどった瞬間に見なおす
    document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && tell());
    window.addEventListener("pageshow", tell);
  }
  plan();
  return () => {
    subs.delete(cb);
  };
}
const p = (s: string | number) => (typeof s === "number" ? s : Date.parse(s));
/** start から end までの間だけ true(組み立てのときは false) */
export function useAida(start: string | number, end: string | number) {
  const a = p(start), b = p(end);
  return useSyncExternalStore(
    (cb) => subscribeToki([a, b], cb),
    () => tokiNow() >= a && tokiNow() < b,
    () => false,
  );
}

// ───── お正月版の期間(2026-12-27 ノブさん「1月1日0時を回った途端に変わる」「10日までのタイミングで」)
export const SHOGATSU_START = Date.parse("2027-01-01T00:00:00+09:00");
export const SHOGATSU_END = Date.parse("2027-01-11T00:00:00+09:00");
export const shogatsuNow = () => tokiNow() >= SHOGATSU_START && tokiNow() < SHOGATSU_END;
export const useShogatsu = () => useAida(SHOGATSU_START, SHOGATSU_END);

/** <head> に入れる命令。最初の絵が出る前に お正月の色にする(黒い画面が ちらっと見えないように) */
export const TOKI_HEAD = `(function(){try{var w=window,q=/[?&]toki=([^&]+)/.exec(location.search),s=sessionStorage,k="rp-zure",v=q&&decodeURIComponent(q[1]);
if(v==="ima")s.removeItem(k);else if(v){var t=Date.parse(/[zZ]|[+-]\\d\\d:?\\d\\d$/.test(v)?v:v+"+09:00");if(t)s.setItem(k,String(t-Date.now()))}
w.__zure=Number(s.getItem(k))||0}catch(e){}
var n=Date.now()+(window.__zure||0);if(n>=${SHOGATSU_START}&&n<${SHOGATSU_END}){var r=document.documentElement;r.dataset.season="oshougatsu";var m=document.querySelector('meta[name="theme-color"]');if(m)m.content="#fbf5e8"}})();`;
