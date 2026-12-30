// 景色(シューティング版): 空の絵・地面・道/川・わきを流れる物・速さの線(風)。ボス戦の間も 川は流れつづける。
//   わきの物は「いまいる場所の種類(ゾーン)」に合わせて 奥に次々と生まれ、手前へ流れて消える。
//   形は 走る版の PROPS(js/world.js)を使い、足りない物(家・風車の大きい物など)は ここで作る。
//   面を足すときは: KINDS に形、ZONES に場所の種類を足し、面の表(stages/stNN.js)の theme に 空の絵・色を書く。
import * as THREE from '../../vendor/three/build/three.module.js';
import { Engine, Batch } from '../engine.js';
import { P, merge, box, sph, cyl, cone, ico, canvasTex } from '../geo.js';
import { PROPS } from '../world.js';
import { C } from './cfg.js';
import { S, bend, bendy, lam } from './core.js';
import { Fx, rgb } from './fx.js';
import { rnd, clamp, damp } from '../util.js';
import { KIND_U, uraZone, moonInit, moonUpdate } from './urakeshiki.js';

// ---- ここで作る形
const houseGeo = (roof, wall) => merge([
  P(box(3.2, 2.2, 2.8), wall, { p: [0, 1.1, 0], shade: 0.8 }), P(cone(2.9, 1.9, 4), roof, { p: [0, 3.1, 0], r: [0, Math.PI / 4, 0], shade: 0.7 }),
  P(box(0.5, 1.0, 0.5), '#8a6a5a', { p: [0.9, 3.4, 0.3] }), P(box(0.7, 1.2, 0.1), '#7a4a2a', { p: [0, 0.6, 1.42] }), P(box(0.6, 0.6, 0.1), '#ffe9a0', { p: [-1.0, 1.3, 1.42], shade: 1 }),
]);
const haystackGeo = () => merge([P(sph(1.0, 7, 5), '#e6c860', { p: [0, 0.6, 0], s: [1, 0.9, 1], shade: 0.7 }), P(cone(0.5, 0.5, 6), '#d6b850', { p: [0, 1.6, 0] })]);
const reedGeo = () => merge([-0.3, 0, 0.3, 0.55].map((x, i) => P(cone(0.09, 1.6 + (i % 2) * 0.5, 4), i % 2 ? '#5aa84a' : '#4a983a', { p: [x, 0.8 + (i % 2) * 0.25, (i % 3) * 0.2], r: [0, 0, x * 0.3] })).concat([P(cyl(0.09, 0.09, 0.4, 5), '#7a4a2a', { p: [0, 1.9, 0] })]));
const lilyGeo = () => merge([P(cyl(0.8, 0.8, 0.06, 8), '#4aa84a', { p: [0, 0.05, 0], shade: 1 }), P(ico(0.22, 0), '#ffb0d0', { p: [0.2, 0.25, 0.1], shade: 1 })]);

// 2面 もり: とても高い木・つる・光のすじ・光るキノコ
const gtrunkGeo = () => merge([
  P(cyl(1.25, 1.7, 26, 8), '#6a4a2c', { p: [0, 13, 0], shade: 0.75 }), ...[0, 1.3, 2.5, 3.8, 5.1].map((t) => P(cone(0.62, 2.6, 5), '#5c4026', { p: [Math.cos(t) * 1.6, 0.8, Math.sin(t) * 1.6], r: [Math.sin(t) * 0.5, 0, -Math.cos(t) * 0.5] })),
  P(ico(1.0, 0), '#5aa040', { p: [0.7, 3.6, 1.0], s: [1.2, 0.5, 0.8], shade: 0.9 }), P(ico(0.9, 0), '#5aa040', { p: [-0.9, 8.2, 0.8], s: [1.2, 0.45, 0.8], shade: 0.9 }), P(cyl(0.3, 0.45, 5, 5), '#6a4a2c', { p: [2.6, 13.5, 0], r: [0, 0, -1.0] }), P(ico(2.6, 0), '#3f8a3a', { p: [5.0, 15.2, 0], s: [1.3, 0.6, 1.2] }), P(ico(4.6, 0), '#2f7a34', { p: [0, 22, 0], s: [1.5, 0.6, 1.4] }),
]);
const fernGeo = () => merge([0, 1, 2, 3, 4, 5].map((i) => { const t = i * 1.05; return P(cone(0.24, 1.7, 4), i % 2 ? '#4aa04a' : '#6cc05a', { p: [Math.cos(t) * 0.55, 0.65, Math.sin(t) * 0.55], r: [Math.sin(t) * 0.75, 0, -Math.cos(t) * 0.75], shade: 0.8 }); }));
const vineGeo = () => merge([P(cyl(0.09, 0.06, 7, 4), '#3f7a34', { p: [0, -3.5, 0] }), ...[-1.4, -2.9, -4.4, -6].map((y, i) => P(ico(0.34, 0), '#5cb04a', { p: [(i % 2 ? 0.25 : -0.25), y, 0], s: [1.2, 0.7, 0.8] }))]);
const shaftGeo = () => merge([P(box(1.6, 34, 0.1), '#fff2a8', { p: [0, 14, 0], r: [0, 0, 0.42], shade: 1 })]);
const glowmushGeo = (cap, dot) => merge([P(cyl(0.2, 0.32, 1.5, 5), '#aebcd8', { p: [0, 0.75, 0], shade: 0.6 }), P(sph(0.95, 8, 4), cap, { p: [0, 1.5, 0], s: [1, 0.62, 1], shade: 0.75 }), P(cone(0.88, 0.3, 8), '#c4d0e6', { p: [0, 1.36, 0], r: [Math.PI, 0, 0], shade: 1 }), ...[[0.4, 1.95, 0.4], [-0.45, 1.9, 0.3]].map((p) => P(box(0.2, 0.09, 0.2), dot, { p, r: [0.4, 0.7, 0], shade: 1 }))]);
// 3面 どうくつ: かべ岩・つらら・石じゅん・水晶
const cwallGeo = (c, d) => merge([P(ico(3.4, 0), c, { p: [0, 2.6, 0], s: [1, 1.5, 1.2], shade: 0.55 }), P(ico(2.2, 0), d, { p: [1.6, 1.2, 2.2], shade: 0.55 }), P(ico(1.6, 0), d, { p: [-1.6, 5.6, 1.0], shade: 0.7 })]);
const stagGeo = (c, d) => merge([P(cone(0.85, 4.2, 6), c, { p: [0, 2.1, 0], shade: 0.6 }), P(cone(0.5, 2.2, 5), d, { p: [0.9, 1.1, 0.3], shade: 0.6 }), P(cone(0.42, 1.5, 5), d, { p: [-0.8, 0.75, 0.2], shade: 0.6 })]);
const stalGeo = (c, d) => merge([P(cone(0.9, 5, 6), c, { p: [0, -2.5, 0], r: [Math.PI, 0, 0], shade: 0.75 }), P(cone(0.55, 2.8, 5), d, { p: [1.0, -1.4, 0.2], r: [Math.PI, 0, 0], shade: 0.75 }), P(cone(0.42, 2.0, 5), d, { p: [-0.9, -1, 0], r: [Math.PI, 0, 0], shade: 0.75 })]);
const cryGeo = (c, d) => merge([P(ico(0.8, 0), c, { p: [0, 1.7, 0], s: [0.55, 2.3, 0.55], shade: 0.7 }), P(ico(0.6, 0), d, { p: [0.75, 1.0, 0.2], s: [0.5, 1.9, 0.5], r: [0, 0, -0.45], shade: 0.75 }), P(ico(0.55, 0), c, { p: [-0.7, 0.9, 0.1], s: [0.5, 1.7, 0.5], r: [0, 0, 0.5], shade: 0.75 })]);
// 4面 はかば: 長いす・火の玉の台
const pewGeo = () => merge([P(box(4.6, 0.25, 0.9), '#7a5236', { p: [0, 0.8, 0] }), P(box(4.6, 1.3, 0.2), '#6a4630', { p: [0, 1.4, 0.45] }), P(box(0.25, 1.9, 1.1), '#5a3a28', { p: [-2.2, 0.95, 0.1] }), P(box(0.25, 1.9, 1.1), '#5a3a28', { p: [2.2, 0.95, 0.1] })]);
const candleGeo = () => merge([P(cyl(0.08, 0.3, 2.6, 6), '#c8a860', { p: [0, 1.3, 0] }), P(cyl(0.16, 0.16, 0.6, 6), '#fff6e0', { p: [0, 2.9, 0], shade: 1 }), P(cone(0.18, 0.55, 5), '#7affd0', { p: [0, 3.5, 0], shade: 1 })]);
// 5面 かざん: こげた木・黒い岩の山
const spireGeo = () => merge([P(cone(2.2, 11, 6), '#5a3a34', { p: [0, 5.5, 0], shade: 0.5 }), P(cone(1.4, 6.5, 5), '#4a302c', { p: [2.1, 3.2, 0.5], shade: 0.5 }), P(box(0.22, 4.5, 0.12), '#ff9a3a', { p: [0.5, 3.6, 1.75], r: [-0.36, 0, 0.22], shade: 1 }), P(box(0.18, 2.6, 0.12), '#ffc04a', { p: [-0.6, 2.4, 1.75], r: [-0.36, 0, -0.3], shade: 1 })]);

// 8面 やみのもり: くらやみの 目(つり目・黒目)
const eyesGeo = (c) => merge([-1, 1].flatMap((s) => [P(new THREE.CircleGeometry(0.2, 10), c, { p: [s * 0.27, 1.3, 0], r: [0, 0, s * 0.45], s: [1.25, 0.72, 0.4], shade: 1 }), P(new THREE.CircleGeometry(0.09, 7), '#1a1030', { p: [s * 0.24, 1.29, 0.05], s: [0.7, 1.35, 0.5], shade: 1 })]));
// 7面 てんくう: 雲・浮き島(滝つき)・にじ
// 地面の 雲(1画面に 50こ 出るので 三角形は 少なめ)
const moundGeo = (a, b) => merge([P(sph(1.0, 6, 4), a, { p: [0, 0.2, 0], s: [1.5, 0.7, 1.1], shade: 0.66 }), P(sph(0.8, 5, 4), a, { p: [1.2, 0.1, 0.3], s: [1.1, 0.75, 1], shade: 0.72 }), P(sph(0.75, 5, 4), b, { p: [-1.2, 0.05, 0.1], s: [1.1, 0.75, 1], shade: 0.72 }), P(sph(0.7, 5, 4), a, { p: [0.3, 0.75, 0], shade: 0.95 })]);
const cloudGeo = (a, b) => merge([P(sph(1.0, 9, 6), a, { p: [0, 0.2, 0], s: [1.5, 0.7, 1.1], shade: 0.66 }), P(sph(0.8, 8, 6), a, { p: [1.2, 0.1, 0.3], s: [1.1, 0.75, 1], shade: 0.72 }), P(sph(0.75, 8, 6), b, { p: [-1.2, 0.05, 0.1], s: [1.1, 0.75, 1], shade: 0.72 }), P(sph(0.7, 8, 6), a, { p: [0.3, 0.75, 0], shade: 0.95 })]);
const skyIsleGeo = () => merge([P(cyl(4.2, 3.8, 1.2, 9), '#6cc85c', { p: [0, 0, 0], shade: 0.9 }), P(cyl(3.8, 2.4, 2.4, 8), '#b08a68', { p: [0, -1.7, 0], shade: 0.7 }), P(cone(2.4, 4.4, 7), '#8e6a54', { p: [0, -5.0, 0], r: [Math.PI, 0, 0], shade: 0.6 }), P(ico(1.5, 0), '#4aa850', { p: [-1.6, 2.2, 0], shade: 0.8 }), P(ico(1.1, 0), '#ff9ac0', { p: [1.6, 1.8, -0.6], shade: 0.85 }), P(ico(0.9, 0), '#4aa850', { p: [0.4, 1.5, -1.8], shade: 0.8 })]);
const rainbowGeo = () => merge(['#ff5a5a', '#ffb04a', '#fff06a', '#6aff8a', '#5ab4ff', '#b07aff'].map((c, i) => P(new THREE.TorusGeometry(30 - i * 1.5, 0.78, 3, 40, Math.PI), c, { p: [0, -8, 0], shade: 1 })));
// 空の雲(やわらかい 白。自分で 光るので 岩に 見えない)
const softCloud = (a, b) => merge([[0, 0, 0, 1.25, 0.72], [1.25, -0.12, 0.25, 0.85, 0.7], [-1.3, -0.14, 0.1, 0.8, 0.7], [0.45, 0.55, -0.1, 0.8, 0.85], [-0.55, 0.42, 0.1, 0.66, 0.85], [2.0, -0.26, 0, 0.5, 0.7], [-2.0, -0.28, 0, 0.46, 0.7]].map((q, i) => P(sph(q[3], 8, 6), i < 5 ? a : b, { p: [q[0], q[1], q[2]], s: [1.15, q[4], 1], shade: 0.84 })));
// 6面 こおり: オーロラの まく(上ほど うすい)
const auroraGeo = () => { const g = new THREE.PlaneGeometry(46, 16, 22, 5), p = g.attributes.position, col = new Float32Array(p.count * 3), a = new THREE.Color('#3affa0'), b = new THREE.Color('#5a9aff'), d = new THREE.Color('#d06aff'), c = new THREE.Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) / 16 + 0.5; p.setZ(i, Math.sin(x * 0.28) * 4); p.setY(i, p.getY(i) + Math.sin(x * 0.17) * 2.5); if (y < 0.5) c.lerpColors(a, b, y * 2); else c.lerpColors(b, d, y * 2 - 1); const k = Math.sin(Math.min(1, y * 1.45) * 3.14) * (0.6 + 0.4 * Math.sin(x * 1.7)) * Math.pow(Math.max(0, 1 - Math.pow(x / 23, 2)), 1.6); col[i * 3] = c.r * k; col[i * 3 + 1] = c.g * k; col[i * 3 + 2] = c.b * k; } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; };

