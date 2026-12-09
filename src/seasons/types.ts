// 季節の着せかえ 1つぶんの中身(2026-12-10 ノブさん「お正月・ひな祭り・バレンタインでも、いつでも同じ仕組みで」)
// 新しい季節は、このかたちのファイルを src/seasons/ に1つ足して、src/lib/season.ts の SEASON を変えるだけ。
// 作り方の手順は docs/kisetsu.md と スキル kisetsu-kisekae
export type SeasonData = {
  /** 季節の名前(説明やコメント用) */
  name: string;
  /** 筆記体で出す あいさつ(最初の画面・コーナー・いちばん下・ライトアップ) */
  greeting: string;
  /** その日まで あと何日(日本の時間)。month は 1〜12 */
  countdown: { month: number; day: number; before: string; today: string; after: string };
  /** マスコット(季節の衣装の絵・ぬいぐるみのように タップしたときのひとこと) */
  mascot: { src: string; alt: string; reactions: string[] };
  /** 右下の BGM ボタン(押したときだけ鳴る)。src を null にすると ボタンを出さない */
  bgm: { src: string | null; title: string; hint: string };
  /** さわると ページ全体が光る(ライトアップ)。colors は 電球・星の色。label は 大きな字の下の一言 */
  lightup: {
    label: string;
    colors: string[];
    /** はじける粒(星・ハートなど) */
    sparks: string[];
    /** さわる物のボタンの字 */
    tapLabel: string;
    tapLabelSeen: string;
    tapLabelOn: string;
  };
  /** プレゼントのひとこと(\n で改行) */
  gifts: string[];
  /** 絵の帯(タップで大きく開いて LINE などで送れる)。絵は public/<dir>/<file>.webp(小)と <file>-big.jpg(大) */
  pics: { title: string; dir: string; savePrefix: string; items: { file: string; caption: string }[] };
};
