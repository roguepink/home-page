// 小さく見せる絵のための 小さい版(2026-12-30 重さの点検)。
//   スマホで 幅100くらいに見せる絵に、幅540〜720の絵を読んでいたので、小さい版(<名前>_s.webp・幅390)を足した。大きく見せる所(パソコンなど)では もとの絵が使われる。
//   使い方: <img src={src} {...chiisai(src, "33vw")} />。sizes = 画面の中での幅。
//   一覧に無い絵は もとのまま出る(新しい絵を足しても こわれない)。小さい版を足すとき: python3 scripts/make-chiisai.py public/…/絵.jpg(この一覧も書きかわる)
const MOTO: Record<string, number> = {
  "/anime-30en/ep06_poster.jpg": 720,
  "/anime-30en/ep01_poster.jpg": 720,
  "/anime-30en/ep02_poster.jpg": 720,
  "/anime-30en/ep03_poster.jpg": 720,
  "/anime-30en/ep04_poster.jpg": 720,
  "/anime-30en/ep05_poster.jpg": 720,
  "/flower-letter/hana_00_xmas.jpg": 540,
  "/flower-letter/hana_01_tsuma_himawari.jpg": 540,
  "/flower-letter/hana_02_tanjoubi_niji.jpg": 540,
  "/flower-letter/hana_03_kekkon_shiro.jpg": 540,
  "/flower-letter/hana_04_kekkon_jouhin.jpg": 540,
  "/flower-letter/hana_05_okaasan_carnation.jpg": 540,
  "/flower-letter/hana_06_okaasan_heart.jpg": 540,
  "/flower-letter/hana_07_kinenbi_akabara.jpg": 540,
  "/flower-letter/hana_08_itsumo_wafuu.jpg": 540,
  "/flower-letter/hana_09_itsumo_akiiro.jpg": 540,
  "/flower-letter/hana_10_itsumo_lavender.jpg": 540,
  "/flower-letter/hana_11_itsumo_jounetsu.jpg": 540,
  "/flower-letter/katachi_ribbon.jpg": 540,
  "/flower-letter/katachi_sukeru.jpg": 540,
  "/flower-letter/katachi_tegami.jpg": 540,
};
export function chiisai(src: string, sizes: string): { srcSet?: string; sizes?: string } {
  const w = MOTO[src];
  return w ? { srcSet: `${src.replace(/\.\w+$/, "_s.webp")} 390w, ${src} ${w}w`, sizes } : {};
}
