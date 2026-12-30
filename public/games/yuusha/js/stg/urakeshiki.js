// うらステージの 景色(2026-12-30)。おもての 道じゅんは そのまま、生えている物を ぶきみな物に 入れかえる(目のある木・歯のある花・口の いえ・見ている月)
//   KIND_U = 新しい形。KAE = おもての形 → うらの形。uraZone(z) が 場所(ZONES)を うら用に 作りかえる。血は 出さない
import * as THREE from '../../vendor/three/build/three.module.js';
import { P, merge, box, sph, cyl, cone, ico } from '../geo.js';
import { S } from './core.js';
import { damp, clamp } from '../util.js';

const TREE = '#33244a', LEAF = '#4a2c66', LEAF2 = '#5e2c58', HA = '#f4e8c8', DARK = '#0c0610', SHIRO = '#f0e6b8';
const F = (g) => (g.index ? g.toNonIndexed() : g);
const circ = (r, n) => new THREE.CircleGeometry(r, n);
// こちらを むいた 目(平たい 円 3まい)。c = ひとみの色
const me = (x, y, z, r, c = '#ff4a3a', tilt = 0) => [
  P(F(circ(r, 12)), SHIRO, { p: [x, y, z], r: [0, 0, tilt], s: [1.15, 0.85, 1], shade: 1 }), P(F(circ(r * 0.56, 10)), c, { p: [x, y, z + 0.03], shade: 1 }), P(F(circ(r * 0.3, 8)), DARK, { p: [x, y, z + 0.06], s: [0.6, 1.5, 1], shade: 1 })];
// 歯の ならんだ口
const kuchi = (x, y, z, w, h, n = 5) => [P(F(circ(1, 14)), DARK, { p: [x, y, z], s: [w, h, 1], shade: 1 }), ...Array.from({ length: n }, (_, i) => { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, hh = h * Math.sqrt(Math.max(0.05, 1 - u * u * 0.8)); return [1, -1].map((s) => P(cone(w * 0.75 / n, h * 0.8, 4), HA, { p: [x + u * w * 0.78, y + s * (hh - h * 0.3), z + 0.05], r: [s > 0 ? Math.PI : 0, 0, 0], shade: 1 })); }).flat()];
const eda = (x, y, a, l, r = 0.14) => P(cyl(r * 0.35, r, l, 5), TREE, { p: [x + Math.sin(-a) * l * 0.45, y + Math.cos(a) * l * 0.45, 0], r: [0, 0, a], shade: 0.7 });

// 目のある木: みきに 1つ目と 口・枝は 手のよう
const metree = () => merge([P(cyl(0.34, 0.66, 3.4, 7), TREE, { p: [0, 1.7, 0], shade: 0.55 }), eda(0.2, 3.0, -0.8, 2.2, 0.2), eda(-0.2, 2.8, 0.85, 2.0, 0.2), eda(1.6, 4.2, -0.2, 1.1), eda(1.7, 4.1, -1.2, 1.0), eda(-1.5, 3.9, 0.2, 1.1), eda(-1.6, 3.8, 1.2, 1.0),
  P(ico(1.25, 0), LEAF, { p: [0, 4.6, -0.3], s: [1.25, 0.8, 1], shade: 0.5 }), P(ico(0.8, 0), LEAF2, { p: [0.9, 5.2, -0.4], shade: 0.5 }), ...me(0, 2.55, 0.56, 0.42, '#ffb01a'), ...kuchi(0, 1.45, 0.66, 0.42, 0.26, 4)]);
const mebig = () => merge([P(cyl(0.9, 1.7, 7, 8), TREE, { p: [0, 3.5, 0], shade: 0.5 }), eda(0.6, 6, -0.9, 4.5, 0.45), eda(-0.6, 5.6, 0.95, 4.2, 0.45), P(ico(3.2, 0), LEAF, { p: [0, 9.0, -0.6], s: [1.4, 0.75, 1], shade: 0.45 }), P(ico(2.1, 0), LEAF2, { p: [2.8, 8.0, -0.6], shade: 0.45 }), P(ico(2.0, 0), LEAF2, { p: [-2.8, 7.8, -0.6], shade: 0.45 }),
  ...me(-0.62, 5.2, 1.3, 0.62, '#ff3a3a', 0.35), ...me(0.62, 5.2, 1.3, 0.62, '#ff3a3a', -0.35), ...kuchi(0, 2.9, 1.52, 1.0, 0.75, 7)]);
