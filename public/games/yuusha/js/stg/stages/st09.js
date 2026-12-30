// 9面 しろのまえ: はじめから 矢の雨 → わかれ道(とても早い)→ 石の橋(下は 谷)で 大砲と はね橋 → 中ボス もんばん →
//   はやい所は 「しまる門の れんぞく」(上・下・上・下)→ 城の 中庭 やりの かべ → ボス やみのきし。
export default {
  no: 9, name: 'しろのまえ', bgm: 'fire', length: 156,
  rank: [560000, 340000, 215000],
  k: { hp: 1.55, shoot: 2.2, tt: 0.77, care: 3 },
  kn: { care: 6, aim: 1, tt: 0.74, tight: 0.2 },
  pace: 8,      // 流れ合わせの めやす(ふつうの人の 当たり回数。stage.js の flow)
  hard: 0.8,
  lv: [0.2, 0.7, 1.0, 1.4],
  spots: [{ t: 8, name: 'やの あめ', desc: 'れつの すきまを さがそう' }, { t: 58, name: 'はねばし', desc: 'あがりきる まえに とびこえる' }, { t: 100, name: 'しまる もん', desc: 'うえ した うえ と ぬける' }],
  theme: {
    bg: 'img/bg/ch09.jpg', horizon: 0.4, fog: '#3c4a70', near: 75, far: 215, top: '#1a2444', grad: ['#1c2850', '#3c5080', '#6a80a8'], hemi: 1.6, hemiC: '#d0dcff', hemiG: '#5a5a80', sun: 1.2, sunC: '#ffe0c0',
    ground: { base: '#4c6470', dark: '#3e5464', light: '#5e7880' }, road: { base: '#8c8ca8', dark: '#74748e', light: '#a8a8c0', edge: '#62627e' }, river: { edge: '#8a9ac8', a: '#3a4c80', b: '#324272', foam: '#c8d8ff' },
    zone0: 'outroad', zones: ['outroad', 'stbridge', 'cgate'], tint: { purun: [1.2, 1.2, 1.4], kozuchi: [1.5, 0.95, 0.9], basaky: [1.1, 1.0, 1.4], yoroi: [1.3, 1.2, 1.5], madoushi: [1.5, 0.9, 1.0], hanetori: [1.2, 1.0, 1.0] },
  },
  curve: [
    [0, 0, 0], [8, 0.0006, 0], [16, -0.0008, 0], [24, 0, 0], [36, 0.0008, 0.0003], [46, 0, 0], [60, 0.0005, 0], [72, -0.0005, 0], [84, 0, 0],
    [94, 0.0009, 0], [99, -0.0009, 0], [104, 0.0009, 0], [110, 0, 0], [122, 0.0006, 0], [132, -0.0006, 0], [142, 0, 0], [156, 0, 0],
  ],
  // つなぎ: 画面が さびしくなった時だけ 上から じゅんばんに 出る(弾は うたない)
  fill: [
    (W) => W.ringRow([[0, 7.8], [-3, 6.4], [-4, 4], [-1.4, 2.6]]),
    (W) => W.vee(4, { y: 6 }),
    (W) => W.ringRow([[4.2, 3], [4.2, 5.6], [1.6, 7], [-1.6, 7]]),
    (W) => { W.behind(4, { y: 5, T: 3 }); W.gems([[3, 3], [4, 4]]); },
    (W) => W.ringRow([[-3, 3], [0, 4.6], [3, 3], [0, 6.6]]),
    (W) => W.hop(4, { gap: 3 }),
  ],
  events: [
    { t: 0.3, banner: 'だい9めん', sub: 'しろのまえ' },
    // ---- この面だけの まものの 波(並び方を 毎回かえる)
    { t: 11.6, fn: (W) => W.yumihei(2, { at: [[-5, 8.4], [5, 8.4]], T: 6 }) },      // 両はしの ゆみ
    { t: 17.4, fn: (W) => W.tatehei(4, { at: [[-4, null, 0], [4, null, 0], [-1.6, null, 9], [1.6, null, 9]], T: 5 }) },      // たての 門
    { t: 25, route: 'b', fn: (W) => W.yumihei(2, { at: [[0, 8.6], [0, 4.4, 5]], T: 5.5 }) },
    { t: 35.4, fn: (W) => W.tatehei(5, { gap: 2.5, T: 5.5 }) },      // 橋いっぱいの たて
    { t: 43.6, fn: (W) => W.yumihei(4, { at: [[-5, 4], [-1.8, 5.6], [1.8, 7.2], [5, 8.8]], T: 5.5 }) },      // ゆみの かいだん
    { t: 49.4, fn: (W) => { W.tatehei(3, { gap: 4, T: 5 }); W.yumihei(2, { at: [[-3, 7.6], [3, 7.6]], T: 5 }); } },      // 前に たて・うしろに ゆみ
    { t: 62.2, fn: (W) => W.yumihei(3, { at: [[0, 8.8], [-4, 5], [4, 5]], T: 4 }) },
    { t: 70.2, fn: (W) => W.tatehei(4, { at: [[-5, null, 0], [-1.8, null, 4], [1.8, null, 8], [5, null, 12]], T: 5.5 }) },      // ななめの たて
    { t: 74.6, fn: (W) => W.yumihei(4, { at: [[-5, 8.4], [5, 8.4], [-5, 4.6], [5, 4.6]], T: 5 }) },      // 四すみの ゆみ
    { t: 78.4, fn: (W) => { W.tatehei(4, { gap: 3, T: 5 }); W.arrows({ dir: -1 }); } },
    { t: 84, fn: (W) => { W.yumihei(2, { at: [[-2.4, 8], [2.4, 8]], T: 4.5 }); W.kozu(2); } },
    { t: 114, fn: (W) => W.yumihei(3, { at: [[-5, 6.6], [0, 8.8], [5, 6.6]], T: 5 }) },
    { t: 122.4, fn: (W) => W.tatehei(3, { at: [[0, null, 0], [-3.6, null, 8], [3.6, null, 8]], T: 5 }) },
    { t: 131.6, fn: (W) => W.yumihei(4, { at: [[5, 4], [1.8, 5.6], [-1.8, 7.2], [-5, 8.8]], T: 5 }) },
    { t: 135.8, fn: (W) => W.tatehei(6, { at: [[-4, null, 0], [0, null, 0], [4, null, 0], [-2, null, 9], [2, null, 9], [6, null, 9]], T: 5.5 }) },      // 2れつの たて
    { t: 141, fn: (W) => { W.yumihei(3, { at: [[-4, 7], [0, 5], [4, 7]], T: 5 }); W.swarm(6, { y: 7 }); } },
    { t: 0.8, fn: (W) => W.kozu(3) },
    // ---- 見せ場1: 矢の雨
    { t: 3.6, banner: 'やの あめ!', sub: 'れつの すきまへ' },
    { t: 5.2, fn: (W) => W.arrows() }, { t: 7.8, fn: (W) => W.arrows({ dir: 1 }) }, { t: 10.2, fn: (W) => W.arrows({ dir: -1 }) }, { t: 12.4, fn: (W) => W.arrows() },
    { t: 6, fn: (W) => W.tatehei(3) }, { t: 8.6, tip: '<b>タテヘイ</b>が たてを さげた ときに ねらえ!' }, { t: 10, fn: (W) => W.vee(5, { y: 6 }) }, { t: 13, pick: 'orb', x: 0, y: 4 },
    { t: 14.6, fn: (W) => { W.yumihei(3); } },
    // ---- わかれ道(とても早い)
    { t: 16.4, tip: 'わかれみち! すきな わっかを くぐろう' },
    { t: 19, fork: true },
    { t: 21, route: 'a', fn: (W) => { W.tatehei(4); W.kozu(3); } },
    { t: 25, route: 'a', fn: (W) => { W.arrows(); W.hover(4, { y: 7, e: { fan: 2 } }); } },
    { t: 29, route: 'a', fn: (W) => { W.wheel(8, { y: 5.6 }); W.madou(2); } },
    { t: 22, route: 'b', obst: ['spear', 1], o: { c: -1, y: 5 } }, { t: 24, route: 'b', obst: ['spear', -1], o: { c: 1, y: 3 } }, { t: 26, route: 'b', obst: ['spear', 1], o: { c: -2, y: 7 } }, { t: 28, route: 'b', obst: ['spear', -1], o: { c: 2, y: 5 } }, { t: 28, route: 'b', obst: ['spear', 1], o: { c: 2, y: 1.6 } },
    { t: 23, route: 'b', rings: [[-4, 5], [4, 4], [-4, 6]], gap: 2 }, { t: 27, route: 'b', pick: 'orb', x: -4, y: 6 }, { t: 30, route: 'b', fn: (W) => W.behind(4) }, { t: 31.6, route: 'b', pick: 'heart', x: 0, y: 5 },
    // ---- 見せ場2: 石の橋(下は 谷)。大砲と はね橋
    { t: 32, zone: 'stbridge' },
    { t: 34.4, banner: 'いしの はし', sub: 'たいほうに きをつけて!' },
    { t: 37, fn: (W) => W.cannon(3) }, { t: 38.4, fn: (W) => W.behind(5) }, { t: 41.6, fn: (W) => { W.cannon(3); W.vee(5, { y: 7 }); } }, { t: 46, fn: (W) => { W.cannon(4, { gap: 0.5 }); } }, { t: 46.6, fn: (W) => W.yumihei(2) }, { t: 47.4, tip: '<b>ユミヘイ</b>の あかい せんから はなれよう' },
    { t: 40, rings: [[3, 4], [4, 6], [1, 7.6], [-3, 6]], gap: 0.9 }, { t: 45, pick: 'orb', x: 3, y: 5 },
    { t: 50.4, banner: 'はねばしが あがる!', sub: 'うえを とびこえろ' },
    { t: 54, obst: ['dbridge', 0], o: { h: 4.6 } }, { t: 54, rings: [[0, 7.4]] }, { t: 57.4, obst: ['dbridge', 0], o: { h: 5.6 } }, { t: 57.4, rings: [[2, 8]] }, { t: 60.8, obst: ['dbridge', 0], o: { h: 5.8 } }, { t: 60.8, rings: [[-2, 8.2]] },
    { t: 52, fn: (W) => W.hover(3, { y: 8 }) }, { t: 56, fn: (W) => W.side(3, 1, { y: 8 }) }, { t: 60, fn: (W) => W.swarm(8, { y: 7 }) },
    { t: 63, pick: 'orb', x: 0, y: 6 },
    { t: 63.4, check: true },      // 中ボスで 負けても、ここから
    { t: 66, mid: 'tetsuMonban' },
    { t: 66.5, check: true },
    { t: 68, fn: (W) => { W.side(4, -1, { y: 5 }); W.side(4, 1, { y: 7 }); } },
    { t: 72, fn: (W) => { W.cannon(3); W.wheel(8, { y: 6 }); } },
    { t: 76, fn: (W) => { W.spiral(8, { y: 5.4 }); W.behind(4); } },
    { t: 80, fn: (W) => { W.yumihei(3, { T: 7 }); } }, { t: 82, pick: 'orb', x: -2, y: 5 },
    // ---- 見せ場3: しまる門の れんぞく(はやい)
    { t: 85, zone: 'cgate' },
    { t: 88, banner: 'もんが しまるぞ!', sub: 'うえ した うえ!' },
    { t: 90.4, speed: 1.6 },
    { t: 92.6, obst: ['port', 0], o: { h: 4.6 } }, { t: 94.6, obst: ['dbridge', 0], o: { h: 4.8 } }, { t: 96.4, obst: ['port', 0], o: { h: 4.2 } }, { t: 98.2, obst: ['dbridge', 0], o: { h: 5.4 } }, { t: 100, obst: ['spear', 1], o: { c: -1.6, y: 5 } }, { t: 100, obst: ['spear', 1], o: { c: -1.6, y: 8.4 } }, { t: 101.6, obst: ['spear', -1], o: { c: 1.6, y: 5 } }, { t: 101.6, obst: ['spear', -1], o: { c: 1.6, y: 1.6 } }, { t: 103.6, obst: ['port', 0], o: { h: 4.2 } }, { t: 105.4, obst: ['dbridge', 0], o: { h: 5.8 } }, { t: 107.2, obst: ['port', 0], o: { h: 4.0 } },
    { t: 92.6, rings: [[0, 2.6], [0, 7.6], [0, 2.4], [0, 8]], gap: 1.86 },
    { t: 95, fn: (W) => W.behind(4) },
    { t: 109, speed: 1 },
    { t: 109.6, pick: 'orb', x: 0, y: 4 },
    // ---- 城の 中庭: やりの かべと ぜんぶの 兵
    { t: 111, tip: 'しろの へいたいが たくさん! <b>まとめて</b> ロックオン' },
    { t: 111.6, fn: (W) => { W.tatehei(5, { gap: 3 }); W.yumihei(2); } },
    { t: 116, fn: (W) => { W.arrows({ dir: 1 }); W.kozu(4, { gap: 3.2 }); } },
    { t: 119, obst: ['spear', 1], o: { c: -2, y: 4 } }, { t: 121, obst: ['spear', -1], o: { c: 2, y: 6.6 } }, { t: 123, obst: ['spear', 1], o: { c: 1, y: 2 } }, { t: 123, obst: ['spear', -1], o: { c: -1, y: 7.4 } }, { t: 125.4, obst: ['spear', 1], o: { c: -2.6, y: 6.4 } }, { t: 127.4, obst: ['port', 0], o: { h: 4.8 } },
    { t: 120, fn: (W) => W.yumihei(2, { y: 8 }) }, { t: 124, pick: 'orb', x: 3, y: 6 }, { t: 125, fn: (W) => W.behind(5) },
    { t: 129, fn: (W) => { W.cannon(4, { gap: 0.55 }); W.swarm(9, { y: 6 }); } },
    { t: 133.6, fn: (W) => { W.wheel(8, { y: 6 }); W.arrows(); } },
    { t: 138, fn: (W) => { W.tatehei(4); W.yumihei(3); } },
    { t: 143, fn: (W) => { W.side(4, 1, { y: 6 }); W.side(4, -1, { y: 4 }); } },
    { t: 145, pick: 'orb', x: 2, y: 5 }, { t: 147, pick: 'heart', x: 0, y: 5 },
    { t: 149, check: true },
    { t: 149.6, banner: 'しろの もん', sub: 'だれか たっている…' },
    { t: 149.4, rings: [[-2, 4], [2, 5.4], [0, 7]], gap: 0.8 },
    { t: 152, boss: 'yamiKishi' },
  ],
};
