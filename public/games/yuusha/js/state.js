// ゲームの「いま」を1か所に(どのファイルからも import して読む・書く)
import { CONFIG } from './config.js';

export const G = {
  mode: 'boot',        // boot / title / mura / play / result / over
  modal: null,         // null / 'levelup' / 'fork' / 'choice' / 'pause'(時間が止まる)
  spellOpen: false,    // じゅもんの一覧を開いている(時間がゆっくり)
  auto: false, autoRate: 0.6,
  ura: false,          // うらのせかい(始める前に 画面の係が入れる。resetRun では消さない)
  endless: false,      // どこまでも(同じく 始める前に入れる)
  endlessDist: 0,      // どこまでも で進んだ距離(メートルの整数)
  endlessLoop: 0,      // どこまでも で こえた国の数
  slip: 0,             // すべる床の上にいる(0〜1)
  wind: 0,             // 突風(左右に流される速さ)
  hitBy: {}, src: '',   // 確かめ用: ダメージを受けた回数を 相手ごとに数える
  bossMul: 1,          // ボスの HP に掛ける(どこまでも で 国をこえるたびに上がる)
  chNo: 1, ch: null, diff: 1, scale: { hp: 1, dmg: 1, count: 1 },
  time: 0,             // この章の時間(秒)
  dist: 0,             // 進んだ距離
  scrollMul: 1,        // 景色の流れる速さ(ボス戦で小さく)
  scroll: 0,           // いまの1秒あたりの流れ(= SPEED × scrollMul)
  enemies: [], shots: [], ebullets: [], pickups: [], zones: [], hazards: [], effects: [],
  boss: null,
  // 育ち
  level: 1, xp: 0, xpNeed: 40, skills: {}, fusions: {}, rerolls: 2, pendingLevels: 0,
  mods: null, gateMods: null,
  mp: 0, mpMax: 30, gold: 0, ult: 0,
  combo: 0, comboT: 0, maxCombo: 0, kills: 0, deaths: 0, hits: 0, dmgDone: 0, tl: [], spellsUsed: 0, levelUps: 0, gatesPassed: 0,
  weapon: 'ken', weaponStar: 1,
  buffs: { atkT: 0, barrier: 0, barrierT: 0, spellPow: 1, curse: false },
  freezeT: 0,          // こおりのかぜ(敵と弾が止まる)
  shieldCd: 0,         // まもりのたて
  hintSeen: {},
  result: null,
  hook: {},            // ゲーム本体への知らせ(main.js が入れる): lose / win / onDown / bossDown / gatePassed / openChest / spellCast / ultCast
};

export function resetRun() {
  G.modal = null; G.spellOpen = false;
  G.time = 0; G.dist = 0; G.scrollMul = 1; G.scroll = CONFIG.SPEED;
  G.enemies.length = 0; G.shots.length = 0; G.ebullets.length = 0; G.pickups.length = 0;
  G.zones.length = 0; G.hazards.length = 0; G.effects.length = 0;
  G.boss = null;
  G.level = 1; G.xp = 0; G.xpNeed = CONFIG.XP_BASE + CONFIG.XP_STEP; G.skills = {}; G.fusions = {};
  G.rerolls = CONFIG.REROLLS; G.pendingLevels = 0;
  G.gateMods = { atk: 0, rate: 0, multi: 0 };
  G.mp = CONFIG.MP_START; G.mpMax = CONFIG.MP_MAX; G.gold = 0; G.ult = 0;
  G.combo = 0; G.comboT = 0; G.maxCombo = 0; G.kills = 0; G.deaths = 0; G.hits = 0; G.dmgDone = 0; G.tl = []; G.spellsUsed = 0; G.levelUps = 0; G.gatesPassed = 0;
  G.weapon = 'ken'; G.weaponStar = 1;
  G.buffs = { atkT: 0, barrier: 0, barrierT: 0, spellPow: 1, curse: false };
  G.freezeT = 0; G.shieldCd = 0; G.result = null;
  G.endlessDist = 0; G.endlessLoop = 0; G.slip = 0; G.wind = 0; G.hitBy = {};
}

// 時間つきの出来事(じゅもんの見た目・加入の演出など)。fn(dt) が false を返したら終わり
export function addEffect(fn) { G.effects.push(fn); }
// 「t 秒あとに fn」
export function after(t, fn) { let left = t; G.effects.push((dt) => { left -= dt; if (left <= 0) { fn(); return false; } return true; }); }
