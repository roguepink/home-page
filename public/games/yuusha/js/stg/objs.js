// 道の上の物(シューティング版): よける物(木・風車・石の橋・丸太・岩)/くぐる輪/ひろう物(ちからの玉・ハート)。
//   どれも「距離 d」に置き、隊のいる面(z = 0)を通る瞬間に 当たり・くぐり を見る。
//   よける物は rects(面に写した四角)と blades(回る羽)で形を持つ。同じ形を 当たり判定と 前ぶれの線に使う。
//   足すときは OBST に1つ書く:
//     { geo(), max, rects(o) → [[x0,x1,y0,y1]…] 当たる四角(動かない物),
//       dyn(o, tt) → 四角(動く物。tt = 隊の所へ着くまでの秒。前ぶれの線は「着いた時の形」で出る),
//       hole(o) → { x, y, r } 穴のあいた かべ(穴の中だけ 安全), blades 回る羽,
//       pose(o, tt) → { x, y, sx, sy, rz } 描く時の 場所・のび・かたむき, fx(o, z, tt, t) 光や つぶ,
//       pass くぐると点, low カメラを低くかまえる, wideShadow 影の長さ, mat: 'lit' 自分で光る }
import * as THREE from '../../vendor/three/build/three.module.js';
import { Engine, Batch } from '../engine.js';
import { P, merge, box, sph, cyl, cone, ico } from '../geo.js';
import { PROPS } from '../world.js';
import { C } from './cfg.js';
import { S, bendy, lam } from './core.js';
import { Fx, rgb, WHITE } from './fx.js';
import { redBox } from './enemy.js';
import { Sfx } from '../sfx.js';
import { clamp } from '../util.js';
import { uraObst } from './urakeshiki.js';

const STONE = '#b8b0a0', STONE2 = '#989080';
// 石の橋(水道橋のような2段。下の3つのアーチを くぐる)
const bridgeGeo = () => {
  const a = [P(box(70, 6.5, 3.4), STONE, { p: [0, 9.6, 0], shade: 0.7 }), P(box(72, 0.7, 4.0), STONE2, { p: [0, 13.1, 0] }), P(box(72, 0.5, 3.8), STONE2, { p: [0, 6.3, 0] })];
  for (const x of [-25, -15, -5, 5, 15, 25]) a.push(P(box(2.4, 6.4, 3.6), STONE, { p: [x, 3.2, 0], shade: 0.6 }), P(box(3.0, 0.6, 4.2), STONE2, { p: [x, 0.3, 0] }));
  for (const x of [-20, -10, 0, 10, 20]) a.push(P(box(2.6, 1.0, 3.5), STONE, { p: [x - 3.2, 5.7, 0], r: [0, 0, 0.6], shade: 0.8 }), P(box(2.6, 1.0, 3.5), STONE, { p: [x + 3.2, 5.7, 0], r: [0, 0, -0.6], shade: 0.8 }));
  for (let x = -30; x <= 30; x += 6) a.push(P(box(1.6, 2.2, 0.2), '#6a6458', { p: [x, 10.2, 1.72] }));       // 上の段の まど(かざり)
  return merge(a);
};
const millGeo = () => merge([
  P(cyl(1.15, 1.7, 7.4, 8), '#f0e2c0', { p: [0, 3.7, 0], shade: 0.7 }), P(cone(1.6, 1.8, 8), '#c8503a', { p: [0, 8.2, 0] }), P(box(0.8, 1.3, 0.1), '#7a4a2a', { p: [0, 0.65, 1.62] }),
  P(cyl(0.3, 0.3, 1.6, 6), '#7a4a2a', { p: [0, 7.0, 1.4], r: [Math.PI / 2, 0, 0] }), P(box(0.7, 0.9, 0.1), '#ffe9a0', { p: [0, 4.4, 1.36], shade: 1 }),
]);
// 風車の羽4枚(まん中が原点。面に平行に回る)
const bladeGeo = () => {
  const a = [P(cyl(0.55, 0.55, 0.5, 8), '#7a4a2a', { r: [Math.PI / 2, 0, 0] })];
  for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2; a.push(P(box(6.4, 0.22, 0.14), '#7a4a2a', { p: [Math.cos(t) * 3.4, Math.sin(t) * 3.4, 0], r: [0, 0, t] }), P(box(5.0, 1.15, 0.08), '#f8f0dc', { p: [Math.cos(t) * 4.1 - Math.sin(t) * 0.5, Math.sin(t) * 4.1 + Math.cos(t) * 0.5, 0], r: [0, 0, t], shade: 0.85 })); }
  return merge(a);
};
const logGeo = () => merge([
  P(cyl(0.75, 0.8, 30, 8), '#8a5e36', { p: [0, 3.6, 0], r: [0, 0, Math.PI / 2], shade: 0.6 }), P(cyl(0.3, 0.36, 5, 6), '#6a4628', { p: [-11.5, 2.5, 0] }), P(cyl(0.3, 0.36, 5, 6), '#6a4628', { p: [11.5, 2.5, 0] }),
  P(ico(0.7, 0), '#4aa844', { p: [-4, 4.4, 0.2], s: [1.4, 0.6, 1] }), P(ico(0.6, 0), '#4aa844', { p: [5, 4.4, -0.2], s: [1.4, 0.6, 1] }),
]);
const crockGeo = () => merge([P(ico(1.5, 0), '#9a968a', { p: [0, 1.3, 0], s: [1, 1.5, 1], shade: 0.5 }), P(ico(0.9, 0), '#8a867a', { p: [1.1, 0.5, 0.4], shade: 0.5 }), P(ico(0.4, 0), '#4aa844', { p: [-0.3, 3.2, 0], s: [1.6, 0.5, 1.2] })]);

