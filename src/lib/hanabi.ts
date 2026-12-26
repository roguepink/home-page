// 2026-12-26 ノブさん:「オブラ・エテルナの中で毎日見れる花火が、ホームページで見られるように」
//   「花火は動画で撮ってもらって YouTube に貼り付けて それを見せる形」「1月10日まで」
//   トップの並び: 一番上 30円の先生の年末 MV → その次に この花火のカード(#hanabi)。
//
// ★ オブラの会話へ: 年末年始の花火の動画を YouTube にあげたら、下の youtubeId に 11けたの番号を入れて main に送る。
//   それだけでトップに出る(番号が null の間は 何も出ない)。縦長の動画なら vertical: true のまま。
//   表紙の絵(縦長)があれば public/hanabi/poster.jpg に置き、poster に "/hanabi/poster.jpg" を書く(なければ YouTube の絵)。
export const HANABI = {
  youtubeId: "dCBM4KWpHq0" as string | null,
  vertical: true,
  poster: "/hanabi/poster.jpg" as string | null,
  // この時刻をすぎたら 自動で消える(島の 年末年始の花火と同じ 1月10日の おわりまで)
  end: "2027-01-11T00:00:00+09:00",
  // 「島で本物を見る」の行き先(歩ける島の入口)
  shima: "https://roguepink.github.io/obra-shima/",
};
