// アニメ「30円の先生」の話の一覧(2026-12-09 ノブさん「1話を見たら2話に続く仕組みを。どの話でも同じで、次の回に続くように」)。
// 新しい話を出したら、ここに1行足すだけで「次を見る」がつながる。
// あとで「一気見」(続けて自動で流す)を足すときも、この一覧を使う。
export type Anime30enEpisode = {
  no: number; // 第何話
  id: string; // YouTube の動画ID
  title: string; // 題名(「」は付けない)
  poster: string; // 押す前の絵(縦長)
  catch?: string[]; // ひとこと(行の切れ目で区切る・なくてもよい)
};

export const ANIME30EN_EPISODES: Anime30enEpisode[] = [
  {
    no: 1,
    id: "LkjTL06M8OE", // 2026-12-08 公開
    title: "お手伝いするから、30円ちょうだい",
    poster: "/anime-30en/ep01_poster.jpg",
  },
  {
    no: 2,
    id: "q_tIubofsFg", // 2026-12-09 公開(ショート)
    title: "はじめてのアプリ",
    poster: "/anime-30en/ep02_poster.jpg",
    catch: ["お母さんのための", "はじめてのアプリづくり。", "でも コロンが止まっちゃった…!?"],
  },
];

// いま作っている次の話(一番新しい話を見終わったときに出す)
export const ANIME30EN_NEXT_COMING = { no: 3, title: "夜のコロン" };