// ---- 2面 もり
const trunkGeo = () => merge([P(cyl(1.35, 1.9, 24, 9), '#7a5634', { p: [0, 12, 0], shade: 0.8 }), ...[0.4, 1.7, 2.9, 4.2, 5.4].map((t) => P(cone(0.7, 3.0, 5), '#6a4a2c', { p: [Math.cos(t) * 1.8, 0.9, Math.sin(t) * 1.8], r: [Math.sin(t) * 0.55, 0, -Math.cos(t) * 0.55] })), P(ico(1.1, 0), '#6cb84a', { p: [0.8, 3.4, 1.2], s: [1.2, 0.5, 0.8], shade: 0.9 }), P(ico(1.0, 0), '#6cb84a', { p: [-0.9, 7.4, 1.0], s: [1.2, 0.45, 0.8], shade: 0.9 }), P(ico(4.0, 0), '#3a8a38', { p: [0, 20, 0], s: [1.5, 0.6, 1.4] })]);
const fallenGeo = () => merge([P(cyl(1.25, 1.6, 26, 9), '#8a6238', { p: [0, 13, 0], shade: 0.7 }), ...[6, 11, 16, 21].map((y, i) => P(cone(0.35, 2.4, 5), '#6a4a2c', { p: [i % 2 ? 1.6 : -1.6, y, 0.3], r: [0, 0, i % 2 ? -1.1 : 1.1] })), P(ico(1.0, 0), '#6cb84a', { p: [0, 9, 1.1], s: [0.9, 1.6, 0.6] }), P(ico(2.6, 0), '#3f8a3a', { p: [0, 26, 0], s: [1.2, 1, 1.2] }), P(ico(1.8, 0), '#6a4a2c', { p: [0, 0, 0], s: [1.4, 0.6, 1.4], shade: 0.5 })]);
// 穴のあいた かべ(うろ・岩の穴・教会の とびら)。穴のまん中が 原点
function slabGeo(r, w, h0, h1, depth, col, rim, pointed) {
  const sh = new THREE.Shape(); sh.moveTo(-w, -h0); sh.lineTo(w, -h0); sh.lineTo(w, h1); sh.lineTo(-w, h1); sh.lineTo(-w, -h0);
  const p = new THREE.Path();
  if (pointed) { p.moveTo(-r, -h0 + 0.01); p.lineTo(-r, 0.4); p.quadraticCurveTo(-r * 0.9, r * 1.1, 0, r * 1.5); p.quadraticCurveTo(r * 0.9, r * 1.1, r, 0.4); p.lineTo(r, -h0 + 0.01); p.lineTo(-r, -h0 + 0.01); }
  else p.absarc(0, 0, r, 0, Math.PI * 2, true);
  sh.holes.push(p);
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 9 }); g.translate(0, 0, -depth / 2);
  const parts = [P(g, col, { shade: 0.75 })];
  if (rim) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; if (pointed && Math.sin(a) < -0.2) continue; const ex = pointed ? 1 + Math.max(0, Math.sin(a)) * 0.45 : 1; parts.push(P(ico(r * 0.2, 0), rim, { p: [Math.cos(a) * r * 1.13, Math.sin(a) * r * 1.13 * ex, depth / 2], s: [1.2, 1.2, 0.9], shade: 0.85 })); }
  return parts;
}
// 教会の 正面: とがった屋根の形・石の だん・左右の とう・まるい窓の 花びら
const roseGeo = () => {
  const sh = new THREE.Shape(); sh.moveTo(-14.5, -14); sh.lineTo(14.5, -14); sh.lineTo(14.5, 9); sh.lineTo(0, 24); sh.lineTo(-14.5, 9); sh.lineTo(-14.5, -14);
  const p = new THREE.Path(); p.absarc(0, 0, 3.5, 0, Math.PI * 2, true); sh.holes.push(p);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 1.8, bevelEnabled: false, curveSegments: 9 }); g.translate(0, 0, -0.9);
  const W = '#8a80ac', L = '#a79dc8', D = '#6a6090', out = [P(g, W, { shade: 0.75 })];
  for (const y of [-6.2, 7.8]) out.push(P(box(27, 0.5, 0.5), L, { p: [0, y, 1.1] }));
  for (const s of [-1, 1]) { out.push(P(box(3.4, 30, 3.2), L, { p: [s * 14.5, 0, 0], shade: 0.7 }), P(cone(2.7, 7, 4), '#4a4478', { p: [s * 14.5, 18.4, 0], r: [0, 0.785, 0] }), P(box(0.9, 21, 0.6), L, { p: [s * 7.4, 16.8, 1.1], r: [0, 0, s * 0.803] }));
    for (const y of [-8, 3]) out.push(P(box(1.3, 4.4, 0.3), '#ffd98a', { p: [s * 14.5, y, 1.65], shade: 1 })); for (let i = 0; i < 7; i++) out.push(P(box(2.0, 0.8, 0.24), i % 2 ? L : D, { p: [s * (8.6 + (i % 3) * 1.5), -11 + i * 2.7 + (i > 2 ? 0.8 : 0), 0.95] })); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832; out.push(P(box(1.7, 0.75, 0.9), i % 2 ? '#e8c870' : '#c9a552', { p: [Math.cos(a) * 3.9, Math.sin(a) * 3.9, 0.9], r: [0, 0, a + 1.571], shade: 0.9 })); }
  for (let i = 0; i < 10; i++) { const a = i * 0.6283; out.push(P(sph(0.92, 8, 6), ['#ff6a7a', '#ffd04a', '#5ad0ff', '#8affa0', '#d08aff'][i % 5], { p: [Math.cos(a) * 5.5, Math.sin(a) * 5.5, 0.85], s: [1, 1, 0.35], shade: 0.95 })); }
  out.push(P(new THREE.TorusGeometry(6.8, 0.34, 4, 22), '#e8c870', { p: [0, 0, 0.95], shade: 0.8 }));
  return merge(out);
};
const slabRocks = (r, c, n = 14, z = 1.4) => Array.from({ length: n }, (_, i) => { const a = i * 2.4, d = r * 1.7 + (i % 5) * 3.4; return P(ico(1.5 + (i % 3) * 0.7, 0), c, { p: [Math.cos(a) * d, Math.sin(a) * d, z], s: [1.2, 1, 0.6], shade: 0.7 }); });
// たおれた大木の うろ(中が からの 太い丸太。長さ 10 を つないで トンネルに)
const hollowGeo = () => {
  const inn = new THREE.CylinderGeometry(6.6, 6.6, 11, 14, 1, true); inn.scale(-1, 1, 1);
  const a = [P(inn, '#8a5c34', { r: [Math.PI / 2, 0, 0], shade: 0.6 }), P(new THREE.CylinderGeometry(7.6, 7.6, 11, 14, 1, true), '#5c4026', { r: [Math.PI / 2, 0, 0], shade: 0.6 })];
  for (let i = 0; i < 9; i++) { const t = i / 9 * 6.283 + 0.2; a.push(P(box(0.5, 0.35, 11), i % 2 ? '#a87444' : '#74492a', { p: [Math.cos(t) * 6.45, Math.sin(t) * 6.45, 0], r: [0, 0, t] })); }
  for (const t of [0.9, 2.3, 3.6, 5.3]) a.push(P(ico(0.75, 0), '#6ae08a', { p: [Math.cos(t) * 6.1, Math.sin(t) * 6.1, 3 - t], s: [1.1, 0.6, 1.1], shade: 1 }));
  a.push(P(new THREE.TorusGeometry(7.1, 0.7, 5, 16), '#c89a5c', { p: [0, 0, 5.5], shade: 0.8 }));
  return merge(a);
};
const bigmushGeo = () => merge([P(cyl(0.65, 1.0, 5.2, 8), '#dff0ff', { p: [0, 2.6, 0], shade: 0.65 }), P(sph(3.3, 12, 6), '#ff9a2a', { p: [0, 5.0, 0], s: [1, 0.55, 1], shade: 0.75 }), P(cyl(3.1, 1.4, 0.5, 12), '#fff0c0', { p: [0, 4.75, 0], shade: 1 }), ...[[1.4, 6.1, 1.3], [-1.5, 6.1, 1.0], [0.1, 6.7, 0.6], [2.4, 5.4, 0.9], [-2.4, 5.4, 0.8]].map((p) => P(ico(0.42, 0), '#ffffff', { p, shade: 1 }))]);
// ---- 3面 どうくつ
const RK = '#bcb4dc', RK2 = '#9c94c0';
const stalO = () => merge([P(cone(1.5, 12, 7), RK, { p: [0, 6, 0], r: [Math.PI, 0, 0], shade: 0.8 }), P(cone(0.8, 5, 5), RK2, { p: [1.2, 9.2, 0.3], r: [Math.PI, 0, 0], shade: 0.8 }), P(cone(0.7, 4, 5), RK2, { p: [-1.1, 9.8, 0], r: [Math.PI, 0, 0], shade: 0.8 })]);      // 先が 原点
const stagO = () => merge([P(cone(1.6, 10, 7), RK, { p: [0, -5, 0], shade: 0.65 }), P(cone(0.8, 4.5, 5), RK2, { p: [1.3, -7.2, 0.4], shade: 0.65 }), P(cone(0.7, 3.6, 5), RK2, { p: [-1.2, -7.6, 0.2], shade: 0.65 })]);      // 先が 原点
const cryO = () => merge([P(ico(1.2, 0), '#6ae0ff', { p: [0, 0, 0], s: [0.8, 4.4, 0.8], shade: 0.7 }), P(ico(0.8, 0), '#e0a0ff', { p: [1.1, -2.6, 0.3], s: [0.6, 2.6, 0.6], r: [0, 0, -0.35], shade: 0.75 }), P(ico(0.8, 0), '#b8f4ff', { p: [-1.0, -2.8, 0.2], s: [0.6, 2.2, 0.6], r: [0, 0, 0.4], shade: 0.75 })]);
const orbO = () => merge([P(ico(1.0, 0), '#e8d0ff', { shade: 0.9 }), P(new THREE.TorusGeometry(1.35, 0.16, 5, 12), '#8a6aff', { shade: 1 })]);
// ---- 4面 はかば
const tombGeo = () => merge([P(box(3.0, 5.6, 0.9), '#a8acd0', { p: [0, 2.8, 0], shade: 0.6 }), P(cyl(1.5, 1.5, 0.9, 12), '#a8acd0', { p: [0, 5.6, 0], r: [Math.PI / 2, 0, 0], shade: 0.9 }), P(box(3.8, 0.7, 1.7), '#8084a8', { p: [0, 0.35, 0] }), P(sph(0.42, 6, 5), '#3a3458', { p: [-0.6, 5.0, 0.42], s: [1, 1.3, 0.4] }), P(sph(0.42, 6, 5), '#3a3458', { p: [0.6, 5.0, 0.42], s: [1, 1.3, 0.4] }), P(box(0.9, 0.22, 0.2), '#3a3458', { p: [0, 3.9, 0.44] }), P(ico(0.6, 0), '#6ab090', { p: [-1.2, 1.2, 0.5], s: [1, 0.5, 0.6] })]);
const pillarGeo = () => merge([P(cyl(1.0, 1.1, 18, 9), '#c8bcd8', { p: [0, 9, 0], shade: 0.75 }), P(box(2.9, 0.9, 2.9), '#a89cc0', { p: [0, 0.45, 0] }), P(box(2.9, 0.9, 2.9), '#a89cc0', { p: [0, 16.5, 0] }), P(new THREE.TorusGeometry(1.08, 0.16, 5, 10), '#e8c870', { p: [0, 3.0, 0], r: [Math.PI / 2, 0, 0], shade: 1 }), P(new THREE.TorusGeometry(1.08, 0.16, 5, 10), '#e8c870', { p: [0, 9.4, 0], r: [Math.PI / 2, 0, 0], shade: 1 })]);
const halfPillarGeo = () => merge([P(cyl(1.0, 1.0, 26, 9), '#c8bcd8', { r: [0, 0, Math.PI / 2], shade: 0.75 }), ...[-9, -3, 3, 9].map((x) => P(new THREE.TorusGeometry(1.08, 0.16, 5, 10), '#e8c870', { p: [x, 0, 0], r: [0, Math.PI / 2, 0], shade: 1 }))]);
const bellGeo = () => merge([P(cyl(0.09, 0.09, 13, 4), '#6a5a48', { p: [0, 6.5, 0] }), P(cyl(0.7, 1.5, 2.2, 10), '#ffc84a', { p: [0, -0.6, 0], shade: 0.65 }), P(sph(0.72, 9, 5), '#ffd86a', { p: [0, 0.5, 0] }), P(new THREE.TorusGeometry(1.5, 0.2, 5, 14), '#fff0a0', { p: [0, -1.7, 0], r: [Math.PI / 2, 0, 0], shade: 1 }), P(sph(0.42, 6, 5), '#a87a2a', { p: [0, -2.0, 0] })]);      // まん中が 原点(ひもは 上へ)
const doorGeo = () => merge([P(box(9, 15, 0.7), '#6a5290', { p: [4.5, 7.5, 0], shade: 0.7 }), ...[1, 2.6, 4.2, 5.8, 7.4].map((x) => P(box(0.24, 14, 0.9), '#4a3a6a', { p: [x, 7.5, 0] })), P(box(9, 0.6, 1.0), '#e8c870', { p: [4.5, 4, 0], shade: 0.9 }), P(box(9, 0.6, 1.0), '#e8c870', { p: [4.5, 10, 0], shade: 0.9 }), P(box(0.5, 15, 1.0), '#e8c870', { p: [0.25, 7.5, 0], shade: 0.9 })]);      // 右の とびら(左のはしが 原点)
// ---- 5面 かざん
// 溶岩の柱: 黒い岩の だんを つみ、すきまと ひびから 溶岩が 光る。上は ふちが 光る 火口
const lpillarGeo = () => {
  const out = [P(cyl(0.86, 1.2, 13.6, 7), '#ff9a2a', { p: [0, 6.8, 0], shade: 1 })];
  [[0, 1.75, 1.5], [2.7, 1.5, 1.42], [5.2, 1.42, 1.3], [7.6, 1.3, 1.24], [9.9, 1.26, 1.2], [12.0, 1.2, 1.5]].forEach(([y, a, b], i) => {
    const h = i === 5 ? 1.9 : 2.1, t = i * 1.9; out.push(P(cyl(b, a, h, 7), i % 2 ? '#6e423a' : '#5a342f', { p: [Math.sin(t) * 0.14, y + h / 2, Math.cos(t) * 0.1], r: [0, t, 0], shade: 0.6 }));
    const x = Math.sin(t * 2.3) * 0.55; out.push(P(box(0.13, h * 0.62, 0.12), '#ffb03a', { p: [x, y + h * 0.36, a * 0.93], r: [-0.07, 0, 0.35 * (i % 2 ? 1 : -1)], shade: 1 }), P(box(0.1, h * 0.42, 0.12), '#ffd86a', { p: [x + (i % 2 ? -0.3 : 0.3), y + h * 0.72, a * 0.9], r: [-0.07, 0, -0.5 * (i % 2 ? 1 : -1)], shade: 1 }));
  });
  out.push(P(cyl(1.62, 1.5, 0.34, 9), '#ffd04a', { p: [0, 13.95, 0], shade: 1 }), P(ico(1.05, 0), '#ffe88a', { p: [0, 14.2, 0], s: [1, 0.6, 1], shade: 1 }));
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.5; out.push(P(cone(0.3, 1.0, 4), '#5a342f', { p: [Math.cos(a) * 1.45, 14.3, Math.sin(a) * 1.45], r: [0, 0, -Math.cos(a) * 0.3], shade: 0.7 })); }
  for (let i = 0; i < 5; i++) { const a = i * 1.257; out.push(P(ico(0.72, 0), '#4a2c28', { p: [Math.cos(a) * 1.75, 0.35, Math.sin(a) * 1.75], shade: 0.6 })); }
  return merge(out);
};
const lrockGeo = () => merge([P(ico(1.9, 0), '#6a4a42', { p: [0, 1.7, 0], s: [1, 1.7, 1], shade: 0.5 }), P(ico(1.1, 0), '#5a3c36', { p: [1.4, 0.6, 0.4], shade: 0.5 }), P(box(0.2, 2.6, 0.2), '#ffb03a', { p: [0.2, 2.0, 1.75], r: [-0.2, 0, 0.3], shade: 1 }), P(box(0.16, 1.6, 0.2), '#ffd04a', { p: [-0.7, 1.4, 1.65], r: [-0.2, 0, -0.4], shade: 1 })]);