const mebush = () => merge([P(ico(0.7, 0), LEAF, { p: [0, 0.45, 0], s: [1.35, 0.9, 1], shade: 0.5 }), P(ico(0.5, 0), LEAF2, { p: [0.7, 0.35, 0.1], shade: 0.5 }), ...me(-0.28, 0.62, 0.72, 0.17, '#9aff5a'), ...me(0.22, 0.5, 0.74, 0.13, '#9aff5a'), ...me(0.66, 0.5, 0.62, 0.1, '#ffb01a')]);
// 目玉の花・歯の花
const mehana = () => merge([P(cyl(0.03, 0.05, 0.6, 4), '#4a6a3a', { p: [0, 0.3, 0], shade: 0.7 }), ...Array.from({ length: 6 }, (_, i) => P(F(circ(0.13, 6)), '#a04a8a', { p: [Math.cos(i * 1.047) * 0.2, 0.68 + Math.sin(i * 1.047) * 0.2, 0], shade: 1 })), ...me(0, 0.68, 0.04, 0.17, '#ff4a3a')]);
const hahana = () => merge([P(cyl(0.03, 0.05, 0.5, 4), '#4a6a3a', { p: [0, 0.25, 0], shade: 0.7 }), P(F(circ(0.27, 9)), '#c03a5a', { p: [0, 0.58, 0], shade: 1 }), ...kuchi(0, 0.58, 0.03, 0.18, 0.15, 3)]);
// かおの いえ: まどが 目・とびらが 口
const kaoie = () => merge([P(box(3.4, 2.6, 2.8), '#5a4668', { p: [0, 1.3, 0], shade: 0.6 }), P(cone(2.9, 2.2, 4), '#30203e', { p: [0.15, 3.6, 0], r: [0.04, 0.785, 0.08], s: [1, 1, 0.9], shade: 0.6 }), P(box(0.5, 1.4, 0.5), '#30203e', { p: [1.0, 4.0, -0.4], r: [0, 0, 0.12] }), ...me(-0.85, 1.85, 1.43, 0.42, '#ffb01a', 0.3), ...me(0.85, 1.85, 1.43, 0.42, '#ffb01a', -0.3), ...kuchi(0, 0.72, 1.43, 0.95, 0.5, 6)]);
// 川から のびる 手・川の目玉
const te = () => merge([P(cyl(0.1, 0.14, 1.0, 5), '#7a8a78', { p: [0, 0.4, 0], shade: 0.5 }), P(sph(0.19, 6, 5), '#8a9a86', { p: [0, 0.98, 0], s: [1.1, 1, 0.6] }), ...[-0.5, -0.18, 0.14, 0.46].map((a) => P(cyl(0.028, 0.055, 0.5, 4), '#8a9a86', { p: [Math.sin(a) * 0.36, 1.05 + Math.cos(a) * 0.32, 0.03], r: [0.25, 0, -a] })), P(cyl(0.03, 0.05, 0.3, 4), '#8a9a86', { p: [0.24, 0.98, 0], r: [0, 0, -1.1] })]);
const kawame = () => merge([P(cyl(0.6, 0.6, 0.06, 10), '#4a5a6a', { p: [0, 0.04, 0] }), P(sph(0.36, 9, 6), SHIRO, { p: [0, 0.22, 0], shade: 0.8 }), P(sph(0.2, 8, 5), '#ff4a3a', { p: [0, 0.32, 0.2], shade: 1 }), P(sph(0.1, 6, 5), DARK, { p: [0, 0.37, 0.33], s: [0.6, 1.4, 0.7], shade: 1 })]);
// どくろの 岩
const dokuro = () => merge([P(ico(0.9, 1), '#a89c88', { p: [0, 0.75, 0], s: [1, 0.95, 1.05], shade: 0.5 }), P(box(0.8, 0.45, 0.6), '#9a8e7a', { p: [0, 0.2, 0.42], shade: 0.6 }), ...[-1, 1].map((s) => P(sph(0.25, 7, 6), DARK, { p: [s * 0.33, 0.72, 0.8], s: [1, 1.1, 0.5], shade: 1 })), P(cone(0.1, 0.22, 3), DARK, { p: [0, 0.45, 0.92], shade: 1 }), ...[-0.27, -0.09, 0.09, 0.27].map((x) => P(box(0.13, 0.2, 0.06), HA, { p: [x, 0.14, 0.74] }))]);
// 木の アーチ → 口の もん(上下に きば・上に 2つの目)
const kuchimon = () => merge([P(cyl(0.7, 1.1, 9, 7), TREE, { p: [-7, 4.3, 0], r: [0, 0, -0.18], shade: 0.5 }), P(cyl(0.7, 1.1, 9, 7), TREE, { p: [7, 4.3, 0], r: [0, 0, 0.18], shade: 0.5 }), P(cyl(0.5, 0.7, 7.2, 6), TREE, { p: [-2.9, 9.0, 0], r: [0, 0, -1.3] }), P(cyl(0.5, 0.7, 7.2, 6), TREE, { p: [2.9, 9.0, 0], r: [0, 0, 1.3] }), P(ico(2.6, 0), LEAF, { p: [-4.6, 10.6, -0.4], s: [1.5, 0.6, 1.1], shade: 0.5 }), P(ico(2.6, 0), LEAF2, { p: [4.6, 10.6, -0.4], s: [1.5, 0.6, 1.1], shade: 0.5 }),
  ...[-5, -3.6, -2.2, -0.8, 0.8, 2.2, 3.6, 5].map((x, i) => P(cone(0.42, i % 2 ? 1.9 : 1.4, 5), HA, { p: [x, 8.4 - Math.abs(x) * 0.12 - (i % 2 ? 0.7 : 0.45), 0.4], r: [Math.PI, 0, 0], shade: 0.8 })), ...me(-2.6, 10.7, 1.4, 0.95, '#ff3a3a', 0.35), ...me(2.6, 10.7, 1.4, 0.95, '#ff3a3a', -0.35)]);