// mat: 'lit' = 自分で光る(暗い所でも 同じ明るさ) / 'add' = 光のすじ。x0 = まん中に置く。ry = 向きを決める。wet = 川の上でもよい
const KINDS = {
  tree: { geo: () => PROPS.tree(['#3f9a3a', '#6b4a2a']), max: 70 },
  tree2: { geo: () => PROPS.tree(['#58ae46', '#6b4a2a']), max: 50 },
  pine: { geo: () => PROPS.pine(['#2f8a4a', '#6b4a2a']), max: 40 },
  bigtree: { geo: () => PROPS.bigtree(['#3a9440', '#6b4a2a']), max: 26 },
  bush: { geo: () => PROPS.bush(['#4aa844']), max: 60 },
  flower: { geo: () => PROPS.flower(['#ff7ab0', '#ffe04a']), max: 70 },
  flower2: { geo: () => PROPS.flower(['#ffffff', '#7ab0ff']), max: 50 },
  rock: { geo: () => PROPS.rock(['#a8a498']), max: 40 },
  fence: { geo: () => PROPS.fence(['#b08a58']), max: 40, ry: () => 0 },
  windmill: { geo: () => PROPS.windmill(['#f0e2c0', '#c8503a']), max: 8 },
  cloud: { geo: () => softCloud('#ffffff', '#f2f8ff'), max: 30, mat: 'lit', fog: false },
  house: { geo: () => houseGeo('#d0503a', '#f4ead0'), max: 26, ry: (side) => (side > 0 ? -1.2 : 1.2) + rnd(-0.4, 0.4) },
  house2: { geo: () => houseGeo('#3a6cc8', '#f0e6d2'), max: 20, ry: (side) => (side > 0 ? -1.2 : 1.2) + rnd(-0.4, 0.4) },
  hay: { geo: haystackGeo, max: 20 },
  reed: { geo: reedGeo, max: 70 },
  lily: { geo: lilyGeo, max: 40, wet: true },
  arch: { geo: () => PROPS.archBranch(['#3a9440', '#6b4a2a']), max: 8, x0: true, wet: true },
  // もり
  gtrunk: { geo: gtrunkGeo, max: 70 }, fern: { geo: fernGeo, max: 80 }, vine: { geo: vineGeo, max: 40, wet: true }, stump: { geo: () => PROPS.stump(['#8a6640']), max: 24 },
  shaft: { geo: shaftGeo, max: 18, mat: 'add', ry: () => 0, wet: true }, mush: { geo: () => PROPS.mushroom(['#e85a42']), max: 50 },
  gmushA: { geo: () => glowmushGeo('#4ae0ff', '#e8ffff'), max: 60, mat: 'lit' }, gmushB: { geo: () => glowmushGeo('#c87aff', '#ffe8ff'), max: 60, mat: 'lit' }, gmushC: { geo: () => glowmushGeo('#7affa0', '#f4fff0'), max: 40, mat: 'lit' },
  // どうくつ
  cwall: { geo: () => cwallGeo('#7a7690', '#6a6680'), max: 50 }, stag: { geo: () => stagGeo('#8a86a0', '#76728c'), max: 60 }, stal: { geo: () => stalGeo('#7e7a96', '#6e6a86'), max: 70, wet: true }, crock: { geo: () => PROPS.rock(['#86829a']), max: 40 },
  cryA: { geo: () => cryGeo('#5ad8ff', '#a8f0ff'), max: 60, mat: 'lit' }, cryB: { geo: () => cryGeo('#d08aff', '#f0c8ff'), max: 50, mat: 'lit' }, torch: { geo: () => PROPS.torch(['#ffc04a']), max: 24 },
  cryDn: { geo: () => { const g = cryGeo('#7ae0ff', '#c8a0ff'); g.rotateX(Math.PI); return g; }, max: 40, mat: 'lit', wet: true },
  // はかば
  grave: { geo: () => PROPS.grave(['#a8acc8', '#8084a0']), max: 80, ry: () => rnd(-0.25, 0.25) }, deadtree: { geo: () => PROPS.deadtree(['#5a4c70']), max: 50 }, lantern: { geo: () => PROPS.lantern(['#b0ffd0']), max: 24, ry: () => 0 }, ifence: { geo: () => PROPS.ironfence(['#4a4868']), max: 50, ry: () => 0 }, dbush: { geo: () => PROPS.bush(['#4a7a70']), max: 40 },
  pew: { geo: pewGeo, max: 40, ry: () => rnd(-0.12, 0.12) }, candle: { geo: candleGeo, max: 30, ry: () => 0 }, dcloud: { geo: () => softCloud('#8a80c4', '#7a70b4'), max: 24, mat: 'lit', fog: false },
  // こおり
  ispike: { geo: () => PROPS.icespike(['#7cc4ec', '#c8f0ff']), max: 70 }, iwall: { geo: () => PROPS.icewall(['#4a94cc', '#6ab4e4']), max: 40 }, snow: { geo: () => PROPS.snowmound(['#d8ecfa']), max: 50 }, icic: { geo: () => { const g = PROPS.icespike(['#8ad0f4', '#d0f4ff']); g.rotateX(Math.PI); return g; }, max: 60, wet: true }, spine2: { geo: () => PROPS.pine(['#b8dcec', '#5a6a8a']), max: 60 }, icry: { geo: () => cryGeo('#7ae8ff', '#c8a8ff'), max: 40, mat: 'lit' },
  aurora: { geo: auroraGeo, max: 12, mat: 'add', op: 0.34, ry: (s) => s * 0.25, wet: true },
  // てんくう
  cmound: { geo: () => moundGeo('#e8b8cc', '#d49cc0'), max: 90, mat: 'lit', wet: true }, dmound: { geo: () => moundGeo('#8280b4', '#6c6a9c'), max: 90, mat: 'lit', wet: true }, cwisp: { geo: () => moundGeo('#f4ccd8', '#e6b4cc'), max: 40, mat: 'lit', wet: true },
  isleB: { geo: skyIsleGeo, max: 26, wet: true, ry: () => rnd(-0.6, 0.6) }, rainbow: { geo: rainbowGeo, max: 3, mat: 'add', op: 0.42, x0: true, wet: true }, temple: { geo: () => merge([P(cyl(3.6, 3.0, 1.2, 9), '#6cc85c', { p: [0, 0, 0], shade: 0.9 }), P(cone(3.0, 4.2, 7), '#a88468', { p: [0, -2.6, 0], r: [Math.PI, 0, 0], shade: 0.6 }), ...[0, 1, 2, 3, 4, 5].map((i) => P(cyl(0.26, 0.3, 3.4, 6), '#fff4e8', { p: [Math.cos(i * 1.047) * 2.2, 2.2, Math.sin(i * 1.047) * 2.2], shade: 0.85 })), P(cone(3.0, 1.7, 8), '#ff9a7a', { p: [0, 4.8, 0], shade: 0.85 })]), max: 14, wet: true },
  // やみのもり
  dtree: { geo: () => PROPS.darktree(['#2e7a78', '#5a4a80']), max: 80 }, dtree2: { geo: () => PROPS.darktree(['#4a5aa0', '#4a3a70']), max: 60 }, eyes: { geo: () => eyesGeo('#ffe04a'), max: 60, mat: 'lit', ry: () => 0 }, eyesR: { geo: () => eyesGeo('#ff6a8a'), max: 40, mat: 'lit', ry: () => 0 }, vmush: { geo: () => merge([P(cyl(0.16, 0.24, 1.1, 6), '#e8d8ff', { p: [0, 0.55, 0], shade: 1 }), P(sph(0.75, 9, 6), '#c06aff', { p: [0, 1.15, 0], s: [1, 0.6, 1], shade: 0.95 }), P(sph(0.16, 5, 4), '#ffffff', { p: [0.3, 1.5, 0.4], shade: 1 })]), max: 70, mat: 'lit' }, webS: { geo: () => { const a = []; for (let i = 0; i < 6; i++) { const t = i * Math.PI / 6; a.push(P(box(6, 0.07, 0.07), '#b8a8e0', { r: [0, 0, t], shade: 1 })); } for (const r of [1, 1.9, 2.8]) for (let i = 0; i < 12; i++) { const t = (i + 0.5) * Math.PI / 6; a.push(P(box(r * 0.52, 0.07, 0.07), '#b8a8e0', { p: [Math.cos(t) * r * 0.966, Math.sin(t) * r * 0.966, 0], r: [0, 0, t + 1.5708], shade: 1 })); } return merge(a); }, max: 30, mat: 'lit', ry: () => rnd(-0.4, 0.4) },
  // しろのまえ
  crail: { geo: () => merge([P(box(0.8, 1.3, 4.6), '#8a8aa4', { p: [0, 0.65, 0], shade: 0.75 }), P(box(1.1, 0.7, 1.2), '#a4a4bc', { p: [0, 1.5, 0] }), P(box(1.6, 9, 2.0), '#5c5c7a', { p: [0, -4.8, 0], shade: 0.5 })]), max: 60, ry: () => 0 }, brazier: { geo: () => PROPS.brazier(['#ffb03a']), max: 40, ry: () => 0 }, banner: { geo: () => PROPS.banner(['#d0405a']), max: 40, ry: (s) => (s > 0 ? -1.57 : 1.57) }, cwall: { geo: () => PROPS.castlewall(['#5a5a80', '#7c7ca4']), max: 44, ry: () => 0 }, tower: { geo: () => PROPS.tower(['#66668e', '#8686ae', '#5c4a7c']), max: 26, ry: () => 0 }, cannonp: { geo: () => { const g = PROPS.cannonprop(['#4a4a60']); g.scale(2.2, 2.2, 2.2); return g; }, max: 16, ry: () => 0 }, cliff: { geo: () => merge([P(cyl(2.4, 4.2, 18, 6), '#565674', { p: [0, -11, 0], shade: 0.5 }), P(cyl(2.6, 2.4, 1.2, 6), '#5a7a6a', { p: [0, -1.6, 0] })]), max: 50 }, dpine: { geo: () => PROPS.pine(['#3a5a6a', '#4a3a4a']), max: 60 },
  // まおうのしろ
  dpill: { geo: () => PROPS.darkpillar(['#7a5490', '#a47ab8', '#ff4a6a']), max: 40, ry: () => 0 }, torchR: { geo: () => PROPS.torch(['#ff7a4a']), max: 30 }, statue: { geo: () => merge([P(box(1.8, 1.6, 1.8), '#54406a', { p: [0, 0.8, 0], shade: 0.7 }), P(sph(0.95, 8, 6), '#8a76a4', { p: [0, 2.7, 0], s: [1, 1.2, 0.8], shade: 0.75 }), P(sph(0.6, 8, 6), '#9a86b4', { p: [0, 4.1, 0], shade: 0.8 }), ...[-1, 1].flatMap((s) => [P(cone(0.16, 0.7, 4), '#d8c8e8', { p: [s * 0.36, 4.75, 0], r: [0, 0, -s * 0.3] }), P(cone(0.9, 2.2, 3), '#6a567e', { p: [s * 1.35, 3.3, -0.3], r: [0, 0, -s * 0.8], s: [1, 1, 0.25] }), P(sph(0.12, 5, 4), '#ff5a6a', { p: [s * 0.2, 4.15, 0.52], shade: 1 })])]), max: 30, ry: (s) => (s > 0 ? -0.9 : 0.9) }, rbanner: { geo: () => merge([P(box(2.4, 7, 0.12), '#c02a4a', { p: [0, 0, 0], shade: 0.85 }), P(box(2.5, 0.3, 0.2), '#ffd24a', { p: [0, 3.5, 0], shade: 1 }), P(cone(1.2, 1.6, 4), '#c02a4a', { p: [0, -4.1, 0], r: [Math.PI, 0.785, 0], s: [1, 1, 0.1] }), P(cyl(0.7, 0.7, 0.16, 10), '#ffd24a', { p: [0, 0.6, 0.05], r: [1.57, 0, 0], shade: 1 })]), max: 24, ry: () => 0 }, redwin: { geo: () => merge([P(box(2.2, 7, 0.2), '#ff7a5a', { p: [0, 0, 0], shade: 1 }), P(cone(1.55, 2.4, 4), '#ffb06a', { p: [0, 4.6, 0], r: [0, 0.785, 0], s: [1, 1, 0.12], shade: 1 }), P(box(0.2, 9, 0.3), '#3a2048', { p: [0, 0.8, 0.1] }), P(box(2.4, 0.2, 0.3), '#3a2048', { p: [0, 1.6, 0.1] }), P(box(2.4, 0.2, 0.3), '#3a2048', { p: [0, -1.4, 0.1] })]), max: 26, mat: 'lit', ry: (s) => (s > 0 ? -1.35 : 1.35) }, gchand: { geo: () => merge([P(new THREE.TorusGeometry(2.2, 0.22, 5, 14), '#ffd24a', { r: [1.57, 0, 0], shade: 1 }), P(box(0.12, 9, 0.12), '#c8a040', { p: [0, 4.5, 0] }), ...[0, 1, 2, 3, 4, 5].map((i) => P(cone(0.28, 0.9, 5), '#fff0a0', { p: [Math.cos(i * 1.047) * 2.2, 0.6, Math.sin(i * 1.047) * 2.2], shade: 1 }))]), max: 12, mat: 'lit', x0: true, wet: true },
  // かざん
  lrock: { geo: () => PROPS.lavarock(['#5a423e', '#ff9a3a']), max: 70 }, vent: { geo: () => PROPS.vent(['#6a4a40', '#ffc04a']), max: 40 }, volc: { geo: () => PROPS.volcano(['#5a3a34', '#ff9a3a']), max: 10 }, spire: { geo: spireGeo, max: 50 }, btree: { geo: () => PROPS.deadtree(['#4a3230']), max: 30 }, smoke: { geo: () => softCloud('#6e4c4c', '#5e4042'), max: 24, mat: 'lit', fog: false },
};

