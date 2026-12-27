// 年末だけの特別なカード(2026-12-26 ノブさん「カードは B で」= 30円の先生のカードとは別に、一番上に置く)
// 出しているのは NenmatsuCard。並びは 年末の MV → オブラの花火 → 30円の先生。30円の先生のカードは いつものまま。
// 早く下ろすときは ON を false に。END をすぎると 自分で消える(歌が「新しい年を待とう」なので、大みそかいっぱい)。
export const NENMATSU = {
  ON: true as boolean,
  /** YouTube に置いた「主題歌 大みそか版」の動画(縦長)。空の間は カードごと出ない */
  VIDEO: "WUqwcr4qupw" as string,
  POSTER: "/anime-30en/oomisoka_poster.webp",
  END: "2027-01-01T00:00:00+09:00",
};
