// 面を進める係: 面の表(stages/stNN.js)を 時間順に読んで、敵の波・よける物・輪・景色の切りかえ を出す。
//   表の書き方は stages/st01.js の頭に。敵の波の部品は下の W(表の fn から W.vee(...) のように呼ぶ)。
import { C } from './cfg.js';
import { S, bend } from './core.js';
import { Scene } from './scene.js';
import { Objs } from './objs.js';
import { Enemies, EB } from './enemy.js';
import { Fx } from './fx.js';
import { Ashi } from './ashi.js';
import { Sfx } from '../sfx.js';
import { rnd, clamp, damp, lerp } from '../util.js';

export const LEAD = -C.SPAWN_Z / C.V;      // 奥に出た物が 隊の所へ来るまでの秒(ふつうの速さで)

// at: [[x, y, 奥へ], …] と書くと、その並び方で 出る(ツリグモン・ギョロメン・タテヘイ・ユミヘイ・ヒマワシ)
const AT = (o, i, x, y, zh) => { const p = o.at && o.at[i]; return p ? { x: p[0], y: p[1] == null ? y : p[1], zh: zh - (p[2] || 0), oy: p[1] == null ? 0 : p[1] - 5.4 } : { x, y, zh }; };

// ---- 敵の波の部品。どれも o = { x, y, n, type, … } で 細かく変えられる
//   高さの目安: 地面 y 1.5〜2.5 / 中空 4.5〜6 / 上空 8〜9.5。高さを はっきり変えると「上下に動かないと 当たらない・よけられない」場面になる
export const W = {
  // 奥から V字で来て、通りすぎる
  vee(n = 5, o = {}) { const g = Enemies.group(), x = o.x || 0, y = o.y || 5; for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2; Enemies.spawn(o.type || 'basaky', { beh: 'come', g, x: x + k * (n > 5 ? 2.5 : 3.2), y: y + Math.abs(k) * (o.up == null ? 0.7 : o.up), z: -150 - Math.abs(k) * 5, vz: o.vz || 30, ax: o.ax == null ? 1.5 : o.ax, ay: 0.6, ph: 0, sh: i % 3 === 1 }); } },
  // 奥から 輪になって来る(まん中が あいている)
  wheel(n = 6, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) { const a = i / n * 6.283; Enemies.spawn(o.type || 'basaky', { beh: 'come', g, x: (o.x || 0) + Math.cos(a) * 4.2, y: (o.y || 5.5) + Math.sin(a) * 3.2, z: -150, vz: o.vz || 28, ax: 0, ay: 0, sh: i % 3 === 0 }); } },
  // 横一列で 同じ高さを まっすぐ来る(上か下へ よける。同じ高さに行けば「よこ」で まとめて ロックオン)
  line(n = 5, o = {}) { const g = Enemies.group(), y = o.y || 2.2; for (let i = 0; i < n; i++) Enemies.spawn(o.type || 'basaky', { beh: 'come', g, x: (i - (n - 1) / 2) * (13.5 / Math.max(1, n - 1)), y, z: -150 - (i % 2) * 3, vz: o.vz || 34, ax: 0, ay: 0.25, ph: i, sh: i === (n >> 1) }); },
  // たて一列で 同じ横の場所を来る(左右へ よける)
  column(n = 4, o = {}) { const g = Enemies.group(), x = o.x || 0; for (let i = 0; i < n; i++) Enemies.spawn(o.type || 'basaky', { beh: 'come', g, x, y: 1.8 + i * (7.4 / Math.max(1, n - 1)), z: -150 - (i % 2) * 3, vz: o.vz || 34, ax: 0.25, ay: 0, ph: i }); },
  // むれ: 小さいのが たくさん、うねりながら来る(ロックオンで まとめて)
  swarm(n = 8, o = {}) { const g = Enemies.group(), gph = rnd(0, 6.28); for (let i = 0; i < n; i++) { const a = i / n * 6.283, q = 0.5 + (i % 3) * 0.35; Enemies.spawn('basaky', { beh: 'flock', g, s: 2.9, r: 1.35, hp: 30, x: (o.x || 0) + Math.cos(a) * 3.6 * q, y: (o.y || 5.5) + Math.sin(a) * 2.4 * q, z: -150 - (i % 4) * 4, vz: o.vz || 25, gph, gx: o.gx == null ? 3 : o.gx, gy: o.gy == null ? 1.6 : o.gy }); } },
  // 奥から来て とどまり、撃つ。そのあと つっこんで来る
  hover(n = 3, o = {}) { const g = Enemies.group(), x = o.x || 0, y = o.y || 5.5; for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2; Enemies.spawn(o.type || 'basaky', Object.assign({ beh: 'hover', g, x: x + k * (o.gap || Math.min(4.2, 11 / Math.max(1, n - 1))), y: y + (i % 2) * (o.zig == null ? 1.4 : o.zig), z: -150 - i * 6, zh: (o.zh || -22) - (i % 2) * 6, T: o.T || 5, shoot: o.shoot, si: o.si }, o.e || {})); } },
  // 横から入ってきて 横切る(dir: 1 = 左から右、-1 = 右から左)
  side(n = 3, dir = 1, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn(o.type || 'hanetori', { beh: 'side', g, dir, x: -dir * 24, y: (o.y || 8) + (i % 2) * 1.2, z: o.zh || -22, zh: (o.zh || -22) - i * 5, t: -i * 0.7, T: o.T || 5.5, si: o.si }); },
  // 後ろから追いこして 前へ出る
  behind(n = 4, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2; Enemies.spawn(o.type || 'basaky', { beh: 'behind', g, x: k * 3.6 + (o.x || 0), y: (o.y || 6) + (i % 2) * 1.5, z: 16, zh: (o.zh || -22) - Math.abs(k) * 4, t: -i * 0.18, T: o.T || 4.5, si: o.si }); } },
  // 地面を はねて来る
  hop(n = 4, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('purun', { beh: 'hop', g, x: (o.x || 0) + (i - (n - 1) / 2) * (o.gap || 3.8), y: 1, z: -150 - (i % 2) * 8, jump: o.jump }); },
  // 走る場面の 大ぐん: はば cols の 列で おしよせる(1ぴきは 弱い)。x = まん中、big = 大きい 1ぴきの 数
  mob(n = 12, o = {}) {
    const g = Enemies.group(), c = o.cols || 4, gap = o.gap || 2.1, x0 = clamp(o.x || 0, -5.4 + (c - 1) * gap / 2, 5.4 - (c - 1) * gap / 2) || 0;
    for (let i = 0; i < n; i++) { const r = Math.floor(i / c), k = i % c - (Math.min(c, n - r * c) - 1) / 2; Enemies.spawn(o.type || 'purun', { beh: 'march', g, x: x0 + k * gap + (r % 2) * 0.35, y: 1, z: (o.z || -118) - r * (o.row || 4), s: o.s || 2.5, r: 1.35, hp: (o.hp || 24) * S.D.hp * S.K.hp, pts: 40, vz: o.vz == null ? 5 : o.vz, mob: true }); }
    for (let i = 0; i < (o.big || 0); i++) Enemies.spawn(o.type || 'purun', { beh: 'march', x: x0 + (i - (o.big - 1) / 2) * 5, y: 1, z: (o.z || -118) - Math.ceil(n / c) * (o.row || 4) - 7, s: 7, r: 3.3, hp: 330 * S.D.hp * S.K.hp, pts: 1500, vz: 1, mm: 3, mob: true, oo: true });
  },
  // 地面から 生える
  sprout(n = 3, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('purun', { beh: 'sprout', g, x: (o.x || 0) + (i - (n - 1) / 2) * (o.gap || 4.4), y: -2, z: -128 - i * 9 }); },
  // 地面を 転がってくる よろいの敵(自動の弾は ほとんど効かない。ロックオンを 2つ)
  roll(n = 1, o = {}) { for (let i = 0; i < n; i++) Enemies.spawn('iwakoro', { beh: 'roll', x: (o.x == null ? rnd(-4, 4) : o.x) + i * 6, y: 1.5, z: -150 - i * 14 }); },
  // 地面を はってくる たての敵(正面の弾を はじく。ロックオンで)
  yoroi(n = 3, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('yoroi', { beh: 'crawl', g, x: (o.x || 0) + (i - (n - 1) / 2) * (o.gap || 4.6), y: 1.6, z: -150 - (i % 2) * 10 }); },
  // ---- 2面から
  // うずまき: 輪になって まわりながら来る
  spiral(n = 6, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn(o.type || 'basaky', Object.assign({ beh: 'spiral', g, x: o.x || 0, y: o.y || 5.5, z: -150, a0: i / n * 6.283, w: o.w || 1.5, vz: o.vz, sh: i % 3 === 0 }, o.e || {})); },
  // 天井から まい下りる(xs = ぶら下がる場所)
  drop(n = 4, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn(o.type || 'basaky', { beh: 'drop', g, x: (o.x || 0) + (i - (n - 1) / 2) * (o.gap || 3.6), y: o.top || 11.5, z: -150 - (i % 3) * 14, ox: (i - (n - 1) / 2) * 1.6 }); },
  // キノコンが 生える(ほうしを 3つ)
  kinoko(n = 2, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('kinokon', { beh: 'sprout', g, x: (o.x || 0) + (i - (n - 1) / 2) * (o.gap || 7), y: -2, z: -128 - i * 12 }); },
  // コヅチが 走ってきて とびかかる
  kozu(n = 3, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('kozuchi', { beh: 'leap', g, x: (o.x || 0) + (i - (n - 1) / 2) * (o.gap || 4.2), y: 1.6, z: -135 - i * 15 }); },
  // ユウレイ: 消えたり 見えたり
  ghosts(n = 4, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('yurei', { beh: 'ghost', g, x: (o.x || 0) + (i - (n - 1) / 2) * 3.0, y: (o.y || 5) + (i % 2) * 1.8, z: -140 - (i % 3) * 8, sh: i % 2 === 0, ph: i * 0.5, vz: o.vz }); },
  // おばけの行列
  parade(n = 9, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('yurei', { beh: 'parade', g, i, x: o.x || 0, y: o.y || 4.5, z: -150, zf: o.zf || -150, gph: o.ph || 0, vz: o.vz, s: 3.2, r: 1.8, hp: 40 * S.D.hp * S.K.hp, sh: i % 3 === 1 }); },
  // マドウシ: 遠くで とどまり、大きな玉
  madou(n = 2, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('madoushi', { beh: 'hover', g, x: (o.x || 0) + (i - (n - 1) / 2) * (o.gap || 8), y: (o.y || 5.5), z: -150, zh: -36, T: o.T || 7, si: 3.4, ax: 1, big: true }); },
  // ---- 6面から
  // 矢の雨(ほそい矢が ならんで 落ちてくる。どこかに 列の すきまが ある)
  arrows(o = {}) { const gap = o.x == null ? clamp(S.px + (Math.random() < 0.5 ? -1 : 1) * rnd(3, 5), -5.6, 5.6) : o.x; for (let i = 0; i < 9; i++) { const x = -8 + i * 2; if (Math.abs(x - gap) < 2.2) continue; EB.fire(x + (o.dir || 0) * 8, 27, -96, x, clamp(S.py + rnd(-1.5, 1.5), 1.5, 9), (o.tt || 2.1) + Math.abs(i - 4) * 0.05, { r: 0.7, c: [1, 0.55, 0.35], small: false, arrow: true }); } Sfx.play('arrow'); },
  // 大砲: 左右の 台から 大きな玉。1つずつ ねらってくる
  cannon(n = 3, o = {}) { for (let i = 0; i < n; i++) { const s = (o.side || (i % 2 ? 1 : -1)), z = -112 - i * 4; EB.fire(s * 13, 5, z, clamp(S.px + (i ? rnd(-4, 4) : 0), -C.X, C.X), clamp(S.py + (i ? rnd(-2, 2) : 0), 1.8, 8.6), (o.tt || 2.3) + i * (o.gap || 0.6), { r: 1.5, c: [1, 0.35, 0.2], small: false, ball: true }); Fx.g(s * 13, 5, z, 12, [1, 0.7, 0.3], 1); } Sfx.play('boom'); },
  // 氷の ゆかを 左右に すべりながら来る(はしで はねかえる)
  skate(n = 4, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn(o.type || 'purun', { beh: 'skate', g, x: (i % 2 ? 1 : -1) * 5.5, y: 1.6, z: -140 - i * 9, vx: (i % 2 ? -1 : 1) * (o.sp || 8), sh: i % 2 === 0 }); },
  // 溶岩(川)から とび出す
  popup(n = 4, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('purun', { beh: 'popup', g, i, x: (o.x || 0) + (i - (n - 1) / 2) * (o.gap || 3.6), y: -4, z: -118 - i * 4, jump: o.jump || 8 + (i % 2) * 1.5 }); },
  // ---- その面だけの まもの(1〜10面に 1〜2種ずつ)
  // 1面 ポワタ: 空から ゆらゆら
  watage(n = 5, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('watage', { beh: 'sway', g, x: (o.x || 0) + (i - (n - 1) / 2) * (o.gap || 2.6), y: (o.y || 11.5) + (i % 2) * 1.6, z: -140 - (i % 3) * 7, ph: i * 0.7, sh: i % 3 === 1 }); },
  // 2面 ドングリン: 大きく はずむ
  donguri(n = 4, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('donguri', { beh: 'bound', g, x: (o.x || 0) + (i - (n - 1) / 2) * (o.gap || 3.4), y: 2, z: -145 - (i % 2) * 8, kp: i * 0.37, sh: i % 3 === 0 }); },
  // 3面 モグリン: 土の中を おいかけて とび出す
  mogu(n = 3, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('mogurin', { beh: 'dig', g, x: (o.x || 0) + (i - (n - 1) / 2) * 4, y: -2.6, z: -120 - i * 26, ox: (i - (n - 1) / 2) * 1.6 }); },
  // 4面 チョウチンバケ: ぶら下がって いっせいに 光る
  lamps(n = 4, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('chochin', { beh: 'lamp', g, i, x: (o.x || 0) + (i - (n - 1) / 2) * (o.gap || 3.6), y: (o.y || 5.4) + (i % 2) * 1.4, z: -150, zh: -26 - (i % 2) * 5, T: o.T || 6.5, ph: i * 0.6 }); },
  // 5面 カザンガメ: 火の玉を うちあげる
  kame(n = 2, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('kazangame', { beh: 'lob', g, x: (o.x || 0) + (i - (n - 1) / 2) * (o.gap || 6.4), y: 1.4, z: -140 - i * 8 }); },
  // 6面 ペンスベリ / フブキン
  pengin(n = 3, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('pengin', { beh: 'slide', g, i, x: (o.x || 0) + (i - (n - 1) / 2) * 3.4, y: 1.4, z: -145 - i * 5, ph: i * 2.1 }); },
  fubuki(n = 2, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('fubukin', { beh: 'breathe', g, i, x: (o.x || 0) + (i - (n - 1) / 2) * (o.gap || 7), y: o.y || 6, z: -150, zh: -30, T: o.T || 9 }); },
  // 7面 ゴロピカ: 雲に かくれて かみなり
  goro(n = 3, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('kumokko', { beh: 'cloudy', g, i, x: (o.x || 0) + (i - (n - 1) / 2) * (o.gap || 4.4), y: (o.y || 7) + (i % 2) * 1.2, z: -150, zh: -26, T: o.T || 8.5 }); },
  // 8面 ツリグモン / ギョロメン
  tsuri(n = 3, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('itogumo', Object.assign({ beh: 'thread', g, i, oy: (i % 2) * 2 - 0.6, T: o.T || 6.5 }, AT(o, i, (o.x || 0) + (i - (n - 1) / 2) * (o.gap || 4.6), 14, -24 - (i % 2) * 5), { y: 14, z: -150 })); },
  gyoro(n = 3, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('medaman', Object.assign({ beh: 'stare', g, i, z: -150, T: o.T || 9 }, AT(o, i, (o.x || 0) + (i - (n - 1) / 2) * (o.gap || 4.8), (o.y || 6) + (i % 2) * 1.6, -28))); },
  // 9面 タテヘイ / ユミヘイ
  tatehei(n = 4, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('tatehei', Object.assign({ beh: 'guard', g, i, z: -150, T: o.T || 8 }, AT(o, i, (o.x || 0) + (i - (n - 1) / 2) * (o.gap || 3.6), 2.2, -27))); },
  yumihei(n = 3, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('yumihei', Object.assign({ beh: 'archer', g, i, z: -150, T: o.T || 8 }, AT(o, i, (o.x || 0) + (i - (n - 1) / 2) * (o.gap || 4.8), (o.y || 7) + (i % 2) * 1.2, -30))); },
  // 10面 カゲボウ(2人1組)/ ヒマワシ
  kage(n = 2, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('kagebo', { beh: 'mirror', g, x: (i % 2 ? 3 : -3), y: 5, z: -150, zh: -24 - i * 2, mx: i % 2, ox: (i >> 1) * 3.4, T: (o.T || 5.5) + i * 0.5 }); },
  himawashi(n = 2, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn('himawashi', Object.assign({ beh: 'juggle', g, i, z: -150, T: o.T || 9.5 }, AT(o, i, (o.x || 0) + (i - (n - 1) / 2) * (o.gap || 7.6), o.y || 6, -31))); },
  // 輪の列(すぐ前に ぱっと 出る)・ほうせきの列
  ringRow(pts, gap = 0.55, lead = 3.0) { pts.forEach((p, i) => { const r = Objs.addRing(clamp(p[0], -5.6, 5.6), clamp(p[1], 1.8, Math.max(2, S.yMax - 0.8)), lead + i * gap); r.born = S.time + i * 0.07; }); },
  gems(pts, z = -84) { pts.forEach((p, i) => Objs.addPick('gem', p[0], clamp(p[1], 1.6, S.yMax), z - i * 9)); },
  // 火の玉の雨(空から ななめに 落ちてくる。着く所に 輪が出る)
  rain(n = 5, o = {}) { for (let i = 0; i < n; i++) { const aim = i === (n >> 1), tx = aim ? S.px : clamp(S.px + rnd(-7, 7), -C.X, C.X), ty = aim ? S.py : rnd(1.5, 8.8); EB.fire(tx + rnd(-10, 10), 34 + rnd(0, 8), -88 - i * 7, tx, ty, (o.tt || 2.1) + i * (o.gap || 0.22), { r: 1.15, c: FIRE, small: false, fire: true }); } Sfx.play('fire'); },
};
const FIRE = [1, 0.36, 0.05];