// かおの ある くろい くも
const kurokumo = () => merge([[0, 0, 1.25], [1.25, -0.12, 0.85], [-1.3, -0.14, 0.8], [0.45, 0.5, 0.8], [2.0, -0.26, 0.5], [-2.0, -0.28, 0.46]].map(([x, y, r], i) => P(sph(r, 8, 6), i % 2 ? '#4a2450' : '#3c1c46', { p: [x, y, 0], s: [1, 0.7, 0.8], shade: 0.6 })).concat(me(-0.5, 0.1, 1.05, 0.2, '#ff7a3a', 0.4), me(0.5, 0.1, 1.05, 0.2, '#ff7a3a', -0.4)));

// ---- 2〜10面の 物
const kiba = (c, ue) => () => { const g = merge([P(cone(0.62, 3.2, 6), c, { p: [0, 1.6, 0], shade: 0.5 }), P(cone(0.34, 1.7, 5), c, { p: [0.72, 0.85, 0.15], r: [0, 0, -0.16], shade: 0.5 }), P(cone(0.28, 1.3, 5), c, { p: [-0.66, 0.65, 0.1], r: [0, 0, 0.2], shade: 0.5 }), P(ico(0.7, 0), '#6a2a48', { p: [0, 0.05, 0], s: [1.6, 0.35, 1.1] })]); if (ue) g.rotateX(Math.PI); return g; };
const memiki = () => merge([P(cyl(0.95, 1.5, 13, 8), TREE, { p: [0, 6.5, 0], shade: 0.55 }), ...[0.5, 2.0, 3.6].map((a) => P(cone(0.6, 2.4, 5), TREE, { p: [Math.cos(a) * 1.4, 0.7, Math.sin(a) * 1.4], r: [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5] })), ...me(-0.45, 4.6, 1.22, 0.4, '#9aff5a', 0.35), ...me(0.45, 4.6, 1.22, 0.4, '#9aff5a', -0.35), ...kuchi(0, 3.1, 1.34, 0.72, 0.55, 5), ...me(0.1, 7.4, 1.12, 0.26, '#ffb01a')]);
const yubi = () => merge([-0.62, -0.2, 0.2, 0.62].flatMap((a, i) => { const l = 0.9 + (i % 2) * 0.35; return [P(cyl(0.06, 0.1, l, 5), '#7a6a8a', { p: [a * 0.5 + Math.sin(a) * l * 0.4, l * 0.45, 0], r: [0.1, 0, -a], shade: 0.5 }), P(cone(0.075, 0.36, 4), '#d8c8a0', { p: [a * 0.5 + Math.sin(a) * l * 0.95, l * 0.98, 0.05], r: [0.5, 0, -a] })]; }));
const mekinoko = () => merge([P(cyl(0.18, 0.28, 0.8, 6), '#c8b8a0', { p: [0, 0.4, 0], shade: 0.6 }), P(sph(0.62, 9, 6), '#7a2a5e', { p: [0, 0.9, 0], s: [1.1, 0.7, 1], shade: 0.6 }), ...me(-0.2, 0.98, 0.58, 0.18, '#9aff5a'), ...me(0.24, 0.9, 0.6, 0.12, '#ffb01a')]);
const kirikabu = () => merge([P(cyl(0.7, 0.95, 1.0, 8), TREE, { p: [0, 0.5, 0], shade: 0.6 }), P(cyl(0.66, 0.66, 0.05, 9), '#7a5a6a', { p: [0, 1.02, 0] }), ...kuchi(0, 0.5, 0.86, 0.5, 0.3, 5)]);
const sagarime = () => merge([P(cyl(0.05, 0.05, 4, 4), '#3a2a4a', { p: [0, 2, 0] }), P(sph(0.4, 9, 7), SHIRO, { p: [0, -0.2, 0], shade: 0.8 }), P(F(circ(0.22, 10)), '#d8263a', { p: [0, -0.24, 0.41], shade: 1 }), P(F(circ(0.12, 8)), DARK, { p: [0, -0.24, 0.43], s: [0.6, 1.5, 1], shade: 1 })]);
const mecry = (a, b) => () => merge([P(ico(0.7, 0), a, { p: [0, 1.0, 0], s: [0.7, 2.0, 0.7], shade: 0.7 }), P(ico(0.5, 0), b, { p: [0.62, 0.6, 0.1], s: [0.6, 1.7, 0.6], r: [0, 0, -0.35], shade: 0.75 }), P(ico(0.45, 0), b, { p: [-0.55, 0.5, 0.1], s: [0.6, 1.5, 0.6], r: [0, 0, 0.4], shade: 0.75 }), ...me(0, 1.1, 0.55, 0.24, '#ff4a6a')]);
const kaohaka = () => merge([P(box(1.1, 1.5, 0.35), '#6a6484', { p: [0, 0.75, 0], shade: 0.55 }), P(cyl(0.55, 0.55, 0.35, 10), '#6a6484', { p: [0, 1.5, 0], r: [Math.PI / 2, 0, 0], shade: 0.8 }), P(F(circ(0.15, 8)), DARK, { p: [-0.24, 1.4, 0.19], s: [1, 1.35, 1], shade: 1 }), P(F(circ(0.15, 8)), DARK, { p: [0.24, 1.4, 0.19], s: [1, 1.35, 1], shade: 1 }), P(F(circ(0.05, 6)), '#7affc0', { p: [-0.24, 1.38, 0.21], shade: 1 }), P(F(circ(0.05, 6)), '#7affc0', { p: [0.24, 1.38, 0.21], shade: 1 }), ...kuchi(0, 0.85, 0.19, 0.34, 0.22, 4)]);
const kanoke = () => merge([P(box(1.5, 0.8, 2.6), '#3a2a34', { p: [0, 0.4, 0], shade: 0.6 }), P(box(1.6, 0.18, 2.7), '#5a3e48', { p: [0.3, 0.95, -0.1], r: [0, 0.12, 0.2] }), ...me(-0.3, 0.66, 1.32, 0.15, '#ff4a3a'), ...me(0.15, 0.66, 1.32, 0.15, '#ff4a3a')]);
const dokubi = () => merge([P(cyl(0.09, 0.13, 1.5, 6), '#3a2e44', { p: [0, 0.75, 0] }), P(sph(0.36, 9, 7), '#d8c8a0', { p: [0, 1.72, 0], shade: 0.7 }), P(box(0.36, 0.2, 0.3), '#d8c8a0', { p: [0, 1.42, 0.12] }), ...[-1, 1].map((s) => P(F(circ(0.1, 8)), '#ff7a1a', { p: [s * 0.14, 1.72, 0.36], shade: 1 })), P(cone(0.2, 0.7, 6), '#ff8a2a', { p: [0, 2.25, 0], shade: 1 }), P(cone(0.12, 0.42, 5), '#ffe07a', { p: [0, 2.18, 0.12], shade: 1 })]);
const koorigao = () => merge([P(box(3.4, 5.2, 1.6), '#3a6a94', { p: [0, 2.6, 0], shade: 0.5 }), P(ico(1.5, 0), '#5a9ac4', { p: [1.5, 4.4, 0.2], shade: 0.6 }), P(ico(1.3, 0), '#5a9ac4', { p: [-1.5, 1.2, 0.3], shade: 0.6 }), P(F(circ(1.05, 12)), '#a8cce0', { p: [0, 3.0, 0.84], s: [1, 1.3, 1], shade: 1 }), ...[-1, 1].map((s) => P(F(circ(0.24, 8)), '#0c1826', { p: [s * 0.4, 3.35, 0.88], s: [1, 1.5, 1], shade: 1 })), P(F(circ(0.36, 9)), '#0c1826', { p: [0, 2.45, 0.88], s: [0.8, 1.4, 1], shade: 1 })]);
const kumogao = (c) => () => merge([P(sph(1, 9, 5), c, { s: [1.3, 0.55, 1], shade: 0.5 }), P(sph(0.6, 8, 5), c, { p: [0.85, 0.12, 0.2], s: [1, 0.7, 1], shade: 0.6 }), ...me(-0.28, 0.26, 0.98, 0.13, '#ffb01a', 0.4), ...me(0.16, 0.26, 0.98, 0.13, '#ffb01a', -0.4)]);
const dokujima = () => merge([P(sph(2.6, 10, 8), '#8a7e90', { p: [0, 0, 0], s: [1.05, 1, 1], shade: 0.45 }), P(box(2.6, 1.3, 1.9), '#7a6e84', { p: [0, -2.3, 0.9], shade: 0.5 }), ...[-1, 1].map((s) => P(F(circ(0.72, 10)), DARK, { p: [s * 0.95, -0.1, 2.6], s: [1, 1.15, 1], shade: 1 })), ...[-1, 1].map((s) => P(F(circ(0.22, 8)), '#ff4a3a', { p: [s * 0.9, -0.15, 2.66], shade: 1 })), ...[-0.9, -0.3, 0.3, 0.9].map((x) => P(box(0.44, 0.7, 0.1), HA, { p: [x, -2.5, 1.9] })), P(cyl(2.4, 2.1, 0.5, 9), '#4a3a5e', { p: [0, 2.1, 0], shade: 0.7 }), P(cone(0.35, 2.2, 5), TREE, { p: [0.8, 3.3, 0], r: [0, 0, -0.2] }), P(cone(0.3, 1.7, 5), TREE, { p: [-0.7, 3.1, 0.3], r: [0, 0, 0.3] })]);
const honewa = () => merge([-1, 1].flatMap((s) => [0, 1, 2].map((i) => P(cyl(0.5, 0.75, 9, 6), '#b8a888', { p: [s * (17 - i * 4.4), 4 + i * 7.2, 0], r: [0, 0, s * (0.2 + i * 0.36)], shade: 0.6 }))));
const mebata = () => merge([P(box(0.14, 5, 0.14), '#3a2e44', { p: [0, 2.5, 0] }), P(box(1.7, 3.0, 0.08), '#4a1838', { p: [0, 3.2, 0.1], shade: 0.7 }), P(cone(0.85, 1.0, 4), '#4a1838', { p: [0, 1.3, 0.1], r: [Math.PI, 0.785, 0], s: [1, 1, 0.08] }), ...me(0, 3.4, 0.17, 0.5, '#ff3a3a'), ...kuchi(0, 2.4, 0.17, 0.5, 0.22, 5)]);
const metou = () => merge([P(cyl(2.0, 2.5, 12, 8), '#3c3450', { p: [0, 6, 0], shade: 0.5 }), P(cyl(2.7, 2.2, 1.6, 8), '#4c4264', { p: [0, 12.6, 0], shade: 0.7 }), P(cone(2.7, 5, 8), '#241a34', { p: [0, 15.9, 0], shade: 0.6 }), ...me(0, 9.0, 2.32, 1.1, '#ff3a3a'), ...kuchi(0, 5.6, 2.42, 1.2, 0.8, 6)]);
const kabegao = () => merge([P(box(8.6, 9, 1.6), '#40384e', { p: [0, 4.5, 0], shade: 0.5 }), ...[-3.6, -1.2, 1.2, 3.6].map((x) => P(cone(0.9, 1.8, 4), '#5a5068', { p: [x, 9.7, 0], r: [0, 0.785, 0] })), ...me(-2.0, 6.2, 0.84, 0.8, '#ffb01a', 0.3), ...me(2.0, 6.2, 0.84, 0.8, '#ffb01a', -0.3), ...kuchi(0, 3.2, 0.84, 2.4, 1.2, 8)]);
const akumazou = () => merge([P(box(1.8, 1.6, 1.8), '#3a2c4a', { p: [0, 0.8, 0], shade: 0.7 }), P(sph(0.95, 8, 6), '#6a5a80', { p: [0, 2.6, 0], s: [1, 1.2, 0.8], shade: 0.6 }), P(sph(0.62, 9, 7), '#d8c8a0', { p: [0, 4.0, 0.1], s: [1, 1.1, 1], shade: 0.7 }), ...[-1, 1].flatMap((s) => [P(cone(0.2, 1.3, 5), '#5a4638', { p: [s * 0.6, 4.75, 0], r: [0, 0, -s * 0.6] }), P(cone(1.0, 3.0, 3), '#4a3a5e', { p: [s * 1.6, 3.7, -0.3], r: [0, 0, -s * 0.8], s: [1, 1, 0.2] }), P(F(circ(0.19, 8)), DARK, { p: [s * 0.24, 4.1, 0.68], shade: 1 }), P(F(circ(0.08, 6)), '#ff4a3a', { p: [s * 0.24, 4.1, 0.71], shade: 1 })]), ...kuchi(0, 3.62, 0.66, 0.3, 0.14, 4)]);
const kaokazan = () => merge([P(cone(7.5, 9, 9), '#3a2228', { p: [0, 4.5, 0], shade: 0.45 }), P(cyl(1.9, 2.3, 0.8, 9), '#ff8a2a', { p: [0, 7.2, 0], shade: 1 }), ...[-1, 1].map((s) => P(F(circ(0.8, 3)), '#ffc04a', { p: [s * 1.6, 4.2, 4.3], r: [-0.65, 0, s * 0.5], shade: 1 })), P(box(3.8, 0.7, 0.2), '#ff7a1a', { p: [0, 2.2, 5.9], r: [-0.65, 0, 0], shade: 1 }), ...[-1.2, 0, 1.2].map((x) => P(cone(0.32, 0.8, 4), '#3a2228', { p: [x, 2.35, 6.0], r: [Math.PI - 0.65, 0, 0] }))]);
const hikuchi = () => merge([P(cyl(0.6, 1.05, 0.9, 8), '#4a2c2e', { p: [0, 0.45, 0], shade: 0.6 }), P(cyl(0.5, 0.5, 0.06, 9), '#ffb03a', { p: [0, 0.92, 0], shade: 1 }), ...Array.from({ length: 7 }, (_, i) => { const a = i * 0.9; return P(cone(0.13, 0.5, 4), HA, { p: [Math.cos(a) * 0.55, 1.1, Math.sin(a) * 0.55], r: [-Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3], shade: 0.85 }); })]);
const muki = (side) => (side > 0 ? -0.35 : 0.35);      // 道の ほう(こちら)を むく
export const KIND_U = {
  memiki: { geo: memiki, max: 70, ry: muki }, yubi: { geo: yubi, max: 90, ry: muki }, mekinoko: { geo: mekinoko, max: 80, ry: muki }, kirikabu: { geo: kirikabu, max: 24, ry: muki }, sagarime: { geo: sagarime, max: 40, wet: true, ry: () => 0 },
  kibaU: { geo: kiba('#c8b894', true), max: 70, wet: true }, kibaS: { geo: kiba('#c8b894'), max: 70 }, kibaI: { geo: kiba('#a8d8ec'), max: 70 }, kibaIU: { geo: kiba('#a8d8ec', true), max: 60, wet: true }, kibaK: { geo: kiba('#5a3432'), max: 60 },
  mecryA: { geo: mecry('#4ac0a0', '#8affd0'), max: 60, mat: 'lit', ry: muki }, mecryB: { geo: mecry('#a04ac8', '#f08aff'), max: 60, mat: 'lit', ry: muki }, kaohaka: { geo: kaohaka, max: 80, ry: muki }, kanoke: { geo: kanoke, max: 40, ry: (s) => (s > 0 ? -0.25 : 0.25) }, dokubi: { geo: dokubi, max: 40, ry: () => 0 },
  koorigao: { geo: koorigao, max: 40, ry: (s) => (s > 0 ? -0.8 : 0.8) }, kumogaoA: { geo: kumogao('#7a4a78'), max: 90, mat: 'lit', wet: true, ry: () => 0 }, kumogaoB: { geo: kumogao('#4a4270'), max: 90, mat: 'lit', wet: true, ry: () => 0 }, dokujima: { geo: dokujima, max: 26, wet: true, ry: muki }, honewa: { geo: honewa, max: 3, x0: true, wet: true, ry: () => 0 },
  mebata: { geo: mebata, max: 40, ry: muki }, metou: { geo: metou, max: 26, ry: muki }, kabegao: { geo: kabegao, max: 44, ry: (s) => (s > 0 ? -1.2 : 1.2) }, akumazou: { geo: akumazou, max: 30, ry: (s) => (s > 0 ? -0.6 : 0.6) }, kaokazan: { geo: kaokazan, max: 10, ry: muki }, hikuchi: { geo: hikuchi, max: 40 },
  metree: { geo: metree, max: 90, ry: muki }, mebig: { geo: mebig, max: 14, ry: muki }, mebush: { geo: mebush, max: 60, ry: muki }, mehana: { geo: mehana, max: 70, ry: muki }, hahana: { geo: hahana, max: 60, ry: muki },
  kurokumo: { geo: kurokumo, max: 30, mat: 'lit', fog: false, ry: () => 0 }, kaoie: { geo: kaoie, max: 30, ry: (s) => (s > 0 ? -0.7 : 0.7) }, te: { geo: te, max: 60, wet: true, ry: () => (Math.random() - 0.5) * 0.8 }, kawame: { geo: kawame, max: 30, wet: true, ry: () => 0 }, dokuro: { geo: dokuro, max: 60, ry: muki }, kuchimon: { geo: kuchimon, max: 8, x0: true, wet: true },
};
const KAE = { tree: 'metree', tree2: 'deadtree', pine: 'metree', bigtree: 'mebig', bush: 'mebush', flower: 'mehana', flower2: 'hahana', house: 'kaoie', house2: 'kaoie', fence: 'ifence', hay: 'grave', reed: 'te', lily: 'kawame', rock: 'dokuro', arch: 'kuchimon', cloud: 'kurokumo', dcloud: 'kurokumo', smoke: 'kurokumo',
  gtrunk: 'memiki', fern: 'yubi', mush: 'mekinoko', vmush: 'mekinoko', stump: 'kirikabu', vine: 'sagarime', stag: 'kibaS', stal: 'kibaU', crock: 'dokuro', cryA: 'mecryA', cryB: 'mecryB', torch: 'dokubi', torchR: 'dokubi', brazier: 'dokubi', grave: 'kaohaka', deadtree: 'metree', dbush: 'mebush', pew: 'kanoke',
  ispike: 'kibaI', icic: 'kibaIU', iwall: 'koorigao', icry: 'mecryA', snow: 'dokuro', cmound: 'kumogaoA', dmound: 'kumogaoB', cwisp: 'kumogaoB', isleB: 'dokujima', rainbow: 'honewa', temple: 'dokujima', dtree: 'metree', dtree2: 'memiki', dpine: 'metree', banner: 'mebata', tower: 'metou', cwall: 'kabegao', statue: 'akumazou', cannonp: 'akumazou', lrock: 'dokuro', spire: 'kibaK', volc: 'kaokazan', vent: 'hikuchi', btree: 'metree' };
