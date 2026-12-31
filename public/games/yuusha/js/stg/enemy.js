// 敵と 敵の弾(シューティング版)。形は 走る版の魔物(js/enemies.js の TYPES)を使い、動きは 空を飛ぶ用に ここで決める。
//   敵を足すときは DEFS に1つ(形の元・大きさ・体力・点)、動きを足すときは BEH に1つ書く。面の表(stages/stNN.js)からは
//   Enemies.spawn('名前', { beh: '動き', x, y, z, … }) で出す。
import * as THREE from '../../vendor/three/build/three.module.js';
import { Batch } from '../engine.js';
import { Enemies as RunEnemies } from '../enemies.js';
import { C } from './cfg.js';
import { S, bendy, lam, View } from './core.js';
import { Fx, rgb, WHITE } from './fx.js';
import { Sfx } from '../sfx.js';
import { P, merge, box, sph, cyl, cone, ico } from '../geo.js';
import { rnd, clamp, damp, smooth } from '../util.js';
import { URA } from './ura.js';
import { URA2 } from './ura2.js';
const URA_YOKO = 3.6;      // うらの「両わきの弾」が 隊から はなれる 広さ(せまくすると 本当に むずかしく なる)

// ---- その面だけの まもの(顔は +z = こちら側。1 = だいたい 体の半分)
const half = (r, a = 9, b = 5) => new THREE.SphereGeometry(r, a, b, 0, Math.PI * 2, 0, Math.PI / 2);
const W0 = '#ffffff', K0 = '#241a30';
const face = (x, y, z, s = 1, w = W0, k = K0) => [-1, 1].flatMap((q) => [P(sph(0.13 * s, 6, 5), w, { p: [q * x, y, z], shade: 1 }), P(sph(0.075 * s, 5, 4), k, { p: [q * x, y, z + 0.085 * s], shade: 1 })]);
const both = (fn) => [-1, 1].flatMap(fn);
const GEO = {
  // わたげ: 白い ふわふわ + くき + 小さな たね
  watage: () => merge([P(ico(0.52, 1), '#ffffff', { p: [0, 0.25, 0], shade: 0.86 }), ...Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283; return P(cone(0.09, 0.34, 4), '#fff6d8', { p: [Math.cos(a) * 0.55, 0.32 + Math.sin(a) * 0.5, 0], r: [0, 0, a - 1.57], shade: 1 }); }), P(cyl(0.05, 0.05, 0.6, 5), '#8ac050', { p: [0, -0.45, 0] }), P(sph(0.17, 6, 5), '#c08a40', { p: [0, -0.8, 0], s: [1, 1.3, 1] }), ...face(0.17, 0.26, 0.45), P(sph(0.07, 5, 4), '#ffb0b8', { p: [-0.32, 0.1, 0.42], shade: 1 }), P(sph(0.07, 5, 4), '#ffb0b8', { p: [0.32, 0.1, 0.42], shade: 1 })]),
  // どんぐり: ぼうしつき
  donguri: () => merge([P(sph(0.56, 10, 7), '#d08a3a', { p: [0, 0, 0], s: [1, 1.12, 1] }), P(cone(0.12, 0.26, 5), '#8a5420', { p: [0, -0.7, 0], r: [Math.PI, 0, 0] }), P(half(0.64, 10, 4), '#7a4a22', { p: [0, 0.14, 0], s: [1, 0.86, 1] }), P(cyl(0.05, 0.08, 0.3, 5), '#5a3418', { p: [0, 0.76, 0], r: [0, 0, 0.3] }), ...face(0.2, -0.04, 0.5, 1.1), ...both((q) => [P(sph(0.13, 6, 4), '#7a4a22', { p: [q * 0.26, -0.6, 0.14] })])]),
  // もぐら: 大きな手・ヘルメット
  mogurin: () => merge([P(sph(0.58, 9, 7), '#7a5a8a', { p: [0, 0, 0], s: [1, 1.1, 0.95] }), P(sph(0.3, 7, 5), '#ffc0c8', { p: [0, -0.02, 0.5], s: [1, 0.7, 0.7], shade: 0.95 }), P(sph(0.12, 6, 5), '#ff6a8a', { p: [0, 0.08, 0.74], shade: 1 }), P(half(0.56, 9, 4), '#ffc83a', { p: [0, 0.22, 0], s: [1, 0.9, 1] }), P(cyl(0.13, 0.13, 0.14, 8), '#fff8c0', { p: [0, 0.52, 0.42], r: [1.2, 0, 0], shade: 1 }), ...face(0.24, 0.18, 0.47, 0.85), ...both((q) => [P(box(0.34, 0.36, 0.16), '#ffb0b0', { p: [q * 0.68, 0.12, 0.3], r: [0, 0, q * -0.3] }), ...[-0.1, 0, 0.1].map((d) => P(cone(0.05, 0.2, 4), '#ffffff', { p: [q * 0.74 + d, 0.38, 0.32], shade: 1 }))])]),
  mound: () => merge([P(half(1, 9, 3), '#6a5a70', { s: [1, 0.55, 1] }), P(ico(0.26, 0), '#8a7890', { p: [0.6, 0.25, 0.5] }), P(ico(0.2, 0), '#9a88a0', { p: [-0.7, 0.2, 0.3] })]),
  // ちょうちん おばけ
  chochin: () => merge([P(sph(0.56, 10, 7), '#ff7a3a', { p: [0, 0, 0], s: [1, 1.15, 1], shade: 0.86 }), ...[-0.32, 0, 0.32].map((y) => P(cyl(0.56 - Math.abs(y) * 0.32, 0.56 - Math.abs(y) * 0.32, 0.05, 10), '#c03a1a', { p: [0, y, 0], s: [1.02, 1, 1.02] })), P(cyl(0.34, 0.34, 0.14, 9), '#3a2a4a', { p: [0, 0.68, 0] }), P(cyl(0.34, 0.34, 0.14, 9), '#3a2a4a', { p: [0, -0.68, 0] }), ...face(0.2, 0.14, 0.52, 1.25), P(box(0.34, 0.06, 0.06), K0, { p: [0, -0.2, 0.56] }), P(box(0.18, 0.34, 0.06), '#ff9ab8', { p: [0.05, -0.38, 0.6], r: [-0.15, 0, 0], shade: 0.9 })]),
  // かざんを しょった かめ
  kazangame: () => merge([P(cone(0.8, 0.95, 9), '#7a4a40', { p: [0, 0.35, -0.12] }), P(cyl(0.26, 0.3, 0.16, 9), '#ffb03a', { p: [0, 0.76, -0.12], shade: 1 }), ...[0, 2.1, 4.2].map((a) => P(box(0.1, 0.6, 0.08), '#ff8a2a', { p: [Math.cos(a) * 0.48, 0.34, Math.sin(a) * 0.48 - 0.12], r: [Math.sin(a) * -0.68, 0, Math.cos(a) * 0.68], shade: 1 })), P(cyl(0.86, 0.8, 0.2, 9), '#c8a070', { p: [0, -0.16, -0.12] }), P(sph(0.34, 8, 6), '#9ac85a', { p: [0, 0.02, 0.86] }), ...face(0.15, 0.12, 1.12, 0.9), ...both((q) => [P(sph(0.2, 6, 4), '#7aa848', { p: [q * 0.62, -0.34, 0.42] }), P(sph(0.2, 6, 4), '#7aa848', { p: [q * 0.62, -0.34, -0.5] })])]),
  // ペンギン(はらばい)
  pengin: () => merge([P(sph(0.52, 9, 7), '#2a4a8a', { p: [0, 0.05, -0.15], s: [1, 0.86, 1.5] }), P(sph(0.44, 8, 6), '#ffffff', { p: [0, -0.08, 0.02], s: [1, 0.86, 1.5], shade: 0.95 }), P(sph(0.4, 9, 7), '#2a4a8a', { p: [0, 0.32, 0.66] }), P(sph(0.31, 8, 6), '#ffffff', { p: [0, 0.27, 0.82], shade: 0.95 }), P(cone(0.13, 0.34, 5), '#ff9a2a', { p: [0, 0.2, 1.2], r: [1.57, 0, 0], shade: 0.95 }), ...face(0.17, 0.42, 1.06, 0.85), ...both((q) => [P(box(0.62, 0.08, 0.34), '#1f3a70', { p: [q * 0.72, 0.1, -0.05], r: [0, q * 0.5, q * 0.35] }), P(box(0.22, 0.06, 0.34), '#ff9a2a', { p: [q * 0.24, 0, -0.98] })]), P(cyl(0.42, 0.42, 0.14, 9), '#ff5a6a', { p: [0, 0.12, 0.42], r: [1.1, 0, 0], shade: 0.95 })]),
  // ふぶきの せい: 氷の つの と 大きな ほっぺ
  fubukin: () => merge([P(sph(0.66, 10, 8), '#8adcff', { p: [0, 0, 0], shade: 0.85 }), P(sph(0.46, 8, 6), '#f0fcff', { p: [0, -0.12, 0.3], s: [1.1, 0.8, 0.9], shade: 0.95 }), ...[-0.7, -0.35, 0, 0.35, 0.7].map((a) => P(cone(0.14, 0.6 - Math.abs(a) * 0.25, 5), '#ffffff', { p: [Math.sin(a) * 0.72, Math.cos(a) * 0.72, 0], r: [0, 0, -a], shade: 0.8 })), ...face(0.24, 0.16, 0.6, 1.15), P(cyl(0.13, 0.13, 0.1, 8), '#2a5a9a', { p: [0, -0.2, 0.74], r: [1.57, 0, 0], shade: 1 }), ...both((q) => [P(ico(0.24, 0), '#5ab8f0', { p: [q * 0.86, -0.1, 0.1] })])]),
  // かみなりの こども + かくれる くも
  kumokko: () => merge([P(sph(0.56, 10, 7), '#ffd83a', { p: [0, 0, 0], shade: 0.88 }), P(half(0.6, 9, 4), '#7a4ad0', { p: [0, 0.1, -0.04], s: [1.02, 0.95, 1] }), P(cone(0.12, 0.36, 5), '#ffffff', { p: [0, 0.76, 0.05], shade: 0.9 }), ...face(0.21, 0.02, 0.5, 1.2), P(box(0.24, 0.1, 0.06), '#c0304a', { p: [0, -0.26, 0.5] }), ...both((q) => [P(sph(0.16, 6, 5), '#ffd83a', { p: [q * 0.64, 0.05, 0.22] })])]),
  kumo: () => merge([[-0.8, -0.05, 0.62], [0.8, -0.05, 0.62], [0, 0.12, 0.82], [-0.4, -0.3, 0.6], [0.42, -0.3, 0.6]].map((q) => P(ico(q[2], 1), '#ffffff', { p: [q[0], q[1], 0], s: [1, 0.8, 0.8], shade: 0.7 }))),
  // くも(8本あし・ぼうし)
  itogumo: () => merge([P(sph(0.56, 9, 7), '#6a3ab0', { p: [0, 0.12, -0.2], s: [1, 0.95, 1] }), P(sph(0.4, 8, 6), '#8a5ad8', { p: [0, -0.12, 0.36] }), P(box(0.7, 0.1, 0.1), '#ffd84a', { p: [0, 0.42, 0.2], r: [0.4, 0, 0], shade: 1 }), P(box(0.54, 0.1, 0.1), '#ffd84a', { p: [0, 0.6, -0.08], shade: 1 }), ...face(0.17, -0.04, 0.68, 1.1), P(sph(0.06, 5, 4), '#ff6a8a', { p: [-0.32, 0.12, 0.6], shade: 1 }), P(sph(0.06, 5, 4), '#ff6a8a', { p: [0.32, 0.12, 0.6], shade: 1 }), ...both((q) => [0, 1, 2, 3].flatMap((i) => { const a = 0.9 - i * 0.55; return [P(box(0.62, 0.09, 0.09), '#4a2880', { p: [q * 0.72, 0.2 + a * 0.32, 0.1 - i * 0.14], r: [0, 0, q * (0.35 + a * 0.6)] }), P(box(0.09, 0.56, 0.09), '#ffd84a', { p: [q * 1.02, 0.12 + a * 0.6 - 0.1, 0.1 - i * 0.14], r: [0, 0, q * 0.25] })]; }))]),
  // 大きな ひとつめ + まぶた
  medaman: () => merge([P(sph(0.72, 12, 9), '#ffffff', { p: [0, 0, 0], shade: 0.86 }), P(sph(0.42, 10, 7), '#3ae8a0', { p: [0, 0, 0.42], s: [1, 1, 0.9], shade: 0.9 }), P(sph(0.25, 8, 6), K0, { p: [0, 0, 0.66], s: [0.7, 1.2, 0.8], shade: 1 }), P(sph(0.09, 6, 5), '#ffffff', { p: [-0.14, 0.18, 0.84], shade: 1 }), ...both((q) => [P(box(0.8, 0.06, 0.42), '#5a3a9a', { p: [q * 1.02, 0.18, -0.2], r: [0, 0, q * 0.4] })])]),
  mabuta: () => merge([P(half(0.8, 12, 6), '#7a4ac8', { shade: 0.8 }), ...[-0.6, -0.2, 0.2, 0.6].map((a) => P(cone(0.07, 0.26, 4), '#ffd84a', { p: [Math.sin(a) * 0.8, 0.02, Math.cos(a) * 0.8], r: [1.9, 0, -a], shade: 1 }))]),
  // しろの 兵: たて兵・ゆみ兵(ふうせん)
  tatehei: () => merge([P(cyl(0.36, 0.46, 0.8, 8), '#5a6aa8', { p: [0, -0.2, 0] }), P(sph(0.36, 9, 7), '#d8e0f4', { p: [0, 0.46, 0], shade: 0.75 }), P(box(0.5, 0.12, 0.2), K0, { p: [0, 0.46, 0.26] }), ...both((q) => [P(sph(0.06, 5, 4), '#ffe04a', { p: [q * 0.12, 0.46, 0.38], shade: 1 }), P(box(0.2, 0.3, 0.26), '#3a4470', { p: [q * 0.2, -0.74, 0.04] })]), P(cone(0.1, 0.5, 5), '#ff4a5a', { p: [0, 0.98, -0.05], shade: 0.9 }), P(cyl(0.04, 0.04, 1.9, 5), '#8a5a30', { p: [0.58, 0.2, 0.1] }), P(cone(0.12, 0.36, 5), '#f4f8ff', { p: [0.58, 1.3, 0.1], shade: 0.9 })]),
  tate: () => merge([P(box(1.16, 1.36, 0.14), '#8aa4d8', { shade: 0.8 }), P(box(1.3, 0.13, 0.18), '#ffd84a', { p: [0, 0.68, 0] }), P(box(1.3, 0.13, 0.18), '#ffd84a', { p: [0, -0.68, 0] }), P(box(0.13, 1.4, 0.18), '#ffd84a', { p: [-0.6, 0, 0] }), P(box(0.13, 1.4, 0.18), '#ffd84a', { p: [0.6, 0, 0] }), P(ico(0.24, 0), '#ff4a5a', { p: [0, 0, 0.12], shade: 1 })]),
  yumihei: () => merge([P(sph(0.62, 10, 8), '#ff5a5a', { p: [0, 0.95, 0], s: [1, 1.1, 1] }), P(box(0.12, 1.3, 1.3), '#fff0c0', { p: [0, 0.95, 0], s: [1, 1, 0.98], shade: 0.9 }), ...both((q) => [P(cyl(0.025, 0.025, 0.6, 4), '#6a4a30', { p: [q * 0.26, 0.12, 0] })]), P(box(0.76, 0.36, 0.5), '#b07a40', { p: [0, -0.42, 0] }), P(sph(0.25, 8, 6), '#d8e0f4', { p: [0, 0, 0.02], shade: 0.8 }), P(box(0.36, 0.09, 0.16), K0, { p: [0, 0, 0.18] }), ...both((q) => [P(sph(0.05, 5, 4), '#ffe04a', { p: [q * 0.09, 0, 0.27], shade: 1 })]), P(new THREE.TorusGeometry(0.4, 0.045, 4, 9, Math.PI), '#8a5a20', { p: [0, -0.2, 0.44], shade: 1 }), P(box(0.8, 0.03, 0.03), '#ffffff', { p: [0, -0.2, 0.44], shade: 1 })]),
  // まおうの かげ: フード・赤い目・ゆれる すそ
  kagebo: () => merge([P(cone(0.62, 1.5, 9), '#3a1a5a', { p: [0, 0.05, 0], shade: 0.5 }), P(sph(0.42, 9, 7), '#4a2470', { p: [0, 0.6, 0] }), P(sph(0.31, 8, 6), '#0e0618', { p: [0, 0.56, 0.18], shade: 1 }), ...both((q) => [P(cone(0.1, 0.44, 5), '#4a2470', { p: [q * 0.32, 1.0, -0.04], r: [0, 0, q * -0.45] }), P(box(0.17, 0.08, 0.06), '#ff3a5a', { p: [q * 0.13, 0.6, 0.47], r: [0, 0, q * 0.35], shade: 1 }), P(cone(0.12, 0.56, 5), '#4a2470', { p: [q * 0.6, 0.12, 0.16], r: [0, 0, q * 1.9] })])]),
  // 火の玉を まわす まほうつかい
  himawashi: () => merge([P(cone(0.52, 1.2, 9), '#c0304a', { p: [0, -0.2, 0] }), P(cyl(0.54, 0.54, 0.08, 9), '#ffd24a', { p: [0, -0.74, 0] }), P(sph(0.32, 9, 7), '#ffe0c0', { p: [0, 0.44, 0.02] }), ...face(0.13, 0.46, 0.29, 0.8), P(cyl(0.52, 0.52, 0.06, 10), '#7a1a3a', { p: [0, 0.66, 0] }), P(cone(0.33, 0.8, 8), '#7a1a3a', { p: [0, 1.06, -0.06], r: [-0.22, 0, 0] }), P(cyl(0.35, 0.35, 0.09, 8), '#ffd24a', { p: [0, 0.74, 0], shade: 1 }), ...both((q) => [P(box(0.5, 0.17, 0.2), '#c0304a', { p: [q * 0.5, 0.18, 0.1], r: [0, 0, q * 0.7] }), P(sph(0.11, 6, 5), '#ffe0c0', { p: [q * 0.72, 0.36, 0.12] })])]),
  tama: () => merge([P(ico(0.3, 0), '#2a060c', { shade: 1 }), ...[[0, 0, 0], [0, 0, Math.PI], [0, 0, 1.571], [0, 0, -1.571], [1.571, 0, 0], [-1.571, 0, 0]].map((r) => P(cone(0.2, 0.62, 5), '#ff8a1a', { p: [r[2] ? -Math.sin(r[2]) * 0.36 : 0, r[0] ? 0 : Math.cos(r[2]) * 0.36, r[0] ? Math.sin(r[0]) * 0.36 : 0], r, shade: 1 }))]),      // なげる前の ひのたまも とげとげ(敵の こうげきの 形)
};