// 着くまでの秒 tt → 0(まだ)〜1(できあがり)。a 秒前に はじまり b 秒前に おわる
const spY = (o, tt) => (o.y || 5) + (o.amp == null ? 2.8 : o.amp) * Math.sin((S.time + tt) * (o.w || 1.5) + (o.ph || 0));      // くもの 高さ
const rise = (tt, a, b) => { const k = clamp((a - tt) / (a - b), 0, 1); return k * k * (3 - 2 * k); };
const holeOf = (o) => ({ x: o.x, y: o.y == null ? 5 : o.y, r: o.r });
const holePose = (o) => ({ x: o.x, y: o.y == null ? 5 : o.y });

// ---- 6面 こおり
const ICE = '#8fd4f4', ICE2 = '#5aa8dc', ICE3 = '#e2f8ff';
const icepilGeo = () => merge([P(cyl(1.0, 1.35, 17, 6), ICE, { p: [0, 8.5, 0], shade: 0.75 }), P(cone(1.0, 3.2, 6), ICE3, { p: [0, 18.4, 0], shade: 0.9 }), P(box(0.34, 13, 0.3), ICE3, { p: [0.35, 8.5, 1.05], shade: 1 }), ...[0.5, 2, 3.6, 5].map((t) => P(cone(0.6, 3.2, 5), ICE2, { p: [Math.cos(t) * 1.3, 1.0, Math.sin(t) * 1.3], r: [Math.sin(t) * 0.4, 0, -Math.cos(t) * 0.4], shade: 0.8 }))]);
const fallA = (o) => (o.x < 0 ? -1 : 1) * (o.an || 0.85);      // できあがりの かたむき(たて から)
// 氷の竜: 胴の1こま(まん中が 原点)。背びれ・うろこ
const spineGeo = () => merge([P(sph(2.7, 10, 7), '#62bcf6', { p: [0, -0.9, 0], s: [1, 1, 1.45], shade: 0.7 }), P(sph(1.9, 8, 5), '#a8e4ff', { p: [0, 0.55, 0], s: [0.9, 0.6, 1.5], shade: 0.85 }), P(cone(0.8, 3.0, 4), ICE3, { p: [0, 2.4, 0.2], r: [0.35, 0.78, 0], s: [0.55, 1, 1.2], shade: 0.9 }), P(cone(0.5, 1.9, 4), '#b8ecff', { p: [-2.1, 0.7, 0.4], r: [0.4, 0, 0.7], shade: 0.9 }), P(cone(0.5, 1.9, 4), '#b8ecff', { p: [2.1, 0.7, 0.4], r: [0.4, 0, -0.7], shade: 0.9 })]);
const spineAt = (o, tt) => { const t = S.time + tt, u = o.d * 0.021; return { x: Math.sin(u + t * 0.5) * 3.6, y: 1.6 + Math.sin(u * 1.7 - t * 0.7) * 2.3, r: Math.cos(u + t * 0.5) * 0.25 }; };
const dheadGeo = () => merge([P(sph(1.7, 10, 7), '#62bcf6', { p: [0, 0.6, 0], s: [1.05, 0.85, 1.3], shade: 0.7 }), P(box(1.9, 0.9, 1.9), '#7cc8f4', { p: [0, 0.5, -2.0], shade: 0.8 }), P(box(1.7, 0.35, 1.7), '#3a88c8', { p: [0, -0.2, -1.9], shade: 0.7 }), ...[-1, 1].flatMap((s) => [P(cone(0.34, 2.6, 5), ICE3, { p: [s * 0.9, 2.0, 1.0], r: [0.7, 0, -s * 0.35], shade: 0.95 }), P(cone(0.4, 1.7, 4), '#b8ecff', { p: [s * 1.7, 0.7, 0.8], r: [0.5, 0, -s * 1.2], shade: 0.9 }), P(sph(0.3, 6, 5), '#fff27a', { p: [s * 0.9, 1.35, 1.05], shade: 1 })])]);