// ---- ゾーン(場所の種類): props = [形, 100 進むごとの数, x の近い所, 遠い所, 大きさ 小〜大, (高さ)]
//   strip: 'road' 道 / 'river' 川(色は 面の theme で変わる)。shell: 天井つきの場所('cave' どうくつ / 'hall' 大広間 / 'church' 教会 / 'crater' 火口)
//   mood: その場所の 光・霧(書かない物は 面の theme の mood のまま。なめらかに変わる)。air: [色, 上がる速さ, 大きさ] ただよう光
const ZONES = {
  meadow: { strip: 'road', props: [
    ['tree', 16, 9, 40, 1.5, 2.8], ['tree2', 9, 16, 70, 2.2, 3.6], ['bigtree', 2.2, 20, 60, 1.0, 1.5], ['bush', 12, 4.5, 26, 1.0, 1.9],
    ['flower', 18, 2.5, 14, 1.2, 2.0], ['flower2', 12, 2.5, 16, 1.2, 1.9], ['rock', 6, 5, 24, 0.9, 2.0], ['fence', 5, 3.9, 3.95, 1.2, 1.2],
    ['cloud', 2.4, 20, 64, 1.6, 3.2, [11, 26]],
  ] },
  // 走る場面の 広い道(rw = 道の はば)
  michi: { strip: 'road', rw: 13.4, props: [
    ['tree', 16, 11, 40, 1.5, 2.8], ['tree2', 9, 17, 70, 2.2, 3.6], ['bigtree', 2.2, 21, 60, 1.0, 1.5], ['bush', 14, 7.8, 26, 1.0, 1.9],
    ['flower', 24, 7.2, 14, 1.2, 2.0], ['flower2', 16, 7.2, 16, 1.2, 1.9], ['rock', 6, 8, 24, 0.9, 2.0], ['fence', 9, 7.1, 7.2, 1.2, 1.2], ['hay', 3, 9, 20, 1.0, 1.6],
    ['cloud', 2.4, 20, 64, 1.6, 3.2, [11, 26]],
  ] },
  village: { strip: 'road', props: [
    ['house', 9, 10, 34, 1.2, 1.7], ['house2', 7, 11, 44, 1.2, 1.8], ['hay', 6, 6, 20, 1.0, 1.6], ['fence', 12, 3.9, 3.95, 1.2, 1.2], ['windmill', 1.6, 22, 44, 1.6, 2.2],
    ['tree', 8, 9, 50, 1.5, 2.6], ['bush', 8, 5, 24, 1.0, 1.8], ['flower', 14, 2.5, 12, 1.2, 2.0], ['cloud', 2.4, 20, 64, 1.6, 3.2, [11, 26]],
  ] },
  river: { strip: 'river', props: [
    ['reed', 30, 9.6, 12.5, 1.0, 1.7], ['lily', 8, 3, 8.5, 0.9, 1.5], ['rock', 9, 10, 20, 1.2, 2.6], ['tree', 14, 13, 44, 1.8, 3.0], ['bigtree', 3.5, 16, 40, 1.0, 1.4],
    ['bush', 12, 11, 26, 1.2, 2.0], ['flower2', 10, 11, 18, 1.2, 1.9], ['cloud', 2.4, 20, 64, 1.6, 3.2, [12, 26]],
  ] },
  tunnel: { strip: 'river', props: [      // 川の 木のトンネル(はやい所)
    ['arch', 3.2, 0, 0, 1.55, 1.55], ['reed', 34, 9.6, 12.5, 1.0, 1.8], ['lily', 10, 3, 8.5, 0.9, 1.5], ['rock', 8, 10.5, 18, 1.2, 2.4], ['pine', 14, 15, 40, 1.6, 2.6], ['bush', 14, 11, 24, 1.2, 2.0],
  ] },
  rapids: { strip: 'river', props: [      // ボスを追いかける 大きな川(岩と 松)
    ['reed', 30, 9.6, 12.5, 1.0, 1.8], ['lily', 6, 3, 8.5, 0.9, 1.5], ['rock', 14, 10.5, 22, 1.4, 3.0], ['pine', 16, 14, 46, 1.8, 3.0], ['tree', 8, 13, 44, 1.8, 3.0], ['bush', 10, 11, 26, 1.2, 2.0], ['cloud', 2.4, 20, 64, 1.6, 3.2, [12, 26]],
  ] },
  // ---- 2面 もり
  grove: { strip: 'road', air: ['#fff6b0', 0.3, 0.5], props: [
    ['gtrunk', 9, 9.5, 46, 0.8, 1.3], ['bigtree', 4, 13, 44, 1.2, 1.7], ['fern', 22, 4.6, 24, 0.9, 1.7], ['bush', 9, 5, 24, 1.1, 2.0], ['mush', 9, 4.4, 14, 1.0, 1.9], ['stump', 4, 5, 14, 1.2, 1.8], ['flower2', 12, 2.6, 12, 1.2, 1.9], ['vine', 5, 5, 16, 0.9, 1.4, [14, 18]], ['shaft', 2.4, 6, 30, 1.0, 1.3],
  ] },
  deep: { strip: 'road', air: ['#d8ffb0', 0.3, 0.5], mood: { fog: '#64a070', far: 165, hemi: 1.4, sun: 1.2, sky: '#c8f0d0' }, props: [
    ['gtrunk', 16, 9, 40, 0.9, 1.5], ['fern', 28, 4.4, 24, 1.0, 1.9], ['bush', 9, 5, 22, 1.2, 2.1], ['mush', 8, 4.4, 12, 1.2, 2.2], ['stump', 4, 5, 14, 1.2, 1.9], ['vine', 12, 4, 15, 1.0, 1.6, [13, 17]], ['shaft', 2.2, 7, 30, 1.0, 1.3],
  ] },
  kinoko: { strip: 'road', air: ['#8af0ff', 1.2, 0.7], mood: { fog: '#2c5a78', near: 55, far: 165, hemi: 1.15, hemiC: '#b8d8ff', sun: 0.6, sky: '#4a78a0', ground: '#7aa0c0' }, props: [
    ['gmushA', 9, 11.5, 32, 1.7, 4.8], ['gmushB', 8, 12, 34, 1.9, 5.6], ['gmushC', 6, 5.2, 9, 0.7, 1.4], ['gmushA', 4, 5.4, 9, 0.6, 1.2], ['gtrunk', 6.5, 13, 42, 1.0, 1.5], ['fern', 10, 4.6, 20, 1.0, 1.7], ['vine', 7, 5, 15, 1.0, 1.5, [13, 17]],
  ] },
  stream: { strip: 'river', air: ['#fff6b0', 0.3, 0.5], props: [
    ['gtrunk', 10, 12.5, 46, 0.9, 1.4], ['bigtree', 4, 14, 40, 1.2, 1.6], ['reed', 24, 9.6, 12.5, 1.0, 1.8], ['fern', 16, 10.5, 24, 1.1, 1.9], ['rock', 9, 10.4, 20, 1.2, 2.6], ['lily', 8, 3, 8.5, 1.0, 1.6], ['mush', 6, 10.5, 16, 1.4, 2.2], ['vine', 6, 6, 16, 1.0, 1.5, [14, 18]], ['shaft', 2, 8, 30, 1.0, 1.3],
  ] },
  // ---- 3面 どうくつ
  cavein: { strip: 'road', shell: 'cave', props: [
    ['cwall', 9, 14, 18, 1.0, 1.6], ['stag', 14, 6, 16, 0.8, 1.7], ['stal', 14, 3, 15, 0.8, 1.7, [16, 17.5]], ['crock', 10, 4.5, 14, 1.0, 2.0], ['cryA', 6, 6, 15, 0.8, 1.5], ['torch', 5, 4.6, 5, 1.5, 1.7],
  ] },
  rapid: { strip: 'river', shell: 'cave', air: ['#8ae0ff', 0.6, 0.45], props: [
    ['cwall', 12, 13.5, 17, 1.0, 1.6], ['stag', 10, 10.4, 15, 0.9, 1.6], ['stal', 20, 3, 15, 0.9, 1.8, [15.5, 17.5]], ['crock', 12, 10.2, 14, 1.2, 2.2], ['cryA', 9, 10.4, 15, 1.0, 1.8], ['cryB', 4, 10.6, 15, 1.0, 1.6],
  ] },
  hall: { strip: 'road', shell: 'hall', air: ['#c8e8ff', 0.8, 0.7], mood: { fog: '#3a3a86', near: 70, far: 190, hemi: 1.6, hemiC: '#d8dcff', sun: 1.1 }, props: [
    ['cryA', 16, 9, 30, 1.4, 4.2], ['cryB', 14, 10, 30, 1.4, 4.6], ['cryDn', 14, 3, 24, 1.6, 3.6, [24, 27]], ['cwall', 7, 21, 28, 1.6, 2.4], ['crock', 8, 5, 20, 1.2, 2.2],
  ] },
  lake: { strip: 'river', shell: 'hall', air: ['#a8e0ff', 0.6, 0.6], mood: { fog: '#2c3c78', near: 70, far: 190, hemi: 1.5, hemiC: '#d0dcff', sun: 1.1 }, props: [
    ['cryA', 12, 11, 28, 1.6, 3.8], ['cryB', 7, 12, 28, 1.6, 3.8], ['cryDn', 9, 5, 24, 1.4, 3.0, [24, 27]], ['stag', 12, 10.6, 26, 1.2, 2.4], ['cwall', 8, 20, 27, 1.6, 2.6], ['crock', 10, 10.4, 20, 1.4, 2.6],
  ] },
  // ---- 4面 はかば
  graves: { strip: 'road', air: ['#a8ffd8', 0.5, 0.55], props: [
    ['grave', 26, 5, 34, 1.3, 2.4], ['deadtree', 9, 8, 44, 1.6, 3.0], ['lantern', 5, 4.4, 4.5, 1.5, 1.6], ['ifence', 14, 4.0, 4.05, 1.2, 1.2], ['dbush', 9, 5, 26, 1.2, 2.2], ['dcloud', 2.4, 20, 64, 1.6, 3.2, [13, 26]],
  ] },
  parade: { strip: 'road', air: ['#ffc8f0', 0.8, 0.7], mood: { fog: '#46508c', hemi: 1.5, sky: '#d8c8ff' }, props: [
    ['lantern', 16, 4.4, 4.6, 1.7, 1.9], ['grave', 18, 6, 34, 1.3, 2.6], ['deadtree', 12, 9, 40, 1.8, 3.2], ['ifence', 18, 5.6, 5.7, 1.2, 1.2], ['dbush', 8, 7, 26, 1.2, 2.2], ['dcloud', 2.4, 20, 64, 1.6, 3.2, [13, 26]],
  ] },
  church: { strip: 'road', shell: 'church', air: ['#ffe8b0', 0.4, 0.5], mood: { fog: '#4a3c70', near: 60, far: 170, hemi: 1.5, hemiC: '#ffe8d8', sun: 0.9, ground: '#ff9ae0' }, props: [
    ['pew', 14, 7.4, 8.4, 1.0, 1.1], ['candle', 10, 4.7, 4.8, 1.3, 1.4],
  ] },
  moor: { strip: 'river', air: ['#a8ffd8', 0.7, 0.6], mood: { fog: '#38507e' }, props: [
    ['grave', 14, 10.6, 34, 1.4, 2.6], ['deadtree', 14, 11, 44, 1.8, 3.4], ['dbush', 12, 10.6, 26, 1.3, 2.4], ['lantern', 5, 10.2, 10.6, 1.6, 1.8], ['dcloud', 2.4, 20, 64, 1.6, 3.2, [12, 26]],
  ] },
  // ---- 5面 かざん
  ash: { strip: 'road', air: ['#ffb05a', 2.0, 0.5], props: [
    ['lrock', 18, 5, 34, 1.2, 2.8], ['spire', 7, 11, 44, 0.8, 1.5], ['vent', 9, 5, 24, 1.3, 2.4], ['btree', 7, 7, 30, 1.4, 2.4], ['volc', 0.9, 34, 60, 1.4, 2.2], ['smoke', 2.4, 20, 64, 1.6, 3.2, [13, 26]],
  ] },
  lava: { strip: 'river', air: ['#ffc04a', 3.0, 0.6], mood: { fog: '#7e3622', hemi: 1.6 }, props: [
    ['lrock', 24, 10.2, 34, 1.4, 3.2], ['spire', 12, 12, 40, 0.9, 1.6], ['vent', 9, 10.4, 20, 1.4, 2.4], ['volc', 0.9, 34, 60, 1.4, 2.2], ['smoke', 2.4, 20, 64, 1.6, 3.2, [13, 26]],
  ] },
  // ---- 6面 こおり
  icecave: { strip: 'road', shell: 'cave', air: ['#e8fbff', -0.6, 0.45], props: [
    ['iwall', 7, 14, 18, 0.9, 1.4], ['ispike', 18, 5.4, 16, 0.9, 2.0], ['icic', 16, 3, 15, 1.0, 2.2, [15.5, 17]], ['snow', 12, 4.4, 14, 1.0, 2.0], ['icry', 5, 6, 14, 0.9, 1.6],
  ] },
  iceslide: { strip: 'river', shell: 'cave', air: ['#e8fbff', -0.6, 0.45], props: [
    ['iwall', 8, 14, 18, 0.9, 1.4], ['ispike', 14, 10.2, 16, 1.0, 2.2], ['icic', 20, 3, 15, 1.0, 2.4, [15, 17]], ['snow', 10, 10.2, 14, 1.2, 2.2], ['icry', 8, 10.4, 14, 1.0, 1.8],
  ] },
  aurora: { strip: 'road', air: ['#ffffff', -1.6, 0.42], mood: { fog: '#284578', near: 55, far: 180, hemi: 1.25, hemiC: '#a8ccff', sun: 0.65, night: 1, ground: '#a8c0e4' }, props: [
    ['aurora', 1.8, 14, 60, 1.0, 1.7, [16, 24]], ['spine2', 18, 8, 46, 1.4, 3.0], ['snow', 14, 4.6, 30, 1.2, 2.6], ['ispike', 10, 6, 34, 1.2, 2.6], ['icry', 5, 5.4, 20, 1.0, 1.8],
  ] },
  // ---- 7面 てんくう(gy = 地面の 高さ。下は 雲の海)
  skysea: { strip: null, air: ['#ffffff', 0.2, 0.5], mood: { gy: -13 }, props: [
    ['cmound', 26, 2, 70, 4, 9, [-14, -10]], ['cwisp', 6, 13, 50, 1.4, 3.4, [-3, 9]], ['isleB', 3, 17, 50, 0.9, 2.0, [-6, 6]], ['temple', 1.4, 18, 44, 1.0, 1.8, [-5, 4]],
  ] },
  skyisle: { strip: null, air: ['#ffe8f0', 0.4, 0.5], mood: { gy: -13, fog: '#d890b4', sky: '#f8e4ee' }, props: [
    ['cmound', 22, 2, 70, 4, 9, [-14, -10]], ['isleB', 9, 12, 40, 0.9, 2.2, [-7, 8]], ['temple', 4, 13, 36, 1.0, 1.9, [-6, 5]], ['rainbow', 0.9, 0, 0, 1, 1.25, [-2, 0]],
  ] },
  thunder: { strip: null, air: ['#fff6a0', -3.0, 0.35], mood: { gy: -13, fog: '#5c5c94', near: 45, far: 160, hemi: 1.3, hemiC: '#d0d0ff', sun: 0.6, sky: '#7a7ab4', ground: '#8888c0' }, props: [
    ['dmound', 28, 2, 70, 4, 9, [-14, -9]], ['dmound', 9, 12, 40, 2.4, 5, [-4, 16]], ['isleB', 2, 17, 44, 0.9, 1.8, [-6, 5]],
  ] },
  // ---- 8面 やみのもり
  darkwood: { strip: 'road', air: ['#c0a0ff', 0.6, 0.55], props: [
    ['dtree', 22, 10, 36, 1.2, 2.3], ['dtree2', 14, 12, 42, 1.4, 2.8], ['eyes', 12, 9, 24, 1.6, 2.8, [1, 5]], ['vmush', 16, 4.6, 16, 0.9, 1.9], ['fern', 14, 4.6, 14, 0.9, 1.6],
  ] },
  swamp: { strip: 'river', air: ['#a0ffb0', 1.0, 0.6], mood: { fog: '#2c4a4c', near: 45, far: 150 }, props: [
    ['dtree', 18, 11, 34, 1.3, 2.4], ['eyesR', 10, 10.5, 24, 1.4, 2.4, [0, 4]], ['vmush', 16, 10.2, 18, 1.1, 2.3], ['webS', 3, 15, 24, 1.0, 1.7, [5, 10]],
  ] },
  eyewood: { strip: 'road', air: ['#ffe04a', 0.3, 0.4], mood: { fog: '#141026', near: 26, far: 105, hemi: 0.95, sun: 0.35, sky: '#4a4468', ground: '#8078a0' }, props: [
    ['dtree2', 18, 10.5, 32, 1.4, 2.6], ['eyes', 34, 8.5, 26, 2.0, 4.2, [1, 9]], ['eyesR', 20, 8.5, 26, 2.0, 3.8, [1, 9]], ['vmush', 8, 4.6, 14, 0.9, 1.6],
  ] },
  // ---- 9面 しろのまえ
  outroad: { strip: 'road', air: ['#c8d8ff', -4.0, 0.3], props: [
    ['dpine', 18, 7.5, 40, 1.3, 2.8], ['rock', 8, 5.4, 26, 0.9, 1.8], ['brazier', 4, 4.8, 5.2, 1.2, 1.4], ['banner', 5, 5.6, 9, 1.1, 1.5],
  ] },
  stbridge: { strip: 'road', air: ['#c8d8ff', -4.0, 0.3], mood: { gy: -17, fog: '#38466e', far: 190 }, props: [
    ['crail', 34, 4.5, 4.7, 1, 1], ['brazier', 5, 4.5, 4.7, 1.1, 1.2, [1.6, 1.7]], ['cliff', 9, 13, 46, 1.0, 2.0, [-6, 2]], ['tower', 1.6, 24, 50, 1.2, 1.9, [-10, -4]],
  ] },
  cgate: { strip: 'road', air: ['#ffb05a', 2.4, 0.45], mood: { fog: '#4a4470' }, props: [
    ['cwall', 20, 11.5, 13.5, 1.0, 1.15], ['tower', 5, 15, 26, 1.1, 1.7], ['brazier', 7, 5, 6.4, 1.2, 1.4], ['banner', 9, 6.6, 9, 1.2, 1.7], ['cannonp', 4, 7.4, 9, 0.8, 1.0],
  ] },
  // ---- 10面 まおうのしろ
  evilroad: { strip: 'road', air: ['#ff9a5a', 3.0, 0.5], props: [
    ['dpill', 9, 7, 14, 0.7, 1.0], ['statue', 7, 5.6, 9, 1.2, 1.7], ['rock', 10, 7, 34, 1.2, 2.6], ['torchR', 8, 4.9, 5.6, 1.2, 1.5], ['tower', 3, 18, 40, 1.2, 2.0],
  ] },
  corridor: { strip: 'road', shell: 'church', air: ['#ffb07a', 0.8, 0.45], mood: { fog: '#4a2450', near: 50, far: 160 }, props: [
    ['dpill', 10, 9.6, 10.2, 0.9, 1.1], ['redwin', 9, 12.0, 12.2, 1.0, 1.15, [7, 7.6]], ['torchR', 12, 7.4, 8.6, 1.3, 1.6], ['statue', 7, 6.4, 7.4, 1.0, 1.3], ['gchand', 2.6, 0, 0, 0.9, 1.1, [14.5, 15]],
  ] },
  magma10: { strip: 'river', shell: 'hall', air: ['#ffd06a', 5.0, 0.6], mood: { fog: '#7a2838', near: 60, far: 180 }, props: [
    ['dpill', 11, 14, 24, 1.3, 2.0], ['statue', 7, 11.5, 15, 1.6, 2.4], ['rbanner', 5, 15, 24, 1.3, 1.8, [12, 17]], ['rock', 8, 10.6, 15, 1.0, 1.9],
  ] },
  throne: { strip: 'road', shell: 'hall', calm: true, air: ['#ffb0e0', 1.2, 0.5], mood: { fog: '#4c2464', near: 70, far: 200, hemi: 1.7 }, props: [
    ['dpill', 12, 14, 16, 1.6, 1.9], ['redwin', 7, 24, 26, 2.0, 2.4, [14, 16]], ['rbanner', 8, 12.5, 13.5, 1.3, 1.5, [11, 13]], ['torchR', 10, 6.4, 8, 1.6, 2.0], ['statue', 5, 9.6, 11, 1.6, 2.0], ['gchand', 2.6, 0, 0, 1.7, 2.0, [20, 22]],
  ] },
  crater: { strip: 'river', shell: 'crater', air: ['#ffd06a', 5.0, 0.7], mood: { fog: '#a83a20', near: 60, far: 180, hemi: 1.6, hemiC: '#ffd8c0', sun: 1.0 }, props: [
    ['lrock', 20, 10.4, 18, 1.4, 3.0], ['spire', 9, 13, 20, 0.7, 1.2], ['vent', 8, 10.4, 16, 1.4, 2.2],
  ] },
};
// ---- うごく物: SWAY = 風で ゆれる(大きさ, はやさ) / FLAME = ゆれる火(色, 高さ, 大きさ) / LIVE = 場所ごとの 鳥・雲のかげ・花びら・きらめき・けむり
const SWAY = { reed: [0.11, 2.1], flower: [0.13, 2.4], flower2: [0.13, 2.2], fern: [0.06, 1.9], bush: [0.035, 1.7], hay: [0.012, 1.5], tree: [0.022, 1.2], tree2: [0.026, 1.1], pine: [0.02, 1.1], bigtree: [0.014, 0.9], vine: [0.09, 1.1], dbush: [0.05, 1.6], deadtree: [0.016, 0.9], dtree: [0.018, 0.9], dtree2: [0.016, 0.8], dpine: [0.022, 1.3], gmushA: [0.03, 1.2], gmushB: [0.03, 1.1], gmushC: [0.05, 1.5], vmush: [0.04, 1.3], mush: [0.03, 1.4], banner: [0.05, 2.6], rbanner: [0.06, 1.9], gchand: [0.05, 1.0], webS: [0.05, 1.5], lantern: [0.03, 1.4], btree: [0.014, 0.9] };
// カメラの前を ふさぐほど 大きい物: 近づいたら 外へ ひらく
const TALL = new Set(['tree', 'tree2', 'bigtree', 'pine', 'gtrunk', 'vine', 'dtree', 'dtree2', 'dpine', 'deadtree', 'btree', 'spine2', 'cryA', 'cryB', 'cryDn', 'icry', 'stal', 'icic', 'stag', 'ispike', 'spire', 'lrock', 'gmushA', 'gmushB', 'isleB', 'temple', 'webS', 'eyes', 'eyesR', 'cwisp', 'cloud', 'dcloud', 'smoke']);
const FLOATY = { isleB: 0.7, temple: 0.6, cwisp: 0.5, cloud: 0.35, dcloud: 0.35, lily: 0.06 };
const FLAME = { torch: ['#ffb04a', 2.15, 1.5], torchR: ['#ff7a4a', 2.15, 1.5], candle: ['#7affd0', 3.5, 1.3], brazier: ['#ffa040', 1.9, 2.0], lantern: ['#b0ffd0', 1.62, 1.3, 0.42] };
const LIVE = {
  meadow: { birds: '#ffffff', shade: 1, petal: ['#ffffff', '#ffc0dc'] }, michi: { birds: '#ffffff', shade: 1, petal: ['#ffffff', '#ffc0dc'] }, village: { birds: '#ffffff', shade: 1, petal: ['#ffe9a0', '#ffffff'] }, river: { birds: '#ffffff', shade: 1, twink: '#ffffff' }, tunnel: { petal: ['#b8e86a', '#e8f08a'], twink: '#ffffff' }, rapids: { birds: '#ffffff', shade: 1, twink: '#ffffff' },
  grove: { shade: 1, petal: ['#b8e86a', '#ffe07a'], birds: '#f0ffd0' }, deep: { petal: ['#a8d85a', '#e0d060'] }, stream: { petal: ['#b8e86a', '#ffe07a'], twink: '#f0ffe0' }, kinoko: { petal: ['#8af0ff', '#e0a8ff'] },
  rapid: { twink: '#c8f0ff' }, lake: { twink: '#c8e0ff' }, graves: { birds: '#2a1e4a', shade: 1 }, parade: { birds: '#2a1e4a', petal: ['#ffc8f0', '#c8d0ff'] }, moor: { birds: '#2a1e4a', twink: '#c8ffe8' },
  ash: { smoke: '#7a6460', birds: '#3a1a18' }, lava: { smoke: '#7a5450', twink: '#ffe08a' }, crater: { twink: '#ffe08a', smoke: '#8a5a50' }, iceslide: { twink: '#ffffff' }, icecave: { snow: 1 }, aurora: { snow: 1 },
  skysea: { birds: '#ffffff' }, skyisle: { birds: '#ffffff', petal: ['#ffd0e8', '#ffffff'] }, darkwood: { birds: '#120c28', petal: ['#a890e0', '#7ac8b0'] }, swamp: { twink: '#a0ffc0' },
  outroad: { birds: '#141c38', shade: 1 }, stbridge: { birds: '#141c38' }, evilroad: { birds: '#1c0814', smoke: '#5a3444' }, magma10: { twink: '#ffe08a' },
};
// 7面の 雲の道(空に うかぶ 走る道)・10面 さいごの 空
ZONES.kumomichi = { strip: 'road', air: ZONES.skyisle.air, mood: { gy: -13, fog: '#e0a4bc', sky: '#fff0f4' }, props: [['cmound', 26, 9, 60, 3, 8, [-13, -7]], ['cwisp', 14, 8, 16, 1.2, 2.4, [-1.2, 0.4]], ['isleB', 6, 15, 44, 0.9, 2.0, [-6, 7]], ['temple', 2, 16, 40, 1.0, 1.8, [-5, 4]], ['rainbow', 0.9, 0, 0, 1, 1.25, [-2, 0]]] };
ZONES.makaisora = { strip: null, air: ['#ff9a6a', 3.0, 0.5], mood: { gy: -15, fog: '#5a1c3c', near: 60, far: 200, sky: '#ffc8d8', ground: '#c08898' }, props: [['dmound', 26, 3, 70, 4, 9, [-16, -11]], ['tower', 3, 20, 48, 1.2, 2.0, [-14, -6]], ['rock', 9, 11, 40, 1.4, 3.4, [-7, 9]]] };
LIVE.kumomichi = LIVE.skyisle; LIVE.makaisora = { birds: '#1c0814' };
// 〜_w = 走る時の 広い道: わきの 物を 道の 外へ よせた 写し
for (const z of ['grove', 'cavein', 'graves', 'ash', 'aurora', 'eyewood', 'outroad', 'corridor']) {
  ZONES[z + '_w'] = Object.assign({}, ZONES[z], { props: ZONES[z].props.map((p) => { const q = p.slice(); if (q[3] > 0 && q[2] < 7.4 && !(q[6] && q[6][0] > 8)) { const d = 7.4 - q[2]; q[2] += d; q[3] = Math.max(q[2] + 0.3, q[3] + d * 0.6); } return q; }) });
  if (LIVE[z]) LIVE[z + '_w'] = LIVE[z];
}
// うらステージ: 形を 足して、どの場所にも うら版('u_' + 名前)を 作る
Object.assign(KINDS, KIND_U); for (const z of Object.keys(ZONES)) { ZONES['u_' + z] = uraZone(ZONES[z]); }
// 天井つきの場所(トンネル)の 半分の幅・高さ・もようの長さ
const SHELLS = { cave: { w: 21, h: 18, tile: 34, rep: 2 }, hall: { w: 34, h: 30, tile: 46, rep: 3 }, church: { w: 13, h: 19, tile: 15, rep: 1, pointed: true }, crater: { w: 25, h: 34, tile: 44, rep: 3 } };

