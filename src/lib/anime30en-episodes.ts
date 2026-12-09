// アニメ「30円の先生」の話の一覧(2026-12-09 ノブさん「1話を見たら2話に続く仕組みを。どの話でも同じで、次の回に続くように」)。
// 2026-12-09 ノブさん(2回目)「1話を押したら、止まらずに2話・3話…と最後まで流れるように。エンディングは毎回いらない。
//   全部終わったときにエンディングが流れれば『これで終わったんだな』と分かる」
// → どの話を押しても、そこから最新話まで YouTube の中で続けて流れる。
//   途中の話は tsunagi(エンディングを切った「続けて見る用」・YouTube 限定公開)を流し、最後の最新話だけ本編(エンディングつき)を流す。
// 新しい話を出したら: ①ひとつ前の話の tsunagi を作って限定公開で上げ、その ID を書く ②新しい話を1行足す。
// 「一気見」(オープニングも外して会話だけでつなぐ版)は、もっと話が増えてから別に考える(ノブさん)。
export type Anime30enEpisode = {
  no: number; // 第何話
  id: string; // YouTube の動画ID(本編・エンディングつき)
  tsunagi?: string; // 続けて見る用(エンディングなし・限定公開)の動画ID。最新話のときは使わない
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
    poster: "/anime-30en/ep02_poster.jpg",
    catch: ["お母さんのための", "はじめてのアプリづくり。", "でも コロンが止まっちゃった…!?"],
  },
];

// いま作っている次の話(一番新しい話を見終わったときに出す)
export const ANIME30EN_NEXT_COMING = { no: 3, title: "夜のコロン" };

// i 話目から最後まで、続けて流す動画の ID の並び(最後の話だけ本編=エンディングつき)
export function anime30enChain(start: number): string[] {
  const last = ANIME30EN_EPISODES.length - 1;
  return ANIME30EN_EPISODES.slice(start).map((e, k) => (start + k === last ? e.id : (e.tsunagi ?? e.id)));
}
