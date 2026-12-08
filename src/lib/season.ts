// 季節の着せかえ(2026-12-09 ノブさん「クリスマスとお正月ぐらいは変えたい」)
//
// ★ ここを1か所かえるだけで、ホームページ全体の着せかえが切りかわる
//   "normal"   … いつものピンク
//   "christmas"… クリスマス版(色・雪・ツリー・サンタのマスコット・プレゼントなど)
//   "newyear"  … お正月版(まだ作っていない。作るときは christmas と同じように足す)
// ロゴ(立体の R)は、どの季節でも そのまま変えない
//
// クリスマスが終わったら "normal"(またはお正月版)にもどす
export type Season = "normal" | "christmas" | "newyear";

export const SEASON: Season = "christmas";

export const IS_XMAS = SEASON === "christmas";