// src = 走る版の魔物の名前(形を借りる) / s 大きさ / r 当たりの半径 / off 形の原点から 体のまん中までの高さ
//   rim ふちの色(明るく。遠くからでも どこにいるか分かるように) / eye 光る目の場所(形の中の [x, y, z])
//   hard = よろい(自動の弾が ほとんど効かない。ロックオンで) / shield = たて(正面の弾を はじく。ロックオンの光は 回りこむ)
//   geo = ここで作る形(src の代わり) / sub = べつに動く部品 { geo, max, n 1体に いくつ, pose(e, i, t) → [x,y,z, sx,sy,sz, ry,rx,rz, 明るさ] か null } / desc 図かんの ひとこと
//   mm = つけられる印の数(かたい敵は 2つ)。高さ: 地面 = purun, iwakoro, yoroi / 中空 = basaky / 上空 = hanetori
export const DEFS = {
  purun: { src: 'purun', name: 'プルン', s: 3.8, r: 2.0, off: 0.44, hp: 60, score: 100, col: '#ffa08a', rim: '#fff4c0', max: 64 },
  basaky: { src: 'basaky', name: 'バサリン', s: 4.4, r: 2.0, off: 0, hp: 55, score: 120, col: '#b08aff', rim: '#f4d0ff', max: 44, flap: 12, eye: [0.14, 0.06, 0.34] },
  hanetori: { src: 'hanetori', name: 'ハネトリ', s: 4.2, r: 2.1, off: 0, hp: 120, score: 220, col: '#ffc04a', rim: '#fff4a8', max: 16, flap: 9, fan: 3, eye: [0.12, 0.32, 0.68] },
  iwakoro: { src: 'iwakoro', name: 'イワコロ', s: 3.3, r: 2.9, off: 0, hp: 180, score: 500, col: '#d8d0c0', rim: '#ffffff', max: 8, hard: true, mm: 2 },
  yoroi: { src: 'yoroimushi', name: 'ヨロイムシ', s: 3.4, r: 2.2, off: 0.5, hp: 90, score: 400, col: '#8ab0d8', rim: '#a8e0ff', max: 44, shield: true, eye: [0.22, 0, 0.84] },
  // 2面から: キノコン(地面に生えて ほうしを 3つ) / 3面から: コヅチ(とびかかる)/ 4面から: ユウレイ(すーっと消える)/ 5面から: マドウシ(遠くから 大きな玉。くるりんでは はじけない)
  kinokon: { src: 'kinokon', name: 'キノコン', s: 3.6, r: 2.2, off: 0.5, hp: 70, score: 180, col: '#ff8ac8', rim: '#ffe0f4', max: 44, fan: 3 },
  kozuchi: { src: 'kozuchi', name: 'コヅチ', s: 3.6, r: 2.0, off: 0.6, hp: 70, score: 200, col: '#a8e060', rim: '#ecffc0', max: 44 },
  yurei: { src: 'yurei', name: 'ユウレイ', s: 3.8, r: 2.1, off: 0.4, hp: 65, score: 180, col: '#d8e4ff', rim: '#bff4ff', max: 44 },
  madoushi: { src: 'madoushi', name: 'マドウシ', s: 3.2, r: 2.2, off: 0.95, hp: 150, score: 450, col: '#c08aff', rim: '#ffd0ff', max: 10, mm: 2 },
  // ---- その面だけの まもの(1〜10面)。動きは BEH の「その面だけ」
  watage: { geo: GEO.watage, name: 'ポワタ', desc: 'ゆらゆら おちてくる わたげ。みおろして ねらおう', s: 2.9, r: 1.9, off: 0, hp: 50, score: 180, col: '#fff0c0', rim: '#ffb84a', max: 12 },
  donguri: { geo: GEO.donguri, name: 'ドングリン', desc: 'たかく はずんで くる。おちた ところを ねらおう', s: 2.9, r: 1.9, off: 0, hp: 60, score: 200, col: '#e8a04a', rim: '#fff0a0', max: 12 },
  mogurin: { geo: GEO.mogurin, name: 'モグリン', desc: 'つちの なかを おいかけてくる。でてきたら よけよう', s: 2.9, r: 1.9, off: 0, hp: 60, score: 240, col: '#c8a0ff', rim: '#ffe08a', max: 44, sub: { geo: GEO.mound, max: 8, pose: (e) => (e.st < 2 ? [e.x, 0, e.z, 2.3, 2.0 + Math.sin(e.t * 26) * 0.25, 2.3] : null) } },
  chochin: { geo: GEO.chochin, name: 'チョウチンバケ', desc: 'ひかった ときに いっせいに うってくる', s: 3.1, r: 2.0, off: 0, hp: 65, score: 220, col: '#ffa04a', rim: '#ffe0a0', max: 10 },
  kazangame: { geo: GEO.kazangame, name: 'カザンガメ', desc: 'せなかから ひのたまを うちあげる', s: 2.7, r: 2.2, off: 0, hp: 130, score: 420, col: '#ff9a4a', rim: '#ffe07a', max: 8, mm: 2 },
  pengin: { geo: GEO.pengin, name: 'ペンスベリ', desc: 'ねらいを さだめて いっきに すべってくる', s: 2.7, r: 1.9, off: 0, hp: 60, score: 240, col: '#8ad8ff', rim: '#ffd0a0', max: 44 },
  fubukin: { geo: GEO.fubukin, name: 'フブキン', desc: 'いきを すったら ふぶきが くる。うえか したへ', s: 3.0, r: 2.2, off: 0, hp: 130, score: 420, col: '#a8ecff', rim: '#ffffff', max: 6, mm: 2 },
  kumokko: { geo: GEO.kumokko, name: 'ゴロピカ', desc: 'くもに かくれて かみなりを おとす', s: 2.6, r: 1.9, off: 0, hp: 65, score: 260, col: '#ffe04a', rim: '#5a2a9a', max: 44, sub: { geo: GEO.kumo, max: 8, pose: (e) => [e.x, e.cy || e.y, e.z + 1.2, 2.3, 2.0, 1.6, 0, 0, 0, 0.72 + 0.28 * Math.min(1, (e.up || 0) * 1.4)] } },
  itogumo: { geo: GEO.itogumo, name: 'ツリグモン', desc: 'いとで すーっと おりてきて いとの たまを とばす', s: 2.6, r: 1.9, off: 0, hp: 65, score: 260, col: '#c8a0ff', rim: '#fff08a', max: 8 },
  medaman: { geo: GEO.medaman, name: 'ギョロメン', desc: 'めを ひらくと ひかりで ねらってくる。うごきつづけよう', s: 2.7, r: 2.0, off: 0, hp: 65, score: 280, col: '#8affc8', rim: '#c8ffe8', max: 44, sub: { geo: GEO.mabuta, max: 8, pose: (e) => [e.x, e.y, e.z, 2.7, 2.7, 2.7, e.ry, 1.57 - 1.95 * (e.up || 0), 0] } },
  tatehei: { geo: GEO.tatehei, name: 'タテヘイ', desc: 'たてを さげて やりを なげる。その ときが チャンス', s: 2.8, r: 2.1, off: -0.1, hp: 100, score: 360, col: '#b8c8ff', rim: '#ffe08a', max: 10, sub: { geo: GEO.tate, max: 10, pose: (e) => { const u = e.up || 0; return [e.x - 1.5 * u, e.y - 0.2 - 1.3 * u, e.z + 1.9 - 0.6 * u, 2.7, 2.7, 2.7, 0, -1.1 * u, 0, e.tink > 0 ? 1.6 : 1]; } } },
  yumihei: { geo: GEO.yumihei, name: 'ユミヘイ', desc: 'あかい せんで ねらって はやい やを いる', s: 2.7, r: 2.1, off: 0.35, hp: 65, score: 300, col: '#ff9a8a', rim: '#fff0c0', max: 8 },
  kagebo: { geo: GEO.kagebo, name: 'カゲボウ', desc: 'まおうの かげ。きみの うごきを まねする', s: 2.9, r: 2.0, off: 0.2, hp: 75, score: 340, col: '#ff7ab8', rim: '#ff8ad0', max: 44 },
  himawashi: { geo: GEO.himawashi, name: 'ヒマワシ', desc: 'ひのたまを くるくる まわして なげてくる', s: 2.7, r: 2.2, off: 0.1, hp: 140, score: 480, col: '#ffa04a', rim: '#ffe08a', max: 6, mm: 2, sub: { geo: GEO.tama, max: 18, n: 3, pose: (e, i) => { if (i >= e.balls) return null; const a = e.t * 3 + i * 2.094; return [e.x + Math.cos(a) * 3.1, e.y + Math.sin(a) * 2.2, e.z + 0.8, 1.9, 1.9, 1.9, a, 0, 0, 1.2]; } } },
};
// うらステージの まもの: おもての 強さ・動きの まま、形と 名前だけ うらの物に
const URA_ALL = Object.assign({}, URA, URA2);
for (const k in URA_ALL) { const u = URA_ALL[k]; DEFS['u_' + k] = Object.assign({}, DEFS[k], { ura: 1, omote: k, eye: null, wakare: k === 'purun' }, u, { sub: u.subGeo ? Object.assign({}, DEFS[k].sub, { geo: u.subGeo }) : null }); }

