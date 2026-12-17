// フラワーレターの「季節の限定版」(2026-12-14 ノブさん「クリスマス限定 はじまりました、で限定を選べる形に。
//   クリスマスが終わったらそこまで。お正月・バレンタインも この仕組みで ガンガン作りたい」)
//
// ★ 中身は flower-letter-gentei.json。手で直さない。
//   正本は digital-bouquet(非公開)の gentei/<id>/gentei.json で、`python3 tools/gentei.py publish` が
//   この json と public/flower-letter/gentei/<id>/(絵・試し聞きの曲・見本の動画)を書く。手順は digital-bouquet/gentei/README.md
//
// 出る場所: トップのカード(FlowerLetterCard)の「〇〇限定 はじまりました」/ /flower-letter の限定の見本(GenteiSection)/
//   注文フォーム(OrderForm)のお花・手紙の形・曲。どれも「はじまりの日〜おわりの日」(日本の日付)のあいだだけ、見る人の端末の日付で出る。
//   おわりの日がすぎると、何もしなくても消える。
import { useSyncExternalStore } from "react";
import DATA from "./flower-letter-gentei.json";

export type GenteiColors = { main?: string; dark?: string; gold?: string; paper?: string; ink?: string };
export type Gentei = {
  id: string;
  name: string;
  en: string;
  start: string; // "2026-12-14"(日本の日付・この日から)
  end: string; // "2026-12-25"(この日まで)
  headline: string;
  lead: string;
  colors: GenteiColors;
  card: { id: string; name: string; note: string; img: string };
  flowers: { id: string; name: string; hana: string; osusume?: { font?: string; theme?: string } }[];
  songs: { id: string; group: string; name: string; preview: string }[];
  samples: { id: string; label: string; note: string; video: string; poster: string; teaser?: string }[];
};

export const GENTEI: Gentei[] = DATA as Gentei[];

/** 日本の今日の日付("2026-12-14") */
export function jstToday(now = new Date()): string {
  const j = new Date(now.getTime() + 9 * 3600 * 1000);
  return j.toISOString().slice(0, 10);
}

/** 試しに見るとき: URL の末尾に ?gentei=xmas2026 をつけると、期間の外でもその季節を出す(公開前の確認用) */
function forced(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return new URLSearchParams(window.location.search).get("gentei");
  } catch {
    return null;
  }
}

/** いま開催中の限定版(なければ null)。2つ重なったら、はじまりが新しいほう */
export function activeGentei(now = new Date()): Gentei | null {
  const f = forced();
  if (f) return GENTEI.find((g) => g.id === f) ?? null;
  const t = jstToday(now);
  const on = GENTEI.filter((g) => g.start <= t && t <= g.end).sort((a, b) => (a.start < b.start ? 1 : -1));
  return on[0] ?? null;
}

/** 「12月25日まで」 */
export function untilText(g: Gentei): string {
  const [, m, d] = g.end.split("-").map(Number);
  return `${m}月${d}日まで`;
}

/** 画面(クライアント)で使う: 見る人の端末の今日の日付で、開催中の限定版を返す(組み立てたときの日付ではない)。
 *  サーバーで作るときは null(限定は出さない)→ 画面で開いたあとに出る */
const noop = () => () => {};
export function useGentei(): Gentei | null {
  return useSyncExternalStore(noop, () => activeGentei(), () => null);
}