// 岩の どうくつの かべ(cwall という 同じ名前の 形)は どうくつでは そのまま
const DOU = ['cave', 'hall'];
// 夜の色: もとの色を くらい むらさきへ よせる(面の色合いは のこす)
export const yoru = (hex, k = 0.55, to = '#2a1236') => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), a = p(hex), b = p(to); return '#' + a.map((v, i) => Math.round(v * (1 - k) + b[i] * k).toString(16).padStart(2, '0')).join(''); };
export const uraZone = (Z) => ({ strip: Z.strip, shell: Z.shell, rw: Z.rw, air: ['#c87aff', 0.35, 0.34], mood: Z.mood ? Object.assign({}, Z.mood, Z.mood.fog ? { fog: yoru(Z.mood.fog) } : null, Z.mood.sky ? { sky: yoru(Z.mood.sky, 0.45) } : null, Z.mood.ground ? { ground: yoru(Z.mood.ground, 0.3) } : null, Z.mood.night ? { night: 0 } : null) : null, props: Z.props.map((p) => { const q = p.slice(); if (KAE[q[0]] && !(q[0] === 'cwall' && DOU.includes(Z.shell))) q[0] = KAE[q[0]]; return q; }) });

// よける物: 当たりは そのまま、色を 夜の むらさきへ しずめて、目や きばを つける
// あなの まわりの きば(当たりの 内がわへは 少ししか 出さない)
const wakiba = (r, z, n = 12) => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * 6.283; return P(cone(r * 0.12, r * 0.34, 5), HA, { p: [Math.cos(a) * r * 1.08, Math.sin(a) * r * 1.08, z], r: [0, 0, a + Math.PI / 2], shade: 0.85 }); });
const OMAKE = {
  bridge: () => [-20, -10, 0, 10, 20].flatMap((x) => [-2.6, -1.3, 0, 1.3, 2.6].map((u, i) => P(cone(0.42, i % 2 ? 1.0 : 0.7, 5), HA, { p: [x + u, 5.85 - Math.abs(u) * 0.12, 1.9], r: [Math.PI, 0, 0], shade: 0.8 })).concat(me(x - 1.7, 9.0, 1.8, 0.8, '#ff3a3a', 0.35), me(x + 1.7, 9.0, 1.8, 0.8, '#ff3a3a', -0.35))),
  mill: () => [...me(-0.55, 5.3, 1.5, 0.42, '#ffb01a', 0.3), ...me(0.55, 5.3, 1.5, 0.42, '#ffb01a', -0.3), ...kuchi(0, 1.6, 1.72, 0.85, 0.6, 6)],
  tree: () => [...me(-0.42, 4.6, 1.15, 0.42, '#ffb01a', 0.3), ...me(0.42, 4.6, 1.15, 0.42, '#ffb01a', -0.3), ...kuchi(0, 3.1, 1.2, 0.7, 0.5, 5)],
  trunk: () => [...me(-0.6, 5.6, 1.5, 0.55, '#9aff5a', 0.35), ...me(0.6, 5.6, 1.5, 0.55, '#9aff5a', -0.35), ...kuchi(0, 3.4, 1.7, 1.0, 0.75, 6)], fallen: () => [7, 12, 17].flatMap((y) => me(0, y, 1.6, 0.5, '#ffb01a', 1.57)), bigmush: () => [...me(-1.1, 5.5, 2.85, 0.5, '#9aff5a'), ...me(1.0, 5.6, 2.85, 0.4, '#ffb01a'), ...kuchi(0, 2.6, 0.95, 0.5, 0.6, 4)],
  utree: () => wakiba(3.1, 1.7), rockhole: () => wakiba(3.6, 1.6), bighole: () => wakiba(8, 2.2, 18), firehole: () => wakiba(3.6, 1.6), mouth: () => wakiba(9, 2.2, 18), rosewin: () => wakiba(3.5, 0.8), web: () => me(0, 5.2, 0.4, 0.7, '#ffb01a'),
  tomb: () => [...me(-0.6, 4.9, 0.72, 0.42, '#7affc0', 0.3), ...me(0.6, 4.9, 0.72, 0.42, '#7affc0', -0.3), ...kuchi(0, 3.2, 0.52, 1.0, 0.7, 6)], pillar: () => [...me(0, 8.5, 1.12, 0.6, '#ff4a3a'), ...kuchi(0, 6.6, 1.14, 0.6, 0.4, 5)], beam: () => [-9, -4.5, 0, 4.5, 9].flatMap((x) => me(x, 0, 1.08, 0.5, '#ff4a3a')), bell: () => [...me(-0.45, -0.3, 1.25, 0.3, '#ff4a3a', 0.3), ...me(0.45, -0.3, 1.25, 0.3, '#ff4a3a', -0.3), ...kuchi(0, -1.15, 1.5, 0.75, 0.32, 5)],
  lrock: () => [...me(-0.5, 2.7, 1.9, 0.36, '#ffb01a', 0.4), ...me(0.55, 2.7, 1.9, 0.36, '#ffb01a', -0.4)], stag: () => me(0, -2.4, 1.0, 0.4, '#ff4a6a'), stal: () => me(0, 5.2, 1.15, 0.45, '#ff4a6a'), drop: () => me(0, 5.2, 1.15, 0.45, '#ff4a6a'), cryst: () => me(0, 0, 1.15, 0.5, '#ff4a6a'),
  isle: () => [...me(-1.2, -0.7, 3.4, 0.6, '#ff4a3a', 0.35), ...me(1.2, -0.7, 3.4, 0.6, '#ff4a3a', -0.35), ...kuchi(0, -2.4, 2.4, 1.0, 0.6, 6)], dbridge: () => [...me(-5, -3.2, 0.7, 1.0, '#ffb01a', 0.3), ...me(5, -3.2, 0.7, 1.0, '#ffb01a', -0.3)], tcloud: () => [...me(-0.8, 0.4, 2.0, 0.5, '#ffd23a', 0.4), ...me(0.8, 0.4, 2.0, 0.5, '#ffd23a', -0.4)],
  crock: () => me(0, 1.9, 1.35, 0.5, '#9aff5a'), log: () => [-8, -3, 3, 8].flatMap((x) => me(x, 3.7, 0.85, 0.34, '#ff4a3a')),
};
export function uraObst(kind, geo) {
  const c = geo.attributes.color; if (c) for (let i = 0; i < c.count; i++) { const r = c.getX(i), g = c.getY(i), b = c.getZ(i), y = r * 0.3 + g * 0.5 + b * 0.2; c.setXYZ(i, (r * 0.45 + y * 0.45) * 0.72, (g * 0.3 + y * 0.4) * 0.6, (b * 0.4 + y * 0.6) * 0.9); }
  return OMAKE[kind] ? merge([geo, ...OMAKE[kind]()]) : geo;
}