// ---- 地面・道・川・天井の もよう(色は 面の theme から)
const blob = (c, w, h, n, cols, s0, s1, al) => { c.globalAlpha = al; for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; const s = s0 + Math.random() * (s1 - s0); c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, s, s * 0.6, 0, 0, 6.283); c.fill(); } c.globalAlpha = 1; };
const cracks = (c, w, h, n, col, lw) => { c.strokeStyle = col; c.lineCap = 'round'; for (let i = 0; i < n; i++) { let x = Math.random() * w, y = Math.random() * h; c.lineWidth = lw * (0.5 + Math.random()); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (Math.random() - 0.5) * w * 0.22; y += (Math.random() - 0.5) * h * 0.22; c.lineTo(x, y); } c.stroke(); } };
const drawGround = (T) => (c, w, h) => { c.fillStyle = T.base; c.fillRect(0, 0, w, h); blob(c, w, h, 190, [T.dark, T.light, T.dark], 2, 8, 0.5); if (T.crack) cracks(c, w, h, 7, T.crack, 2.4); };
const drawRoad = (T) => (c, w, h) => {
  c.fillStyle = T.base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 200; i++) { c.fillStyle = Math.random() < 0.5 ? T.dark : T.light; c.globalAlpha = 0.4; const s = 1 + Math.random() * 3; c.fillRect(Math.random() * w, Math.random() * h, s * 1.6, s); }
  // 道の はし: まっすぐの帯でなく、草や土が 出たり 入ったり + 小石
  c.globalAlpha = 1; c.fillStyle = T.edge; if (T.neat) { c.fillRect(0, 0, w * 0.07, h); c.fillRect(w * 0.93, 0, w * 0.07, h); c.fillStyle = T.dark; c.fillRect(w * 0.09, 0, w * 0.02, h); c.fillRect(w * 0.89, 0, w * 0.02, h); c.fillStyle = T.light; for (let y = 0; y < h; y += 32) { c.fillRect(w * 0.47, y + 4, w * 0.06, 14); } return; }      // じゅうたん・石だたみは まっすぐ
  c.fillRect(0, 0, w * 0.045, h); c.fillRect(w * 0.955, 0, w * 0.045, h);
  for (let i = 0; i < 46; i++) { const s = 1.5 + Math.random() * 3.4, x = Math.random() < 0.5 ? w * 0.035 : w * 0.965, y = Math.random() * h; c.fillStyle = i % 4 ? T.edge : T.dark; for (const dy of [0, -h, h]) { c.beginPath(); c.ellipse(x + (Math.random() - 0.5) * 2, y + dy, s * 0.8, s * 1.5, 0, 0, 6.283); c.fill(); } }
  for (let i = 0; i < 16; i++) { const x = (Math.random() < 0.5 ? 0.09 : 0.83) * w + Math.random() * w * 0.08, y = 3 + Math.random() * (h - 6); c.fillStyle = T.dark; c.fillRect(x, y + 1, 2.6, 2); c.fillStyle = T.light; c.fillRect(x, y, 2.4, 1.6); }
  c.fillStyle = T.light; for (let y = 0; y < h; y += 32) { c.fillRect(w * 0.47, y + 4, w * 0.06, 14); }
};
const drawWater = (T) => (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, T.edge); g.addColorStop(0.12, T.a); g.addColorStop(0.5, T.b); g.addColorStop(0.88, T.a); g.addColorStop(1, T.edge);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (T.crust) { blob(c, w, h, 34, [T.crust], 5, 13, 0.85); }
  c.fillStyle = T.foam;
  c.strokeStyle = T.foam; c.lineCap = 'round';
  for (let i = 0; i < 40; i++) { c.globalAlpha = (T.soft ? 0.1 : 0.16) + Math.random() * (T.soft ? 0.16 : 0.3); const x = w * (0.08 + Math.random() * 0.84), y = Math.random() * h, l = 8 + Math.random() * 20, b = (Math.random() - 0.5) * 5; c.lineWidth = 1 + Math.random() * 1.6; for (const dy of [0, y + l > h ? -h : h]) { c.beginPath(); c.moveTo(x, y + dy); c.quadraticCurveTo(x + b, y + dy + l / 2, x, y + dy + l); c.stroke(); } }
  c.globalAlpha = 1;
};
// 天井: 岩(ひび・つぶの光つき)と 教会(れんが・色ガラスの窓・はり)
const drawRock = (T) => (c, w, h) => {
  c.fillStyle = T.base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { const x = Math.random() * w, y = Math.random() * h, s = 10 + Math.random() * 30; for (const dx of [0, x > w / 2 ? -w : w]) for (const dy of [0, y > h / 2 ? -h : h]) { c.globalAlpha = 0.55; c.fillStyle = T.light; c.beginPath(); c.ellipse(x + dx, y + dy, s, s * 0.7, 0, 0, 6.283); c.fill(); c.globalAlpha = 0.75; c.fillStyle = i % 3 ? T.base : T.dark; c.beginPath(); c.ellipse(x + dx + 2, y + dy + s * 0.16, s * 0.93, s * 0.62, 0, 0, 6.283); c.fill(); } }
  c.globalAlpha = 1; if (T.crack) cracks(c, w, h, T.cn || 9, T.crack, 3.2);
  if (T.dots) for (let i = 0; i < (T.dn || 40); i++) { c.fillStyle = T.dots[i % T.dots.length]; const x = Math.random() * w, y = Math.random() * h, s = 2 + Math.random() * 4; const q = s * 1.25; for (const dx of [0, x > w / 2 ? -w : w]) for (const dy of [0, y > h / 2 ? -h : h]) for (const [m, al] of [[1, 0.16], [0.62, 0.3], [0.3, 0.95]]) { c.globalAlpha = al; c.beginPath(); c.ellipse(x + dx, y + dy, q * m, q * 1.5 * m, 0, 0, 6.283); c.fill(); } }      // まるく ぼけた 光の つぶ
  c.globalAlpha = 1;
};
const drawChurch = (T) => (c, w, h) => {
  c.fillStyle = T.base; c.fillRect(0, 0, w, h);
  for (let y = 0, r = 0; y < h; y += 16, r++) for (let x = (r % 2) * 10; x < w; x += 20) { c.fillStyle = Math.random() < 0.5 ? T.light : T.dark; c.globalAlpha = 0.35; c.fillRect(x + 1, y + 1, 18, 14); }
  c.globalAlpha = 1; c.fillStyle = T.beam; c.fillRect(0, 0, w, h * 0.12); c.fillRect(w * 0.42, 0, w * 0.03, h); c.fillRect(w * 0.55, 0, w * 0.03, h);
  // 窓は 左右の かべに 1つずつ(横 = 天井をまたぐ向き、たて = 奥行き)
  const G = ['#ff6a7a', '#ffd04a', '#5ad0ff', '#8affa0', '#d08aff'];
  for (const [x0, x1, tip] of [[0.1, 0.33, 1], [0.67, 0.9, -1]]) {
    const X0 = w * x0, X1 = w * x1, cy = h * 0.58, hh = h * 0.24; c.save(); c.beginPath();
    if (tip > 0) { c.moveTo(X0, cy - hh); c.lineTo(X1 - 22, cy - hh); c.quadraticCurveTo(X1, cy - hh * 0.6, X1, cy); c.quadraticCurveTo(X1, cy + hh * 0.6, X1 - 22, cy + hh); c.lineTo(X0, cy + hh); }
    else { c.moveTo(X1, cy - hh); c.lineTo(X0 + 22, cy - hh); c.quadraticCurveTo(X0, cy - hh * 0.6, X0, cy); c.quadraticCurveTo(X0, cy + hh * 0.6, X0 + 22, cy + hh); c.lineTo(X1, cy + hh); }
    c.closePath(); c.lineWidth = 9; c.strokeStyle = T.beam; c.stroke(); c.clip();
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { c.fillStyle = G[(i * 2 + j * 3) % 5]; c.fillRect(X0 + (X1 - X0) * i / 5, cy - hh + hh * 2 * j / 4, (X1 - X0) / 5 - 2, hh / 2 - 2); }
    c.fillStyle = '#fff8d8'; c.beginPath(); c.arc((X0 + X1) / 2 + tip * 14, cy, 12, 0, 6.283); c.fill(); c.restore();
  }
};