// ---- 7面 てんくう
const isleGeo = () => merge([P(cyl(3.9, 3.6, 1.3, 9), '#6cc85c', { p: [0, 0.4, 0], shade: 0.85 }), P(cyl(3.6, 2.4, 1.7, 8), '#b08a68', { p: [0, -1.0, 0], shade: 0.7 }), P(cone(2.4, 3.4, 7), '#8e6a54', { p: [0, -3.5, 0], r: [Math.PI, 0, 0], shade: 0.6 }), P(ico(1.2, 0), '#4aa850', { p: [-1.5, 2.3, 0], shade: 0.8 }), P(cyl(0.2, 0.26, 1.2, 5), '#8a5a3a', { p: [-1.5, 1.3, 0] }), P(ico(0.9, 0), '#ff9ac0', { p: [1.6, 1.9, 0.6], shade: 0.85 }), P(ico(0.7, 0), '#cfc4b8', { p: [0.4, 1.2, 1.6], shade: 0.8 })]);
const isleRoofGeo = () => merge([P(box(60, 3, 14), '#a88468', { p: [0, 8.4, -3], shade: 0.6 }), P(box(64, 1.4, 16), '#6cc85c', { p: [0, 10.4, -3], shade: 0.9 }), ...Array.from({ length: 13 }, (_, i) => P(cone(1.5 + (i % 3) * 0.5, 2.6 + (i % 4) * 0.6, 6), i % 2 ? '#8e6a54' : '#9c7a60', { p: [-24 + i * 4, 6.6 - (i % 4) * 0.2, -1 - (i % 3) * 2], r: [Math.PI, 0, 0], shade: 0.65 })), ...[-15, -5, 6, 16].map((x) => P(ico(2.0, 0), '#4aa850', { p: [x, 12.4, 1], s: [1.3, 1, 1], shade: 0.8 })), ...[-10, 11].map((x) => P(box(1.6, 7, 0.4), '#bfeaff', { p: [x, 7.6, 4.4], shade: 1 }))]);
const tcloudGeo = () => merge([P(sph(2.2, 9, 7), '#6a6a9c', { p: [0, 0, 0], s: [1.5, 0.75, 1], shade: 0.7 }), P(sph(1.6, 8, 6), '#7c7cb0', { p: [-2.4, -0.2, 0.3], s: [1, 0.8, 1], shade: 0.7 }), P(sph(1.6, 8, 6), '#7c7cb0', { p: [2.4, -0.1, 0.3], s: [1, 0.8, 1], shade: 0.7 }), P(sph(1.4, 8, 6), '#8e8ec4', { p: [0.3, 1.1, 0], shade: 0.8 }), P(sph(0.26, 6, 5), '#fff27a', { p: [-0.8, -0.1, 2.1], shade: 1 }), P(sph(0.26, 6, 5), '#fff27a', { p: [0.8, -0.1, 2.1], shade: 1 })]);
const tcX = (o, tt) => o.x + (o.amp || 0) * Math.sin((S.time + tt) * (o.w || 1.3) + (o.ph || 0));
// ---- 8面 やみのもり: くもの巣(まん中が やぶれている)・くも・目のある木・おりてくる えだ
const webGeo = () => { const a = []; for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6; a.push(P(box(24, 0.16, 0.16), '#e8dcff', { p: [Math.cos(t) * 15.4, Math.sin(t) * 15.4, 0], r: [0, 0, t], shade: 1 })); } for (const r of [3.6, 5.0, 6.6, 8.4, 10.6, 13.2, 16.5]) for (let i = 0; i < 12; i++) { const t = (i + 0.5) * Math.PI / 6, w = 2 * r * Math.sin(Math.PI / 12); a.push(P(box(w, r < 4 ? 0.34 : 0.14, 0.14), r < 4 ? '#8affc0' : '#d0c0ff', { p: [Math.cos(t) * r * 0.966, Math.sin(t) * r * 0.966, 0], r: [0, 0, t + Math.PI / 2], shade: 1 })); } return merge(a); };
const spiderGeo = () => merge([P(sph(1.7, 10, 8), '#8a5ad0', { p: [0, 0.2, -0.6], shade: 0.75 }), P(sph(1.15, 9, 7), '#a87af0', { p: [0, -0.9, 0.7], shade: 0.8 }), ...[-1, 1].flatMap((s) => [P(sph(0.42, 7, 6), '#ffffff', { p: [s * 0.45, -0.7, 1.65], shade: 1 }), P(sph(0.2, 6, 5), '#2a1a3a', { p: [s * 0.42, -0.75, 2.02], shade: 1 }), ...[0, 1, 2, 3].flatMap((i) => [P(box(1.9, 0.24, 0.24), '#6a3ab0', { p: [s * 2.0, 0.35 - i * 0.35, 0.5 - i * 0.6], r: [0, 0, s * 0.6], shade: 0.9 }), P(box(1.7, 0.2, 0.2), '#6a3ab0', { p: [s * 3.0, 0.1 - i * 0.35, 0.5 - i * 0.6], r: [0, 0, -s * 1.1], shade: 0.9 })])]), P(box(0.12, 22, 0.12), '#e8dcff', { p: [0, 12, -0.6], shade: 1 })]);
const eyetreeGeo = () => merge([P(cyl(1.0, 1.7, 13, 7), '#5a4a78', { p: [0, 6.5, 0], shade: 0.6 }), P(ico(3.2, 0), '#3a7a78', { p: [0, 13.6, 0], s: [1.3, 0.8, 1], shade: 0.6 }), ...[-1, 1].flatMap((s) => [P(sph(0.42, 7, 6), '#ffe04a', { p: [s * 0.6, 5.6, 1.35], s: [1, 1.2, 0.5], shade: 1 }), P(sph(0.17, 5, 4), '#3a1030', { p: [s * 0.55, 5.55, 1.6], shade: 1 }), P(cyl(0.2, 0.45, 3.6, 5), '#5a4a78', { p: [s * 1.9, 8.6, 0], r: [0, 0, -s * 0.9], shade: 0.7 })]), P(box(1.1, 0.4, 0.3), '#2a1a3a', { p: [0, 4.3, 1.5], shade: 1 })]);
const branchGeo = () => merge([P(cyl(0.75, 0.95, 28, 7), '#6a5688', { r: [0, 0, Math.PI / 2], shade: 0.7 }), ...[-9, -5, -1.5, 2.5, 6, 10].map((x, i) => P(cone(0.4, 2.2, 5), '#8a74a8', { p: [x, i % 2 ? 1.2 : -1.2, 0], r: [i % 2 ? 0 : Math.PI, 0, 0.3], shade: 0.8 })), ...[-7, 0.5, 8].map((x) => P(ico(1.1, 0), '#3a8a80', { p: [x, 0.9, 0.3], s: [1.4, 0.7, 1], shade: 0.7 }))]);
// ---- 9面 しろのまえ: はね橋・おちてくる 鉄のとびら・やりの かべ
const dbridgeGeo = () => merge([P(box(26, 12, 0.9), '#8a5e3c', { p: [0, -6, 0], shade: 0.75 }), ...Array.from({ length: 12 }, (_, i) => P(box(0.18, 12, 1.0), '#5e3e28', { p: [-12 + i * 2.2, -6, 0] })), P(box(26, 0.7, 1.3), '#c8ccd8', { p: [0, -0.35, 0], shade: 0.95 }), P(box(26, 0.6, 1.2), '#9aa0b4', { p: [0, -4, 0], shade: 0.9 }), ...[-7.5, 7.5].map((x) => P(box(0.3, 20, 0.3), '#d8dce8', { p: [x, 9.6, -1], r: [-0.25, 0, 0], shade: 0.9 }))]);
const portGeo = () => merge([...Array.from({ length: 13 }, (_, i) => P(box(0.42, 16, 0.42), '#aab0c4', { p: [-9.6 + i * 1.6, 8.6, 0], shade: 0.85 })), ...Array.from({ length: 13 }, (_, i) => P(cone(0.4, 1.2, 4), '#e8ecf8', { p: [-9.6 + i * 1.6, 0.35, 0], r: [Math.PI, 0, 0], shade: 1 })), ...[2.4, 5.4, 8.4].map((y) => P(box(20, 0.45, 0.6), '#8a90a8', { p: [0, y, 0] }))]);
const spearGeo = () => merge([...[0, 1, 2, 3, 4].flatMap((i) => [P(box(16, 0.4, 0.4), '#9a6a44', { p: [8.8, -1.5 + i * 0.75, 0] }), P(cone(0.42, 1.6, 4), '#f0f4ff', { p: [0.4, -1.5 + i * 0.75, 0], r: [0, 0, Math.PI / 2], shade: 1 })]), P(box(0.5, 4.4, 0.8), '#c05a4a', { p: [3.2, 0, 0] })]);
// ---- 10面 まおうのしろ: うごく壁・ふりこの おの・まわる 十字の光
const mwallGeo = () => merge([P(box(12, 17, 2.4), '#7a5a8a', { p: [6, 8.5, 0], shade: 0.7 }), ...[1.5, 4.5, 7.5, 10.5].map((y) => P(box(12.1, 0.3, 2.6), '#54386a', { p: [6, y, 0] })), P(box(0.7, 17, 2.8), '#ffd24a', { p: [0.35, 8.5, 0], shade: 0.95 }), P(sph(1.5, 9, 7), '#e8dcf0', { p: [3.6, 6, 1.0], s: [1, 1, 0.6], shade: 0.9 }), ...[-0.5, 0.5].map((x) => P(sph(0.36, 6, 5), '#ff4a6a', { p: [3.6 + x, 6.1, 1.85], shade: 1 })), P(box(1.4, 0.7, 0.8), '#cbb8d8', { p: [3.6, 4.7, 1.2], shade: 0.9 })]);
const pendGeo = () => merge([P(box(0.4, 10, 0.4), '#c8a860', { p: [0, -5, 0] }), P(cyl(3.2, 3.2, 0.5, 16), '#d8dcf0', { p: [0, -11, 0], r: [Math.PI / 2, 0, 0], shade: 0.9 }), P(cyl(2.2, 2.2, 0.62, 14), '#8a5ab8', { p: [0, -11, 0], r: [Math.PI / 2, 0, 0], shade: 0.9 }), P(sph(0.8, 8, 6), '#ffd24a', { p: [0, -11, 0], s: [1, 1, 0.8], shade: 1 }), P(box(1.4, 1.2, 1.0), '#ffd24a', { p: [0, -7.8, 0] })]);
const pendA = (o, tt) => Math.sin((S.time + tt) * (o.w || 1.8) + (o.ph || 0)) * 0.62;
const mwC = (o, tt) => (o.c || 0) + (o.amp == null ? 2.6 : o.amp) * Math.sin((S.time + tt) * (o.w || 1.1) + (o.ph || 0));      // 壁の はしの 場所

