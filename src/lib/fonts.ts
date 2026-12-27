// カードで使う飾りの文字(2026-12-27 軽くする)
// ★ 同じ文字を カードごとに書くと、同じ説明書(CSS)が その数だけ読みこまれる。ここに1つだけ書いて、みんなで使う
import { Great_Vibes, Mochiy_Pop_One, Shippori_Mincho, Zen_Maru_Gothic } from "next/font/google";

export const pop = Mochiy_Pop_One({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
export const mincho = Shippori_Mincho({ weight: ["600", "700"], subsets: ["latin"], display: "swap", preload: false });
export const maru = Zen_Maru_Gothic({ weight: ["500", "700"], subsets: ["latin"], display: "swap", preload: false });
export const script = Great_Vibes({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