// 面の色の もと(theme に書かれていない物は これ)
const BASE = {
  bg: '', horizon: 0.415, fog: '#a9d4a4', near: 75, far: 185, top: '#2f7fd6', grad: ['#3f8fe8', '#8cc8ff', '#dff2ff'],
  night: 0, gy: -0.03, hemi: 1.55, hemiC: '#ffffff', hemiG: '#8ab86a', sun: 1.7, sunC: '#fff2cc', sky: '#ffffff', zone0: 'meadow', zones: [],
  ground: { base: '#62b84c', dark: '#4fa040', light: '#7ccc5c' }, road: { base: '#d2b075', dark: '#b08e58', light: '#ecdcae', edge: '#8fbf5a' },
  river: { edge: '#8ad0c0', a: '#3a9ae0', b: '#2a84d8', foam: '#dff6ff' }, shell: null,
};
let floorS = null, hazeM = null, topC = new THREE.Color(), capM = null, nightM = null, mistM = null;      // 星空(べつの空を かさねる)・どくの きり
let T = BASE, sky = null, ground = null, gen = 0;
const wind = [], motes = [], flock = [], bits = [], shades = [];      // flock = 遠くの鳥・bits = 花びら/雪・shades = 雲のかげ
let smokeT = 0, boltT = 4;     //          // 速さの線(風)・ただよう光
const strips = {}, shells = {}, groups = {}, acc = {}, tmpC = new THREE.Color();
const mood = {};          // いまの 光・霧(なめらかに 目標へ)
let zone = 'meadow', skyPan = 0, skyReady = false;