// ---- 見ている 月: ひとみが 隊を おいかけて、ときどき まばたきする
// 面ごとの ひとみの色 [外, 内]
const HITOMI = { 2: ['#2a8a2a', '#b8f04a'], 3: ['#6a3ac0', '#c89aff'], 4: ['#2a7a8a', '#7affe0'], 5: ['#c03010', '#ffc03a'], 6: ['#1a5ab0', '#8ae8ff'], 7: ['#b0203a', '#ff8a5a'], 8: ['#7a5a10', '#ffe04a'], 9: ['#8a2a1a', '#ff9a4a'], 10: ['#a01060', '#ff5ac0'] };
let moon = null, eye = null, iris = null, iroM = null, mabataki = 3, lk = 1;
export function moonInit(scene, canvasTex) {
  const mat = (o) => new THREE.MeshBasicMaterial(Object.assign({ fog: false, depthTest: false, depthWrite: false }, o)), add = (p, g, m, o) => { const q = new THREE.Mesh(g, m); q.renderOrder = o; q.frustumCulled = false; p.add(q); return q; };
  moon = new THREE.Group(); moon.visible = false; scene.add(moon);
  add(moon, circ(30, 40), mat({ color: '#6a2a4a' }), -9.6); add(moon, circ(26.5, 40), mat({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#f0c890'; c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 40 + (i * 37) % 80; c.globalAlpha = 0.28; c.fillStyle = '#a86a50'; c.beginPath(); c.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 7 + (i * 5) % 14, 0, 6.283); c.fill(); } c.globalAlpha = 1; }) }), -9.5);
  eye = new THREE.Group(); moon.add(eye); const ita = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.quadraticCurveTo(0, h * 2, w, 0); s.quadraticCurveTo(0, -h * 2, -w, 0); return new THREE.ShapeGeometry(s, 14); };
  add(eye, ita(22, 11.5), mat({ color: '#2a0a1c' }), -9.4); add(eye, ita(20, 9.8), mat({ color: '#fff2cc' }), -9.3);
  iris = new THREE.Group(); eye.add(iris); iroM = [mat({ color: '#d02038' }), mat({ color: '#ff7a2a' })]; add(iris, circ(7.6, 26), iroM[0], -9.2); add(iris, circ(5.4, 24), iroM[1], -9.1); const p = add(iris, circ(5, 20), mat({ color: '#0a0408' }), -9.05); p.scale.set(0.34, 1.05, 1);
}
export function moonUpdate(on, camX, camY, pan, dt) {
  if (on && !moon.visible) { const h = HITOMI[S.uraNo] || ['#d02038', '#ff7a2a']; iroM[0].color.set(h[0]); iroM[1].color.set(h[1]); }
  moon.visible = !!on; if (!on) return;
  moon.position.set(camX + pan * 1.1 + 34, camY + 96, -329); moon.rotation.z = -0.12;
  mabataki -= dt; if (mabataki < 0) { if (mabataki < -0.16) mabataki = 2.4 + Math.random() * 4; lk = damp(lk, 0.04, 30, dt); } else lk = damp(lk, 1, 16, dt); eye.scale.y = lk;
  iris.position.x = damp(iris.position.x, clamp(S.px * 1.5 - 5, -9, 5), 3, dt); iris.position.y = damp(iris.position.y, clamp(S.py * 0.4 - 4.4, -3, 0.5), 3, dt);
}