// 先が ほそい物の りんかく: [形の中の 高さ, 横はばの 半分]。四角の中でも、ここから 出ていれば 当たらない(なにもない角で 当たらないように)
const PROF = {
  stal: [[0, 0.05], [6.6, 0.85], [7.3, 1.2], [12, 1.9]], stag: [[-10, 1.6], [-5.4, 1.1], [-4.6, 0.7], [0, 0.04]],
  bell: [[-2.4, 0.4], [-2.0, 1.6], [-1.6, 1.55], [-0.8, 1.1], [0.3, 0.7], [1.2, 0.3], [1.4, 0.1]],
  spider: [[-2.3, 1.8], [-1.9, 3.2], [-0.6, 3.3], [0.6, 2.7], [1.0, 1.5], [1.9, 0.5]],
  isle: [[-5.2, 0.05], [-3.7, 1.0], [-2.5, 1.9], [-1.2, 2.8], [0, 3.6], [1.1, 3.7], [1.2, 2.2], [1.8, 2.2]],
  dhead: [[-0.9, 0.3], [-0.7, 0.7], [-0.2, 1.5], [0.6, 1.9], [0.9, 1.9], [1.2, 1.6], [1.6, 1.1], [3.2, 1.2]],
  lrock: [[-1, 1.0], [1.9, 1.6], [2.7, 1.4], [3.5, 1.2], [4.7, 0.9]], tomb: [[0, 1.65], [5.6, 1.6], [6.3, 1.3], [6.8, 0.8], [7.1, 0.3]],
  icefall: [[0, 1.5], [3, 1.1], [16.3, 0.95], [18, 0.6], [20, 0.05]],
};
PROF.drop = PROF.stal;
function inProf(P, x, y, r, p, s) {      // p = いまの 置き場所(x, y, rz) / s = 大きさ
  const cs = Math.cos(p.rz || 0), sn = Math.sin(p.rz || 0), dx = x - p.x, dy = y - p.y, u = Math.abs(dx * cs + dy * sn) / s, v = (dy * cs - dx * sn) / s, q = r / s, n = P.length - 1;
  if (v < P[0][0] - q || v > P[n][0] + q) return false;
  let i = 1; while (i < n && P[i][0] < v) i++; const a = P[i - 1], b = P[i], k = clamp((v - a[0]) / (b[0] - a[0]), 0, 1); return u < a[1] + (b[1] - a[1]) * k + q;
}
const OBST = {
  // ---- 7面 てんくう: 浮き島・大きな島(下を くぐる)・かみなり雲(下は いつも 光っている)
  isle: { zMax: 5, geo: isleGeo, max: 12, s: 1, rects: (o) => { const s = o.s || 1, y = o.y == null ? 4 : o.y; return [[o.x - 3.7 * s, o.x + 3.7 * s, y - 1.8 * s, y + 1.4 * s], [o.x - 1.7 * s, o.x + 1.7 * s, y - 4.4 * s, y - 1.8 * s]]; }, pose: (o) => ({ x: o.x, y: o.y == null ? 4 : o.y }) },
  isleroof: { zMax: 5, geo: isleRoofGeo, max: 5, s: 1, pass: true, low: true, rects: () => [[-40, 40, 5.8, 20]] },
  tcloud: { zMax: 4, geo: tcloudGeo, max: 12, s: 1, dyn: (o, tt) => { const x = tcX(o, tt); return [[x - 1.3, x + 1.3, -6, 13]]; }, pose: (o) => ({ x: tcX(o, 0), y: 11.2 }),
    fx: (o, z, tt, t) => { const x = tcX(o, 0), k = 0.55 + 0.45 * Math.sin(t * 23 + o.x); if (z > -120) { let px = x, py = 10; for (let i = 1; i <= 6; i++) { const y = 10 - i * 2.6, nx = x + (((i * 7919 + Math.floor(t * 14) * 131) % 100) / 50 - 1) * 0.9; Fx.l(px, py, nx, y, z, 1.0, [1, 0.9, 0.35], k * 0.8); Fx.l(px, py, nx, y, z, 0.32, WHITE, k); px = nx; py = y; } } } },
  // ---- 8面 やみのもり
  web: { zMax: 2, geo: webGeo, max: 5, s: 1, mat: 'lit', pass: true, low: true, r: 3.4, hole: holeOf, pose: holePose },
  spider: { at: (o, tt) => ({ x: o.x, y: spY(o, tt) }), zMax: 4, geo: spiderGeo, max: 8, s: 1, dyn: (o, tt) => { const y = spY(o, tt); return [[o.x - 2.7, o.x + 2.7, y - 2.2, y + 2.0]]; }, pose: (o) => ({ x: o.x, y: spY(o, 0) }) },
  eyetree: { zMax: 5, geo: eyetreeGeo, max: 12, s: 1, rects: (o) => [[o.x - 1.4, o.x + 1.4, 0, 12]], fx: (o, z, tt, t) => { if (z < -14) for (const s of [-1, 1]) Fx.g(o.x + s * 0.6, 5.6, z + 1.6, 1.5 + 0.3 * Math.sin(t * 5 + o.x), [1, 0.8, 0.2], 0.5); } },
  branch: { zMax: 3, geo: branchGeo, max: 8, s: 1, wideShadow: 3, rects: (o) => [[-16, 16, o.y - 1.0, o.y + 1.0]], pose: (o, tt) => { const k = rise(tt, 2.0, 1.0); return { x: 0, y: o.y + 13 * (1 - k), rz: 0.05 * Math.sin(S.time * 3) }; } },
  // ---- 9面 しろのまえ
  dbridge: { zMax: 2, geo: dbridgeGeo, max: 5, s: 1, pass: true, wideShadow: 4, rects: (o) => [[-14, 14, 0, o.h || 5.4]], pose: (o, tt) => ({ x: 0, y: (o.h || 5.4) * (0.15 + 0.85 * rise(tt, 2.2, 0.7)) }) },
  port: { zMax: 2, geo: portGeo, max: 5, s: 1, pass: true, wideShadow: 3, rects: (o) => [[-14, 14, o.h || 4.2, 20]], pose: (o, tt) => ({ x: 0, y: (o.h || 4.2) + 9 * (1 - rise(tt, 2.1, 0.8)) }) },
  spear: { zMax: 2, geo: spearGeo, max: 10, s: 1, pass: true, rects: (o) => { const sd = o.x < 0 ? -1 : 1, c = o.c || 0, y = o.y || 5; return [sd > 0 ? [c, 18, y - 2.0, y + 2.0] : [-18, c, y - 2.0, y + 2.0]]; }, pose: (o, tt) => { const sd = o.x < 0 ? -1 : 1, k = rise(tt, 1.7, 0.7); return { x: (o.c || 0) + sd * 13 * (1 - k), y: o.y || 5, rz: sd < 0 ? Math.PI : 0 }; } },
  // ---- 10面 まおうのしろ
  mwall: { zMax: 2, geo: mwallGeo, max: 10, s: 1, pass: true, dyn: (o, tt) => { const c = mwC(o, tt); return [o.x < 0 ? [-14, c, 0, 17] : [c, 14, 0, 17]]; }, pose: (o) => ({ x: mwC(o, 0), y: 0, sx: o.x < 0 ? -1 : 1 }) },
  pend: { zMax: 3, geo: pendGeo, max: 8, s: 1, pass: true, dyn: (o, tt) => { const a = pendA(o, tt), x = o.x + Math.sin(a) * 11, y = 15.5 - Math.cos(a) * 11; return [[x - 2.7, x + 2.7, y - 2.7, y + 2.7]]; }, pose: (o) => ({ x: o.x, y: 15.5, rz: pendA(o, 0) }) },
  // ---- 2面 もり: 太い幹(たての まっすぐ)/たおれてくる木/大木のうろ(トンネル)/かべの うろ/光る大キノコ(かさの下か 上を)
  trunk: { lead: 1.8, zMax: 7, geo: trunkGeo, max: 14, s: 1, rects: (o) => [[o.x - 1.55, o.x + 1.55, 0, 16]] },
  fallen: { lead: 2.0, zMax: 3, geo: fallenGeo, max: 6, s: 1, pass: true, wideShadow: 3,      // side = 根もとの がわ(-1 左 / 1 右)。h = たおれた時の高さ
    rects: (o) => [[-14, 14, (o.h || 3) - 1.35, (o.h || 3) + 1.35]],
    pose: (o, tt) => { const k = rise(tt, 2.9, 1.15), sd = o.x < 0 ? -1 : 1; return { x: sd * 12, y: (o.h || 3) * k, rz: sd * (0.12 + 1.45 * k) }; },
    fx: (o, z, tt) => { if (tt < 2.9 && tt > 1.1 && Math.random() < 0.3) Fx.spark((o.x < 0 ? -1 : 1) * 12 + Math.random() * 3 - 1.5, 1, z, '#c8a060', 1.2, 0.5, Math.random() * 6 - 3, 6, 0); } },
  hollow: { geo: hollowGeo, max: 20, s: 1, low: true, quiet: true, hole: (o) => ({ x: o.x, y: 5.6, r: 5.7 }), pose: (o) => ({ x: o.x, y: 5.6 }) },
  utree: { zMax: 2, geo: () => merge([...slabGeo(3.1, 13, 12, 24, 3.2, '#6e4c2c', '#a87a48'), P(ico(2.6, 0), '#6cb84a', { p: [-6, 6, 1.4], s: [1.3, 0.6, 0.6] }), P(ico(2.2, 0), '#6cb84a', { p: [7, 3, 1.4], s: [1.3, 0.6, 0.6] }), P(ico(1.6, 0), '#6ae08a', { p: [4.2, -3.8, 1.6], s: [1, 0.6, 0.6], shade: 1 }), ...[-9, -5, 5, 9].map((x) => P(cone(1.5, 9, 5), '#5c4026', { p: [x, -4, 1.8], r: [0.1, 0, x * 0.04] }))]), max: 3, s: 1, pass: true, low: true, r: 3.0, hole: holeOf, pose: holePose },
  bigmush: { lead: 1.8, geo: bigmushGeo, max: 12, s: 1, zMax: 5, mat: 'lit', rects: (o) => { const s = o.s; return [[o.x - 0.8 * s, o.x + 0.8 * s, 0, 4.6 * s], [o.x - 3.0 * s, o.x + 3.0 * s, 4.2 * s, 5.9 * s], [o.x - 1.9 * s, o.x + 1.9 * s, 5.9 * s, 6.6 * s]]; }, fx: (o, z, tt, t) => { Fx.g(o.x, 5 * o.s, z + 1, 9 * o.s, [1, 0.65, 0.2], 0.28 + 0.06 * Math.sin(t * 3 + o.d)); } },
  // ---- 3面 どうくつ: つらら/石じゅん(先の高さ y)/落ちてくる つらら/岩の穴/水晶の柱/光の線(上下に うごく)
  stal: { lead: 1.6, zMax: 5, geo: stalO, max: 12, s: 1, rects: (o) => [[o.x - 1.15, o.x + 1.15, o.y, 20], [o.x - 0.5, o.x + 0.5, o.y - 0.2, o.y + 3]], pose: (o) => ({ x: o.x, y: o.y }) },
  stag: { lead: 1.6, zMax: 5, geo: stagO, max: 12, s: 1, rects: (o) => [[o.x - 1.2, o.x + 1.2, 0, o.y - 0.4]], pose: (o) => ({ x: o.x, y: o.y }) },
  drop: { lead: 1.6, zMax: 5, geo: stalO, max: 8, s: 1, rects: (o) => [[o.x - 1.3, o.x + 1.3, 0, 11]],
    pose: (o, tt) => { const k = clamp((1.6 - tt) / 0.75, 0, 1); return { x: o.x + (tt < 2.4 && tt > 1.6 ? Math.sin(tt * 60) * 0.12 : 0), y: 11 * (1 - k * k) + 0.2 }; },
    fx: (o, z, tt) => { if (tt < 2.5 && tt > 0.5) { Fx.warnDisc(o.x, z, 2.2, RED, 0.9); if (Math.random() < 0.3) Fx.spark(o.x + Math.random() * 2 - 1, 11, z, '#c8c0e0', 0.8, 0.5, 0, -8, 0); } } },
  rockhole: { zMax: 2, geo: () => merge([...slabGeo(3.6, 40, 14, 34, 3.0, '#6c6884', '#a49fbe'), ...slabRocks(3.6, '#7e7a98')]), max: 4, s: 1, pass: true, low: true, r: 3.45, hole: holeOf, pose: holePose },
  bighole: { zMax: 4, quiet: true, geo: () => merge([...slabGeo(8, 60, 14, 44, 4.0, '#6c6884', '#a49fbe'), ...slabRocks(8, '#7e7a98', 18, 2)]), max: 2, s: 1, r: 7.8, hole: (o) => ({ x: 0, y: 6, r: 7.9 }), pose: () => ({ x: 0, y: 6 }) },      // 洞くつの 入り口・出口(大きい穴)
  cryst: { lead: 1.6, zMax: 2, geo: cryO, max: 14, s: 1, mat: 'lit', rects: (o) => o.lie ? [[-14, 14, o.y - 0.9, o.y + 0.9]] : [[o.x - 0.95, o.x + 0.95, (o.y || 5) - 5, (o.y || 5) + 5]], pose: (o) => o.lie ? { x: o.x, y: o.y, rz: Math.PI / 2, sy: 2.6 } : { x: o.x, y: o.y || 5, rz: 0 }, fx: (o, z, tt, t) => { Fx.g(o.x, o.y || 5, z + 1, 8, [0.5, 0.8, 1], 0.25 + 0.06 * Math.sin(t * 4 + o.d)); } },
  ray: { geo: orbO, max: 14, s: 1, mat: 'lit', twin: 8.6,      // ふたつの玉の あいだの 光の線。上下に うごく(cy まん中・amp ふれ・w 速さ)
    dyn: (o, tt) => { const y = (o.cy || 5) + (o.amp || 0) * Math.sin(o.a0 + (o.w || 1.6) * (S.time + tt)); return [[-14, 14, y - 0.45, y + 0.45]]; },
    pose: (o) => ({ x: 0, y: (o.cy || 5) + (o.amp || 0) * Math.sin(o.a0 + (o.w || 1.6) * S.time) }),
    fx: (o, z, tt, t) => { const y = o.def.pose(o).y, c = [1, 0.5, 1]; Fx.l(-8.6, y, 8.6, y, z, 1.5, c, 0.8 + 0.2 * Math.sin(t * 30)); Fx.l(-8.6, y, 8.6, y, z, 0.45, WHITE, 1); Fx.g(-8.6, y, z, 5, c, 0.8); Fx.g(8.6, y, z, 5, c, 0.8); } },
  // ---- 4面 はかば: せり上がる墓石/教会の とびら・ばら窓/柱/たおれた柱/ゆれる鐘/しまる門
  tomb: { zMax: 5, geo: tombGeo, max: 14, s: 1, rects: (o) => [[o.x - 1.65 * o.s, o.x + 1.65 * o.s, 0, 6.9 * o.s]], pose: (o, tt) => ({ x: o.x + (tt < 2.0 && tt > 1.0 ? Math.sin(tt * 50) * 0.1 : 0), y: -7.6 * o.s * (1 - rise(tt, 1.9, 0.95)) }),
    fx: (o, z, tt) => { if (tt < 2.6 && tt > 0.9) { Fx.warnDisc(o.x, z, 2.4, RED, 0.8); if (Math.random() < 0.35) Fx.spark(o.x + Math.random() * 3 - 1.5, 0.4, z + 0.5, '#c8a8ff', 1.1, 0.5, Math.random() * 4 - 2, 5 + Math.random() * 5, 0); } } },
  facade: { zMax: 2, geo: () => merge([...slabGeo(4.6, 17, 4.2, 20, 2.4, '#8a80ac', '#e8c870', true), P(new THREE.ConeGeometry(12, 11, 4), '#5a4a88', { p: [0, 25, 0], r: [0, Math.PI / 4, 0], s: [1.45, 1, 0.3] }), P(new THREE.TorusGeometry(2.5, 0.5, 6, 14), '#e8c870', { p: [0, 12.6, 1.3], shade: 1 }), ...[0, 1, 2, 3, 4, 5].map((i) => P(ico(0.9, 0), ['#ff6a7a', '#ffd04a', '#5ad0ff', '#8affa0', '#d08aff', '#ff9ad0'][i], { p: [Math.cos(i * 1.047) * 1.35, 12.6 + Math.sin(i * 1.047) * 1.35, 1.2], s: [1, 1, 0.4], shade: 1 })), P(box(2.6, 30, 3), '#7a70a0', { p: [-15.5, 10, 0.4], shade: 0.7 }), P(box(2.6, 30, 3), '#7a70a0', { p: [15.5, 10, 0.4], shade: 0.7 })]), max: 2, s: 1, pass: true, low: true,
    rects: () => [[-40, -4.3, 0, 30], [4.3, 40, 0, 30], [-40, 40, 10.2, 30]], pose: () => ({ x: 0, y: 4.2 }) },
  rosewin: { zMax: 2, geo: roseGeo, max: 2, s: 1, pass: true, low: true, r: 3.35, hole: holeOf, pose: holePose },
  pillar: { zMax: 7, geo: pillarGeo, max: 12, s: 1, rects: (o) => [[o.x - 1.15, o.x + 1.15, 0, 18]] },
  beam: { zMax: 3, geo: halfPillarGeo, max: 6, s: 1, pass: true, wideShadow: 2.4, rects: (o) => [[-14, 14, o.y - 1.05, o.y + 1.05]], pose: (o) => ({ x: 0, y: o.y, rz: 0.04 }) },
  bell: { at: (o, tt) => { const a = Math.sin(o.a0 + (o.w || 1.7) * (S.time + tt)) * (o.amp || 0.62); return { x: o.x + Math.sin(a) * 11, y: 16.4 - Math.cos(a) * 11, rz: a }; }, zMax: 4, geo: bellGeo, max: 6, s: 1.25,      // 左右に ゆれる大きな鐘
    dyn: (o, tt) => { const a = Math.sin(o.a0 + (o.w || 1.7) * (S.time + tt)) * (o.amp || 0.62), x = o.x + Math.sin(a) * 11, y = 16.4 - Math.cos(a) * 11; return [[x - 2.0, x + 2.0, y - 3.0, y + 1.4]]; },
    pose: (o) => { const a = Math.sin(o.a0 + (o.w || 1.7) * S.time) * (o.amp || 0.62); return { x: o.x + Math.sin(a) * 11, y: 16.4 - Math.cos(a) * 11, rz: a }; } },
  door: { zMax: 0.5, geo: doorGeo, max: 6, s: 1, twin: 0, mirror: true, pass: true,      // 左右から しまる門。まん中の すきま(gap)を ぬける
    rects: (o) => [[-20, o.x - (o.gap || 1.9), 0, 15], [o.x + (o.gap || 1.9), 20, 0, 15]], open: (o, tt) => (o.gap || 1.9) + 6 * (1 - rise(tt, 2.6, 0.7)) },
  // ---- 5面 かざん: 溶岩の柱(ふき上がる)/黒い岩/溶岩の穴
  lpillar: { lead: 1.8, zMax: 6, geo: lpillarGeo, max: 14, s: 1, mat: 'lit', rects: (o) => [[o.x - 1.45, o.x + 1.45, 0, 14]], pose: (o, tt) => { const k = rise(tt, 1.35, 0.7); return { x: o.x, y: -0.5, sy: 0.02 + k * (1 + 0.03 * Math.sin(S.time * 20)), sx: 0.5 + 0.5 * k }; },
    fx: (o, z, tt) => { if (tt < 2.8) { const h = tt < 1.35 ? 0.5 : 1; Fx.warnDisc(o.x, z, 2.6, [1, 0.45, 0.1], h); if (Math.random() < 0.5) Fx.spark(o.x + Math.random() * 2 - 1, 0.6, z, '#ffc04a', 1.4, 0.6, Math.random() * 4 - 2, 7 + Math.random() * 9, 0); } if (tt < 1.2) Fx.g(o.x, 6, z + 1, 11, [1, 0.5, 0.15], 0.4); } },
  lrock: { geo: lrockGeo, max: 12, s: 1, rects: (o) => [[o.x - 1.6 * o.s, o.x + 1.6 * o.s, 0, 4.7 * o.s]] },
  firehole: { zMax: 2, geo: () => merge([...slabGeo(3.6, 40, 14, 40, 3.0, '#6a4440', '#ffae4a'), ...slabRocks(3.6, '#7a504a')]), max: 5, s: 1, pass: true, low: true, r: 3.45, hole: holeOf, pose: holePose, fx: (o, z, tt, t) => Fx.g(o.x, o.y == null ? 5 : o.y, z - 1, 11, [1, 0.5, 0.15], 0.35 + 0.08 * Math.sin(t * 5)) },
  mouth: { zMax: 4, quiet: true, geo: () => merge([...slabGeo(9, 60, 14, 26, 4.0, '#5a3a36', '#ff9a3a'), ...slabRocks(9, '#6a4640', 16, 2)]), max: 2, s: 1, pass: true, hole: () => ({ x: 0, y: 6, r: 8.9 }), pose: () => ({ x: 0, y: 6 }), fx: (o, z, tt, t) => Fx.g(0, 6, z - 2, 26, [1, 0.45, 0.12], 0.4 + 0.08 * Math.sin(t * 5)) },      // 火口の 入り口

  // ---- 6面 こおり: ななめに たおれる 氷の柱/氷の竜の せなか(くねくね うごく)・頭
  //   icefall: x の しるし = たおれる向き(+ なら 右へ)。c = 線が まん中を通る横の場所。できあがりは ななめの線
  icefall: { zMax: 4, geo: icepilGeo, max: 10, s: 1, pass: true, wideShadow: 3,
    rects: (o) => { const r = [], a = fallA(o), c = o.c || 0; for (let i = -4; i <= 4; i++) { const u = i * 1.9, x = c + Math.sin(a) * u, y = 5.2 + Math.cos(a) * u; r.push([x - 1.25, x + 1.25, y - 1.1, y + 1.1]); } return r; },
    pose: (o, tt) => { const k = rise(tt, 2.2, 0.8), a = fallA(o), c = o.c || 0, a1 = a * (0.12 + 0.88 * k); return { x: c - Math.tan(a) * 5.2, y: 0, rz: -a1 }; },
    fx: (o, z, tt) => { const a = fallA(o), x = (o.c || 0) - Math.tan(a) * 5.2; if (tt < 2.4 && tt > 0.7) { if (Math.random() < 0.4) Fx.spark(x + Math.random() * 4 - 2, 0.6, z, '#e8fbff', 1.2, 0.5, Math.random() * 6 - 3, 6, 0); } if (tt < 2.4) { const q = 0.35 + 0.5 * clamp(1.6 - tt, 0, 1); Fx.l(x, 0, x + Math.sin(a) * 15, Math.cos(a) * 15, z + 2, 0.5, RED, q); } } },
  spine: { zMax: 10, quiet: true, geo: spineGeo, max: 34, s: 1,
    dyn: (o, tt) => { const p = spineAt(o, tt); return [[p.x - 2.5, p.x + 2.5, -4, p.y + 1.7], [p.x - 0.45, p.x + 0.45, p.y + 1.7, p.y + (o.big ? 5.4 : 3.2)]]; },
    pose: (o) => { const p = spineAt(o, 0); return { x: p.x, y: p.y, rz: p.r, sy: o.big ? 1.35 : 1 }; } },
  dhead: { at: (o, tt) => { const p = spineAt(o, tt); return { x: p.x, y: p.y + 1, rz: p.r }; }, zMax: 14, quiet: true, geo: dheadGeo, max: 1, s: 2.2, dyn: (o, tt) => { const p = spineAt(o, tt); return [[p.x - 3.4, p.x + 3.4, -2, p.y + 4.4]]; }, pose: (o) => { const p = spineAt(o, 0); return { x: p.x, y: p.y + 1, rz: p.r }; }, fx: (o, z, tt, t) => { const p = spineAt(o, 0); for (const s of [-1, 1]) Fx.g(p.x + s * 2.0, p.y + 4.8, z + 2.6, 2.6 + 0.4 * Math.sin(t * 6), [0.4, 1, 1], 0.9); } },
  // 道のまん中に立つ大きな木(幹と、上の葉)
  tree: { geo: () => PROPS.bigtree(['#3a9440', '#6b4a2a']), max: 10, s: 1.0, rects: (o) => [[o.x - 1.0, o.x + 1.0, 0, 7.4], [o.x - 3.6, o.x + 3.6, 7.4, 16]] },
  // 風車: 塔 + 回る羽。羽の間を くぐる
  mill: { geo: millGeo, max: 5, s: 1, pass: true, rects: (o) => [[o.x - 1.25, o.x + 1.25, 0, 7.6]], blades: { y: 7.0, len: 6.9, w: 1.25, r0: 0.9 } },
  // 石の橋: アーチは x = -5〜5 の間(と その外側)。上は ふさがっている
  bridge: { geo: bridgeGeo, max: 3, s: 1, pass: true, low: true, wideShadow: 7, rects: () => [[-40, 40, 6.0, 20], [-6.2, -3.8, 0, 6.2], [3.8, 6.2, 0, 6.2]] },
  // 川にかかる丸太: 下を くぐる(上も すこし あいている)
  log: { geo: logGeo, max: 6, s: 1, wideShadow: 3, rects: () => [[-16, 16, 2.85, 4.4]] },
  // 川の岩: よこへ よける
  crock: { geo: crockGeo, max: 10, s: 1, rects: (o) => [[o.x - 1.35, o.x + 1.35, 0, 3.3 * o.s]] },
};