const SCOL = [-0.5, -0.43, -0.15, 0.15, 0.43, 0.5], SROW = 38, FADE = [0, 1.5, 3.5, 6, 9, 12];
function stripMesh(w, y, order, soft) {
  // 列 = 横の点(両はしは soft の時 すきとおる = 岸が やわらかい)/ 行 = 奥行き(両はしの 12m は こまかく。そこで 細く・うすくなる)
  const X = SCOL, nx = X.length, nr = SROW, n = nx * nr, idx = [], uv = new Float32Array(n * 2);
  for (let j = 0; j < nr; j++) for (let i = 0; i < nx; i++) { uv[(j * nx + i) * 2] = X[i] + 0.5; if (j < nr - 1 && i < nx - 1) { const a = j * nx + i, d = a + nx; idx.push(a, a + 1, d, a + 1, d + 1, d); } }
  const g = new THREE.BufferGeometry(), nor = new Float32Array(n * 3); for (let i = 0; i < n; i++) nor[i * 3 + 1] = 1;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 4).fill(1), 4)); g.setIndex(idx);
  const m = new THREE.Mesh(g, bendy(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, vertexColors: true, transparent: true, depthWrite: false, map: canvasTex(4, 4, (c) => { c.fillStyle = '#888'; c.fillRect(0, 0, 4, 4); }) })));
  m.frustumCulled = false; m.position.y = y; m.renderOrder = order;
  return { m, tex: null, w, tile: 14, d0: Infinity, d1: Infinity, soft, strip: true, key: '' };
}
// トンネルの内がわ: 半円(教会は とがったアーチ)の うすい筒。まん中が原点・幅 ±1・高さ 1・長さ 1
function shellFace(def, c) {      // 入口の かべ(筒の 切り口を かくす)
  const src = shellMesh(def).geometry.attributes.position, NU = 14, pos = [], col = [], idx = [], A = new THREE.Color(c.beam || c.light), B = new THREE.Color(c.base), D = new THREE.Color(c.dark);
  for (let i = 0; i <= NU; i++) { const x = src.getX(i), y = src.getY(i), m = Math.max(Math.abs(x), y * 0.9, 0.001); for (const [k, cc] of [[0, A], [0.07, A], [0.071, B], [1, D]]) { const X = k < 0.5 ? x * (1 + k) : x / m * 2.6, Y = k < 0.5 ? y * (1 + k) : Math.max(0, y / m * 2.0); pos.push(X, k < 0.5 && y < 0.01 ? 0 : Y, 0); col.push(cc.r, cc.g, cc.b); } }
  for (let i = 0; i < NU; i++) for (let j = 0; j < 3; j++) { const a = i * 4 + j, b = a + 4; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, bendy(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }))); m.frustumCulled = false; m.visible = false; return m;
}
function shellMesh(def) {
  const NU = 14, NV = 22, pos = [], uv = [], idx = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const u = i / NU; let x, y;
    if (def.pointed) { const q = u < 0.5 ? u * 2 : (1 - u) * 2, sgn = u < 0.5 ? -1 : 1; if (q < 0.55) { x = 1; y = q / 0.55 * 0.6; } else { const k = (q - 0.55) / 0.45; x = Math.cos(k * 1.35) * (1 - k * 0.18) - (k >= 0.999 ? 1 : 0); if (k >= 0.999) x = 0; y = 0.6 + Math.sin(k * 1.57) * 0.4; } x *= sgn; }
    else { const a = Math.PI * (1 - u); x = Math.cos(a); y = Math.pow(Math.sin(a), 0.62) * 1.02 - 0.02; }
    pos.push(x, y, j / NV - 0.5); uv.push(u * def.rep, 1 - j / NV);
  }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, d = a + NU + 1, e = d + 1; idx.push(a, b, d, b, e, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, bendy(new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })));
  m.frustumCulled = false; m.position.y = -0.4; return m;
}
// 道の はば: 走る場面は 広く(飛びたったら だんだん ふつうの はばへ)
const damp2 = (s) => s.w + (13.4 - s.w) * roadK; let roadK = 0;
const MKEYS = ['near', 'far', 'hemi', 'sun', 'night', 'gy'], CKEYS = ['fog', 'hemiC', 'sky', 'ground'];

