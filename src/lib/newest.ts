// アプリ・ゲームの一覧を「公開した日(published)の新しい順」に並べる(2026-10-27 ノブさんの指示)。
// 配列のどこに書いても、並びは自動で決まる。同じ日なら、配列に書いた順。
// 大きく作り直したものを上に出したいときは narabi(並べるときだけ使う日付)を書く。載せた日は書きかえない
//   (2027-01-01 ノブさん「オフロードバイクのゲームを 最近作ったやつの次ぐらいに」)
type Hizuke = { published: string; narabi?: string };
const hi = (x: Hizuke) => x.narabi ?? x.published;
export function newestFirst<T extends Hizuke>(items: T[]): T[] {
  return items
    .map((item, order) => ({ item, order }))
    .sort((a, b) =>
      hi(a.item) === hi(b.item)
        ? a.order - b.order
        : hi(a.item) < hi(b.item)
          ? 1
          : -1,
    )
    .map(({ item }) => item);
}
