// 季節の着せかえ(2026-12-09 ノブさん「クリスマスとお正月ぐらいは変えたい」→ 12-10「お正月・ひな祭り・バレンタインでも いつでも」)
//
// ★ ここの SEASON を1か所かえるだけで、ホームページ全体の着せかえが切りかわる
//   "normal"   … いつものピンク(季節の飾りは全部消える)
//   "christmas"… クリスマス版(src/seasons/christmas.ts)
//   新しい季節は src/seasons/<名前>.ts を足して、下の SEASONS と Season に1行ずつ足す。手順は docs/kisetsu.md
// ロゴ(立体の R)は、どの季節でも そのまま変えない
import type { SeasonData } from "@/seasons/types";
import { christmas } from "@/seasons/christmas";

export type Season = "normal" | "christmas";

// 2026-12-26 ノブさん「クリスマスの飾りを全部外して」→ いつもの版にもどした(クリスマスの部品は来年のために残してある)
export const SEASON = "normal" as Season;

const SEASONS: Record<Exclude<Season, "normal">, SeasonData> = {
  christmas,
};

/** いまの季節の中身(いつもの "normal" のときは null) */
export const ACTIVE: SeasonData | null = SEASON === "normal" ? null : SEASONS[SEASON];

/** 季節の着せかえが入っているか(飾り・コーナー・BGM などを出すか) */
export const IS_SEASON = ACTIVE !== null;

// クリスマスだけの絵(ツリー・電球のひも・サンタの雪など)を出すか。ほかの季節は その季節の絵の部品を足す
export const IS_XMAS = SEASON === "christmas";