let liftY = 0;
export const Scene = {
  strips, shells,
  get riverAt() { return strips.river ? strips.river.d0 : Infinity; },      // 川が始まる距離
  get zone() { return zone; },

  // theme = 面の表の theme({ bg 空の絵, horizon 絵の中の地平線(下から 0〜1), fog 霧の色, … BASE にある物 })
  init(theme = {}) {
    const E = Engine;
    E.torch.intensity = 0; E.sun.position.set(-5, 10, 4);
    E.scene.background = new THREE.Color(BASE.top);
    // 絵の 上のはしが 見えないように、上へ 半分だけ 折りかえして つづける
    const sg = new THREE.PlaneGeometry(1, 1.5); sg.translate(0, 0.25, 0); { const u = sg.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, u.getY(i) * 1.5); }
    sky = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: canvasTex(4, 4, () => {}), fog: false, depthWrite: false, depthTest: false }));
    sky.renderOrder = -10; sky.frustumCulled = false; E.scene.add(sky);
    // 星空: mood の night(0〜1)で ふつうの空に かさなる
    nightM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a1034'); g.addColorStop(0.4, '#152a5e'); g.addColorStop(0.62, '#2a4a86'); g.addColorStop(1, '#1c2c5e'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 130; i++) { c.globalAlpha = 0.4 + Math.random() * 0.6; c.fillStyle = i % 5 ? '#ffffff' : '#ffe9b0'; const s = Math.random() < 0.12 ? 1.8 : 0.9; c.fillRect(Math.random() * w, Math.random() * h * 0.6, s, s); } c.globalAlpha = 1; c.fillStyle = '#3a5a94'; c.beginPath(); c.moveTo(0, h * 0.68); for (let x = 0; x <= w; x += 12) c.lineTo(x, h * (0.6 - 0.05 * Math.abs(Math.sin(x * 0.09)) - 0.03 * Math.sin(x * 0.31))); c.lineTo(w, h * 0.7); c.lineTo(0, h * 0.7); c.fill(); }), fog: false, depthWrite: false, transparent: true, opacity: 0 }));      // depthTest は 切らない(切ると とうめいの物は さいごに描かれるので、ボスや敵の上に かぶさってしまう)
    nightM.renderOrder = -9; nightM.frustumCulled = false; nightM.scale.set(748, 398, 1); nightM.visible = false; E.scene.add(nightM);
    moonInit(E.scene, canvasTex);      // うらステージの 見ている 月
    // トンネルの いちばん奥: かすみの色で ふさぐ(空の絵が 四角く のぞかないように)
    capM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), bendy(new THREE.MeshBasicMaterial({ fog: false }))); capM.frustumCulled = false; capM.visible = false; E.scene.add(capM);
    // どくの きり(むらさきの 波)
    const mg = new THREE.PlaneGeometry(120, 220, 1, 26); mg.rotateX(-Math.PI / 2);
    mistM = new THREE.Mesh(mg, bendy(new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#2e1c58'; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { const x = Math.random() * w, y = Math.random() * h, s = 8 + Math.random() * 18; for (const dx of [0, x > w / 2 ? -w : w]) for (const dy of [0, y > h / 2 ? -h : h]) { c.globalAlpha = 0.4; c.fillStyle = ['#4c3080', '#241448', '#4a7a5a'][i % 7 === 0 ? 2 : i % 2]; c.beginPath(); c.ellipse(x + dx, y + dy, s, s * 0.55, 0, 0, 6.283); c.fill(); } } }, { repeat: true }), transparent: true, opacity: 0.8, depthWrite: false, fog: true })));
    mistM.material.map.repeat.set(6, 11); mistM.position.z = -96; mistM.renderOrder = 3; mistM.frustumCulled = false; mistM.visible = false; E.scene.add(mistM);
    // 地面(奥行きに こまかく分けて、曲がる世界に ついていけるように)
    const gg = new THREE.PlaneGeometry(680, 440, 1, 30); gg.rotateX(-Math.PI / 2);
    ground = new THREE.Mesh(gg, bendy(new THREE.MeshLambertMaterial({ map: canvasTex(4, 4, () => {}) })));
    ground.position.set(0, -0.03, -170); ground.frustumCulled = false; E.scene.add(ground);
    strips.road = stripMesh(7.4, 0.0, -5, false); strips.river = stripMesh(20, 0.02, -4, true);
    floorS = stripMesh(26, -0.01, -6, false); E.scene.add(floorS.m); floorS.tile = 9;      // 教会・お城の ろうかの ゆか
    // 地平線の かすみ: 地面の遠く(霧の色)と 空の絵の さかいを ぼかす
    hazeM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: canvasTex(4, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.35, 'rgba(255,255,255,.12)'); g.addColorStop(0.62, 'rgba(255,255,255,.42)'); g.addColorStop(0.86, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, fog: false }));
    hazeM.scale.set(760, 40, 1); hazeM.renderOrder = -8; hazeM.frustumCulled = false; E.scene.add(hazeM); strips.river.tile = 26; strips.river.flow = 0.35;
    E.scene.add(strips.road.m, strips.river.m);
    for (let i = 0; i < 26; i++) wind.push({ x: 0, y: 0, z: 99, a: 0 });
    for (let i = 0; i < 26; i++) motes.push({ x: 0, y: 0, z: 99, p: rnd(0, 6.28) });
    for (let i = 0; i < 9; i++) flock.push({ x: rnd(-60, 60), y: rnd(0, 5), z: rnd(0, 14), p: rnd(0, 6.28), g: i < 5 ? 0 : 1 });
    for (let i = 0; i < 26; i++) bits.push({ x: rnd(-13, 13), y: rnd(0.5, 12), z: -rnd(4, 80), p: rnd(0, 6.28), s: rnd(0.8, 1.2) });
    for (let i = 0; i < 4; i++) shades.push({ x: rnd(-34, 34), z: -i * 48 - rnd(0, 20), s: rnd(20, 34) });
    this.setTheme(theme);
  },

  // 面の 空・霧・光・地面・道・川・天井 を 入れかえる(前の面の物は ぜんぶ消す)
  setTheme(theme = {}) {
    T = Object.assign({}, BASE, theme); const E = Engine, my = ++gen;
    E.scene.background.set(T.top); topC.set(T.top); E.hemi.groundColor.set(T.hemiG); E.sun.color.set(T.sunC);
    const swap = (mat, tex) => { if (mat.map) mat.map.dispose(); mat.map = tex; if (mat === sky.material) tex.wrapT = THREE.MirroredRepeatWrapping; };
    // 空(まず色のグラデーション。絵が読めたら貼りかえる)
    skyReady = false; swap(sky.material, canvasTex(8, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, T.grad[0]); g.addColorStop(0.45, T.grad[1]); g.addColorStop(0.6, T.grad[2]); g.addColorStop(0.64, T.fog); g.addColorStop(1, T.fog); c.fillStyle = g; c.fillRect(0, 0, w, h); }));
    sky.scale.set(700, 260, 1);
    if (T.bg) new THREE.TextureLoader().load(T.bg, (tex) => {
      if (my !== gen) { tex.dispose(); return; }      // 読んでいる間に 面が変わった
      tex.colorSpace = THREE.SRGBColorSpace; swap(sky.material, tex); skyReady = true;
      try { const cv = document.createElement('canvas'); cv.width = cv.height = 1; const x = cv.getContext('2d'); x.drawImage(tex.image, 0, 0, tex.image.width, 5, 0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; topC.setRGB(d[0] / 255, d[1] / 255, d[2] / 255, THREE.SRGBColorSpace); } catch (e) { /* 色が 読めない時は 面の表の色 */ }
      sky.scale.set(300 * tex.image.width / tex.image.height, 300, 1);
    }, undefined, () => { /* 絵が無くても グラデーションで動く */ });
    const gt = canvasTex(128, 128, drawGround(T.ground), { repeat: true }); gt.repeat.set(34, 22); swap(ground.material, gt);
    const rt = canvasTex(64, 128, drawRoad(T.road), { repeat: true }), wt = canvasTex(128, 128, drawWater(T.river), { repeat: true });
    swap(strips.road.m.material, rt); strips.road.tex = rt; swap(strips.river.m.material, wt); strips.river.tex = wt;
    { const c = (T.shell && T.shell.church) || { base: '#5c5080', dark: '#4a4070', light: '#7a6ca0' }, ft = canvasTex(256, 128, (g, w, h) => { g.fillStyle = c.dark; g.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 12; x++) { g.fillStyle = (x + y) % 2 ? c.base : c.light; g.globalAlpha = 0.55 + Math.random() * 0.25; g.fillRect(x * w / 12 + 1, y * h / 4 + 1, w / 12 - 2, h / 4 - 2); } g.globalAlpha = 1; }, { repeat: true }); swap(floorS.m.material, ft); floorS.tex = ft; }
    strips.river.m.material.emissive.set(T.river.glow || '#000000'); strips.river.flow = T.river.flow || 0.35;      // 溶岩は 自分で光る
    for (const k in shells) { const s = shells[k]; E.scene.remove(s.m, s.face); s.face.geometry.dispose(); s.face.material.dispose(); s.m.geometry.dispose(); s.m.material.map.dispose(); s.m.material.dispose(); delete shells[k]; }
    for (const z of T.zones.concat([T.zone0])) this.need(z);
    for (const k of MKEYS) mood[k] = T[k];
    for (const k of CKEYS) mood[k] = new THREE.Color(k === 'ground' ? '#ffffff' : T[k]);
    zone = T.zone0; this.reset();
  },
  // その場所に いる形・天井を 先に作っておく(遊んでいる間に ひっかからないように)
  need(z) {
    const Z = ZONES[z]; if (!Z) { console.warn('場所の名前が ちがいます:', z); return; }
    for (const p of Z.props) { const k = p[0]; if (groups[k]) continue; const d = KINDS[k];
      const mat = d.mat === 'lit' ? bendy(new THREE.MeshBasicMaterial({ vertexColors: true, fog: d.fog !== false })) : d.mat === 'add' ? bendy(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: d.op || 0.13, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })) : d.fog === false ? bendy(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, fog: false })) : lam();
      groups[k] = { batch: new Batch(d.geo(), mat, d.max, { colors: d.mat === 'add' }), items: [], add: d.mat === 'add' }; acc[k] = 0; }
    if (Z.shell && !shells[Z.shell]) {
      const d = SHELLS[Z.shell], c = (T.shell && T.shell[Z.shell]) || { base: '#4a4860', dark: '#34324a', light: '#5e5c78' }, m = shellMesh(d), tex = canvasTex(512, 512, (g) => { g.scale(2, 2); (d.pointed ? drawChurch : drawRock)(c)(g, 256, 256); }, { repeat: true });
      m.material.map = tex; const face = shellFace(d, c); Engine.scene.add(m, face); shells[Z.shell] = { m, face, tex, w: d.w, h: d.h, tile: d.tile, d0: Infinity, d1: Infinity };
    }
  },

  // z を書くと その場所から 始める(とちゅうから 始める時)。next = [[場所, あと何歩先], …] もう 奥に 見えている 次の場所
  reset(z, next) {
    zone = z || T.zone0; skyPan = 0; const Z = ZONES[zone];
    for (const k in groups) { groups[k].items.length = 0; acc[k] = 0; }
    for (const o of [strips, shells]) for (const k in o) { const on = o === strips ? k === Z.strip : k === Z.shell; o[k].d0 = on ? -1e6 : Infinity; o[k].d1 = Infinity; }
    for (const w of wind) w.z = 99; for (const m of motes) m.z = 99;
    this.lerpMood(1);
    // 最初から景色が見えるように、先に並べておく
    const nx = (next || []).slice();
    for (let d = -20; d < -C.SPAWN_Z; d += 4) { while (nx.length && nx[0][1] <= d) this.setZone(nx.shift()[0], S.dist + d); this.grow(4, S.dist + d); }
    for (const n of nx) this.setZone(n[0]);
  },

  // 場所の種類を切りかえる(奥から 新しい景色が流れてくる)
  setZone(z, at = S.dist - C.SPAWN_Z) {
    if (!ZONES[z]) { console.warn('場所の名前が ちがいます:', z); return; }
    if (z === zone) return;
    const a = ZONES[zone], b = ZONES[z];
    if (a.strip !== b.strip) { if (a.strip) strips[a.strip].d1 = at; if (b.strip) { strips[b.strip].d0 = at; strips[b.strip].d1 = Infinity; } }
    if ((a.shell || '') !== (b.shell || '')) { if (a.shell) shells[a.shell].d1 = at; if (b.shell) { shells[b.shell].d0 = at; shells[b.shell].d1 = Infinity; } for (const k in groups) { const g = groups[k]; g.items = g.items.filter((q) => q.d <= at - 1); } }
    zone = z;
  },
  bk: 0, bolt: 0,
  inShell() { for (const k in shells) if (S.dist >= shells[k].d0 && S.dist < shells[k].d1) return k; return null; },

  // 光・霧を その場所の色へ 近づける(k = 1 で すぐ)
  lerpMood(k) {
    const m = ZONES[zone].mood || {}, E = Engine;
    for (const q of MKEYS) mood[q] += ((m[q] == null ? T[q] : m[q]) - mood[q]) * k;
    for (const q of CKEYS) { tmpC.set(m[q] || (q === 'ground' ? '#ffffff' : T[q])); mood[q].lerp(tmpC, k); }
    E.scene.fog.color.copy(mood.fog); E.scene.fog.near = mood.near; E.scene.fog.far = mood.far; E.hemi.color.copy(mood.hemiC); E.hemi.intensity = mood.hemi; E.sun.intensity = mood.sun;
    // 面の はじまりは 朝のように 少し あかるく あたたかい・ボスの前は 少し 暗く むらさきに(空と かすみを いっしょに かえる)
    const sk = clamp(1 - (S.t || 0) / 10, 0, 1), bk = this.bk, r = (1 + 0.14 * sk) * (1 - 0.2 * bk) + this.bolt, g = (1 + 0.05 * sk) * (1 - 0.27 * bk) + this.bolt, b = (1 - 0.06 * sk) * (1 - 0.1 * bk) + this.bolt;
    const sc = sky.material.color, fc = E.scene.fog.color; sc.copy(mood.sky); sc.r *= r; sc.g *= g; sc.b *= b; E.scene.background.copy(topC).multiply(sc); fc.r *= r; fc.g *= g; fc.b *= b; ground.material.color.copy(mood.ground);
  },

  // dd だけ進んだ分の わきの物を、距離 at の所に生やす
  grow(dd, at) {
    const Z = ZONES[zone], rv = strips.river;
    for (const p of Z.props) {
      const k = p[0], K = KINDS[k]; acc[k] += p[1] * dd / 100;
      while (acc[k] >= 1) {
        acc[k] -= 1;
        const g = groups[k]; if (g.items.length >= K.max) continue;
        const side = Math.random() < 0.5 ? -1 : 1, far = Math.random(), x = K.x0 ? 0 : side * (p[2] + (p[3] - p[2]) * far * far);
        const it = { x, y: p[6] ? rnd(p[6][0], p[6][1]) : 0, d: at + rnd(0, 4), s: rnd(p[4], p[5]), ry: K.x0 ? 0 : K.ry ? K.ry(side) : rnd(0, 6.28) };
        if (it.d >= rv.d0 && it.d < rv.d1 && Math.abs(x) < 9.6 && !K.wet) it.x = side * rnd(10, Z.shell ? 14 : 24);
        g.items.push(it);
      }
    }
  },

  update(dt, dtReal, camX, camY) {
    roadK = S.foot && S.t < 1 ? 1 : damp(roadK, S.foot ? 1 : 0, S.foot ? 1.8 : 0.8, dt);
    const dd = S.v * dt, LV = LIVE[zone] || {};
    this.bk = damp(this.bk, S.phase === 'boss' ? 1 : S.phase === 'mid' ? 0.5 : 0, 0.7, dt); this.bolt = Math.max(0, this.bolt - dt * 2.6);
    if (zone === 'thunder' && (boltT -= dt) < 0) { boltT = boltT < -0.02 ? rnd(4, 8) : 0.16; this.bolt = 0.42; }      // 遠くの いなびかり
    for (const q of flock) { q.x += (q.g ? -5 : 6.5) * dt; if (Math.abs(q.x) > 95) q.x = -Math.sign(q.x) * 95; }
    for (const q of shades) { q.z += dd; q.x += 1.6 * dt; if (q.z > 24) { q.z = -170 - rnd(0, 20); q.x = rnd(-36, 30); } }
    if (LV.petal || LV.snow) for (const q of bits) { q.z += (S.v * 0.8 + 3) * dt; q.y -= (LV.snow ? 2.6 : 1.3) * dt; q.x += Math.sin(S.time * 1.4 + q.p) * 1.8 * dt; if (q.z > 5 || q.y < 0) { q.z = -rnd(50, 90); q.y = rnd(3, 14); q.x = camX + rnd(-13, 13); } }
    if (LV.smoke && (smokeT -= dt) < 0) { smokeT = 0.2; for (const k of ['vent', 'volc', 'lrock']) { const its = groups[k] && groups[k].items; if (!its || !its.length) continue; const it = its[Math.random() * its.length | 0], z = -(it.d - S.dist); if (z > -100 && z < -14) { Fx.puffs(it.x, (k === 'volc' ? 9 : 2) * it.s, z, LV.smoke, 1, 1.5, k === 'volc' ? 7 : 3.2, 1.5); break; } } }
    this.grow(dd, S.dist - C.SPAWN_Z); this.lerpMood(1 - Math.exp(-0.55 * dt));
    ground.material.map.offset.y = (S.dist / 20) % 1; ground.position.y = mood.gy; S.sky = mood.gy < -2 && !ZONES[zone].strip;
    // 空: カメラについてくる(とても遠い物なので)。カーブで 横に流れる
    skyPan = clamp(skyPan - bend.value.x * 9000 * dt, -70, 70);
    skyPan = damp(skyPan, 0, 0.15, dt);
    sky.position.set(camX + skyPan, camY + (skyReady ? 300 * (0.5 - T.horizon) : 30) + bend.value.y * 9000, -330);
    let el = -1; for (let q = 60; q <= 390; q += 30) el = Math.max(el, (bend.value.y * q * q + mood.gy - camY) / (q + 14.5)); hazeM.position.set(camX, camY + 40 * 0.36 + el * 341 + 1, -327);      // 坂で 上下した 地面の 見える はしに あわせる
    moonUpdate(T.moon && !this.inShell(), camX, camY, skyPan, dtReal);
    nightM.visible = mood.night > 0.01; if (nightM.visible) { nightM.material.opacity = mood.night; nightM.position.set(camX + skyPan * 1.2, camY + 64 + bend.value.y * 10800, -400); }
    mistM.visible = S.mist > -2; if (mistM.visible) { mistM.position.y = S.mist + 0.15 * Math.sin(S.time * 2); const mp = mistM.material.map; mp.offset.y = (S.dist / 20) % 1; mp.offset.x = (S.time * 0.03) % 1; mistM.material.opacity = clamp((S.mist + 2) * 0.4, 0, 0.8); }
    // 速さの線: カメラのまわりを 奥から手前へ流れる。はやい所ほど 長く・こく
    for (const w of wind) {
      w.z += S.v * 1.8 * dt;
      if (w.z > 12) { const a = rnd(0, 6.283), r = rnd(6.5, 15); w.z = -rnd(60, 150); w.x = camX + Math.cos(a) * r; w.y = Math.max(0.7, camY - 3 + Math.sin(a) * r * 0.75); w.a = rnd(0, 3.14); }
    }
    // ただよう光(ほたる・火の粉・おばけの火)
    const A = ZONES[zone].air;
    if (A) for (const m of motes) { m.z += S.v * dt; m.y += A[1] * dt; if (m.z > 6) { m.z = m.z > 90 ? -rnd(8, 120) : -rnd(90, 130); m.x = camX + rnd(-15, 15); m.y = rnd(0.5, 13); m.c = A[0]; m.s = A[2]; } }
  },

  // 帯の形: 本当の はし(道 → 川 の つぎ目)だけ、12m かけて 細く・うすく
  shapeStrip(s, len, e0, e1) {
    const key = (e0 ? 1 : 0) + ',' + (e1 ? 1 : 0) + ',' + (e0 || e1 ? len.toFixed(2) : ''); if (key === s.key) return; s.key = key;
    const g = s.m.geometry, p = g.attributes.position.array, u = g.attributes.uv.array, c = g.attributes.color.array, nx = SCOL.length, F = FADE.length, mid = SROW - F * 2, f = Math.min(1, len / 26);
    for (let j = 0; j < SROW; j++) {
      const a = j < F ? FADE[j] * f : j >= SROW - F ? len - FADE[SROW - 1 - j] * f : 12 * f + (len - 24 * f) * (j - F + 1) / (mid + 1), d = Math.min(e0 ? a : 99, e1 ? len - a : 99), k = clamp(d / 12, 0, 1), q = k * k * (3 - 2 * k), z = 0.5 - a / len;
      const w = s.soft ? 0.42 + 0.58 * q + 0.05 * Math.sin(a * 1.9) * (1 - q) : 1, al = clamp(d / 8, 0, 1);
      for (let i = 0; i < nx; i++) { const o = j * nx + i; p[o * 3] = SCOL[i] * w; p[o * 3 + 2] = z; u[o * 2 + 1] = 0.5 - z; c[o * 4 + 3] = s.soft && (i === 0 || i === nx - 1) ? 0 : al; }
    }
    g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = g.attributes.color.needsUpdate = true;
  },
  // 道・川の帯・天井を、見える分だけ 置く
  placeStrip(s, flow) {
    const ov = s.strip && s !== floorS ? 6 : 0, zN = clamp(-(s.d0 - ov - S.dist), -300, 40), zF = clamp(-(s.d1 + ov - S.dist), -300, 40), len = zN - zF;
    if (!(len > 0.5)) { s.m.visible = false; if (s.face) s.face.visible = false; return; }
    s.m.visible = true;
    s.m.scale.set(s === strips.road ? damp2(s) : s.w, s.h || 1, len); s.m.position.z = (zN + zF) / 2; if (s.strip) this.shapeStrip(s, len, zN < 39.9, zF > -299);
    if (s.face) { s.face.visible = zN < 39.9 && zN > -290; if (s.face.visible) { s.face.scale.set(s.w, s.h, 1); s.face.position.set(0, -0.4, zN + 0.05); } }
    s.tex.repeat.set(1, len / s.tile);
    s.tex.offset.y = (((S.dist - zN) / s.tile + flow) % 1 + 1) % 1;
  },

  draw(t) {
    for (const k in strips) this.placeStrip(strips[k], (strips[k].flow || 0) * t);
    if (shells.church) { floorS.d0 = shells.church.d0; floorS.d1 = shells.church.d1; this.placeStrip(floorS, 0); } else floorS.m.visible = false;
    hazeM.material.color.copy(Engine.scene.fog.color);
    capM.visible = false; for (const k in shells) { const s = shells[k]; this.placeStrip(s, 0); if (s.m.visible && s.d1 - S.dist > 290) { capM.visible = true; capM.material.color.copy(Engine.scene.fog.color); capM.scale.set(s.w * 2.4, s.h * 2.4, 1); capM.position.set(0, s.h * 0.4, -286); } }
    const fast = clamp(S.speed - 1, 0, 0.7), k = 0.1 + fast * 0.75, len = 4 + fast * 15;
    for (const w of wind) { if (w.z > -10 - len || (fast < 0.05 && w.y > 9)) continue;      // カメラの そばと、空の上では 出さない(きずに 見えるため)
      Fx.streak.add(w.x, w.y, w.z + len / 2, 0.08, 1, len, 0, 0, w.a, k, k, k); Fx.streak.add(w.x, w.y, w.z + len / 2, 0.08, 1, len, 0, 0, w.a + 1.571, k, k, k); }
    // calm = 飾りを 半分に・隊のまわりは 光を 出さず 地面を 暗く(玉座の間と まおう戦)
    const calm = ZONES[zone].calm; if (calm) { Fx.sh(S.px, -3, 15); Fx.sh(S.px, -1, 8); }
    if (ZONES[zone].air) for (let i = 0; i < motes.length; i++) { const m = motes[i]; if (calm && (i % 2 || (m.z > -34 && Math.abs(m.x - S.px) < 5))) continue; if (m.c && m.z < 0) Fx.g(m.x + Math.sin(t * 1.3 + m.p) * 0.8, m.y, m.z, m.s * (0.8 + 0.4 * Math.sin(t * 4 + m.p)), rgb(m.c), 0.8); }
    const LV = LIVE[zone] || {};
    if (LV.birds && !S.hush) { const c = rgb(LV.birds); for (const q of flock) { const f = Math.sin(t * (6 + q.g) + q.p), x = q.x, y = (q.g ? 24 : 19) + q.y + Math.sin(t * 0.7 + q.p) * 0.8, z = -112 - q.z, w = 1.5; Fx.l(x - w, y + 0.55 + f * 0.7, x, y, z, 0.42, c, 0.85); Fx.l(x + w, y + 0.55 + f * 0.7, x, y, z, 0.42, c, 0.85); } }
    if (LV.shade) for (const q of shades) { const a = clamp((q.z + 170) / 40, 0, 1) * 0.42; Fx.shadow.add(q.x, 0.05, q.z, q.s * 1.5, 1, q.s, 0, 0, 0, a, a, a); }
    if (LV.petal) for (let i = 0; i < 14; i++) { const q = bits[i], c = rgb(LV.petal[i % 2]), a = t * 2.2 + q.p, s = 0.42 * q.s; if (q.z < -3) Fx.drop.add(q.x, q.y, q.z, s, s * (0.35 + 0.5 * Math.abs(Math.sin(a))), 1, 0, 0, a * 0.7, c[0], c[1], c[2]); }
    if (LV.snow) for (const q of bits) if (q.z < -3) { const s = 0.3 * q.s; Fx.drop.add(q.x, q.y, q.z, s, s, 1, 0, 0, 0, 0.95, 0.98, 1); }
    if (LV.twink && strips.river.m.visible) { const c = rgb(LV.twink), st = 9; for (let i = 0; i < 16; i++) { const d = Math.floor(S.dist / st) * st + i * st, z = -(d - S.dist), h = Math.sin(d * 12.9898) * 43758.5453, u = h - Math.floor(h), k = Math.max(0, Math.sin(t * 3 + u * 40)) ** 4; if (z < -4 && k > 0.05) Fx.star.add((u * 2 - 1) * 8, 0.35, z, 1.3 * k, 0.8 * k, 1, 0, 0, 0, c[0], c[1], c[2]); } }
    liftY = damp(liftY, S.phase === 'boss' || S.phase === 'mid' ? 30 : 0, 1.6, 1 / 60);
    for (const k in groups) {
      const sw = SWAY[k], fl = FLAME[k], fo = FLOATY[k], bl = k === 'eyes' || k === 'eyesR';
      const g = groups[k], b = g.batch, its = g.items; b.begin(); const up = k === 'gchand' ? liftY : 0;      // シャンデリアは ボス戦の間 上へ 引っこむ(名前とゲージに かぶらない)
      for (let i = its.length - 1; i >= 0; i--) {
        const it = its[i], z = -(it.d - S.dist);
        if (z > 24) { its[i] = its[its.length - 1]; its.pop(); continue; }
        // 奥で ぱっと 出ないように、地面から だんだん 大きく
        const u = clamp((z + 173) / 26, 0, 1), s = it.s * u * (2 - u); if (s < 0.02) continue;
        const rz = sw ? Math.sin(t * sw[1] + it.x * 0.35 + it.d * 0.06) * sw[0] : 0, yo = z > -8 && TALL.has(k) && it.x ? Math.sign(it.x) * (z + 8) * (z + 8) * 0.05 : 0, y = it.y + up + (it.y > 9 && !fo && !up && Math.abs(it.x) < 11 ? liftY * 0.6 : 0) + (fo ? Math.sin(t * 0.8 + it.d) * fo * it.s * 0.5 : 0);
        const q = g.add ? u * clamp((-z - 16) / 34, 0, 1) : 1; if (q <= 0) continue;      // 光の すじ・にじ・オーロラは 近づくと うすく 消える
        b.add(it.x + yo, y, z, g.add ? it.s : s, bl && (t + it.d * 0.37) % 4.2 < 0.15 ? s * 0.12 : g.add ? it.s : s, g.add ? it.s : s, it.ry, 0, rz, q, q, q);
        if (fl && z > -95 && z < 2) { const f = 1 + 0.16 * Math.sin(t * 17 + it.d) + 0.1 * Math.sin(t * 29 + it.x), c = rgb(fl[0]); const fx = it.x + (fl[3] || 0) * s; Fx.g(fx, y + fl[1] * s + 0.1 * f, z + 0.3, fl[2] * s * f, c, 0.62); Fx.g(fx, y + (fl[1] + 0.35 * f) * s, z + 0.3, fl[2] * s * 0.5, c, 0.5); }
      }
      b.end();
    }
  },
};
