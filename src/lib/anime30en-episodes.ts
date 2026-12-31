// アニメ「30円の先生」の話の一覧(2026-12-09 ノブさん「1話を見たら2話に続く仕組みを。どの話でも同じで、次の回に続くように」)。
// 2026-12-09 ノブさん(2回目)「1話を押したら、止まらずに2話・3話…と最後まで流れるように。エンディングは毎回いらない。
//   全部終わったときにエンディングが流れれば『これで終わったんだな』と分かる」
// → どの話を押しても、そこから最新話まで YouTube の中で続けて流れる。
//   途中の話は tsunagi(エンディングを切った「続けて見る用」・YouTube 限定公開)を流し、最後の最新話だけ本編(エンディングつき)を流す。
// 新しい話を出したら: ①ひとつ前の話の tsunagi を作って限定公開で上げ、その ID を書く ②新しい話を1行足す。
// 2026-12-11 ノブさん「3話続くと長い。オープニング(題名の曲)は最初だけ、エンディングは最後だけに」
// → 続けて流すとき、1本目は tsunagi(題名あり・エンディングなし)、とちゅうは naka(題名なし・エンディングなし)、
//   最後は owari(題名なし・エンディングあり)を流す。押した話が最新話なら本編(id)をそのまま流す。
//   新しい話を出したら、ひとつ前の話の tsunagi と naka を作り、新しい話の owari を作る(手順は arashi-anime の douga/tsunagi.md)。
export type Anime30enEpisode = {
  no: number; // 第何話
  id: string; // YouTube の動画ID(本編・エンディングつき)
  tsunagi?: string; // 続けて見る用・はじめ(題名あり・エンディングなし・限定公開)。押した話が最新話でないとき1本目に流す
  naka?: string; // 続けて見る用・とちゅう(題名なし・エンディングなし・限定公開)。とちゅうの話に流す
  owari?: string; // 続けて見る用・さいご(題名なし・エンディングあり・限定公開)。前の話から続けて最後に流す
  title: string; // 題名(「」は付けない)
  poster: string; // 押す前の絵(縦長)
  catch?: string[]; // ひとこと(行の切れ目で区切る・なくてもよい)
};

export const ANIME30EN_EPISODES: Anime30enEpisode[] = [
  {
    no: 1,
    id: "LkjTL06M8OE", // 2026-12-08 公開
    tsunagi: "kvY3ZQmojCM", // 2026-12-09 限定公開(終わりの 15 秒=エンディングを切った 4:29)
    title: "お手伝いするから、30円ちょうだい",
    poster: "/anime-30en/ep01_poster.jpg",
  },
  {
    no: 2,
    id: "q_tIubofsFg", // 2026-12-09 公開(ショート)
    title: "はじめてのアプリ",
    tsunagi: "1_LhFYrd56g", // 2026-12-11 限定公開(エンディングを切った 2:27)
    naka: "Kd4enqYUcbQ", // 2026-12-11 限定公開(題名とエンディングを切った 2:13)
    poster: "/anime-30en/ep02_poster.jpg",
    catch: ["お母さんのための", "はじめてのアプリづくり。", "でも コロンが止まっちゃった…!?"],
  },
  {
    no: 3,
    id: "EbxLBkXRBs4", // 2026-12-11 公開
    tsunagi: "VPna1uiZCDo", // 2026-12-25 限定公開(エンディングを切った 3:36)
    naka: "fWjwBCr8uPA", // 2026-12-25 限定公開(題名とエンディングを切った 3:22)
    owari: "M6W8llLKFUg", // 2026-12-11 限定公開(題名を切った 3:37)
    title: "夜のコロン",
    poster: "/anime-30en/ep03_poster.jpg",
    catch: ["寝ているあいだに、", "コロンに続きをやってほしい。", "でも お父さんは「ダメだ」"],
  },
  {
    no: 4,
    id: "f0b8KofH55I", // 2026-12-25 公開
    tsunagi: "ukxHQMIDOgY", // 2026-12-27 公開(エンディングを切った 4:24)
    naka: "l3jm1GKv0ss", // 2026-12-27 公開(題名とエンディングを切った 4:10)
    owari: "1q30LoSEe-I", // 2026-12-25 限定公開(題名を切った 4:25)
    title: "パン屋の売れ残り 前編",
    poster: "/anime-30en/ep04_poster.jpg",
    catch: ["残ったパンを数えて、", "「作りすぎ」と言ってしまった嵐。", "数字は 合っていたのに…?"],
  },
  {
    no: 5,
    id: "mOOWD_6QHy0", // 2026-12-27 公開
    tsunagi: "V1rGYBlptkg", // 2026-12-31 公開(エンディングを切った 3:33)
    naka: "85ANhVC6BJw", // 2026-12-31 公開(題名とエンディングを切った 3:18)
    owari: "GDm0c11jBxY", // 2026-12-27 公開(題名を切った 3:45)
    title: "パン屋の売れ残り 後編",
    poster: "/anime-30en/ep05_poster.jpg",
    catch: ["パンが売れる日の表を", "コロンといっしょに作った嵐。", "でも「ぼくには書けない」場所が…"],
  },
  {
    no: 6,
    id: "Mdk_jp3Qjew", // 2026-12-31 公開
    owari: "1tIBuFL-ZdI", // 2026-12-31 公開(題名を切った 5:23)
    title: "サッカーボールと、 数字の魔法",
    poster: "/anime-30en/ep06_poster.jpg",
    catch: ["算数のテストは 28点。", "60点とるまで、サッカーは おあずけ。", "嵐が見つけた 教え方は…?"],
  },
];

// いま作っている次の話(一番新しい話を見終わったときに出す)
export const ANIME30EN_NEXT_COMING = { no: 7, title: "ズルじゃない" };

// i 話目から最後まで、続けて流す動画の ID の並び
// (題名の曲は1本目だけ・エンディングは最後だけ。押した話が最新話なら本編そのまま)
export function anime30enChain(start: number): string[] {
  const last = ANIME30EN_EPISODES.length - 1;
  return ANIME30EN_EPISODES.slice(start).map((e, k) => {
    const i = start + k;
    if (i === start && i === last) return e.id; // 最新話だけを見る
    if (i === start) return e.tsunagi ?? e.id; // 1本目: 題名あり・エンディングなし
    if (i === last) return e.owari ?? e.id; // 最後: 題名なし・エンディングあり
    return e.naka ?? e.tsunagi ?? e.id; // とちゅう: 題名なし・エンディングなし
  });
}
