// 3D シューティング版の数字は ぜんぶここ(バランスを直すときは このファイルだけ見ればよい)
export const C = {
  V: 30,                 // 前へ飛ぶ速さ(1秒あたり)
  X: 7, Y0: 1.1, Y1: 9.6, // 動ける広さ(横 ±X、高さ Y0〜Y1)
  SPAWN_Z: -170,         // 景色・障害物が出てくる奥
  // カメラ: 隊の うしろ back・上 up。fx,fy = 隊の動きに どれだけ ついていくか。drop = 見おろす角度(大きいほど 下を見る)
  //   隊は 画面の下 3分の1 に小さく見え、ねらいの輪と敵は その上に見える。lowUp,lowFy = 橋の下・木のトンネルで 低くかまえる時
  CAM: { back: 14.5, up: 6.0, fx: 0.72, fy: 0.7, fov: 62, drop: 3.8, lowUp: 2.7, lowFy: 0.55, fovFast: 18 },
  // 地面モード(走る場面): speed 速さの倍率 / y 胸の高さ / X 横の広さ / hero 体の大きさ / cam カメラ / grow 門の育ちかた(1ダメージで 何%)
  FOOT: { speed: 0.6, y: 1.25, X: 5.7, hero: 0.76, cam: { back: 13.6, up: 6.6, drop: 10.4, fov: 62 }, grow: 0.16, growMax: 40, atkMax: 0.8 },
  HERO_S: 0.6,           // 勇者たちの大きさ(画面で 的をかくさない大きさ)
  HIT_R: 0.34,           // 当たるのは 先頭の勇者の胸の光だけ(この半径)
  INV: 1.6,              // 当たったあとの無敵(秒)
  HEARTS: [7, 5, 3],     // むずかしさ別のハート
  // むずかしさ: 敵の弾の数・速さ(着くまでの秒)・敵の体力
  DIFF: [
    { name: 'やさしい', shoot: 0.8, tt: 2.3, hp: 0.8, lead: 0.4, boss: 0.78 },
    { name: 'ふつう', shoot: 2.3, tt: 1.45, hp: 1.0, lead: 1.0 },
    { name: 'むずかしい', shoot: 3.0, tt: 1.15, hp: 1.25, lead: 1.0, revenge: true },
  ],
  // たいれつ: dmg こうげきの強さ / rx,ry ねらい(ロックオン)の広さ
  FORMS: {
    tate: { name: 'たて', dmg: 1.25, lock: 1.35, rx: 2.3, ry: 2.3 },
    yoko: { name: 'よこ', dmg: 1.0, lock: 1.0, rx: 7.0, ry: 2.5, mark: 0.7 },
    wa: { name: 'わ', dmg: 0.6, lock: 0.7, rx: 2.5, ry: 2.5, mark: 1.5 },
  },
  FORM_ORDER: ['tate', 'yoko', 'wa'],
  //   many = ぶき Lv3 で 2れつ・Lv5 で 3れつに なる人
  // 仲間の弾(自動。弱め = 雑魚は たおせるが、かたい敵・むれ・ボスは ロックオンで)(rate 1秒の数 / dmg / speed / r 当たりの大きさ / pierce つらぬく数)
  SHOT: {
    allen: { rate: 5.0, dmg: 3.8, speed: 110, r: 0.55, pierce: 0, col: '#bfe6ff', w: 0.5, len: 3.4 },
    garudo: { rate: 1.0, dmg: 12, speed: 62, r: 1.1, pierce: 9, col: '#ffd080', w: 1.5, len: 2.2 },
    mina: { many: true, rate: 6.5, dmg: 1.9, speed: 150, r: 0.4, pierce: 0, col: '#ff7ad8', w: 0.34, len: 3.0 },
    clif: { many: true, rate: 2.0, dmg: 2.8, speed: 80, r: 0.6, pierce: 0, col: '#c8ffe0', w: 0.7, len: 1.4 },
    // むらで入れかえる 4人: リーフ 3方向の矢(ways) / ジン しゅりけん(bounce 回 はね返って 次の敵へ) / ルル 音の輪(grow だけ 広がる・つらぬく) / ドラコ ほのおの いき(range まで。近いが 強い)
    leaf: { rate: 2.3, dmg: 2.9, speed: 130, r: 0.45, pierce: 0, col: '#b8ff7a', w: 0.4, len: 3.6, ways: 3, spread: 15 },
    jin: { rate: 2.6, dmg: 4.2, speed: 95, r: 0.6, pierce: 0, col: '#ffd06a', w: 0.8, len: 0.9, bounce: 2 },
    lulu: { rate: 1.6, dmg: 3.0, speed: 60, r: 0.7, pierce: 9, col: '#ff9ad8', w: 0.6, len: 0.6, grow: 2.6 },
    drako: { rate: 9, dmg: 2.2, speed: 58, r: 0.75, pierce: 3, col: '#ff8a3a', w: 1.0, len: 1.2, range: 36 },
  },
  // 仲間の とくぎ: lock 印の数 / lockTime 印が つくまで(倍) / roll くるりんの待ち(秒) / heavy ロックオンの強さ(倍) / slow 敵の弾の おそさ(倍) / burn 印の敵が 燃える(1秒の強さ, 秒)
  TRAIT: {
    allen: {}, garudo: { heavy: 1.15 }, mina: { lock: 2 }, clif: {},
    leaf: { lockTime: 0.5 }, jin: { roll: -0.4 }, lulu: { slow: 1.25 }, drako: { burn: 26, burnT: 2.5 },
  },
  WEAPON_MAX: 5,
  LV_AT: [0.14, 0.6, 1.0, 1.45],      // ぶき Lv 2・3・4・5 に なってよい所(0〜1 中ボスまで、1〜2 ボスまで)。それより早い ちからの玉は ほうせき(点)に かわる
  WEAPON_DMG: 0.1,       // 武器 Lv が 1 上がるごとに 自動の弾 +10%
  WEAPON_LOCK: 0.1,      // 同じく ロックオンの光 +10%(育つほど ロックオンが たよりになる)
  ASSIST_R: 1.7,         // ねらいの近くの敵に 弾が少し寄る半径
  ASSIST: 9,             // 寄る速さ
  // ロックオン
  //   time 印がつくまで / z0〜z1 印がつく奥行き / hold 印が増えないと自動で放つまで / dmg 1発 / part ボスの的への倍率 / fly 飛ぶ時間 / step 1発ずつの ずれ
  //   self 満タンになった すぐあとに 自分で はなした時の「ナイス!」(+25%) / full 満タンから 自動で放つまで(秒。この間に はなす)
  //   stop 当たった時に 時間が止まる長さ(秒。同時の数で のびる) / pts1 1つだけの時の点の倍率(2つ以上は 同時の数 倍)
  LOCK: { max: 4, mina: 2, time: 0.1, z0: -90, z1: -7, hold: 1.5, dmg: 83, part: 0.5, fly: 0.44, step: 0.055, stop: 0.035, stopN: 0.011, self: 0.25, full: 0.5, pts1: 1.5 },
  ULT_LOCK: 0.7,         // ロックオンで倒すと ひっさつゲージが さらに(同時の数 ×)
  POW_PTS: 2.5,          // ちから(ほし・わかれた弾・もえる火・くるりんの波など)が 印なしで 倒した時の 点の倍率
  DROP_N: 26,            // この数 倒すと ちからの玉(ロックオンで倒すと 2つ分に数える)
  CHAIN_ORB: 4,          // 一度に この数 ロックオンで倒すと ちからの玉
  // バリア と キラキラ(右下のボタン。しくみは baria.js)
  //   time 玉が 出ている秒 / stock つづけて おせる 回数 / cd 1つ もどる秒 / gap つぎに おせるまで / r 玉の大きさ(= はじける 広さ) / nami 光の波の 痛さ
  //   kin キラキラまでに ためる数(おす +1・はじく +1〜2) / waza 大きな わざを ふせいだ時 / pita 「いま!」で 押した おまけ / now 当たる 何秒前から「いま!」と 出すか
  //   kiraT キラキラの 間 いたくない秒 / coin 敵 1体の コイン / suu すいこむ 広さ / coinG 何まいで 1G か / goldMax 1面で もらえる G の 上限(見た目は 豪華・お金は 少し)
  BARIA: { time: 0.6, stock: 3, cd: 1.8, gap: 0.3, r: 3.2, nami: 10, kin: 20, waza: 2, pita: 2, now: 0.42, kiraT: 1.5, coin: 8, suu: 7.5, coinG: 5, goldMax: 40 },
  ROLL: { time: 0.5, dash: 4.2 },      // 体が くるりんと まわる長さ / 横に はらった時に とぶ 長さ(ボタンで 出した時は 動かない)
  // ひっさつ
  //   dmg / boss = アレンの ひかりの大剣(ひとりぶん)。ADD = 隊に いると 足される物(name は 画面に出る)
  //   stop はじめの 止め(秒) / each ひとりぶんの 長さ(秒)
  ULT: { name: 'ひかりの おおけん!', kill: 1.7, hit: 0.03, ring: 4, dmg: 200, boss: 260, stop: 0.32, each: 0.5 },
  ULT_ADD: {
    garudo: { name: 'だいちゆらし!', dmg: 60, boss: 80 }, mina: { name: 'ほのおの あらし!', dmg: 60, boss: 80 }, clif: { name: 'みんな かいふく!', heal: 1, barrier: 3 },
    leaf: { name: 'やの あめ!', dmg: 30, boss: 40, arrows: 12 }, jin: { name: 'ぶんしん!', dmg: 20, boss: 30, clone: 6 }, lulu: { name: 'みんな 2ばい!', dmg: 20, boss: 30, song: 6 }, drako: { name: 'りゅうの ほのお!', dmg: 70, boss: 100, burn: 3 },
  },
  CLIF_SHARDS: 45,       // テオの弾が この数 当たると ハート1つ
  SCORE: { ring: 300, forkring: 500, graze: 20, orb: 200, gem: 300, heart: 500, low: 12, chain: 160, nomiss: 30000, miss: 6000 },      // chain = まとめて倒した数 × 数 × これ(5体で 4000)   // nomiss = 1回も当たらない時の ごほうび。1回 当たるごとに miss ずつ へる
  COMBO_T: 3.0,
};