const ringGeo = () => new THREE.TorusGeometry(1, 0.17, 6, 22);
const orbGeo = () => merge([P(ico(0.42, 1), '#ffe06a', { shade: 0.9 }), P(ico(0.2, 0), '#ffffff', { p: [0.12, 0.14, 0.3], shade: 1 })]);
const gemGeo = () => merge([P(cone(0.42, 0.36, 6), '#7ae8ff', { p: [0, 0.18, 0], shade: 0.95 }), P(cone(0.42, 0.52, 6), '#3aa8f0', { p: [0, -0.26, 0], r: [Math.PI, 0, 0], shade: 0.9 })]);      // ほうせき(点)
const heartGeo = () => merge([P(sph(0.3, 7, 6), '#ff5a8a', { p: [-0.22, 0.14, 0], shade: 0.85 }), P(sph(0.3, 7, 6), '#ff5a8a', { p: [0.22, 0.14, 0], shade: 0.85 }), P(cone(0.46, 0.62, 4), '#ff5a8a', { p: [0, -0.3, 0], r: [Math.PI, 0.78, 0], s: [1, 1, 0.62], shade: 1 })]);

const obs = [], rings = [], picks = [], suck = [], bursts = [];      // suck = 取った物(隊へ すいこまれる) / bursts = くぐった輪(はじける)
const SUCKC = { heart: '#ff8ab8', gem: '#7ae8ff', orb: '#ffe06a' };
const NEAR = -12;      // ここより 手前の よける物は だんだん 半とうめい(0.35)に: 隊と 道の先を ふさがない
const ob = {}, obN = {}; let nearL = null, nearF = null, bladeB = null, ringB = null, orbB = null, heartB = null, gemB = null;
const RED = [1, 0.03, 0.04], YEL = [1, 0.85, 0.3], GRN = [0.12, 1, 0.35], RINGC = { ring: rgb('#ffe06a'), a: rgb('#ffa53a'), b: rgb('#5ac8ff'), heal: rgb('#ff8ab8') };      // 輪に 赤は 使わない(赤 = あぶない)
const TORU = [0.3, 1, 0.5], TORU2 = [0.8, 1, 0.86];      // ★ とる物の しるし = みどりの泡(全部の面で 同じ)