// ---- つなぎ: 敵を 早く倒して 画面が さびしくなったら、面の表の fill: [(W) => …] を じゅんばんに 出す(弾は うたない・小さい むれや 輪)。
//   もうすぐ 次の波が来る時・中ボスと ボスの 前(4.5秒)・はやい所は 出さない = ひと息つける。よこ・うしろから 入ってくる とちゅうの敵も 数える
let fillT = 0, fillI = 0;
function tsunagi(dt) {
  if (S.phase !== 'fly' || S.foot || S.launch > 0 || S.modal || !def || !def.fill || S.speedTo > 1.2) { fillT = 0; return; }
  let n = 0; for (const e of Enemies.list) if (!e.dead && !e.part && (e.z < -7 || (e.beh === 'behind' && !e.st) || (e.beh === 'side' && e.t < 1.5))) n++;
  if (n > 1) { fillT = 0; return; }
  for (const o of Objs.obs) if (!o.passed && o.z != null && o.z > -125) { fillT = 0; return; }
  for (const o of Objs.rings) if (!o.passed && o.z != null && o.z > -125) { fillT = 0; return; }
  fillT += dt; if (fillT < 0.3) return;
  for (let i = idx; i < evs.length && evs[i].at < S.t + 4.5; i++) { const e = evs[i]; if (e.route && e.route !== (S.route || 'b')) continue; if (e.mid || e.boss || (e.fn && e.at < S.t + 0.7)) return; }
  fillT = 0; const n0 = Enemies.list.length; def.fill[fillI++ % def.fill.length](W, S);
  for (let i = n0; i < Enemies.list.length; i++) { const e = Enemies.list[i]; e.calm = true; S.fillN = (S.fillN || 0) + 1; if (e.z < -120) { e.z += 26; e.z0 += 26; } }      // 少し 手前から
}