const ease = (k) => 1 - (1 - k) * (1 - k);
// ---- 動き(e.t = 生まれてからの秒)。x0,y0 = 出た時の場所
export const BEH = {
  // 奥から まっすぐ来て 通りすぎる(ゆらゆら)
  come(e, dt) { e.z += (e.vz || 34) * dt; if (e.sh && !e.shot && e.z > -78 && S.diff >= 1) { e.shot = true; EB.aim(e); } e.x = e.x0 + (e.ax || 0) * Math.sin(e.t * (e.fx || 1.5) + e.ph); e.y = e.y0 + (e.ay || 0) * Math.sin(e.t * (e.fy || 2) + e.ph * 1.3); },
  // 奥から来て zh で とどまり、撃って、つっこんで来る
  hover(e, dt) {
    if (e.st === 0) { const k = Math.min(1, e.t / 1.3); e.z = e.z0 + (e.zh - e.z0) * ease(k); if (k >= 1) { e.st = 1; e.ht = e.T || 5; e.sc = rnd(0.6, 1.4); } }
    else if (e.st === 1) { e.ht -= dt; e.sc -= dt; if (e.sc <= 0 && e.shoot !== false) { e.sc = (e.si || 2.4) / (S.D.shoot * S.K.shoot); EB.aim(e); } if (e.ht <= 0) e.st = 2; }
    else { e.vz2 = (e.vz2 || 6) + 50 * dt; e.z += e.vz2 * dt; if (e.z < -6) { e.x0 += clamp(S.px - e.x, -4 * dt, 4 * dt); e.y0 += clamp(S.py - e.y, -3 * dt, 3 * dt); } }      // つっこむ時は 隊の方へ 寄ってくる
    e.x = e.x0 + (e.ax == null ? 1.2 : e.ax) * Math.sin(e.t * 1.3 + e.ph); e.y = e.y0 + (e.ay == null ? 0.7 : e.ay) * Math.sin(e.t * 1.9 + e.ph * 1.3);
  },
  // 横から入ってきて、同じ奥行きのまま 画面を横切る
  side(e, dt) {
    const T = e.T || 5; e.x = -e.dir * 24 + e.dir * 48 * (e.t / T); e.y = e.y0 + Math.sin(e.t * 2.2 + e.ph) * 0.9; e.z = e.zh + Math.sin(e.t * 0.8) * 3; e.ry = e.dir * 1.1;
    e.sc = (e.sc == null ? rnd(1.2, 2) : e.sc) - dt;
    if (e.sc <= 0 && Math.abs(e.x) < 10) { e.sc = (e.si || 1.6) / (S.D.shoot * S.K.shoot); EB.aim(e); }
    if (e.t > T) e.gone = true;
  },
  // 後ろから追いこして 前へ出て、ふりむいて撃つ
  behind(e, dt) {
    if (e.st === 0) { const k = Math.min(1, e.t / 1.4), q = ease(k); e.z = 16 + (e.zh - 16) * q; e.x = e.x0 * (1.9 - 0.9 * q); e.y = e.y0 + 4 * (1 - q); e.ry = Math.PI * (1 - smooth((k - 0.7) / 0.3)); if (k >= 1) { e.st = 1; e.ht = e.T || 4.5; e.sc = rnd(0.5, 1.2); e.tb = e.t; } return; }
    const tt = e.t - e.tb;
    if (e.st === 1) { e.ht -= dt; e.sc -= dt; if (e.sc <= 0) { e.sc = (e.si || 2.2) / (S.D.shoot * S.K.shoot); EB.aim(e); } if (e.ht <= 0) e.st = 2; }
    else { e.vz2 = (e.vz2 || 6) + 50 * dt; e.z += e.vz2 * dt; }
    e.x = e.x0 + 1.0 * Math.sin(tt * 1.4 + e.ph) ; e.y = e.y0 + 0.6 * Math.sin(tt * 2 + e.ph);
  },
  // 地面を はねながら来る(近づくほど 高くとぶ)
  hop(e, dt) {
    e.z += (S.v * 0.55 + 10) * dt; e.x += clamp(S.px - e.x, -1.6 * dt, 1.6 * dt);
    const hh = 1.4 + (e.jump || 4.5) * smooth((e.z + 75) / 50), q = Math.abs(Math.sin(e.t * 2.6 + e.ph));
    e.y = e.r * 0.8 + q * hh; e.sq = q;
  },
  // 地面から にょきっと生えて、1発撃つ
  sprout(e, dt) {
    e.z += S.v * dt; const g = smooth((e.z + 105) / 14); e.grow = g; e.y = -1.6 + g * (1.6 + e.r * 0.8) + (g >= 1 ? Math.abs(Math.sin(e.t * 5)) * 0.4 : 0);
    if (g > 0 && g < 1 && Math.random() < dt * 20) Fx.spark(e.x + rnd(-1, 1), 0.3, e.z, '#b08a58', 0.5, 0.4, rnd(-2, 2), rnd(3, 6), 0);
    if (!e.shot && e.z > -70 && e.z < -30) { e.shot = true; EB.aim(e); }
  },
  // 走る場面の 大ぐん: 足なみを そろえて おしよせる。近づくと 少し こちらへ よる
  march(e, dt) { e.z += (S.v + e.vz) * dt; if (e.z > -34) e.x += clamp(S.px - e.x, -0.9 * dt, 0.9 * dt); const q = Math.abs(Math.sin(e.t * 6.5 + e.ph)); e.y = e.r * 0.82 + q * (e.oo ? 0.9 : 0.5); e.sq = q; e.rz = Math.sin(e.t * 6.5 + e.ph) * 0.09; },
  // 地面を 転がってくる(かたい)
  roll(e, dt) { e.z += (S.v * 0.5 + 16) * dt; e.x += clamp(S.px - e.x, -1.4 * dt, 1.4 * dt); e.y = e.r; e.rx = (e.rx || 0) + dt * 6; },
  // むれ: みんなで うねりながら来る(1つずつは弱い。ロックオンで まとめて倒すと 気持ちいい)
  flock(e, dt) { e.z += (e.vz || 26) * dt; const w = e.t * 1.1 + (e.gph || 0); e.x = e.x0 + Math.sin(w) * (e.gx || 3) + Math.sin(e.t * 3 + e.ph) * 0.5; e.y = clamp(e.y0 + Math.sin(w * 1.3) * (e.gy || 1.6) + Math.cos(e.t * 3.4 + e.ph) * 0.4, 1.2, 10.5); },
  // 地面を はってくる(たてを 前に かまえている)。近づくと 1発 撃つ
  crawl(e, dt) {
    e.z += (S.v * 0.42 + 7) * dt; e.x += clamp(S.px - e.x, -1.0 * dt, 1.0 * dt); e.y = e.r * 0.72 + Math.abs(Math.sin(e.t * 9 + e.ph)) * 0.18;
    if (!e.shot && e.z > -62 && e.z < -34) { e.shot = true; EB.aim(e); }
  },
  // 天井に ぶら下がって待ち、近づくと まい下りて つっこんで来る(上から来る敵)
  drop(e, dt) {
    const a = smooth((e.z + 62) / 34); e.z += (e.z < -62 ? S.v : S.v * 0.75 + 6) * dt;
    if (a <= 0) { e.rx = Math.PI; e.y = e.y0; e.tx = S.px; e.ty = S.py; } else { e.rx = Math.PI * (1 - Math.min(1, a * 3)); if (e.z < -30) { e.tx = S.px + (e.ox || 0); e.ty = S.py; } e.x = e.x0 + (e.tx - e.x0) * a; e.y = e.y0 + (e.ty - e.y0) * a; }
  },
  // 走ってきて、とびかかる(高く とぶ。赤い輪の所に来る)
  leap(e, dt) {
    if (e.st === 0) { e.z += (S.v * 0.5 + 12) * dt; e.x += clamp(S.px - e.x, -2.4 * dt, 2.4 * dt); e.y = e.r * 0.8 + Math.abs(Math.sin(e.t * 11)) * 0.4; if (e.z > -42) { e.st = 1; e.jt = 0; e.ax0 = e.x; e.az0 = e.z; e.tx = S.px; e.ty = S.py; Fx.wave(e.x, e.z, 1, 6, 0.4, '#e8ffb0'); } }
    else { e.jt += dt; const k = e.jt / 1.15; if (k < 0.45) { e.tx = S.px; e.ty = S.py; } e.x = e.ax0 + (e.tx - e.ax0) * Math.min(1, k); e.z = e.az0 * (1 - k); e.y = e.r * 0.8 + (e.ty - e.r * 0.8) * k + Math.sin(Math.min(1, k) * Math.PI) * 4.5; e.rx = -0.5 + k * 1.2; }
  },
  // ふわふわ来て、消えたり 見えたり する(消えている間は 当たらない・印もつかない)
  ghost(e, dt) {
    e.z += (e.vz || 22) * dt; e.x = e.x0 + Math.sin(e.t * 0.9 + e.ph) * (e.ax == null ? 2.6 : e.ax); e.y = e.y0 + Math.sin(e.t * 1.6 + e.ph) * 0.9;
    const c = (e.t + e.ph) % 3.4, on = c < 2.2 || e.z > -26; e.vis = clamp((e.vis == null ? 1 : e.vis) + (on ? 3 : -3) * dt, 0.12, 1); e.noShot = e.vis < 0.5; e.lockable = !e.noShot;
    if (!e.shot && e.vis > 0.9 && e.z > -76 && e.z < -34 && e.sh) { e.shot = true; EB.aim(e); }
  },
  // おばけの行列: 手をつないだように 1れつで くねくね来て、よこぎっては もどる
  parade(e, dt) { e.lead = (e.lead || 0); const u = e.t - e.i * 0.32; e.z = (e.zf || -150) + u * (e.vz || 17); const k = smooth((e.z + 135) / 40); e.x = Math.sin(u * 1.25 + (e.gph || 0)) * 6.2 * k + e.x0 * (1 - k); e.y = e.y0 + Math.sin(u * 2.1) * 1.6; e.ry = Math.cos(u * 1.25 + (e.gph || 0)) * 0.7; if (!e.shot && e.sh && e.z > -80) { e.shot = true; EB.aim(e); } },
  // うずまき: 輪になって まわりながら来る(まん中は あいている)
  spiral(e, dt) { e.z += (e.vz || 26) * dt; const a = e.a0 + e.t * (e.w || 1.5), r = 4.6 - 1.2 * smooth((e.z + 60) / 50); e.x = (e.x0 || 0) + Math.cos(a) * r; e.y = clamp(e.y0 + Math.sin(a) * r * 0.78, 1.2, 10.5); if (e.sh && !e.shot && e.z > -78) { e.shot = true; EB.aim(e); } },
  // 川(溶岩)から とび出して、弓なりに とんで もどる
  popup(e, dt) {
    e.z += S.v * 0.7 * dt; const w = e.z + 92 + e.i * 7; if (w < 0) { e.y = -4; e.noShot = true; e.lockable = false; return; }
    e.noShot = false; e.lockable = true; e.pt = (e.pt || 0) + dt; const k = e.pt / 1.5, q = k - Math.floor(k); e.y = 0.6 + Math.sin(q * Math.PI) * (e.jump || 8); e.x = e.x0 + (e.ax || 0) * Math.sin(k * 1.57);
    if (e.pq == null || Math.floor(k) !== e.pq) { e.pq = Math.floor(k); if (!S.sky) Fx.wave(e.x, e.z, 1, 7, 0.5, '#ffd070'); for (let i = 0; i < 6; i++) Fx.spark(e.x + rnd(-1.5, 1.5), S.sky ? -1.5 : 0.5, e.z, S.sky ? '#ffffff' : '#ffc04a', 1.4, 0.5, rnd(-4, 4), rnd(6, 13), 0); }
  },
  // 氷の上を すべる(はしで はねかえる)。はねかえる時 1発
  skate(e, dt) { e.z += (S.v * 0.45 + 9) * dt; e.x += e.vx * dt; e.ry = e.vx > 0 ? -0.6 : 0.6; e.rx = -0.15; if (Math.abs(e.x) > 7.2) { e.x = Math.sign(e.x) * 7.2; e.vx *= -1; if (e.sh && e.z > -80 && e.z < -26) EB.aim(e); } e.y = e.r * 0.8; if (Math.random() < dt * 22) Fx.spark(e.x - e.vx * 0.12, 0.3, e.z, '#dff6ff', 0.9, 0.35, -e.vx * 0.3, rnd(1, 4), 0); },
  // ボスのまわりを 回る(ボスの たて。ロックオンで まとめて はがす)
  orbit(e, dt) { const b = e.boss; if (!b || b.state === 'dying' || b.state === 'flee') { e.beh = 'come'; e.vz = 30; e.x0 = e.x; e.y0 = e.y; return; } e.a0 += dt * 1.7; const r = (e.rr || 6); e.x += (b.x + Math.cos(e.a0) * r - e.x) * Math.min(1, dt * 5); e.y += (clamp(b.y + b.def.cy + Math.sin(e.a0) * r * 0.62, 1.2, 12) - e.y) * Math.min(1, dt * 5); e.z += (b.z + b.def.r + 1.5 - e.z) * Math.min(1, dt * 5); },
  // ボスが呼ぶ子分: あわに入って ゆっくり来る
  bubble(e, dt) { e.z += (e.vz || 9) * dt; e.x = e.x0 + Math.sin(e.t * 1.2 + e.ph) * 0.8; e.y = e.y0 + Math.sin(e.t * 1.7 + e.ph) * 0.6; },
  // ---- その面だけの まもの
  // わたげ: 空から ふりこのように ゆれて おりてくる
  sway(e, dt) { e.z += (e.vz || 21) * dt; const a = Math.sin(e.t * 1.7 + e.ph); e.x = e.x0 + a * 2.8; e.y = Math.max(2.4, e.y0 - e.t * 1.25) + (1 - Math.cos(a * 1.3)) * 1.6; e.rz = Math.cos(e.t * 1.7 + e.ph) * 0.42; if (e.sh && !e.shot && e.z > -66) { e.shot = true; EB.aim(e); } },
  // どんぐり: 大きく はずむ(おちると 輪が ひろがる)
  bound(e, dt) { e.z += (S.v * 0.5 + 7) * dt; const k = e.t / 1.15 + (e.kp || 0), q = k - Math.floor(k); e.y = e.r * 0.75 + Math.sin(q * Math.PI) * (e.jump || 7.4); e.x += clamp(S.px - e.x, -1.3 * dt, 1.3 * dt); e.rx = q * 6.283; if (e.pq != null && Math.floor(k) !== e.pq && !S.sky) { Fx.wave(e.x, e.z, 1, 6, 0.4, '#ffe08a'); } e.pq = Math.floor(k); if (e.sh && !e.shot && e.z > -60 && q > 0.45) { e.shot = true; EB.aim(e); } },
  // もぐら: 土の中を おいかけ、止まって(赤い丸)から とび出す
  dig(e, dt) {
    if (e.st === 0) { e.z += 40 * dt; e.x += clamp(S.px + (e.ox || 0) - e.x, -3.4 * dt, 3.4 * dt); e.y = -2.6; e.noShot = true; e.lockable = false; e.hide = true; if (Math.random() < dt * 26) Fx.spark(e.x + rnd(-1.6, 1.6), 0.5, e.z, '#b89ac8', 0.9, 0.4, rnd(-3, 3), rnd(3, 8), 14); if (e.z > -38) { e.st = 1; e.jt = 0; } }
    else if (e.st === 1) { e.jt += dt; Fx.warnDisc(e.x, e.z, 2.4, RED, 0.8); e.hide = false; e.noShot = false; e.lockable = true; e.y = -1.2 + Math.min(1, e.jt * 3) * 1.6 + Math.sin(e.jt * 30) * 0.1; if (e.jt > 0.8) { e.st = 2; e.jt = 0; e.ax0 = e.x; e.az0 = e.z; e.ay0 = e.y; e.tx = S.px; e.ty = S.py; Fx.wave(e.x, e.z, 1, 7, 0.4, '#e8d0ff'); } }
    else { e.jt += dt; const k = e.jt / 1.1; if (k < 0.4) { e.tx = S.px; e.ty = S.py; } e.x = e.ax0 + (e.tx - e.ax0) * Math.min(1, k); e.z = e.az0 * (1 - k); e.y = e.ay0 + (e.ty - e.ay0) * k + Math.sin(Math.min(1, k) * Math.PI) * 4.6; e.rx = k * 6.283; }
  },
  // ちょうちん: 上から ぶら下がって ゆれる。いっせいに 光って うつ
  lamp(e, dt) {
    if (e.t < 1.3) e.z = e.z0 + (e.zh - e.z0) * ease(e.t / 1.3); else if (e.t > (e.T || 7)) { e.vz2 = (e.vz2 || 5) + 45 * dt; e.z += e.vz2 * dt; }
    const a = Math.sin(e.t * 1.5 + e.ph) * 0.75, L = 14 - e.y0; e.x = e.x0 + Math.sin(a) * L * 0.62; e.y = 14 - Math.cos(a) * L; e.rz = a * 0.6;
    const c = e.t % (2.6 / Math.max(0.6, S.K.shoot * 0.7)); e.lit = c < 0.7 ? 1 : 0; if (e.lit && !e.was && e.t > 1.3 && e.i % 2 === (Math.floor(e.t / 2) % 2)) EB.aim(e); e.was = e.lit;
    Fx.l(e.x, e.y + 2, e.x0, 16, e.z, 0.14, [0.75, 0.65, 0.9], 0.8); if (e.lit) Fx.g(e.x, e.y, e.z + 2, 7, [1, 0.7, 0.3], 0.8);
  },
  // かざんの かめ: のそのそ来て、火の玉を 高く うちあげる(弓なり)
  lob(e, dt) {
    e.z += (e.z < -56 ? S.v * 0.6 + 12 : S.v * 0.16 + 3) * dt; e.y = e.r * 0.62 + Math.abs(Math.sin(e.t * 5 + e.ph)) * 0.15; e.rz = Math.sin(e.t * 5 + e.ph) * 0.05;
    e.sc = (e.sc == null ? rnd(0.3, 1) : e.sc) - dt; if (e.sc <= 0 && e.z > -90 && e.z < -18) { e.sc = 2.7 / Math.max(0.7, S.D.shoot * S.K.shoot * 0.4); EB.fire(e.x, e.y + 3, e.z, clamp(S.px + rnd(-0.6, 0.6), -C.X, C.X), S.py, 1.75, { r: 1.05, c: BC.fire, small: false, fire: true, g: 15 }); Fx.g(e.x, e.y + 3, e.z, 7, BC.fire, 1); Sfx.play('fire'); }
  },
  // ペンギン: 左右に すべって来て、とまって ねらう(赤い わく)→ まっすぐ いっきに
  slide(e, dt) {
    e.y = e.r * 0.72;
    if (e.st === 0) { e.z += 52 * dt; e.x = e.x0 + Math.sin(e.t * 3 + e.ph) * 3; e.ry = Math.cos(e.t * 3 + e.ph) * 0.7; if (e.z > -44 - (e.i || 0) * 3) { e.st = 1; e.jt = 0; } }
    else if (e.st === 1) { e.jt += dt; e.ry = damp(e.ry, 0, 8, dt); const T = 0.95 + (e.i || 0) * 0.42; if (e.jt < T - 0.4) e.x += clamp(S.px - e.x, -9 * dt, 9 * dt); e.rz = Math.sin(e.jt * 44) * 0.06; EB.box(e.x - 1.75, 0.2, e.x + 1.75, 3.5, clamp(e.jt / T, 0.25, 1)); if (e.jt > T) { e.st = 2; Sfx.play('whoosh'); } }
    else { e.vz2 = Math.min(95, (e.vz2 || 30) + 190 * dt); e.z += e.vz2 * dt; if (Math.random() < dt * 50) Fx.spark(e.x + rnd(-1, 1), 0.5, e.z - 2, '#dff6ff', 1.3, 0.35, rnd(-3, 3), rnd(2, 6), -10); EB.box(e.x - 1.75, 0.2, e.x + 1.75, 3.5, 1); }
  },
  // ふぶき: いきを すって(ふくらむ)、横に なぎはらう
  breathe(e, dt) {
    if (e.t < 1.4) e.z = e.z0 + (e.zh - e.z0) * ease(e.t / 1.4); else if (e.t > (e.T || 9)) { e.vz2 = (e.vz2 || 5) + 45 * dt; e.z += e.vz2 * dt; }
    e.x = e.x0 + Math.sin(e.t * 0.9 + e.ph) * 1.4; e.y = e.y0 + Math.sin(e.t * 1.5 + e.ph) * 0.7;
    const P1 = 3.9, c = (e.t + (e.i || 0) * 1.95) % P1, on = e.t > 1.4 && e.z < -18;
    if (on && c < 1.0) { e.sq = 0.5 + c * 1.1; if (Math.random() < dt * 40) { const a = rnd(0, 6.28); Fx.spark(e.x + Math.cos(a) * 5, e.y + Math.sin(a) * 5, e.z + 2, '#e8fbff', 1.2, 0.3, -Math.cos(a) * 15, -Math.sin(a) * 15, 0); } e.dir = S.px > e.x ? 1 : -1; e.sn = 0; e.bx = S.px; e.by = S.py; }
    else if (on && c < 2.1) { e.sq = damp(e.sq || 1.6, 0.3, 6, dt); const k = Math.floor((c - 1.0) / 0.13); while (e.sn <= k && e.sn < 8) { EB.fire(e.x, e.y - 0.4, e.z + 2, clamp(e.bx + e.dir * (e.sn * 1.7 - 7.5), -C.X - 1, C.X + 1), clamp(e.by + rnd(-0.3, 0.3), C.Y0, S.yMax), 1.15, { r: 0.75, c: BC.ice }); e.sn++; if (e.sn === 1) Sfx.play('wind'); } }
    else e.sq = damp(e.sq == null ? 0.5 : e.sq, 0.5, 5, dt);
  },
  // ゴロピカ: くもの中に かくれ(当たらない)、顔を 出すと かみなりを 1本 おとす
  cloudy(e, dt) {
    if (e.t < 1.3) e.z = e.z0 + (e.zh - e.z0) * ease(e.t / 1.3); else if (e.t > (e.T || 9)) { e.vz2 = (e.vz2 || 5) + 45 * dt; e.z += e.vz2 * dt; }
    e.x = e.x0 + Math.sin(e.t * 0.8 + e.ph) * 1.6; e.cy = e.y0 + Math.sin(e.t * 1.3 + e.ph) * 0.5;
    const c = (e.t + (e.i || 0) * 0.85) % 3.6, op = c > 1.5; e.up = damp(e.up || 0, op ? 1 : 0, 10, dt); e.y = e.cy + 2.0 * e.up - 0.3; e.hide = e.up < 0.15; e.noShot = e.lockable === false; e.lockable = e.up > 0.5; e.noShot = !e.lockable;
    if (op && !e.was && e.t > 1.3 && e.z < -14) { EB.trap({ kind: 'v', c: S.px, hw: 1.2, T: 1.35, follow: 0.55, e }); Sfx.play('warn'); } e.was = op;
  },
  // ツリグモン: 糸で まっすぐ おりてきて、いとの 玉。さいごは 糸を ゆらして とびこむ
  thread(e, dt) {
    if (e.t < 1.2) { e.z = e.z0 + (e.zh - e.z0) * ease(e.t / 1.2); e.y = 14; } else if (e.t < (e.T || 6.5)) { e.y = damp(e.y, clamp(S.py + (e.oy || 0), 2, 9), 2.6, dt); e.sc = (e.sc == null ? 1.0 + (e.i || 0) * 0.5 : e.sc) - dt; if (e.sc <= 0) { e.sc = 2.5 / Math.max(0.7, S.D.shoot * S.K.shoot * 0.36); EB.aim(e, { b: { r: 1.05, c: BC.web, small: true }, tt: 1.5 * S.K.tt }); } }
    else { e.vz2 = (e.vz2 || 5) + 45 * dt; e.z += e.vz2 * dt; }
    e.x = e.x0 + Math.sin(e.t * 1.4 + e.ph) * 1.5; e.rz = Math.cos(e.t * 1.4 + e.ph) * 0.15; Fx.l(e.x, e.y + 1.2, e.x0, 19, e.z, 0.16, [0.95, 0.95, 1], 0.9);
  },
  // ギョロメン: まぶたを とじている間は 当たらない。ひらくと 光の線で ねらい(丸が ちぢむ)→ ピカッ
  stare(e, dt) {
    if (e.t < 1.3) e.z = e.z0 + (e.zh - e.z0) * ease(e.t / 1.3); else if (e.t > (e.T || 9)) { e.vz2 = (e.vz2 || 5) + 45 * dt; e.z += e.vz2 * dt; }
    e.x = e.x0 + Math.sin(e.t * 0.7 + e.ph) * 1.8; e.y = e.y0 + Math.sin(e.t * 1.1 + e.ph) * 0.9; e.ry = clamp((S.px - e.x) * 0.05, -0.4, 0.4);
    const c = (e.t + (e.i || 0) * 1.1) % 4.0, op = c > 1.4; e.up = damp(e.up || 0, op ? 1 : 0, 12, dt); e.lockable = e.up > 0.5; e.noShot = !e.lockable;
    if (op && !e.was && e.t > 1.3 && e.z < -14) { EB.trap({ kind: 'dot', x: S.px, y: S.py, r: 1.25, T: 1.6, follow: 0.5, e }); Sfx.play('warn'); } e.was = op;
  },
  // タテヘイ: たてを かまえて ならぶ。ときどき たてを さげて やりを なげる(その時だけ 弾が きく)
  guard(e, dt) {
    if (e.t < 1.5) e.z = e.z0 + (e.zh - e.z0) * ease(e.t / 1.5); else if (e.t > (e.T || 9)) { e.z += (S.v * 0.4 + 14) * dt; }
    e.x = e.x0 + Math.sin(e.t * 0.8) * 1.2; e.y = e.r * 1.05 + Math.abs(Math.sin(e.t * 7 + e.ph)) * 0.2;
    const c = (e.t + (e.i || 0) * 0.5) % 3.3, op = c > 1.7; e.up = damp(e.up || 0, op ? 1 : 0, 9, dt); e.shield = e.up < 0.5; if (op && c > 2.3 && !e.was && e.z < -16 && e.t > 1.5) { e.was = true; EB.aim(e, { b: { r: 0.6, c: BC.aim, arrow: true, small: true } }); Sfx.play('arrow'); } if (!op) e.was = false;
  },
  // ユミヘイ: ふうせんで うかぶ。赤い線で ねらい → とまる → はやい 矢
  archer(e, dt) {
    if (e.t < 1.4) e.z = e.z0 + (e.zh - e.z0) * ease(e.t / 1.4); else if (e.t > (e.T || 9)) { e.y0 += 5 * dt; if (e.y0 > 17) e.gone = true; }
    e.x = e.x0 + Math.sin(e.t * 0.9 + e.ph) * 1.6; e.y = e.y0 + Math.sin(e.t * 1.4 + e.ph) * 0.6; e.rz = Math.sin(e.t * 1.2 + e.ph) * 0.1;
    const P2 = 5.2 / Math.max(1, S.D.shoot * S.K.shoot * 0.45), c = (e.t + (e.i || 0) * P2 / 3) % P2; if (e.t < 1.4 || e.t > (e.T || 9)) return;
    if (c < 1.1) { if (c < 0.75) { e.tx = damp(e.tx == null ? S.px : e.tx, S.px, 9, dt); e.ty = damp(e.ty == null ? S.py : e.ty, S.py, 9, dt); } e.was = false; const k = c < 0.75 ? 0.5 : 1; EB.sight(e, e.tx, e.ty, 1.0, k); }
    else if (!e.was && e.tx != null) { e.was = true; EB.fire(e.x, e.y - 0.6, e.z + 1, e.tx, e.ty, 0.5, { r: 0.66, c: BC.aim, arrow: true }); Sfx.play('arrow'); }
  },
  // カゲボウ: 隊の うごきを うつす(mx 0 = 左右 さかさま / 1 = 上下 さかさま)→ ふるえて → とっしん
  mirror(e, dt) {
    const T = e.T || 5.5; if (e.t < 1.2) e.z = e.z0 + (e.zh - e.z0) * ease(e.t / 1.2);
    if (e.t < T) { const tx = e.mx ? S.px + (e.ox || 0) : -S.px + (e.ox || 0), ty = e.mx ? 10.7 - S.py : S.py; e.x = damp(e.x, clamp(tx, -7.5, 7.5), 5, dt); e.y = damp(e.y, clamp(ty, 1.8, 9.4), 5, dt); e.sc = (e.sc == null ? 1.5 + (e.mx ? 0.6 : 0) : e.sc) - dt; if (e.sc <= 0) { e.sc = 2.4 / Math.max(0.7, S.D.shoot * S.K.shoot * 0.38); EB.aim(e, { fan: 2, gap: 3 }); } if (Math.random() < dt * 14) Fx.spark(e.x + rnd(-1.5, 1.5), e.y - 1.5, e.z, '#c04a9a', 1.4, 0.5, 0, 3, -4); }
    else if (e.t < T + 0.8) { e.rz = Math.sin(e.t * 50) * 0.12; Fx.g(e.x, e.y, e.z + 2, 6, RED, 0.7); }
    else { if (e.dx == null) { e.dx = S.px - e.x; e.dy = S.py - e.y; e.dz = -e.z; e.rz = 0; } const q = 62 * dt; e.x += e.dx * q / e.dz; e.y += e.dy * q / e.dz; e.z += q; e.rx = 0.7; }
  },
  // ヒマワシ: まわりの 火の玉を 1つずつ なげる。なくなると また 出す
  juggle(e, dt) {
    if (e.t < 1.4) e.z = e.z0 + (e.zh - e.z0) * ease(e.t / 1.4); else if (e.t > (e.T || 10)) { e.vz2 = (e.vz2 || 5) + 45 * dt; e.z += e.vz2 * dt; }
    if (e.balls == null) { e.balls = 3; e.sc = 1.6 + (e.i || 0) * 0.6; } e.x = e.x0 + Math.sin(e.t * 0.8 + e.ph) * 1.8; e.y = e.y0 + Math.sin(e.t * 1.5 + e.ph) * 0.6; e.sc -= dt;
    for (let i = 0; i < e.balls; i++) { const q = DEFS.himawashi.sub.pose(e, i); Fx.g(q[0], q[1], q[2], 3.6, BC.fire, 0.55); }
    if (e.sc <= 0 && e.t < (e.T || 10)) { if (e.balls > 0) { const q = DEFS.himawashi.sub.pose(e, e.balls - 1); e.balls--; EB.fire(q[0], q[1], q[2], clamp(S.px + (S.pvx || 0) * 0.5, -C.X, C.X), S.py, 1.35, { r: 0.95, c: BC.fire, small: false, fire: true }); Sfx.play('fire'); e.sc = e.balls ? 0.62 : 2.0; } else { e.balls = 3; e.sc = 1.0; Fx.g(e.x, e.y, e.z + 1, 9, BC.fire, 0.9); } }
  },
};

