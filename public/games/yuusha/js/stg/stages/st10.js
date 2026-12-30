// 10面 まおうのしろ(長い): 城へ つっこむ → 回廊(うごく壁・ふりこの おの)→ 中ボス → わかれ道 → マグマの大広間 →
//   はやい回廊(今までの面の 物が つぎつぎ)→ 玉座の間 → まおうゾルガ(3けいたい)。
export default {
  no: 10, name: 'まおうのしろ', bgm: 'castle', bossBgm: 'maou', length: 121.4,
  rank: [480000, 345000, 210000],
  k: { hp: 1.55, shoot: 2.3, tt: 0.77, care: 3 },
  kn: { care: 8, aim: 1, tt: 0.72, tight: 0.4, shoot: 2.55, oi: 1.5 },
  pace: 10,      // 流れ合わせの めやす(ふつうの人の 当たり回数。stage.js の flow)
  hard: 0.8,
  lv: [0.2, 0.7, 1.0, 1.4],
  spots: [{ t: 14.6, name: 'おにの かいろう', desc: 'ふりこの おのが ゆれる' }, { t: 29.8, name: 'うごく かべ', desc: 'すきまが みぎへ ひだりへ' }, { t: 106.8, name: 'ぎょくざの ま', desc: 'まおうの へやへ とうちゃく' }],
  theme: { redRim: true, eb: { rim: '#ffffff', glow: 0.35, aim: '#ff5ad0' },
    bg: 'img/bg/ch10.jpg', horizon: 0.3, fog: '#6a2a3c', near: 65, far: 195, top: '#2a0c18', grad: ['#3a1020', '#9a2c2c', '#ff9a5a'], hemi: 1.65, hemiC: '#ffe0e0', hemiG: '#8a4a6a', sun: 1.25, sunC: '#ffd0b0',
    ground: { base: '#5c4258', dark: '#4c3448', light: '#70546c', crack: '#c0503a' }, road: { base: '#a03450', dark: '#8a2844', light: '#e0a84a', edge: '#e8b84a', neat: 1 }, river: { edge: '#5a2a2a', a: '#ff7a2a', b: '#e85a1a', foam: '#ffe07a', crust: '#6a2a2a', flow: 0.3, glow: '#5a1a00' },
    shell: { church: { base: '#5c4272', dark: '#4a335e', light: '#76588e', crack: '#c89a4a', cn: 3, dots: ['#ffb07a', '#ff7a8a'], beam: '#80607c' }, hall: { base: '#54386c', dark: '#432a58', light: '#6e4e88', crack: '#d89a5a', cn: 4, dn: 16, dots: ['#b8809a', '#a86a9a', '#b89a8a'] } },
    zone0: 'evilroad', zones: ['evilroad', 'corridor', 'magma10', 'throne', 'makaisora'], tint: { purun: [1.6, 0.9, 1.3], kozuchi: [1.5, 1.0, 1.2], basaky: [1.4, 1.0, 1.4], yurei: [1.3, 1.1, 1.3], yoroi: [1.4, 1.1, 1.4], madoushi: [1.5, 1.0, 1.3], iwakoro: [1.4, 1.1, 1.3], hanetori: [1.4, 1.0, 1.1], kinokon: [1.3, 1.0, 1.4] },
  },
  curve: [
    [0, 0, 0], [3.8, 0.0007, 0.0004], [8.6, 0, 0], [16.6, 0, 0], [21, 0.0006, 0], [27.8, -0.0006, 0], [34.6, 0, 0], [51.6, 0, 0], [58.2, 0.0007, 0], [67.6, -0.0007, 0], [69.6, 0, 0],
    [75.6, 0.0016, 0.0005], [80.6, -0.0016, -0.0005], [85.6, 0.0016, 0.0005], [87.4, -0.0016, -0.0004], [91.6, 0.0012, 0], [96.6, 0, 0], [121.4, 0, 0],
  ],
  // つなぎ: 画面が さびしくなった時だけ 上から じゅんばんに 出る(弾は うたない)
  fill: [
    (W) => W.ringRow([[-3.6, 6], [-1, 4], [1.8, 4], [4, 6]]),
    (W) => W.skate(3),
    (W) => W.ringRow([[3.6, 3], [0, 5], [-3.6, 7], [0, 8.2]]),
    (W) => W.vee(5, { y: 6.4 }),
    (W) => { W.ringRow([[0, 7], [2.6, 5], [0, 3], [-2.6, 5]]); W.gems([[0, 4], [0, 5.4]]); },
    (W) => W.behind(4, { y: 6, T: 3 }),
  ],
  events: [
    { t: 0.3, banner: 'さいごの めん', sub: 'まおうのしろ' },
    // ---- この面だけの まものの 波(並び方を 毎回かえる)
    { t: 6.4, fn: (W) => W.kage(2, { T: 4.5 }) },
    { t: 10.6, fn: (W) => W.himawashi(2, { at: [[-4.6, 7.6], [4.6, 4]], T: 6 }) },      // ななめの 2人
    { t: 14.6, fn: (W) => W.kage(3, { T: 4.5 }) },
    { t: 26, fn: (W) => W.himawashi(3, { at: [[0, 8.4], [-4.8, 4.6], [4.8, 4.6]], T: 6 }) },      // 三角の お手玉
    { t: 30, fn: (W) => W.kage(2, { T: 5 }) },
    { t: 37.4, fn: (W) => { W.kage(4, { T: 4 }); } },      // 4つの かげ
    { t: 46.4, fn: (W) => W.himawashi(2, { at: [[0, 8], [0, 3.8, 6]], T: 5.5 }) },      // たての 2人
    { t: 53, fn: (W) => W.kage(3, { T: 4.5 }) },
    { t: 57.6, fn: (W) => W.himawashi(2, { at: [[-5, 5], [5, 7]], T: 5 }) },
    { t: 63.6, fn: (W) => { W.kage(4, { T: 5 }); } },
    { t: 71, fn: (W) => W.kage(2, { T: 3.5 }) },
    { t: 96.4, fn: (W) => W.himawashi(2, { at: [[-3.6, 8.2], [3.6, 8.2]], T: 5 }) },
    { t: 100.8, fn: (W) => { W.tatehei(4, { at: [[-5, null, 0], [5, null, 0], [-2, null, 8], [2, null, 8]], T: 5 }); W.gyoro(2, { at: [[-4, 7.6], [4, 7.6]], T: 5 }); } },      // 8・9面の なかまも
    { t: 105.2, fn: (W) => W.himawashi(3, { at: [[0, 4], [-5, 7.4], [5, 7.4]], T: 5 }) },
    { t: 110.4, fn: (W) => { W.kage(4, { T: 3.6 }); } },
    { t: 0.8, fn: (W) => { W.vee(7, { y: 6 }); } },
    { t: 4, fn: (W) => { W.arrows(); W.hover(3, { y: 7 }); } }, { t: 5.6, pick: 'orb', x: 0, y: 4 },
    // ---- 見せ場1: 回廊・ふりこの おの
    { t: 7.6, zone: 'corridor' },
    { t: 9.6, banner: 'おにの かいろう', sub: 'おのの うごきを よくみて' },
    { t: 13, obst: ['pend', 0] }, { t: 15.4, obst: ['pend', -3], o: { ph: 1 } }, { t: 15.4, obst: ['pend', 6], o: { ph: 2 } }, { t: 17.8, obst: ['pend', 3], o: { ph: 2 } }, { t: 19.8, obst: ['pend', -4], o: { ph: 1.5 } }, { t: 19.8, obst: ['pend', 4], o: { ph: 4 } },
    { t: 12, fn: (W) => W.ghosts(4) }, { t: 16.6, fn: (W) => W.himawashi(1) }, { t: 18.4, fn: (W) => W.kozu(3) }, 
    { t: 21.8, fn: (W) => { W.kage(2); W.yoroi(3); } },
    { t: 23.2, tip: '<b>カゲボウ</b>は きみの うごきを まねするぞ' },
    // ---- 見せ場2: うごく壁(すきまが 左右に うごく)
    { t: 25.2, banner: 'かべが うごく!', sub: 'すきまを おいかけろ' },
    { t: 28.8, obst: ['mwall', -1], o: { c: -1, amp: 2 } }, { t: 31.2, obst: ['mwall', 1], o: { c: 1, amp: 2 } },
    { t: 33.6, obst: ['mwall', -1], o: { c: -3.2, amp: 2.6, w: 1.4 } }, { t: 33.6, obst: ['mwall', 1], o: { c: 3.2, amp: 2.6, w: 1.4 } },
    { t: 36.2, obst: ['mwall', 1], o: { c: -0.4, amp: 2, w: 1.5 } }, { t: 38.4, obst: ['mwall', -1], o: { c: 0.4, amp: 2, w: 1.5 } },
    { t: 31.8, fn: (W) => W.behind(5) }, { t: 34.2, pick: 'orb', x: 0, y: 5 }, { t: 34.6, fn: (W) => W.drop(5) },
    { t: 40.6, pick: 'heart', x: 0, y: 5 },
    { t: 41.2, rings: [[-2.2, 5], [0, 6.4], [2.2, 5]], gap: 0.7 },
    { t: 41, check: true },      // 中ボスで 負けても、ここから
    { t: 43.6, mid: 'shinigamiKozuchi' },
    { t: 44.1, check: true },
    { t: 45.6, tip: 'わかれみち! すきな わっかを くぐろう' },
    { t: 48.6, fork: true },
    { t: 50.6, route: 'a', fn: (W) => { W.yoroi(4); W.side(4, -1, { y: 7 }); } },
    { t: 54.6, route: 'a', fn: (W) => { W.ghosts(5); W.kage(2); } },
    { t: 51.6, route: 'b', obst: ['pend', 0], o: { w: 2.2 } }, { t: 53.6, route: 'b', obst: ['mwall', -1], o: { c: 0, amp: 2 } }, { t: 56, route: 'b', obst: ['mwall', 1], o: { c: 0, amp: 2 } }, { t: 58, route: 'b', obst: ['pend', -3], o: { ph: 1 } }, { t: 58, route: 'b', obst: ['pend', 5], o: { ph: 2 } },
    { t: 52.6, route: 'b', rings: [[3, 4], [3.6, 6], [-3.6, 5]], gap: 2 }, { t: 55, route: 'b', pick: 'orb', x: 4, y: 5 }, { t: 56.6, route: 'b', fn: (W) => W.behind(5) }, { t: 57.6, route: 'b', pick: 'heart', x: -3, y: 5 },
    // ---- マグマの 大広間
    { t: 58.6, zone: 'magma10' },
    { t: 60.6, banner: 'マグマの おおひろま', sub: 'したから ほのおが でる!' },
    { t: 61.6, fn: (W) => W.popup(6, { jump: 10 }) },
    { t: 64.6, obst: ['lpillar', -4] }, { t: 64.6, obst: ['lpillar', 4] }, { t: 66.8, obst: ['lpillar', 0] }, { t: 68.8, obst: ['lpillar', -1.6] },
    { t: 65.6, fn: (W) => W.rain(5) }, { t: 67.6, fn: (W) => W.himawashi(2, { T: 7 }) }, 
    // ---- はやい回廊: 今までの面の 物が つぎつぎ
    { t: 69.6, zone: 'corridor' },
    { t: 71.6, banner: 'いっきに ぬけろ!', sub: 'いままでの ぜんぶを だしきれ' },
    { t: 74, speed: 1.7 },
    { t: 76.2, obst: ['port', 0], o: { h: 4.6 } }, { t: 78, obst: ['dbridge', 0], o: { h: 4.8 } }, { t: 79.8, obst: ['pillar', -3] }, { t: 79.8, obst: ['pillar', 5] }, { t: 81.2, obst: ['pillar', 1] }, { t: 82.8, obst: ['icefall', 1] }, { t: 84.8, obst: ['icefall', -1] }, { t: 86.6, obst: ['web', 0], o: { y: 6 } }, { t: 88.2, obst: ['beam', 0], o: { y: 5 } }, { t: 90, obst: ['port', 0], o: { h: 4.2 } }, { t: 91.8, obst: ['pend', 0], o: { w: 2.4 } },
    { t: 76.2, rings: [[0, 2.6], [0, 7.4]], gap: 1.8 }, { t: 86.6, rings: [[0, 6]] }, { t: 90, rings: [[0, 2.4]] },
    { t: 79.6, fn: (W) => W.behind(4) }, 
    { t: 94.2, speed: 1 }, { t: 94.6, pick: 'orb', x: 0, y: 5 },
    // ---- 見せ場3: 玉座の間(ぜんぶの 種類の 敵)
    { t: 95.6, zone: 'throne' },
    { t: 97.6, banner: 'ぎょくざの ま', sub: 'まおうの てしたが せいぞろい!' },
    { t: 98.6, fn: (W) => { W.skate(5); W.vee(7, { y: 7 }); } },
    { t: 102.8, fn: (W) => { W.yoroi(4); W.kage(3); } },
    { t: 104.8, pick: 'orb', x: -2, y: 5 },
    { t: 109.6, rings: [[0, 4], [2.6, 5.6], [0, 7.4]], gap: 0.8 },
    { t: 107.6, fn: (W) => { W.parade(11, { y: 5 }); W.side(4, 1, { y: 8 }); W.side(4, -1, { y: 3 }); } },
    { t: 111.4, pick: 'orb', x: 2, y: 5 }, { t: 112, pick: 'heart', x: 0, y: 5 },
    { t: 114.4, check: true },
    { t: 115, banner: 'ぎょくざが ひかった…', sub: 'そらで けっせんだ!' },
    { t: 116.6, zone: 'makaisora' },      // しろの やねが ぬけて、さいごは 空で たたかう
    { t: 117.4, boss: 'zolga' },
  ],
};