let evs = [], idx = 0, def = null, curveI = 0;
let K0 = {}, flowQ = 0, bossAt = 0, endAt = 150;      // 流れ合わせ(flow)
const hooks = {};

export const Stage = {
  def: null, hooks,     // hooks: { mid(id), boss(id), banner(a,b), tip(text), fork(a,b), check() } を main が入れる

  load(d) {
    def = this.def = d;
    // 「着く時間」で書いてある物(よける物・輪・ひろう物・景色)は、LEAD 秒早く 奥に出す
    //   rep: n, every: 秒 と書くと 同じ物を n 回(x の動きは xs: [..] で1つずつ変えられる)
    Enemies.setTint(d.theme && d.theme.tint, d.theme && d.theme.rimW); EB.look(d.theme && d.theme.eb);
    S.K = Object.assign({ hp: 1, shoot: 1, tt: 1, care: 1 }, d.k, S.diff > 0 ? d.kn : null);      // 面ごとの 強さ(敵の体力・撃つ回数・弾の速さ・care ハートの 戻りにくさ)
    if (S.diff === 2) { const h = d.hard || 1; S.K.shoot *= h; S.K.tt *= h > 1 ? 1 - (h - 1) * 0.22 : 1 + (1 - h) * 0.35; }      // hard = 「むずかしい」の時だけの かげん(1面から 10面へ 右上がりに なるように)
    S.redRim = !!(d.theme && d.theme.redRim); if (S.diff === 2) { S.K.tt *= 0.88; S.K.aim = Math.max(S.K.aim || 0, 0.8); }      // むずかしい: 弾が 速く、ねらいも 正確
    K0 = Object.assign({}, S.K); flowQ = S.flowQ = 0; bossAt = 0; { const bv = d.events.find((x) => x.boss); endAt = bv ? bv.t : 150; }
    evs = [];
    for (const e of d.events) for (let i = 0; i < (e.rep || 1); i++) {
      const q = Object.assign({}, e, { t: e.t + i * (e.every || 0) });
      if (e.xs && e.obst) q.obst = [e.obst[0], e.xs[i % e.xs.length]];
      if (e.os) q.o = Object.assign({}, e.o, e.os[i % e.os.length]);
      q.at = (q.obst || q.gate || q.rings || q.fork || q.pick || q.zone) ? q.t - LEAD : q.t; evs.push(q);
      if (q.obst) Objs.need(q.obst[0]);
      if (q.zone) Scene.need(q.zone);
    }
    evs.sort((a, b) => a.at - b.at);
  },
  reset(t0 = 0) { idx = 0; fillT = 0; fillI = 0; curveI = 0; let zn = null; const nx = []; while (idx < evs.length && evs[idx].at < t0 - 0.01) { const e = evs[idx++]; if (e.zone) { if (e.t > t0 && zn) nx.push([e.zone, (e.t - t0) * C.V]); else zn = e.zone; } if (e.speed != null) S.speedTo = e.speed; if (e.ymax != null) S.yMaxTo = e.ymax; if (e.low != null) S.lowBonus = e.low; if (e.foot != null) S.foot = e.foot; } const f0 = evs.find((e) => e.foot != null); if (f0 && f0.at <= 0.01 && t0 < 0.01) S.foot = f0.foot; S.fk = S.foot; if (S.foot) S.speed = S.speedTo = C.FOOT.speed; if (zn) Scene.reset(zn, nx); },

  // 流れ合わせ(8〜10面・ふつうから上): 当たった数が 面の めやす(def.pace)より 多ければ 敵の攻めを ゆるめ、少なければ 強める。運で 難しさが ぶれすぎないように
  flow(dt) {
    const pace = !def || S.diff < 1 ? 0 : S.diff === 2 ? def.paceH || (def.pace ? def.pace + 1 : 0) : def.pace; if (!pace) return;      // paceH = むずかしい だけの めやす
    if (S.phase === 'boss') { if (!bossAt) bossAt = S.time; } else bossAt = 0;
    const p = Math.min(1, S.t / endAt) * 0.65 + (bossAt ? 0.35 * clamp((S.time - bossAt) / 60, 0, 1) : 0);
    const top = S.hp <= 2 ? -1 : S.hp === 3 ? 0 : bossAt ? 0.3 : 0.5;      // ハートが 少ない時は 強めない(つづけて 当たって 負けるのを ふせぐ)。強めるのは ゆるめる側の 半分まで(上手な人が 損をしない)
    flowQ = damp(flowQ, clamp((pace * p - S.hits) / 1.5, -1, top), top <= 0 && flowQ > top ? 4 : 1, dt);
    const q = S.flowQ = flowQ;
    S.K.shoot = K0.shoot * (1 + (q > 0 ? 0.75 : 0.65) * q); S.K.tt = K0.tt * (1 - (q > 0 ? 0.2 : 0.35) * q); S.K.aim = clamp((K0.aim || 0) + (q > 0 ? 0.5 : 1) * q, 0, 1.3); S.K.care = K0.care * (1 + 0.6 * q); S.K.tight = (K0.tight || 0) + 0.5 * q; S.K.oi = (K0.oi || 1) * (1 + 0.75 * q); S.K.hp = K0.hp * (1 + 0.25 * Math.min(0, q));
  },

  update(dt) {
    this.flow(dt);
    while (idx < evs.length && evs[idx].at <= S.t) {
      const e = evs[idx++];
      if (e.route && e.route !== (S.route || 'b')) continue;
      if (e.diff != null && S.diff < e.diff) continue;
      const lead = Math.max(0.5, e.t - S.t);
      if (e.zone) Scene.setZone(e.zone);
      if (e.foot != null && e.foot !== S.foot) { S.foot = e.foot; S.speedTo = e.foot ? C.FOOT.speed : 1; if (hooks.foot) hooks.foot(e.foot); }
      if (e.gate) Ashi.add(e.gate, lead);
      if (e.speed != null) S.speedTo = e.speed;
      if (e.ymax != null) S.yMaxTo = e.ymax;
      if (e.low != null) S.lowBonus = e.low;
      if (e.mist != null) S.mistTo = e.mist; if (e.wind != null) S.wind = e.wind;
      if (e.obst) Objs.addObst(e.obst[0], e.obst[1] || 0, lead, e.o);
      if (e.rings) e.rings.forEach((r, i) => Objs.addRing(r[0], r[1], lead + i * (e.gap || 0.9), e.kind || 'ring', e.r));
      if (e.fork) { const a = Objs.addRing(-4, 5.2, lead, 'a', 2.5), b = Objs.addRing(4, 5.2, lead, 'b', 2.5); if (hooks.fork) hooks.fork(a, b); }
      if (e.pick) Objs.addPick(e.pick, e.x || 0, e.y || 5, -lead * S.v, true);
      if (e.fn) e.fn(W, S);
      if (e.banner && hooks.banner) hooks.banner(e.banner, e.sub || '');
      if (e.tip && hooks.tip) hooks.tip(e.tip, e.glow);
      if (e.check && hooks.check) hooks.check(e.t);
      if (e.mid && hooks.mid) hooks.mid(e.mid);
      if (e.boss && hooks.boss) hooks.boss(e.boss);
    }
    tsunagi(dt);
    // 道のカーブ・坂(表の curve を なめらかに つなぐ)
    const cv = def.curve; let cx = 0, cy = 0;
    if (cv && cv.length && !S.flat) {
      while (curveI < cv.length - 2 && cv[curveI + 1][0] <= S.t) curveI++;
      const a = cv[curveI], b = cv[Math.min(cv.length - 1, curveI + 1)], k = b[0] > a[0] ? clamp((S.t - a[0]) / (b[0] - a[0]), 0, 1) : 0, q = k * k * (3 - 2 * k);
      cx = lerp(a[1], b[1], q); cy = lerp(a[2], b[2], q);
    }
    if (S.phase === 'boss') { cx = Math.sin(S.time * 0.42) * 0.0013; cy = Math.sin(S.time * 0.27) * 0.0003; }      // ボスを追いかける間も 川は曲がりつづける
    bend.value.x = damp(bend.value.x, cx, 1.5, dt); bend.value.y = damp(bend.value.y, cy, 1.5, dt);
    S.mist = damp(S.mist, S.mistTo, 1.1, dt);
    S.yMax = damp(S.yMax, S.yMaxTo || C.Y1, 2, dt);
  },
  // 武器の めやす Lv: 中ボスの前で 3、ボスの前で 5(面の表の lv: [2・3・4・5 になる所] で 変えられる。中ボスまで = 0〜1、そのあと = 1〜2)
  wantLv(t = S.t, d = def) {
    if (!d) return C.WEAPON_MAX;
    const at = (k) => { const e = d.events.find((x) => x[k]); return e ? e.t : null; }, b = at('boss') || d.length, m = at('mid') || b / 2, u = t <= m ? t / m : 1 + (t - m) / Math.max(1, b - m);
    let n = 1; for (const q of d.lv || C.LV_AT) if (u >= q) n++; return n;
  },
  // 面の進みぐあい(0〜1)
  progress() { return def ? clamp(S.t / def.length, 0, 1) : 0; },
};
