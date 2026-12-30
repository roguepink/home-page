// 「ゆうしゃの たいれつ」の 作り込みの ようす(2026-12-30 ノブさん「作り込み中です、で止めておいて。中には入れず、進みぐあいを見せて。できたら もうすぐ遊べる、と報告」)
//
//   ★ 作業が進んだら、ここだけ直す。
//     jotai: "ok" できた / "ima" いま作っている / "mada" これから(ぜんぶ ok になったら カードの字は 自動で「もうすぐ 遊べます」に変わる)
//     news:  新しいものを 上に足す(2つまで見せる)
//   ★ 公開しなおすとき: JUNBI を false にする → トップは もとのカード(YuushaCard)、ゲーム一覧は「あそぶ」ボタンに 戻る。
export const JUNBI = false;

export type Susumi = { na: string; jotai: "ok" | "ima" | "mada" };
export const SUSUMI: Susumi[] = [
  { na: "地面を 走る 新しい場面", jotai: "ok" },
  { na: "走って そのまま 空へ 飛び立つ", jotai: "ok" },
  { na: "ボスを もっと 強そうに・攻撃も いろいろ", jotai: "ok" },
  { na: "うらステージ と うらの まもの", jotai: "ok" },
  { na: "10の ステージ ぜんぶに 入れる", jotai: "ok" },
  { na: "さいごの しあげ と 点検", jotai: "ok" },
];
export const NEWS: { hi: string; bun: string }[] = [
  { hi: "12月30日", bun: "うらステージ 10面が できました。こわいのに、なんだか かわいい まものたちが 待っています。ボスも、おもてと うらで ぜんぶ 作りなおしました。" },
  { hi: "12月30日", bun: "走る場面ができました。勇者たちは、走って、そのまま空へ飛び立ちます。" },
];
/** できた割合(作りかけは 半分と数える)。立体のボスは、この高さまで 組み上がる */
export const WARIAI = SUSUMI.reduce((n, s) => n + (s.jotai === "ok" ? 1 : s.jotai === "ima" ? 0.5 : 0), 0) / SUSUMI.length;
export const DEKITA = SUSUMI.every((s) => s.jotai === "ok");