let tint = {}, rimW = 0;      // rimW = ふちを 太くする(暗い面)           // 面ごとの 敵の色あい(theme.tint。もとの色に かける)
const list = [], bullets = [], batches = {}, hulls = {}, subs = {}, groups = {}, traps = [];
let bulletB = null, gid = 1;
const SHADOW_R = 2.4, RED = [1, 0.03, 0.04], EYE = [1, 0.95, 0.45], SHC = [0.6, 0.9, 1];

// ---- やられ方: ゼリー(つぶれて のびて はじける)/ かたい(ひびいて かけらに)/ おばけ(すーっと のびて きえる)/ ふわふわ(ほどける)/ とぶ(くるくる とばされる)
const DIE = { purun: 'jelly', kinokon: 'jelly', medaman: 'jelly', iwakoro: 'hard', yoroi: 'hard', tatehei: 'hard', kazangame: 'hard', fubukin: 'hard', yurei: 'ghost', chochin: 'ghost', kagebo: 'ghost', madoushi: 'ghost', watage: 'fluff', kumokko: 'fluff' };
const DIE_T = { jelly: 0.27, hard: 0.13, ghost: 0.5, fluff: 0.16, fly: 0.42 };
// あぶない所の 赤い わく。溶岩・赤いじゅうたん・夕やけの面(theme.redRim)では、赤が 地面に まぎれるので 外に 白い ふちを付ける
export function redBox(x0, y0, x1, y1, z, w, k) { if (S.redRim) { const o = w * 0.5 + 0.1; Fx.box(x0 - o, y0 - o, x1 + o, y1 + o, z, 0.13, WHITE, k * 0.8); } Fx.box(x0, y0, x1, y1, z, w, RED, k); }
const corpses = [];
const backOut = (k) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;

