// 1面 そうげん: 走る(門と 大ぐん) → とびたつ → 風車の村の上 → 川。見せ場 = 風車の羽の間をくぐる / 石の橋の下 / 川面すれすれ。
//   中ボス はちの きしだんちょう → 3つから1つ → ボス よろいの プルンだいおう(川の上を にげる。追いかけながら戦う)。
//
// ---- 面の表の書き方(面を足すときは このファイルを写して 中身を変える)
//   theme:  空の絵・霧の色。
//   curve:  [秒, 横の曲がり, 坂] の並び(あいだは なめらかに つながる)。横 + = 右へ曲がる道、坂 + = のぼり。
//   events: 時間順でなくてよい。t = 秒(中ボスの間は 時間が止まる)。
//     fn: (W) => …      敵の波(W の部品は js/stg/stage.js: vee / wheel / line 横一列 / column たて一列 / swarm むれ / hover / side / behind / hop / sprout / roll よろい / yoroi たて)
//     obst: ['形', x]    よける物(tree / mill 風車 / bridge 石の橋 / log 丸太 / crock 川の岩)。t = 隊の所に着く時間
//     rings: [[x,y]…]   くぐる輪(gap 秒ずつ ずれて来る)。t = 最初の輪が着く時間
//     fork: true         わかれ道(左 = てき いっぱい / 右 = たから)。あとの events に route: 'a' か 'b' を書くと その道だけ
//     pick: 'orb' か 'heart'(x, y)   ひろう物
//     zone: '場所'       景色の種類(js/stg/scene.js の ZONES)。t = そこに着く時間
//     speed / ymax / low  速さの倍率 / 上がれる高さ / 川面すれすれの点(true)
//     banner + sub / tip  画面の字
//     foot: 1 / 0          走る / 飛ぶ。gate: ['名前', …] 走る時の 門(js/stg/ashi.js の GATES)。W.mob = 大ぐん
//     mid / boss          中ボス・ボス(js/stg/boss.js の BOSS_DEFS の名前)
//     check: true         やり直しの場所
export default {
  no: 1, name: 'そうげん', bgm: 'field', length: 160,
  rank: [350000, 240000, 182000],    // ランク S / A / B に いる点(S は 当たった回数 2回まで)。まとめてロックオン・当たらない ごほうびで 差がつく
  k: { shoot: 0.85, tt: 1.06 },
  hard: 1.2,
  theme: { eb: { rim: '#4a0a4a', glow: 0.25, aim: '#ff3a86' }, bg: 'img/bg/ch01.jpg', horizon: 0.415, fog: '#bfe4c4', zone0: 'michi', zones: ['michi', 'meadow', 'village', 'river', 'tunnel', 'rapids'] },
  curve: [
    [0, 0, 0], [8, 0, 0], [14, 0.0006, 0], [20, 0, 0], [27, -0.0007, 0], [33, 0, 0], [40, 0.0006, 0], [46, 0, 0], [58, 0, 0], [62, 0, -0.0002], [68, 0.0012, 0], [74, -0.001, 0.0003], [79, 0, 0], [92, 0, 0], [98, 0, 0],
    [106, 0.0010, 0], [112, 0, 0], [122, 0, 0], [127, -0.0016, 0], [131, 0.0018, 0.0003], [135, -0.0018, -0.0003], [139, 0.0016, 0], [143, 0, 0], [150, -0.0008, 0], [156, 0, 0], [160, 0, 0],
  ],
  // つなぎ: 画面が さびしくなった時だけ 上から じゅんばんに 出る(弾は うたない)
  fill: [
    (W) => W.ringRow([[0, 4], [2.6, 5.4], [4.4, 7], [2, 8.4]]),
    (W) => W.behind(4, { y: 7.6, T: 3 }),
    (W) => { W.column(4, { x: -3 }); W.gems([[3, 3], [3, 5], [3, 7]]); },
    (W) => W.watage(4),
    (W) => W.ringRow([[-4, 3], [-1.6, 2.2], [1.6, 2.2], [4, 3]]),
    (W) => { W.hop(3, { x: 2, jump: 3 }); W.gems([[-3, 5], [-4, 6]]); },
    (W) => W.swarm(6, { y: 4.4 }),
    (W) => W.side(3, -1, { y: 6, T: 3.4 }),
  ],
  events: [
    // ---- 走る場面(0〜60秒): 門を えらんで あつめる → 大ぐんを けちらす → とびたつ
    { t: 0, foot: 1 },
    { t: 0.3, banner: 'だい1めん', sub: 'そうげん' },
    { t: 0.5, fn: (W) => W.mob(12, { x: 0 }) },
    { t: 7.5, gate: ['kougeki', 'lock'] },
    { t: 2.6, tip: 'もんを <b>うつ</b>と 数字が ふえるよ' },
    { t: 7, fn: (W) => W.mob(16, { x: -2 }) },
    { t: 9, fn: (W) => W.gems([[3, 1.4], [4.4, 1.4], [3, 1.4], [4.4, 1.4]]) },
    { t: 16, gate: ['yowai', 'buki'] },
    { t: 13.6, fn: (W) => W.mob(20, { cols: 5, big: 1 }) },
    { t: 21.4, obst: ['tree', -3.2] }, { t: 22.8, obst: ['tree', 2.6] }, { t: 24.4, obst: ['tree', -0.4] },
    { t: 21, fn: (W) => W.mob(8, { x: 3.4, cols: 2 }) },
    { t: 24, fn: (W) => W.yoroi(3) },
    { t: 30, gate: ['chikara', 'chikara'] },
    { t: 27.4, tip: 'どちらの <b>ちから</b>に する?' },
    { t: 29, fn: (W) => { W.mob(12, { x: -4, cols: 3 }); W.mob(12, { x: 4, cols: 3 }); } },
    { t: 33, fn: (W) => W.roll(2, { x: 0 }) },
    { t: 36.5, pick: 'heart', x: 0, y: 1.4 },
    { t: 40, gate: ['ult', 'kougeki', 'yowai'] },
    { t: 38, fn: (W) => W.mob(24, { cols: 5, big: 1 }) },
    { t: 42, fn: (W) => W.sprout(4) },
    { t: 45, banner: 'だいぐんが きた!', sub: 'まとめて やっつけろ' },
    { t: 45.5, fn: (W) => W.mob(35, { cols: 5, big: 2 }) },
    { t: 54, gate: ['buki', 'kane'] },
    { t: 53, fn: (W) => W.mob(10, { x: 0 }) },
    { t: 59, check: true },
    { t: 60, foot: 0 }, { t: 60, zone: 'meadow' },
    // ---- 空: 高さ(地面・中空・上空)を つかいわける
    { t: 61.5, rings: [[0, 4.5], [2.4, 6], [-1.8, 7.4]], gap: 0.8 },
    { t: 62.5, fn: (W) => W.vee(7, { y: 5.4, vz: 30 }) },
    { t: 65, fn: (W) => W.swarm(9, { y: 6 }) },
    { t: 67.5, fn: (W) => W.line(5, { y: 8.8 }) },
    { t: 69.5, obst: ['tree', -2.8] }, { t: 70.8, obst: ['tree', 3.0] },
    { t: 69, fn: (W) => { W.wheel(6, { y: 5.5 }); W.hop(3, { x: 2 }); } },
    { t: 71, pick: 'orb', x: -3, y: 4 },
    { t: 72.5, fn: (W) => W.behind(4, { y: 7.6 }) },
    { t: 74, fn: (W) => { W.column(4, { x: 2.5 }); W.watage(5); } },
    // ---- 見せ場1: 風車の村(羽の間を くぐる)
    { t: 77, zone: 'village' },
    { t: 75, banner: 'ふうしゃの むら', sub: 'はねの あいだを くぐれ!' },
    { t: 81, obst: ['mill', -2.6], o: { spin: 0.5 } },
    { t: 85, obst: ['mill', 2.8], o: { spin: -0.55 } },
    { t: 89, obst: ['mill', 0], o: { spin: 0.6 } },
    { t: 82.5, fn: (W) => W.hover(2, { y: 4, x: 3.6, gap: 3.6, T: 4 }) },
    { t: 86.5, fn: (W) => W.hover(2, { y: 4, x: -3.6, gap: 3.6, T: 4 }) },
    { t: 87, pick: 'heart', x: -4, y: 3 },
    { t: 89.4, fn: (W) => W.watage(6) },
    { t: 92.5, fn: (W) => W.yoroi(2, { gap: 7 }) },
    { t: 93, zone: 'meadow' },
    // ---- 中ボス(この間 時間は止まる)→ 3つから1つ
    { t: 93.6, rings: [[-2.4, 4], [0, 5.4], [2.4, 4]], gap: 0.7 },
    { t: 93.4, check: true },      // 中ボスで 負けても、ここから
    { t: 96, mid: 'ooPurun' },
    { t: 96.5, check: true },
    // ---- 見せ場2: 川と 石の橋(アーチの下を くぐる)
    { t: 104, zone: 'river' },
    { t: 98, fn: (W) => { W.vee(5, { y: 5 }); W.watage(5); } },
    { t: 101, fn: (W) => { W.behind(4); W.yoroi(2, { gap: 6 }); } },
    { t: 104.5, banner: 'いしの はし', sub: 'アーチの したを くぐれ!' },
    { t: 110, obst: ['bridge', 0] },
    { t: 110, rings: [[0, 3.2]] },
    { t: 106.2, obst: ['crock', -3.4] }, { t: 107, obst: ['crock', 3.2] },
    { t: 107, fn: (W) => W.hover(3, { y: 3.2, zh: -34, T: 3.5, e: { fan: 2 } }) },
    { t: 112, fn: (W) => W.side(3, 1, { y: 8 }) },
    { t: 113, fn: (W) => W.watage(7, { gap: 2 }) },
    { t: 117, obst: ['bridge', 0] },
    { t: 117, rings: [[0, 2.4]] },
    { t: 114.5, fn: (W) => W.hop(4, { jump: 3 }) },
    { t: 118.5, pick: 'orb', x: 0, y: 3 },
    { t: 119.6, obst: ['crock', -4.4] }, { t: 120.2, rings: [[-2, 3], [0.6, 4.4], [3, 3]], gap: 0.9 }, { t: 122, obst: ['crock', 0] }, { t: 124, obst: ['crock', 4.4] },
    // ---- 見せ場3: はやい川(木のトンネル。川面すれすれ。敵は出ない・よけるだけ)
    { t: 120, banner: 'はやい かわ!', sub: 'すいめん すれすれを とべ' },
    { t: 125, zone: 'tunnel' },
    { t: 123.5, speed: 1.6 }, { t: 124, ymax: 5.4 }, { t: 124, low: true },
    { t: 126.5, obst: ['log', 0] },
    { t: 128, obst: ['crock', -3.2] }, { t: 128.9, obst: ['crock', 3.0] },
    { t: 129.6, rings: [[0, 1.8]] },
    { t: 130.6, obst: ['log', 0] },
    { t: 132, obst: ['crock', 0.4] }, { t: 132.9, obst: ['crock', -4.6] }, { t: 133.6, obst: ['crock', 4.6] },
    { t: 134.6, obst: ['log', 0] },
    { t: 135.6, rings: [[-3, 1.8], [3, 1.8]], gap: 1.0 },
    { t: 137.4, obst: ['crock', -1.6] }, { t: 138.1, obst: ['crock', 2.6] },
    { t: 139.2, obst: ['log', 0] },
    { t: 140.4, obst: ['log', 0] },
    { t: 141.4, pick: 'orb', x: 0, y: 1.8 },
    { t: 142, speed: 1 }, { t: 142.5, ymax: 9.6 }, { t: 143, low: false },
    { t: 146, zone: 'river' },
    // ---- さいごの道(地面・中空・上空 が いっぺんに来る)
    { t: 143.5, fn: (W) => W.behind(5) },
    { t: 146.5, fn: (W) => { W.vee(7, { y: 6 }); W.hop(3, { jump: 3 }); } },
    { t: 148, obst: ['crock', -2.2] }, { t: 148.8, obst: ['crock', 3.4] }, { t: 150.4, obst: ['crock', 0.4] },
    { t: 150.2, fn: (W) => W.hover(4, { y: 6.5, T: 4, e: { fan: 3 } }) },
    { t: 149.2, fn: (W) => { W.swarm(10, { y: 5 }); W.roll(1, { x: 2 }); } },
    { t: 151, pick: 'heart', x: 0, y: 5 },
    { t: 152.2, fn: (W) => { W.line(5, { y: 2 }); W.side(3, -1, { y: 8.5 }); } },
    { t: 151, glow: 1, tip: 'ボスには <b>たいれつ</b>「たて」が つよい!' },
    { t: 152.6, check: true },
    { t: 153.5, banner: 'おおきな かわ', sub: 'なにか いる…!' },
    // ---- ボス: よろいの プルンだいおう(川の上を にげる。止まらずに 追いかけながら戦う)
    { t: 155.8, zone: 'rapids' },      // ボスで 面の時間が 止まるので、その前に 急流へ 入る
    { t: 156, boss: 'kingPurun' },
  ],
};