export const Objs = {
  obs, rings, picks,
  lvCap: null, onHit: null, onRing: null, onPick: null, forkLabels: null,

  init() {
    this.need('tree');
    bladeB = new Batch(bladeGeo(), lam(), 5, { colors: false });
    ringB = new Batch(ringGeo(), bendy(new THREE.MeshBasicMaterial({ fog: false })), 24);
    orbB = new Batch(orbGeo(), bendy(new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })), 24, { colors: false });
    gemB = new Batch(gemGeo(), bendy(new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })), 24, { colors: false });
    heartB = new Batch(heartGeo(), bendy(new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })), 8, { colors: false });
  },
  // よける物の形を 先に作っておく(面を読みこんだ時に まとめて)
  need(kind0) { const d = OBST[kind0], kind = S.ura ? 'u_' + kind0 : kind0, geo = () => (S.ura ? uraObst(kind0, d.geo()) : d.geo()); if (d && !ob[kind]) ob[kind] = new Batch(geo(), d.mat === 'lit' ? bendy(new THREE.MeshBasicMaterial({ vertexColors: true })) : lam(), d.max * (d.twin != null ? 2 : 1), { colors: false });
    // カメラの すぐ前に 来た時だけ つかう 半とうめい版(見た目だけ。当たりは そのまま)
    if (d && !d.quiet && !obN[kind]) { const lit = d.mat === 'lit'; if (lit) nearF = nearF || bendy(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })); else nearL = nearL || bendy(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, transparent: true, depthWrite: false }));
      obN[kind] = new Batch(ob[kind].mesh ? ob[kind].mesh.geometry : geo(), lit ? nearF : nearL, 8, { colors: false }); } },
  reset() { obs.length = 0; rings.length = 0; picks.length = 0; suck.length = 0; bursts.length = 0; },

  // lead 秒あとに 隊の所へ来るように置く
  addObst(kind, x, lead, o = {}) {
    const def = OBST[kind]; if (!def) { console.warn('よける物の名前が ちがいます:', kind); return null; }
    const it = Object.assign({ kind, k: S.ura ? 'u_' + kind : kind, def, x, d: S.dist + lead * S.v, s: def.s, r: def.r, a0: Math.random() * 6.28, spin: 0.55, passed: false }, o);
    this.need(kind); it.rects = def.rects ? def.rects(it) : []; obs.push(it); return it;
  },
  // kind: 'ring' ふつう / 'a' 'b' わかれ道 / 'heal' ハートがもどる
  addRing(x, y, lead, kind = 'ring', r = 1.9) { const it = { x, y, d: S.dist + lead * S.v, kind, r, passed: false }; rings.push(it); if (kind === 'ring') S.ringsAll++; return it; },
  addPick(kind, x, y, z, fix) {
    if (kind === 'heart' && !fix && Math.random() > 1 / S.K.care) kind = 'orb';      // 奥の面は ハートが 出にくい(面の表に 書いた物は かならず出る)
    if (kind === 'orb') { let n = S.lv; for (const p of picks) if (p.kind === 'orb') n++; if (n >= (this.lvCap ? this.lvCap() : C.WEAPON_MAX)) kind = 'gem'; }      // ぶきは ゆっくり 育つ(まだ早い時は ほうせき)
    if (picks.length < 28) picks.push({ kind, x, y, z, t: 0 }); },
  // 風車の羽の向き(今から tt 秒後)
  bladeAngle(o, tt) { return o.a0 + o.spin * (S.time + tt); },
  // 点(x,y)が tt 秒後の この物に当たるか(r = 点の半径)
  hits(o, x, y, r, tt = 0) {
    const H = o.def.hole && o.def.hole(o);
    if (H) return Math.hypot(x - H.x, y - H.y) > H.r - r;
    for (const q of (o.def.dyn ? o.def.dyn(o, tt) : o.rects)) if (x > q[0] - r && x < q[1] + r && y > q[2] - r && y < q[3] + r && (!PROF[o.kind] || inProf(PROF[o.kind], x, y, r, o.def.at ? o.def.at(o, tt) : o.def.pose ? o.def.pose(o, 0) : { x: o.x, y: 0 }, o.s))) return true;
    const bl = o.def.blades;
    if (bl) {
      const dx = x - o.x, dy = y - bl.y, d = Math.hypot(dx, dy);
      if (d < bl.len + r && d > bl.r0) {
        const a = Math.atan2(dy, dx) - this.bladeAngle(o, tt);
        const m = ((a % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2), near = Math.min(m, Math.PI / 2 - m);   // いちばん近い羽との角度
        if (d * Math.sin(near) < bl.w / 2 + r) return true;
      }
    }
    return false;
  },

  update(dt, px, py) {
    for (let i = obs.length - 1; i >= 0; i--) {
      const o = obs[i]; o.z = -(o.d - S.dist);
      if (!o.passed && o.z >= 0) { o.passed = true; if (this.hits(o, px, py, C.HIT_R * 0.75)) { if (this.onHit) this.onHit(o); } else if (o.def.pass) { Sfx.play('whoosh'); if (this.onRing) this.onRing(o, 'pass'); } }
      if (o.z > 26) obs.splice(i, 1);
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const o = rings[i]; o.z = -(o.d - S.dist);
      if (!o.passed && o.z >= 0) { o.passed = true; const d = Math.hypot(px - o.x, py - o.y); if (d < o.r * 0.95) { o.got = true; bursts.push({ x: o.x, y: o.y, r: o.r, c: RINGC[o.kind], mid: d < o.r * 0.45, t: 0 }); if (this.onRing) this.onRing(o, d < o.r * 0.45 ? 'center' : 'in'); } }
      if (o.z > 14) rings.splice(i, 1);
    }
    for (let i = picks.length - 1; i >= 0; i--) {
      const o = picks[i]; o.t += dt; o.z += (S.v + 6) * dt;
      // 近くまで来たら 隊に すいよせる
      if (o.z > -30) { const k = Math.min(1, dt * (o.z > -12 ? 9 : 3)); const dx = px - o.x, dy = py - o.y; if (dx * dx + dy * dy < 30) { o.x += dx * k; o.y += dy * k; } }
      if (o.z >= 0) { if (Math.hypot(px - o.x, py - o.y) < 2.2 && this.onPick) { suck.push({ kind: o.kind, x: o.x - px, y: o.y - py, t: 0, a: o.t * 3 }); this.onPick(o); } picks.splice(i, 1); }
    }
    for (let i = suck.length - 1; i >= 0; i--) { const o = suck[i]; o.t += dt; if (o.t > 0.24) { suck.splice(i, 1); Fx.pop(px, py, 0.3, 1.2, 5.2, 0.32, SUCKC[o.kind], 0.95); for (let k = 0; k < 5; k++) { const a = k * 1.257 + o.a; Fx.spark(px, py, 0.4, SUCKC[o.kind], 0.9, 0.36, Math.cos(a) * 6, Math.sin(a) * 6 + 2, 0); } } }
    for (let i = bursts.length - 1; i >= 0; i--) { bursts[i].t += dt; if (bursts[i].t > 0.4) bursts.splice(i, 1); }
  },

  // 面(z=0)に「もうすぐ ここを通る」形を 線で出す(k = 濃さ)
  ghost(o, k, tt = 0) {
    if (o.kind === 'icefall') {      // たおれる先: 太い 赤い帯 1本(半とうめい)と 両がわの線
      const a = fallA(o), c = o.c || 0, sx = Math.sin(a), cy = Math.cos(a), L = 9, n = 1.35, x0 = c - sx * L, y0 = 5.2 - cy * L, x1 = c + sx * L, y1 = 5.2 + cy * L;
      const q = 0.45 + 0.55 * k; for (const s of [-0.9, 0, 0.9]) Fx.hl(x0 + cy * s, y0 - sx * s, x1 + cy * s, y1 - sx * s, 0, 1.3, RED, q * 0.42); for (const s of [-n, n]) { Fx.hl(x0 + cy * s, y0 - sx * s, x1 + cy * s, y1 - sx * s, 0, 0.32, RED, q); Fx.hl(x0 + cy * s, y0 - sx * s, x1 + cy * s, y1 - sx * s, 0, 0.12, WHITE, q * 0.8); }
      return;
    }
    const H = o.def.hole && o.def.hole(o);
    if (H) { Fx.r(H.x, H.y, 0, H.r * 2, H.r * 2, GRN, k * 1.2); Fx.r(H.x, H.y, 0, H.r * 2.5, H.r * 2.5, RED, k * 0.8); return; }
    for (const q of (o.def.dyn ? o.def.dyn(o, tt) : o.rects)) redBox(Math.max(q[0], -12), Math.max(q[2], 0.1), Math.min(q[1], 12), Math.min(q[3], 13), 0, 0.16, k);
    const bl = o.def.blades;
    if (bl) { const a = this.bladeAngle(o, Math.max(0, -o.z / Math.max(1, S.v))); for (let i = 0; i < 4; i++) { const t = a + i * Math.PI / 2, c = Math.cos(t), s = Math.sin(t); Fx.l(o.x + c * bl.r0, bl.y + s * bl.r0, o.x + c * bl.len, bl.y + s * bl.len, 0, bl.w * 0.9, RED, k * 0.8); } }
  },

  draw(t, px, py) {
    for (const k in ob) ob[k].begin(); for (const k in obN) obN[k].begin();
    let nz = -99;      // いちばん 手前の よける物(半とうめいの こさは これで 決める)
    bladeB.begin(); ringB.begin(); orbB.begin(); heartB.begin(); gemB.begin();
    for (const o of obs) {
      const z = o.z, d = o.def; if (z == null || z < C.SPAWN_Z - 20 || (d.zMax && z > d.zMax)) continue;
      const tt = Math.max(0, -z / Math.max(1, S.v)), H = d.hole && d.hole(o);
      const p = d.pose ? d.pose(o, tt) : null, nr = z > NEAR && obN[o.k]; if (nr && z > 4.5) continue; const b = nr || ob[o.k]; if (nr && z > nz) nz = z;
      // 通りすぎた 木や 柱は、カメラの前を ふさがないように 横へ すばやく よける(見た目だけ)
      const yk = z > 0 && !H && !d.pass && !d.wideShadow && !d.quiet && !d.twin && !d.open ? ((p ? p.x : o.x) < px ? -1 : 1) * (0.4 + 0.1 * z) * z : 0;
      if (d.open) { const g = d.open(o, tt); b.add(o.x + g, 0, z, 1, 1, 1); b.add(o.x - g, 0, z, 1, 1, 1, Math.PI); }      // しまる門(2まい)
      else if (d.twin) { b.add(-d.twin, p.y, z, o.s, o.s, o.s, 0, 0, t * 2); b.add(d.twin, p.y, z, o.s, o.s, o.s, 0, 0, -t * 2); }
      else if (p) b.add(p.x + yk, p.y, z, o.s * (p.sx || 1), o.s * (p.sy || 1), o.s * (p.sx || 1), 0, 0, p.rz || 0);
      else b.add(o.x + yk, 0, z, o.s, o.s, o.s, 0);
      const bl = d.blades;
      if (bl) bladeB.add(o.x, bl.y, z + 1.9, 1, 1, 1, 0, 0, this.bladeAngle(o, 0));
      if (d.wideShadow) Fx.shadow.add(0, 0.07, z, 40, 1, d.wideShadow); else if (!H && !d.open && !d.twin) Fx.sh((p ? p.x : o.x) + yk, z, 6);
      if (d.fx && z < 2 && z > -125) d.fx(o, z, tt, t);
      if (z < 0 && z > -95) {
        // 当たる高さ・位置に 色の線(いまの高さのまま進むと ぶつかる所は 赤)
        const zz = z + (o.kind === 'bridge' ? 1.9 : o.kind === 'mill' ? 2.1 : 1.0);
        const danger = this.hits(o, px, py, C.HIT_R + 0.3, tt);
        if (d.quiet && !H) { if (danger && z > -40) for (const q of o.def.dyn(o, tt)) redBox(Math.max(q[0], -9), Math.max(q[2], 0.1), Math.min(q[1], 9), Math.min(q[3], 12), z + 3, 0.22, 0.7); }
        else if (d.quiet) { if (danger && z > -30) Fx.r(H.x, H.y, z + 2, H.r * 2, H.r * 2, RED, 0.5); }
        else if (H) { const c = danger ? YEL : GRN; Fx.r(H.x, H.y, z + 2, H.r * 2.05, H.r * 2.05, c, 1); if (z > -60) Fx.r(H.x, H.y, z + 2, H.r * 2.05, H.r * 2.05, c, 0.6, t); }      // 穴のふちを 光らせる
        else if (o.kind !== 'icefall') for (const q of (d.dyn ? d.dyn(o, 0) : o.rects)) {
          const x0 = Math.max(q[0], -9), x1 = Math.min(q[1], 9), y0 = Math.max(q[2], 0.2), y1 = Math.min(q[3], 12);
          if (py > y0 && py < y1 && x1 - x0 < 8) Fx.l(x0 - 0.2, py, x1 + 0.2, py, zz, 0.3, danger ? RED : YEL, 1);
          else if (px > x0 && px < x1 && x1 - x0 < 8) Fx.l(px, y0, px, Math.min(y1, y0 + (y1 - y0 > 6 ? 1.2 : 9)), zz, 0.3, danger ? RED : YEL, 1);
          else if (x1 - x0 >= 8) { Fx.l(x0, y0, x1, y0, zz, 0.22, YEL, 0.7); if (y1 < 11) Fx.l(x0, y1, x1, y1, zz, 0.22, YEL, 0.7); }     // 橋・丸太の ふち
        }
        if (danger && z > -70) Fx.hg(px, py, z + 2.2, 2.2 + Math.sin(t * 14) * 0.5, RED, 0.9);
        // 着く 1.3秒前(lead)から、面に 前ぶれの線
        const ld = d.lead || 1.3; if (tt < ld && !d.quiet) this.ghost(o, (1 - tt / ld) * (danger ? 1 : 0.45), tt);
      }
    }
    for (const o of rings) {
      const z = o.z; if (z < C.SPAWN_Z - 10 || o.got || z > 4) continue;      // 隊を 通りすぎた輪は すぐ 小さく(下のボタンに かぶらない)
      const nb = o.born == null ? 1 : clamp((S.time - o.born) * 4, 0, 1); if (nb <= 0) continue; const c = RINGC[o.kind], pu = nb * (z > 0 ? 1 - z / 4.4 : 1) * (1 + 0.06 * Math.sin(t * 6 + o.d));
      ringB.add(o.x, o.y, z, o.r * pu, o.r * pu, o.r, 0, 0, t * 0.6, c[0], c[1], c[2]);
      if (z < -34) Fx.g(o.x, o.y, z, o.r * 2.4, c, 0.14);      // 光は 遠くだけ・うすく(明るい空で 白くとばない)
      Fx.sh(o.x, z, o.r * 2, o.y);
      if (z > -26 && z < 0) Fx.r(o.x, o.y, 0, o.r * 2 * (1 + -z / 60), o.r * 2 * (1 + -z / 60), c, 0.32 * (1 + z / 26));      // 面に ちぢむ輪(くぐる場所)
    }
    for (const o of bursts) {      // くぐった輪: ひろがりながら 星に なって とびちる
      const q = o.t / 0.4, e = 1 - (1 - q) * (1 - q), d = o.r * 2 * (1 + e * 1.25), c = o.c; Fx.r(o.x, o.y, 0, d, d, c, 1 - q); if (o.mid) Fx.r(o.x, o.y, 0, d * 0.62, d * 0.62, WHITE, 0.9 * (1 - q));
      for (let i = 0; i < 10; i++) { const a = i * 0.6283 + e * 0.9, rr = o.r * (1 + e * (i % 2 ? 1.7 : 1.1)), s = (i % 2 ? 0.75 : 1.05) * (1 - q * 0.9); Fx.star.add(o.x + Math.cos(a) * rr, o.y + Math.sin(a) * rr - q * q * 1.2, 0, s, s, 1, 0, 0, a + q * 6, c[0], c[1], c[2]); }
    }
    for (const o of suck) {      // 取った物は 小さく なりながら 隊の むねへ
      const q = o.t / 0.24, k = (1 - q) * (1 - q), a = o.a + q * 5, w = 1.3 * Math.sin(q * 3.14), s = 1.5 * (1 - q * 0.75), b = o.kind === 'heart' ? heartB : o.kind === 'gem' ? gemB : orbB;
      b.add(px + o.x * k + Math.cos(a) * w, py + o.y * k + Math.sin(a) * w, 0.6, s, s, s, a); 
    }
    for (const o of picks) {
      // とる物: みどりの泡に 入って ふわふわ。足元から みどりの 光の柱・まわりを キラキラが 回る(敵の弾 = 赤い とげとげ と まちがえない)
      const b = o.kind === 'heart' ? heartB : o.kind === 'gem' ? gemB : orbB, s = 1.75 + 0.15 * Math.sin(o.t * 8), y = o.y + Math.sin(o.t * 4) * 0.25, ap = Math.min(1, o.t * 5), d = (4.3 + 0.25 * Math.sin(o.t * 6)) * ap;
      b.add(o.x, y, o.z, s * ap, s * ap, s * ap, o.t * 3);
      Fx.bub.add(o.x, y, o.z, d, d, 1, 0, 0, 0, TORU[0], TORU[1], TORU[2]);
      Fx.g(o.x, y, o.z - 0.4, 4.6, TORU, 0.4);
      if (o.z > -110) Fx.l(o.x, 0.15, o.x, y + 7, o.z - 0.5, 0.75, TORU, 0.3);
      if (o.z > -80) for (let i = 0; i < 3; i++) { const a = o.t * 2.6 + i * 2.094, q = 0.55 + 0.3 * Math.sin(o.t * 7 + i * 2); Fx.star.add(o.x + Math.cos(a) * 2.35, y + Math.sin(a) * 2.35, o.z + 0.2, q, q, 1, 0, 0, a, TORU2[0], TORU2[1], TORU2[2]); }
      Fx.sh(o.x, o.z, 1.4, o.y);
    }
    for (const k in ob) ob[k].end(); for (const k in obN) obN[k].end();
    const no = 1 - 0.65 * clamp((nz - NEAR) / 7, 0, 1); if (nearL) nearL.opacity = no; if (nearF) nearF.opacity = no;
    bladeB.end(); ringB.end(); orbB.end(); heartB.end(); gemB.end();
  },
};
