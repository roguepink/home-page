// 数字は ぜんぶここ(バランスを直すときは このファイルだけ見ればよい)
export const CONFIG = {
  // ---- 道と動き
  ROAD_HALF: 5,          // 道の半分の幅(道は 10)
  MOVE_LIMIT: 4.5,       // 隊のはしが ここより外に出ない
  MOVE_SPEED: 17,        // 左右に動く速さ(1秒あたり)
  DRAG_GAIN: 1.25,       // 指でなぞった分 × これだけ隊が動く
  SPEED: 9,              // 前へ進む速さ(1秒あたり)
  BOSS_SCROLL: 0.15,     // ボス戦のあいだ、景色が流れる速さ(ふだんの何倍か)
  SPAWN_Z: -58,          // 敵が出てくる奥
  DESPAWN_Z: 9,          // ここを過ぎた敵は消える

  // ---- カメラ(隊のうしろ・少し上)
  CAMERA: { y: 6.4, back: 11.0, partyScreenY: 0.335, needHalf: 5.6, fovMin: 56, fovMax: 80, follow: 0.55 },

  // ---- 仲間(hp・こうげき・こうげきの間)
  HEROES: {
    allen: { hp: 100, atk: 10, cd: 0.55 },
    garudo: { hp: 170, atk: 13, cd: 1.25 },
    mina: { hp: 72, atk: 13, cd: 0.9 },
    clif: { hp: 88, atk: 9, cd: 1.1 },
    leaf: { hp: 80, atk: 26, cd: 1.6 },
    jin: { hp: 78, atk: 5, cd: 0.28 },
    lulu: { hp: 76, atk: 7, cd: 0.8 },
    drako: { hp: 95, atk: 9, cd: 1.0 },
  },
  HERO_R: 0.38,          // 仲間の当たり判定の半径
  HIT_INV: 0.55,         // ダメージを受けたあとの無敵(秒)
  FORM_INV: 0.4,         // たいれつを切りかえた直後の無敵(秒)
  FORM_TIME: 0.4,        // 並びなおす時間
  WEAPON_STAR_MAX: 5,
  WEAPON_STAR_ATK: 0.2,  // ★1つごとに こうげき +20%
  CURE_CD: 8, CURE_HEAL: 0.18, REVIVE_CD: 38, REVIVE_HP: 0.4,
  SPIN_CD: 6,            // ガルドの かいてんぎり の間

  // ---- 敵(hp・速さ=地面に対して手前へ来る速さ・当たったときのダメージ・経験値・G)
  ENEMIES: {
    purun: { hp: 14, speed: 2.4, dmg: 8, xp: 1, gold: 1, r: 0.55 },
    basaky: { hp: 12, speed: 3.2, dmg: 9, xp: 2, gold: 1, r: 0.5 },
    kozuchi: { hp: 26, speed: 4.2, dmg: 13, xp: 2, gold: 2, r: 0.5 },
    yurei: { hp: 24, speed: -5.5, dmg: 8, xp: 3, gold: 2, r: 0.55 },
    hanetori: { hp: 18, speed: 1.5, dmg: 8, xp: 2, gold: 2, r: 0.55 },
    iwakoro: { hp: 70, speed: 9.5, dmg: 17, xp: 4, gold: 3, r: 0.9 },
    mimikka: { hp: 110, speed: 5.5, dmg: 14, xp: 10, gold: 25, r: 0.7 },
    kinokon: { hp: 34, speed: 0, dmg: 11, xp: 3, gold: 2, r: 0.6 },          // 動かない。近づくと ほうしの輪
    yoroimushi: { hp: 46, speed: 2.0, dmg: 13, xp: 4, gold: 3, r: 0.68 },   // 正面からは固い(SHELL 倍)
    madoushi: { hp: 28, speed: 1.2, dmg: 12, xp: 5, gold: 4, r: 0.55 },     // 遠くで止まって 大きい玉を撃つ
  },
  SHELL: 0.3,                // ヨロイムシを正面から撃ったときのダメージの倍率(横から・つらぬき・じゅもん は そのまま)
  ENEMY_BULLET_SPEED: 7.5,   // 敵の弾は ゆっくり・大きめ
  ENEMY_BULLET_DMG: 9,
  ELITE: { hp: 5, dmg: 1.3, scale: 1.55, xp: 6, gold: 8 },
  // 章が進むと敵が強くなる(章 n の倍率 = 1 + (n-1) × これ)
  CH_HP_UP: 0.42, CH_DMG_UP: 0.2,
  CH_LATE: { from: 7, hp: 0.1, dmg: 0.03 },   // 7章より先は ゆるやかに(仲間が6人で頭打ちになるので)
  // むずかしさ: [やさしい, ふつう, むずかしい]
  DIFF: [
    { name: 'やさしい', hp: 0.75, dmg: 0.6, count: 0.85 },
    { name: 'ふつう', hp: 1.0, dmg: 1.0, count: 1.0 },
    { name: 'むずかしい', hp: 1.4, dmg: 1.4, count: 1.2 },
  ],

  // ---- 育ち(レベル・MP・ひっさつ・コンボ)
  XP_BASE: 18, XP_STEP: 11,     // 次のレベルに要る経験値 = BASE + STEP × いまの Lv
  REROLLS: 2,                  // ひきなおし(1章に)
  MP_MAX: 30, MP_START: 10, MP_PER_KILL: 0.3, MP_WATER: 6,
  ULT_MAX: 100, ULT_PER_KILL: 0.85, ULT_PER_BOSS_HIT: 0.12,
  COMBO_TIME: 2.6,
  CRIT: 0.05, CRIT_MUL: 2,
  MAGNET: 2.3,                 // 光・宝を引きよせる半径
  DROP: { gold: 0.3, herb: 0.028, water: 0.045, weapon: 0.004 },
  HERB_HEAL: 0.16,
  SPELL_SLOW: 0.15,            // じゅもんの一覧を開いている間の時間の速さ

  // ---- 1章の流れ(秒)
  SPAWN_GAP: 1.55,             // 道で 敵の組を出す間(秒)。章の density で割る
  ROAD_HP: [1, 1.5, 2.2],      // みち①②③ で 敵の HP に掛ける(こちらも育つので)
  ROAD_COUNT: [1, 1.15, 1.3],  // みち①②③ で 1組の数に掛ける
  ULT_BOSS: { tate: 0.14, yoko: 0.08, kusabi: 0.08 },   // ひっさつが ボスの最大HPを けずる割合(中ボスは2倍)
  ROAD_TIME: 40,
  PHASE_TIME: { road: 40, gate: 7, mid: 22, chest: 4, fork: 3, event: 8, grow: 9, boss: 50 },  // 進み具合の線に使う目安

  // ---- 門
  GATE: { atk: 0.2, rate: 0.15, mp: 10, heal: 0.4, redAtk: 0.1, redRate: 0.1, growStart: 5, growMax: 40, growPerHit: 0.55, curseHp: 1.3 },

  // ---- ボス・中ボスの HP(1章の値。章の倍率が掛かる前の「その章での値」をそのまま書く)
  BOSS_HP: {
    ooPurun: 900, kingPurun: 4400, mureOsa: 1500, giantBasaky: 5800, iwakoroDai: 1700, iwaOtoko: 8600,
    yurei3: 3000, ghostLord: 12500, hinotori: 3800, drago: 16500, yukiOtoko: 4800, iceGolem: 19500,
    kaminariGumo: 5400, hellBird: 22000, yamiMadoushi: 6000, blackDrago: 22500, tetsuMonban: 6400, yamiKishi: 24000,
    shinigamiKozuchi: 7000, zolga: 14500,      // まおうゾルガは「しんの すがた」で HP が ぜんぶ もどる(じっさいは 2倍)
  },
  // ボスに 一気に大きなダメージを入れても 一瞬で終わらないように: 1秒あたり 最大HP の この割合 をこえた分は over 倍だけ通る(じゃくてん の間は 2倍まで通る)
  BOSS_CAP: { boss: 0.03, mid: 0.06, over: 0.35 },
  BOSS_LONG: { boss: 40, mid: 20, per: 0.04 },   // ボス戦が長びいたら(この秒をこえたら)1秒ごとに 与えるダメージ +4%(だれない ように)
  BEAM_MUL: 0.75,             // たての光線のダメージに掛ける(たて の隊だと 1本で 何人も当たるので ひかえめ)
  BOSS_Z: -15,                // ボスが立つ奥行き
  WEAK_TIME: 3, WEAK_MUL: 2,  // 弱点の時間とダメージの倍率

  // ---- うらのせかい(10章クリア後)・どこまでも
  URA: { hp: 1.7, dmg: 1.3, count: 1.2, speed: 1.15, mp: 20, bossHp: 1.5 },
  ENDLESS: { road: 26, hpPerLoop: 0.9, dmgPerLoop: 0.25, countPerLoop: 0.05, bossHpPerLoop: 0.7 },   // 1つの国(門→中ボス→ボス)ごとに敵が強くなる

  // ---- 重さ
  MAX_ENEMIES: 70, MAX_PARTICLES: 360, MAX_NUMBERS: 26,
};

// 敵・ボスの HP とダメージに掛ける倍率(章とむずかしさから)
export function scaleFor(chNo, diff) {
  const d = CONFIG.DIFF[diff] || CONFIG.DIFF[1], L = CONFIG.CH_LATE;
  return {
    hp: (1 + (Math.min(chNo, L.from) - 1) * CONFIG.CH_HP_UP + Math.max(0, chNo - L.from) * L.hp) * d.hp,
    dmg: (1 + (Math.min(chNo, L.from) - 1) * CONFIG.CH_DMG_UP + Math.max(0, chNo - L.from) * L.dmg) * d.dmg,
    count: d.count,
  };
}
