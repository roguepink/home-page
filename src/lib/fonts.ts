// カードで使う飾りの文字(2026-12-27 軽くする)
// ★ 同じ文字を カードごとに書くと、同じ説明書(CSS)が その数だけ読みこまれる。ここに1つだけ書いて、みんなで使う
import { Great_Vibes, Mochiy_Pop_One, Shippori_Mincho, Yuji_Syuku, Zen_Maru_Gothic } from "next/font/google";

export const pop = Mochiy_Pop_One({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
export const mincho = Shippori_Mincho({ weight: ["600", "700"], subsets: ["latin"], display: "swap", preload: false });
export const maru = Zen_Maru_Gothic({ weight: ["500", "700"], subsets: ["latin"], display: "swap", preload: false });
export const script = Great_Vibes({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
// 2026-12-30 重さの点検: 筆の字(はねつき・年賀状・お正月の飾り)も 別々に3回 読みこんでいたので、ここの1つにまとめた
export const fude = Yuji_Syuku({ weight: "400", subsets: ["latin"], display: "swap", preload: false, variable: "--sg-fude" });
/** 年賀状で使う 明朝の 細い字と 太い字(600 は 上の mincho に入っている。名前は同じ「Shippori Mincho」なので 合わせて効く) */
export const minchoNenga = Shippori_Mincho({ weight: ["500", "800"], subsets: ["latin"], display: "swap", preload: false });