export const Enemies = {
  list, DEFS,
  onKill: null, onContact: null, onDamage: null,

  init() {
    for (const k in DEFS) {
      const d = DEFS[k];
      const g = d.geo ? d.geo() : RunEnemies.TYPES[d.src].geo(); g.translate(0, -d.off, 0);
      batches[k] = new Batch(g, lam(), d.max);
      // 明るい ふち(同じ形を 少し大きく・裏がえしに描く)。けしきに まぎれない
      hulls[k] = new Batch(g, bendy(new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false })), d.max);
      if (d.sub) subs[k] = new Batch(d.sub.geo(), lam(), d.sub.max);
      d.rimC = rgb(d.rim || '#ffffff'); d.colC = rgb(d.col);
    }
    EB.init();
  },
  reset() { list.length = 0; corpses.length = 0; bullets.length = 0; traps.length = 0; for (const k in groups) delete groups[k]; },

  setTint(t, w = 0) { tint = t || {}; rimW = w; },
  // グループ(ぜんぶ倒すと ぜんめつボーナス)。n 体ぶん 作ってから 同じ番号を spawn に渡す
  group() { const id = gid++; groups[id] = { n: 0, killed: 0, lost: 0 }; return id; },

  spawn(type, o = {}) {
    if (S.ura && DEFS['u_' + type]) type = 'u_' + type;      // うらステージ: うらの まものに 入れかえる
    const d = DEFS[type]; if (!d) { console.warn('敵の名前が ちがいます:', type); return null; }
    if (list.length > 74) return null;
    const e = Object.assign({ type, def: d, x: 0, y: 5, z: -150, r: d.r, s: d.s, hp: d.hp * S.D.hp * S.K.hp, t: 0, st: 0, ph: rnd(0, 6.28), beh: 'come', lockable: true, flash: 0, ry: 0, lockT: 0, marks: 0, mm: d.mm || 1, shield: !!d.shield, tink: 0, vzN: 0 }, o);
    e.maxHp = e.hp; e.x0 = e.x; e.y0 = e.y; e.z0 = e.z;
    if (e.g && groups[e.g]) groups[e.g].n++;
    list.push(e); return e;
  },
  // ボスの弱点など「的だけ」の物を足す(描かない)
  addTarget(t) { t.lockT = 0; t.marks = 0; t.flash = 0; t.t = 0; list.push(t); return t; },

  // src: 'shot' / 'lock' / 'ult' / 'reflect'。info = { n: 同時ロックの数 }
  damage(e, dmg, src, info) {
    if (e.dead || e.gold || (e.mini && e.t < 0.3)) return;
    if (this.onDamage) this.onDamage(e, dmg, src, info);
    if (e.onDamage) { e.onDamage(dmg, src, info); return; }
    if (e.def.hard && src === 'shot') dmg *= 0.25;          // よろいの敵は 自動の弾が ほとんど効かない(ロックオンで)
    e.hp -= dmg; e.flash = 0.12; if (src === 'shot' || src === 'lock') e.kick = src === 'lock' ? 0.2 : 0.09;
    if (e.def.hard && src === 'shot' && !(e.ck > 0)) { e.ck = 0.16; this.clank(e.x + rnd(-0.5, 0.5) * e.r, e.y + rnd(-0.3, 0.5) * e.r, e.z + e.r); }
    if (e.hp <= 0) this.kill(e, src, info);
  },
  kill(e, src, info) {
    if (e.dead) return; e.dead = true;
    const kind = DIE[e.def.omote || e.type] || 'fly', D = e.def;
    Fx.burst(e.x, e.y, e.z, D.col, 6, 9, 1.0 * e.r, 0.45); Fx.burst(e.x, e.y, e.z, '#ffffff', 3, 5, 0.8, 0.28); Fx.pop(e.x, e.y, e.z + 0.5, e.r * 1.4, e.r * 4.6, 0.26, D.rimC, 0.8);
    Fx.g(e.x, e.y, e.z, e.r * 4.5, WHITE, 0.55);
    if (kind === 'hard') { Fx.shards(e.x, e.y, e.z, D.col, 8, 10, e.r * 0.5, 0.75); Fx.shards(e.x, e.y, e.z, '#8a90a8', 4, 7, e.r * 0.36, 0.7); }
    else if (kind === 'fluff') { Fx.puffs(e.x, e.y, e.z, '#ffffff', 6, 11, e.r * 1.5, 0.6); Fx.puffs(e.x, e.y, e.z, D.col, 2, 6, e.r * 1.2, 0.5); }
    else if (kind === 'ghost') Fx.puffs(e.x, e.y - 0.4 * e.r, e.z, D.col, 3, 4, e.r * 1.2, 0.6);
    if (src !== 'kira' && !e.hide && e.y > -2 && corpses.length < 24) corpses.push({ type: e.type, d: D, kind, x: e.x, y: e.y, z: e.z, s: e.s, r: e.r, ry: e.ry, rx: e.rx || 0, rz: e.rz || 0, t: 0, T: DIE_T[kind], vx: clamp((e.x - S.px) * 1.4, -9, 9) + rnd(-3, 3), vy: 10, w: rnd(0, 1) < 0.5 ? -17 : 17 });
    if (src === 'kira') { Fx.burst(e.x, e.y, e.z, '#ffe06a', 9, 14, 1.1 * e.r, 0.55); Fx.shards(e.x, e.y, e.z, '#ffd23a', 7, 13, e.r * 0.42, 0.8); Fx.pop(e.x, e.y, e.z + 0.6, e.r, e.r * 6, 0.34, '#fff0a0', 1); if (this.onKira) this.onKira(e); }
    const gr = e.g && groups[e.g]; let wipe = false;
    if (gr) { gr.killed++; if (gr.killed === gr.n && gr.n >= 3 && !gr.lost) wipe = true; }
    if (this.onKill) this.onKill(e, src, info, wipe);
    if (D.wakare && !e.mini && src !== 'ult' && src !== 'kira' && e.z < -16 && list.length < 48) for (const q of [-1, 1]) this.spawn(e.type, { mini: 1, beh: e.beh === 'march' ? 'march' : 'come', vz: e.beh === 'march' ? e.vz : 22, x: e.x + q * 1.3, y: e.y, z: e.z - 3, s: e.s * 0.6, r: e.r * 0.7, hp: e.maxHp * 0.3, pts: 40 });      // たおすと 2つに わかれる
    if (S.D.revenge && e.z < -26 && src !== 'ult' && src !== 'kira') EB.aim(e);
  },

  // かたい物に はじかれた「カン」
  clank(x, y, z) { Fx.pop(x, y, z, 0.5, 2.8, 0.15, '#dff6ff', 1.2); Fx.spark(x, y, z, '#ffffff', 1.5, 0.1); for (let i = 0; i < 2; i++) Fx.spark(x, y, z, '#ffe9a0', 0.8, 0.24, rnd(-12, 12), rnd(2, 12), 22); },

  update(dt) {
    for (let i = corpses.length - 1; i >= 0; i--) {
      const q = corpses[i]; q.t += dt;
      if (q.kind === 'fly') { q.x += q.vx * dt; q.y += q.vy * dt; q.vy -= 34 * dt; q.z += (S.v * 0.5 - 24) * dt; q.rz += q.w * dt; q.rx += 6 * dt; }
      else { q.z += S.v * 0.5 * dt; if (q.kind === 'ghost') q.y += 7 * dt; }
      if (q.t < q.T) continue;
      if (q.kind === 'jelly') { Fx.drops(q.x, q.y, q.z, q.d.col, 8, 11, q.r * 0.52, 0.5); Fx.drops(q.x, q.y, q.z, '#ffffff', 3, 8, q.r * 0.3, 0.4); }
      else if (q.kind === 'fly') { Fx.puffs(q.x, q.y, q.z, '#ffffff', 3, 5, q.r * 0.9, 0.35); Fx.burst(q.x, q.y, q.z, q.d.col, 4, 7, 0.7 * q.r, 0.35); }
      corpses[i] = corpses[corpses.length - 1]; corpses.pop();
    }
    for (let i = list.length - 1; i >= 0; i--) {
      const e = list[i];
      if (e.dead || e.gone) { if (e.gone && !e.dead) { const gr = e.g && groups[e.g]; if (gr) gr.lost++; } list.splice(i, 1); continue; }
      e.t += dt; if (e.flash > 0) e.flash -= dt; if (e.tink > 0) e.tink -= dt; if (e.ck > 0) e.ck -= dt; if (e.kick > 0) e.kick -= dt; if (e.rec > 0) e.rec -= dt;
      if (e.part) continue;                       // ボスの的は ボスが動かす
      if (e.lit2 > 0) e.lit2 -= dt;
      if (e.gold) { e.gold -= dt; e.z = Math.min(-2, e.z + S.v * 0.12 * dt); if (e.gold <= 0) this.kill(e, 'kira'); continue; }      // キラキラ: 金色に かたまって → はじけて コインに
      const pz = e.z;
      BEH[e.beh](e, dt);
      if (dt > 0) e.vzN = (e.z - pz) / dt;
      // 隊のいる面を通る瞬間に、ぶつかったか見る
      if (pz < 0 && e.z >= 0 && !e.hit) { e.hit = true; if (!(e.vis < 0.5) && Math.hypot(e.x - S.px, e.y - S.py) < e.r * 0.7 + C.HIT_R && this.onContact) this.onContact(e); }
      if (e.z > 3.5 && !(e.beh === 'behind' && e.st === 0)) e.gone = true;      // 通りすぎたら すぐ消す(カメラの前を ふさがない)
    }
    EB.update(dt);
  },

  draw(t) {
    for (const k in batches) { batches[k].begin(); hulls[k].begin(); if (subs[k]) subs[k].begin(); }
    const px = S.px, py = S.py;
    for (const e of list) {
      if (e.part || e.dead) continue;
      if (e.def.sub && e.z < 5) { const q = e.def.sub; for (let i = 0; i < (q.n || 1); i++) { const m = q.pose(e, i, t); if (m) { const f = (m[9] || 1) * (e.flash > 0 ? 1.6 : 1); subs[e.type].add(m[0], m[1], m[2], m[3], m[4], m[5], m[6] || 0, m[7] || 0, m[8] || 0, f, f, f); } } }
      if (e.y < -3 || e.hide) continue;
      // カメラ(z = 14.5)の すぐ前まで 来た敵は、横へ それながら 小さく(画面が 1色に ならないように。見た目だけ)
      // 画面の高さの 2割より 大きくは 見せない(近いほど 体を 小さく)。隊を 通りすぎたら すぐ 上と横へ ぬけて 消える(下の ボタンと 隊を かくさない)
      const nz = clamp((2.6 - e.z) / 2.2, 0, 1) * (1 - 0.22 * clamp((e.z + 7) / 7, 0, 1)) * Math.min(1, (14.5 - e.z) * 0.13 / (e.r * 1.95)); if (nz <= 0) continue; const past = Math.max(0, e.z - 0.6), X = e.x + (e.x < View.x ? -1 : 1) * past * 1.2, Y = e.y + past * 2.2;
      const b = batches[e.type], d = e.def, f = e.flash > 0 ? 2.2 : e.lit2 > 0 ? 1.9 : e.tink > 0 ? 1.6 : e.lit === 0 ? 0.62 : e.lit ? 1.5 : 1 + 0.45 * charge(e), sc = e.s / d.s;
      // こうげきの前の ため(ふくらんで 光る)→ うった 反動(ちぢむ)。当たると のけぞる。出てくる時は ぽんと 大きく
      const cw = charge(e) * nz, rc2 = e.rec > 0 ? e.rec / 0.18 : 0, kk = e.kick > 0 ? Math.min(1, e.kick / 0.12) : 0, ap = nz * (e.t < 0.34 ? Math.max(0.02, backOut(e.t / 0.34)) : 1);
      let sx = e.s * ap * (1 + 0.2 * cw + 0.16 * rc2 + 0.1 * kk), sy = e.s * ap * (1 + 0.2 * cw - 0.2 * rc2 - 0.07 * kk), rz = (e.rz || 0) + (cw > 0 ? Math.sin(t * 46) * 0.07 * cw : 0), rx = (e.rx || 0) - 0.32 * kk;
      if (e.gold) {      // 金色: 止まって ふるえ、はじける 前に ふくらむ。足元から 光の柱
        const u = clamp(1 - e.gold / 0.22, 0, 1), q = 1.12 + 0.35 * u, br = 1.05 + 0.35 * Math.max(0, Math.sin(t * 14 + e.ph * 3)) + u; sx = e.s * nz * q; sy = sx; rz = Math.sin(t * 50) * 0.05 * u;
        b.add(X, Y, e.z, sx, sy, sx, e.ry, 0, rz, 50, br, 1); hulls[e.type].add(X, Y, e.z, sx * 1.09, sy * 1.09, sx * 1.09, e.ry, 0, rz, 1.6, 1.35, 0.55);
        Fx.g(e.x, e.y, e.z - 0.6, e.r * 5, [1, 0.72, 0.2], 0.6); Fx.l(e.x, 0.2, e.x, e.y + 16, e.z - 1, e.r * 0.55, [1, 0.8, 0.3], 0.34); Fx.star.add(e.x + e.r * 0.6, e.y + e.r * 0.7, e.z + e.r, 2.6 + u * 2, 2.6 + u * 2, 1, 0, 0, t * 6 + e.ph, 1, 0.97, 0.75); continue;
      }
      if (d.flap) { sx *= 0.65 + 0.4 * Math.abs(Math.sin(e.t * d.flap + e.ph)); rz = Math.sin(e.t * 5 + e.ph) * 0.15; }
      if (e.sq != null) { const q = 1 + 0.25 * (e.sq - 0.5); sy *= q; sx *= 2 - q; }
      if (e.grow != null) { sy *= Math.max(0.05, e.grow); }
      const tn = tint[e.type]; if (cw > 0.15) Fx.g(e.x, e.y, e.z + e.r * 0.8, e.r * (2.6 - 1.3 * cw), BC.aim, 0.5 * cw);      // 光が あつまる
      if (e.vis != null && e.vis < 1) { const v = 0.35 + 0.65 * e.vis; sx *= v; sy *= v; }
      if (e.vis == null || e.vis > 0.3) { if (tn) b.add(X, Y, e.z, sx, sy, e.s * nz, e.ry, rx, rz, f * tn[0], f * tn[1], f * tn[2]); else b.add(X, Y, e.z, sx, sy, e.s * nz, e.ry, rx, rz, f, f, f); }
      // ふち: 遠いほど 太く(小さく見える時も 色で分かる)。印がついた敵は だいだい色
      const far = clamp(-e.z / 120, 0, 1), hk = 1 + (0.08 + rimW + far * (0.08 + rimW * 1.1)) * (S.mure ? 0.5 : 1) * clamp((e.z + 112) / 22, 0, 1) * clamp((4 - e.z) / 10, 0.35, 1), rc = e.marks > 0 ? OR2 : e.tink > 0 ? WHITE : d.rimC, pu = 1.15 + 0.2 * Math.sin(t * 7 + e.ph);
      if (hk > 1.001) hulls[e.type].add(X, Y, e.z, sx * hk, sy * hk, e.s * hk * nz, e.ry, rx, rz, rc[0] * pu, rc[1] * pu, rc[2] * pu);
      if (e.z > -130 && e.z < 1) Fx.g(e.x, e.y, e.z - 0.6, e.r * (3.6 + far * 2), TEKI, 0.34);
      // 光る目(正面を向いている時)
      if (d.eye && Math.abs(e.ry) < 0.4 && e.z < 1 && e.z > -110 && e.grow == null) { const ex = d.eye[0] * sx, ey = (d.eye[1] - d.off) * sy, ez = d.eye[2] * e.s + 0.15, es = 0.34 * e.s * (0.8 + 0.2 * Math.sin(t * 9 + e.ph)); Fx.g(e.x - ex, e.y + ey, e.z + ez, es, EYE, 1); Fx.g(e.x + ex, e.y + ey, e.z + ez, es, EYE, 1); }
      // たて(正面の弾を はじく): 青白い輪
      if (e.shield && !d.sub && e.z < 1) { const k = e.tink > 0 ? 1.6 : 0.75; Fx.r(e.x, e.y, e.z + e.r * 0.9, e.r * 2.5, e.r * 2.5, SHC, k, t * 1.5); Fx.r(e.x, e.y, e.z + e.r * 0.9, e.r * 1.5, e.r * 1.5, SHC, k * 0.6, -t * 2); }
      if (e.y < 16 && e.z < 2) {
        Fx.sh(e.x, e.z, e.r * SHADOW_R, e.y);
        // 高さの線(空の敵が どの高さ・どの奥行きにいるか)
        if (e.y > e.r + 1.2 && e.z > -80) Fx.l(e.x, e.y - e.r, e.x, 0.15, e.z, 0.1, d.rimC, 0.22);
      }
      if (e.beh === 'bubble') Fx.r(e.x, e.y, e.z, e.r * 3, e.r * 3, [0.6, 0.9, 1], 0.5);
      // もうすぐ 隊のいる面を通る: 通る場所に ちぢむ輪(当たる所なら 赤)
      if (e.z < 0 && e.vzN > 8 && !e.hit) { const tt = -e.z / e.vzN; if (tt < 0.9) { const rr = e.r * 0.7 + C.HIT_R, hit = Math.hypot(e.x - px, e.y - py) < rr + 0.4, s2 = rr * 2 * (1 + tt * 1.4); Fx.r(e.x, e.y, 0, s2, s2, hit ? RED : TEKI, (1 - tt * 0.8) * (hit ? 1.3 : 0.5)); if (hit) Fx.r(e.x, e.y, 0, rr * 2, rr * 2, RED, 0.9); } }
    }
    for (const q of corpses) {
      const cn = clamp((3 - q.z) / 9, 0, 1) * Math.min(1, (14.5 - q.z) * 0.13 / (q.r * 1.95)); if (cn < 0.05) continue;      // 手前で たおれた体は 小さく(画面の 下を ふさがない)
      const b = batches[q.type], tn = tint[q.type], u = q.t / q.T; let sx = q.s * cn, sy = q.s * cn, f = q.t < 0.07 ? 2.4 : 1.15;
      if (q.kind === 'jelly') { if (u < 0.4) { const k = u / 0.4; sy *= 1 - 0.62 * k; sx *= 1 + 0.6 * k; } else { const k = (u - 0.4) / 0.6; sy *= 0.38 + 1.25 * k; sx *= 1.6 - 0.95 * k; } }
      else if (q.kind === 'hard') { const k = 1 - u * 0.7; sx *= k; sy *= k; f = 2; }
      else if (q.kind === 'ghost') { sx *= Math.max(0.02, (1 - u) ** 1.5) * (1 + 0.25 * Math.sin(u * 22)); sy *= 1 + 1.1 * u; f = 1.3 + u; }
      else if (q.kind === 'fluff') { sx *= 1 + 0.35 * u; sy *= 1 + 0.35 * u; f = 2; }
      else { const k = u > 0.55 ? 1 - (u - 0.55) / 0.45 : 1; sx *= Math.max(0.02, k); sy *= Math.max(0.02, k); }
      const sz = q.kind === 'fly' ? sx : Math.min(sx, q.s * cn); b.add(q.x, q.y, q.z, sx, sy, sz, q.ry, q.rx, q.rz, f * (tn ? tn[0] : 1), f * (tn ? tn[1] : 1), f * (tn ? tn[2] : 1));
      const rc = q.d.rimC; hulls[q.type].add(q.x, q.y, q.z, sx * 1.1, sy * 1.1, sz * 1.1, q.ry, q.rx, q.rz, rc[0], rc[1], rc[2]);
    }
    for (const k in batches) { batches[k].end(); hulls[k].end(); if (subs[k]) subs[k].end(); }
    EB.draw(t);
  },
};
// うつ 少し前(0.36秒)から 0 → 1
const CH_SC = { side: 1, lob: 1, thread: 1, mirror: 1, juggle: 1 };
function charge(e) {
  if (e.calm || e.z > -14 || e.z < -110) return 0;
  if (e.sc != null && e.sc > 0 && e.sc < 0.36 && e.shoot !== false && (CH_SC[e.beh] || (e.st === 1 && (e.beh === 'hover' || e.beh === 'behind')))) return 1 - e.sc / 0.36;
  if (!e.shot && e.beh === 'sprout' && e.z > -81) return clamp((e.z + 81) / 11, 0, 1);
  if (!e.shot && e.beh === 'crawl' && e.z > -69) return clamp((e.z + 69) / 7, 0, 1);
  return 0;
}
const OR2 = [1.2, 0.7, 0.15], YEL2 = [1, 0.88, 0.3];
const TEKI = [1, 0.2, 0.26];      // 敵の しるしの色(うしろの光・通る場所の輪)

