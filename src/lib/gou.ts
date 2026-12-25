// 2026-12-19 ノブさん「ホームページを週刊誌みたいに毎週変えていきたい」(友だちに「昔の少年ジャンプを毎週買うみたい」と言われた)
// → 毎週の更新を「週刊 ROGUE PINK 第○号」としてまとめる。トップには いちばん新しい号、/weekly に これまでの号(バックナンバー)。
//
// 発行日は 毎週金曜日(2026-12-19 ノブさん「金曜日がいいと思う」)。創刊号だけ 12/19(土)。
// 新しい号の足し方: 下の GOU の いちばん上に1つ足すだけ(no を1つ増やす・date は発行日)。
// 号ごとに表紙の写真(cover)を1枚えらぶ。表紙には中身の上から3つの見出し(kao)が載り、下に目次が並ぶ。
// ⚠ iPhone は言葉の途中で行を変えるので、名前などは字の間に U+2060(見えないつなぎ)を入れてある。
// 中身(items)は 3〜5個まで。title はやさしい言葉で、note は1行。href はサイトの中なら "/..."、外なら "https://..."。
// 文章を書きかえるのは言葉づかいまで。ノブさんの考え・気持ちを勝手に足さない。

export type GouItem = {
  tag: string; // 「新作」「新しく」「直しました」など
  title: string;
  note: string;
  href: string;
  kao?: string; // 表紙に大きく載せる短い見出し(なければ title)。表紙には上から3つまで載る
};

export type Gou = {
  no: number;
  date: string; // YYYY-MM-DD(発行日)
  label?: string; // 「創刊号」など
  cover: string; // 表紙の写真(縦長。上の方が見える)。いちばん目玉の中身の絵にする
  coverPos?: string; // 写真のどこを見せるか(例 "50% 20%")
  items: GouItem[];
};

export const GOU: Gou[] = [
  {
    no: 2,
    date: "2026-12-25",
    cover: "/weekly/gou02.jpg",
    coverPos: "50% 0%",
    items: [
      {
        tag: "年末年始",
        title: "オブラ・エテルナの「⁠と⁠わ⁠の⁠都⁠」を ライトアップ",
        note: "ちょうちんの坂・藤の小道・五重塔。島⁠に⁠入⁠っ⁠て見てください。飾りは2月末まで",
        href: "https://roguepink.github.io/obra-shima/",
        kao: "とわの都を\nライトアップ",
      },
      {
        tag: "アニメ",
        title: "30円の先生 第⁠4話「⁠パ⁠ン⁠屋⁠の売れ残り 前編」",
        note: "第⁠4話を公開しました。第⁠1話から続けて見⁠ら⁠れ⁠ま⁠す",
        href: "/#anime-30en",
        kao: "30円の先生 第⁠4話",
      },
      {
        tag: "ゲーム",
        title: "ぜんぶ壊せ!",
        note: "新しく入荷しました。タップして、部⁠屋⁠の⁠物⁠を壊していくゲーム",
        href: "https://roguepink.github.io/hakai/",
        kao: "ぜんぶ壊せ! 新入荷",
      },
      {
        tag: "小説",
        title: "『ようこそ、新しい地⁠球⁠へ⁠』を 作り直しています",
        note: "新しい版を出せるように、が⁠ん⁠ば⁠っ⁠て⁠い⁠ま⁠す。今の版も読めます",
        href: "https://crash-novel.pages.dev/",
      },
    ],
  },
  {
    no: 1,
    date: "2026-12-19",
    label: "創刊号",
    cover: "/flower-letter/gentei/xmas2026/g_xmas2026_1.jpg",
    coverPos: "50% 18%",
    items: [
      {
        tag: "クリスマス限定",
        title: "フラワーレターに クリスマス版",
        note: "赤いリース・白いリース・ふちが透けるカード。12月25日まで",
        href: "/flower-letter#gentei",
        kao: "フラワーレターに\nクリスマス版",
      },
      {
        tag: "新しく",
        title: "オブラ・エテルナの島で、ほかの人に会える",
        note: "同じ時間に島にいる人の姿が見えます。浜辺のあそびも3つ",
        href: "https://roguepink.github.io/obra-shima/",
        kao: "オブラの島で、ほかの人に会える",
      },
      {
        tag: "新しく",
        title: "オブラ・エテルナが 1枚のカードに",
        note: "着工から いまも進む時間と、4つの入口",
        href: "/#obra-eterna",
        kao: "オブラ・エテルナが 1枚のカードに",
      },
      {
        tag: "整理しました",
        title: "トップを すっきり",
        note: "ナンプレ・ゾンビ無双のお知らせは ゲームのページへ",
        href: "/games#updates",
      },
    ],
  },
];

export const LATEST = GOU[0];

const YOUBI = ["日", "月", "火", "水", "木", "金", "土"];
export function gouDate(d: string) {
  const [y, m, day] = d.split("-").map(Number);
  const w = new Date(Date.UTC(y, m - 1, day)).getUTCDay();
  return `${y}年${m}月${day}日(${YOUBI[w]})`;
}
