import type { SeasonData } from "./types";

// クリスマス版(2026-12-09〜)。絵は MV「ベルがなったら」の絵本の絵、BGM も同じ曲
export const christmas: SeasonData = {
  name: "クリスマス",
  greeting: "Merry Christmas",
  countdown: { month: 12, day: 25, before: "クリスマスまで あと", today: "今日は クリスマス!", after: "メリークリスマス。また来年も!" },
  mascot: {
    src: "/xmas/santa2.webp",
    alt: "サンタの服を着た ROGUE PINKのマスコット",
    // こちらで書いたもの
    reactions: ["メリークリスマス!", "シャンシャン♪ ベルの音、聞こえた?", "プレゼント、なにがいいかな", "サンタの服、似合ってる?", "あったかくしてね", "今年もありがとう!"],
  },
  bgm: { src: "/xmas/bell-bgm.m4a", title: "ベルがなったら", hint: "♪ タップでクリスマスの曲" },
  lightup: {
    label: "✨ ライトアップ ✨",
    colors: ["#ff4d5e", "#ffcf5a", "#4fd18b", "#6ab8ff", "#ff8fc4", "#c58bff"],
    sparks: ["♥", "★", "✦"],
    tapLabel: "✨ さわって ライトアップ! ✨",
    tapLabelSeen: "さわると ライトアップ",
    tapLabelOn: "もう一度さわると もとにもどるよ",
  },
  // こちらで書いたもの
  gifts: [
    "メリークリスマス!\n今年もおつかれさま。",
    "あなたに 小さな幸せが\n届きますように。",
    "今夜は、あったかいものを\n食べようね。",
    "だれかに「ありがとう」を\n言ってみよう。",
    "いいこと あるよ。\nサンタが言うんだから。",
    "来年も、なんでもあり で\nいこう!",
    "がんばったあなたに、\nとびきりのごほうびを。",
    "ねがいごと、\nこっそり聞いておくね。",
  ],
  pics: {
    title: "✦ ベルがなったら の 絵本の世界 ✦",
    dir: "/xmas",
    savePrefix: "bell-ga-nattara",
    // 題は 絵を見て付けた(2026-12-10)
    items: [
      { file: "s04", caption: "雪の道を おさんぽ" },
      { file: "s05", caption: "ベルを鳴らして" },
      { file: "s06", caption: "サンタと雪だるまのダンス" },
      { file: "s07", caption: "星の下で みんな集合" },
      { file: "s08", caption: "くつしたに プレゼント" },
      { file: "s09", caption: "えんとつから こんばんは" },
      { file: "s10", caption: "ろうそくの まどべ" },
      { file: "s13", caption: "まどから こんにちは" },
      { file: "s15", caption: "みんなで パーティー" },
      { file: "s16", caption: "絵本の中で おやすみ" },
    ],
  },
};