// ---- 敵の弾: 大きく・明るく・ゆっくり。隊のいる面に着く前に、着く場所に 輪が ちぢむ
// ★ 見分けの 約束(全部の面で 同じ): 敵の こうげき = 黒い とげとげの玉(とげの先だけ 色)+ 赤い ふち + 赤い光。丸い玉は 使わない(アイテム・くぐる輪と まちがえる)
const BC = { aim: [...rgb('#ff2f45')], ring: rgb('#ff7a1a'), big: rgb('#ff3ad0'), fire: [1, 0.42, 0.06], ice: [0.62, 0.86, 1], web: [0.95, 0.9, 1] };
const AKA = [1, 0.1, 0.14];
// とげとげの 玉: 12本の とげ(かどを 外へ・あいだを 内へ)。とげの先は 明るく・谷は 暗い
const togeGeo = () => {
  const g = new THREE.IcosahedronGeometry(1, 1), q = new THREE.IcosahedronGeometry(1, 0).attributes.position, pos = g.attributes.position, col = new Float32Array(pos.count * 3), tips = [];
  for (let i = 0; i < q.count; i++) { const v = new THREE.Vector3(q.getX(i), q.getY(i), q.getZ(i)).normalize(); if (!tips.some((u) => u.dot(v) > 0.99)) tips.push(v); }
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) { v.set(pos.getX(i), pos.getY(i), pos.getZ(i)).normalize(); const tip = tips.some((u) => u.dot(v) > 0.99), k = tip ? 1.5 : 0.56, c = tip ? 1 : 0.07; pos.setXYZ(i, v.x * k, v.y * k, v.z * k); col[i * 3] = c; col[i * 3 + 1] = c; col[i * 3 + 2] = c; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
};
// 弾の 見た目(面の表の theme.eb で 変えられる): rim ふち / glow まわりの光 / body 白っぽさ(0 = こい) / aim ふつうの弾の色。明るい面は こい ふち・暗い面は 白い ふち
const LOOK = { rim: [1, 0.13, 0.18], glow: 0.55, body: 0.1 };
let rimB = null;
let aimN = 0;      // 3回に1回は 速い弾(速さの だん)
const kazari = () => { let n = 0; for (const b of bullets) if (b.kz) n++; return n; };      // 両わきの弾(kz)は べつに 14こまで。ねらった弾の 数は へらさない
export const EB = {
  list: bullets, onHit: null, onGraze: null,
  init() { const g = togeGeo(); bulletB = new Batch(g, bendy(new THREE.MeshBasicMaterial({ fog: false, vertexColors: true })), 80); rimB = new Batch(g, bendy(new THREE.MeshBasicMaterial({ fog: false, side: THREE.BackSide })), 80); },
  // 面ごとに 変えられるのは まわりの光の 強さだけ。色と ふちは 全部の面で 同じ(面で 色が 変わると アイテムと まちがえる)
  look(o = {}) { LOOK.glow = Math.max(0.32, o.glow == null ? 0.55 : o.glow + 0.1); },
  // (x,y,z) から、tt 秒後に 面の (tx,ty) へ着く弾
  fire(x, y, z, tx, ty, tt, o = {}) {
    if (o.kz ? kazari() >= 14 : bullets.length - kazari() >= (o.pat ? 60 : o.small === false || o.arrow ? 18 : 15)) return null; if (z > -8) return null;      // 同時に 18こまで(ふつうの小さい弾は 15こまで)= あんぜんな所が 読める
    tt *= S.slowEB || 1;          // ルルが いると 敵の弾が おそい
    const b = Object.assign({ x, y, z, vx: (tx - x) / tt, vy: (ty - y) / tt, vz: -z / tt, r: 0.62, c: BC.aim, small: true, t: 0 }, o); if (b.g) b.vy += 0.5 * b.g * tt;      // g = 弓なり(おちる強さ)
    bullets.push(b); return b;
  },
  // 隊を ねらって撃つ。動いている先を 少し読む(lead)。def.fan = 横に ならんだ弾の数
  aim(e, o = {}) { if (e.calm) return;
    if (e.z > -14 || e.z < -125 || S.phase === 'clear' || S.phase === 'dead') return;
    const tt = (o.tt || S.D.tt * S.K.tt) * (0.6 + -e.z / 110) * (S.K.aim && (aimN = (aimN + 1) % 3) === 0 ? 1 - 0.18 * S.K.aim : 1), ak = S.K.aim || 0, lead = (o.lead == null ? rnd(0.2 + 0.5 * ak, 0.9 + 0.1 * ak) : o.lead) * S.D.lead;      // aim(0〜1)= 奥の面の ねらいの正確さ。弾の数は ふやさない
    const tx = clamp(S.px + (S.pvx || 0) * tt * lead + (o.dx || 0), -C.X, C.X), ty = clamp(S.py + (S.pvy || 0) * tt * lead + (o.dy || 0), C.Y0, S.yMax);
    const n = o.fan || e.fan || (e.def && e.def.fan) || 1, gap = o.gap || 2.3;
    const ob = o.b || (e.big ? { r: 1.25, c: BC.big, small: false } : undefined);
    for (let i = 0; i < n; i++) this.fire(e.x, e.y, e.z, tx + (i - (n - 1) / 2) * gap, ty, tt, ob);
    // うら: ねらった弾の 両わきにも 弾が 走る(見た目は はげしい。じっとしていれば 当たらない 広さを あける)
    if (S.ura && n === 1 && !ob && !o.solo) for (const q of [-1, 1]) this.fire(e.x, e.y, e.z, S.px + q * rnd(URA_YOKO, URA_YOKO + 1.2), clamp(S.py + rnd(-1.2, 1.2), C.Y0, S.yMax), tt * rnd(1, 1.12), { kz: 1 });
    e.rec = 0.18; Sfx.play('shoot'); Fx.g(e.x, e.y, e.z + 1, 3, BC.aim, 1);
  },
  // ---- 弾ではない こうげき: kind 'v' = かみなり(たての帯) / 'dot' = 光の線の 丸。T 秒後に おちる。follow 秒前まで 追いかける
  traps, trap(o) { if (traps.length < 8) traps.push(Object.assign({ t: o.T }, o)); },
  // 地面を すべってくる物の 通り道(赤い わく)
  box(x0, y0, x1, y1, k) { if (Math.abs((x0 + x1) / 2 - S.px) > 3.4) return;      // 隊から 遠い 通り道は 出さない(細い わくが ならぶと 読みにくい)
    redBox(x0, y0, x1, y1, 0, 0.26, k); Fx.l((x0 + x1) / 2, y0, (x0 + x1) / 2, y1, 0, 0.5, RED, k * 0.35); },
  // ねらいの線(e から 着く所まで。奥行きの ある線は 点を つなぐ)
  sight(e, tx, ty, r, k, c = RED) { for (let i = 1; i < 12; i++) { const q = i / 12; Fx.g(e.x + (tx - e.x) * q, e.y + (ty - e.y) * q, e.z * (1 - q), 0.9 + (1 - q) * 1.6, c, k); } Fx.tr(tx, ty, 0, r * 2, r * 2, RED); Fx.tr(tx, ty, 0, r * 0.8, r * 0.8, RED); },
  clear(fx) { traps.length = 0; if (fx) for (const b of bullets) Fx.burst(b.x, b.y, b.z, '#ffffff', 3, 4, 0.6, 0.3); bullets.length = 0; },
  updTraps(dt) {
    for (let i = traps.length - 1; i >= 0; i--) {
      const h = traps[i]; h.t -= S.diff === 2 ? dt * 1.25 : dt; if (h.t > 0 && h.e && h.e.dead) { traps.splice(i, 1); continue; }      // うつ前に たおせば 止まる
      if (h.t > h.follow) { if (h.kind === 'v') h.c = damp(h.c, S.px, 6, dt); else { h.x = damp(h.x, S.px, 6, dt); h.y = damp(h.y, S.py, 6, dt); } }
      if (h.t <= 0 && !h.done) { h.done = true; const hit = h.kind === 'v' ? Math.abs(S.px - h.c) < h.hw + C.HIT_R * 0.5 : Math.hypot(S.px - h.x, S.py - h.y) < h.r + C.HIT_R * 0.5; if (hit && this.onHit) this.onHit(h); Sfx.play(h.kind === 'v' ? 'thunder' : 'whoosh'); }
      if (h.t < -0.24) traps.splice(i, 1);
    }
  },
  drawTraps(t) {
    for (const h of traps) {
      const k = clamp(1 - h.t / h.T, 0, 1), bl = 0.75 + 0.25 * Math.sin(t * 22), q = h.done ? 1 + h.t / 0.24 : 0;
      if (h.kind === 'v') {
        if (h.done) { let x = h.c, y = 17; for (let i = 1; i <= 7; i++) { const ny = 17 - i * 2.4, nx = h.c + (i === 7 ? 0 : (((i * 7919 + Math.floor(q * 9) * 131) % 100) / 50 - 1) * 1.1); Fx.l(x, y, nx, ny, 0, 1.2 * q + 0.2, YEL2, q); Fx.l(x, y, nx, ny, 0, 0.36, WHITE, q); x = nx; y = ny; } continue; }
        redBox(h.c - h.hw, 0.2, h.c + h.hw, 12, 0, 0.24, (0.3 + 0.7 * k) * bl); for (let x = h.c - h.hw + 0.5; x < h.c + h.hw; x += 0.75) Fx.l(x, 0.2, x, 12, 0, 0.42, YEL2, 0.12 + 0.24 * k);
      } else if (h.done) { const e = h.e; for (let i = 0; i < 16; i++) { const u = i / 16; Fx.g(e.x + (h.x - e.x) * u, e.y + (h.y - e.y) * u, e.z * (1 - u), 3.2 * q + 0.5, [1, 0.3, 0.42], q); } Fx.g(h.x, h.y, 0, h.r * 4 * q, WHITE, q); }
      else { this.sight(h.e, h.x, h.y, h.r, 0.35 + 0.65 * k, [1, 0.3, 0.42]); Fx.tr(h.x, h.y, 0, h.r * (2 + h.t * 1.2), h.r * (2 + h.t * 1.2), RED); }
    }
  },
  update(dt) {
    this.updTraps(dt);
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i], pz = b.z; b.t += dt; if (b.g) b.vy -= b.g * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * 0.5; }
      if (pz < 0 && b.z >= 0) {
        const d = Math.hypot(b.x - S.px, b.y - S.py);
        if (d < b.r + C.HIT_R) { if (this.onHit && this.onHit(b) !== false) { bullets.splice(i, 1); continue; } }
        else if (d < b.r + 1.5 && this.onGraze) this.onGraze(b);
      }
      if (b.z > 3) bullets.splice(i, 1);
    }
  },
  draw(t) {
    this.drawTraps(t); bulletB.begin(); rimB.begin(); const RM = LOOK.rim;
    const px = S.px, py = S.py;
    for (const b of bullets) {
      if (b.z > 1.1) continue; const c = b.c, pu = (1 + 0.12 * Math.sin(t * 16 + b.t * 9)) * (b.z > 0 ? 1 - b.z / 1.2 : 1), tk = clamp((-b.z - 6) / 26, 0, 1);      // tk = 遠さ(0 = 目の前)      // 隊を 通りすぎた弾は すぐ ちぢんで 消える
      // とげとげ: くるくる 回る。まん中は 黒・とげの先は 弾の色(赤の なかま)・ふちと まわりの光は いつも 赤
      const ry = t * 3.2 + b.t * 2, rx = t * 2.1 + b.t;
      bulletB.add(b.x, b.y, b.z, b.r * pu, b.r * pu, b.r * pu, ry, rx, 0, c[0] * 1.05 + LOOK.body * tk, c[1] * 1.05 + LOOK.body * tk, c[2] * 1.05 + LOOK.body * tk);
      const rk = b.r * pu * (1.2 + clamp(-b.z / 70, 0, 1) * 0.2); rimB.add(b.x, b.y, b.z, rk, rk, rk, ry, rx, 0, RM[0], RM[1], RM[2]);
      Fx.g(b.x, b.y, b.z - 0.3, b.r * 3.6, AKA, LOOK.glow);
      if (b.arrow) { const q = 0.09; Fx.l(b.x, b.y, b.x - b.vx * q * 2.2, b.y - b.vy * q * 2.2, b.z, 0.95, [1, 0.5, 0.3], 1); Fx.l(b.x, b.y, b.x - b.vx * q * 2.2, b.y - b.vy * q * 2.2, b.z, 0.32, WHITE, 1); }
      if (b.fire) for (let q = 1; q < 5; q++) Fx.g(b.x - b.vx * q * 0.035, b.y - b.vy * q * 0.035, b.z - b.vz * q * 0.035, b.r * (3 - q * 0.45), c, 0.8 - q * 0.15);
      Fx.sh(b.x, b.z, b.r * 2.4, b.y);
      if (b.z > -70 && b.y > 1) Fx.l(b.x, b.y - b.r, b.x, 0.15, b.z, 0.09, c, 0.3);          // 高さの線
      // 着く 1.2秒前から、着く場所に 輪(だんだん ちぢむ)。いまの場所に当たるなら 赤く・太く
      if (b.z < 0) {
        const tt = -b.z / b.vz;
        if (tt < 1.2) {
          const lx = b.x + b.vx * tt, ly = Math.max(b.r, b.y + b.vy * tt - (b.g ? 0.5 * b.g * tt * tt : 0)), rr = b.r + C.HIT_R, dd = Math.hypot(lx - px, ly - py), hit = dd < rr + 0.35, s = rr * 2 * (1 + tt * 0.8), k = 1 - tt * 0.7;
          // ほそい線の輪だけ(赤い面は ぬらない = 重なっても すきまが 見える)。当たる弾は 赤・ちかくを通る弾は 白
          if (ly < C.Y0 - 1.4 || Math.abs(lx) > C.X + 2.2) continue;      // 隊が 行けない所の 輪は 出さない(下のボタンに かぶる)
          if (hit) { Fx.tr(lx, ly, 0, s, s, RED); Fx.tr(lx, ly, 0, rr * 2, rr * 2, RED); if (S.redRim) Fx.tr(lx, ly, 0, rr * 2.35, rr * 2.35, WHITE); } else if (dd < 4.5 && tt < 0.7) Fx.tr(lx, ly, 0, rr * 2, rr * 2, [1, 0.36, 0.34]);
        }
      }
    }
    bulletB.end(); rimB.end();
  },
};
