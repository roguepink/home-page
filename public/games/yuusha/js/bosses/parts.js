// ボスの体の ひな型(4〜10章)。同じ ひな型を 色と かざり を変えて使い回す。うで・はね は2つずつ(手は2本)。
//   どれも { group, …動かす部品 } を返す。顔は +z(カメラ側)。
import * as THREE from '../../vendor/three/build/three.module.js';
import { P, merge, box, sph, cyl, cone, ico } from '../geo.js';

const DARK = '#20182a';
export const M = (parts, mat) => new THREE.Mesh(merge(parts), mat);
// 目2つ(x = 左右のひらき、s = 大きさ)
export const eyes = (x, y, z, s = 1, c = '#ffe04a', pupil = DARK) => [
  P(sph(0.26 * s, 6, 5), c, { p: [-x, y, z], shade: 1 }), P(sph(0.26 * s, 6, 5), c, { p: [x, y, z], shade: 1 }),
  P(sph(0.11 * s, 5, 4), pupil, { p: [-x, y - 0.02 * s, z + 0.2 * s] }), P(sph(0.11 * s, 5, 4), pupil, { p: [x, y - 0.02 * s, z + 0.2 * s] }),
];
// おこった まゆ
const brows = (x, y, z, s = 1, c = DARK) => [P(box(0.5 * s, 0.11 * s, 0.1 * s), c, { p: [-x, y, z], r: [0, 0, -0.4] }), P(box(0.5 * s, 0.11 * s, 0.1 * s), c, { p: [x, y, z], r: [0, 0, 0.4] })];

// ---- おばけ(ユウレイ3きょうだい・ゴーストロード)。かわいい おばけ
export function ghostParts(c, o = {}) {
  const a = [
    P(sph(1.5, 10, 8), c, { p: [0, 2.3, 0], s: [1, 1.05, 0.95], shade: 0.8 }), P(cyl(1.48, 1.2, 1.5, 10), c, { p: [0, 1.45, 0], shade: 0.75 }),
    ...[-0.85, -0.28, 0.3, 0.86].map((x, i) => P(cone(0.36, 0.8, 5), c, { p: [x, 0.42, (i % 2) * 0.3 - 0.1], r: [Math.PI, 0, 0], shade: 0.8 })),
    P(sph(0.26, 6, 5), DARK, { p: [-0.5, 2.6, 1.28], s: [1, 1.35, 0.6] }), P(sph(0.26, 6, 5), DARK, { p: [0.5, 2.6, 1.28], s: [1, 1.35, 0.6] }),
    P(sph(0.22, 6, 5), o.mouth || '#5a4a7a', { p: [0, 2.05, 1.4], s: [1.2, 1.5, 0.5] }), P(sph(0.22, 6, 4), '#ffb0d0', { p: [-0.95, 2.2, 1.05], s: [1, 0.6, 0.4] }), P(sph(0.22, 6, 4), '#ffb0d0', { p: [0.95, 2.2, 1.05], s: [1, 0.6, 0.4] }),
  ];
  if (o.cap) a.push(P(cone(0.7, 1.1, 7), o.cap, { p: [0.15, 4.1, 0], r: [0, 0, -0.25] }), P(sph(0.2, 5, 4), '#ffffff', { p: [0.42, 4.6, 0], shade: 1 }), P(cyl(0.78, 0.78, 0.2, 8), '#ffffff', { p: [0, 3.62, 0] }));
  if (o.crown) {
    // あたまに ろうそくの 輪(6本。まん中の 前に むらさきの 石)
    a.push(P(new THREE.TorusGeometry(1.12, 0.2, 5, 14), '#3a8a6a', { p: [0, 3.72, 0], r: [Math.PI / 2, 0, 0] }), P(sph(0.3, 7, 6), '#b04aff', { p: [0, 3.8, 1.3], shade: 1 }));
    for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6 * 6.283 + 1.571, h = i % 2 ? 0.62 : 0.4, x = Math.cos(t) * 1.12, z = Math.sin(t) * 1.12; a.push(P(cyl(0.15, 0.17, h, 6), '#fff4e4', { p: [x, 3.85 + h / 2, z] }), P(cone(0.22, 0.66, 6), '#ffd23a', { p: [x, 4.2 + h, z], shade: 1 }), P(sph(0.21, 6, 5), '#ffa01a', { p: [x, 3.98 + h, z], shade: 1 })); }
    a.push(P(box(3.4, 3.0, 0.14), '#2a4a7a', { p: [0, 2.0, -1.15], r: [0.12, 0, 0], shade: 0.6 }), P(box(3.6, 0.4, 0.3), '#d8f0ff', { p: [0, 3.35, -1.0] }), ...brows(0.52, 3.05, 1.3, 1.1, '#2a4a7a'));
  }
  return a;
}
export function ghost(mat, c, o = {}) {
  const group = new THREE.Group(), body = M(ghostParts(c, o), mat);
  const hand = (s) => { const m = M([P(sph(0.42, 7, 5), c, { p: [0, -0.5, 0.2], s: [0.8, 1.3, 0.8], shade: 0.8 })], mat); m.position.set(s * 1.55, 2.5, 0.3); return m; };
  const al = hand(-1), ar = hand(1);
  group.add(body, al, ar);
  return { group, body, al, ar };
}

// ---- とり(ひのとり・ヘルバード)
export function bird(mat, o) {
  const group = new THREE.Group(), c = o.body, w = o.wing;
  const parts = [
    P(sph(1.45, 10, 8), c, { s: [1, 1, 1.3] }), P(sph(1.1, 8, 6), o.belly || c, { p: [0, -0.3, 0.55], s: [0.9, 0.9, 1] }), P(sph(0.9, 9, 7), c, { p: [0, 1.35, 1.0] }),
    P(cone(0.34, 1.0, 5), o.beak || '#ffd24a', { p: [0, 1.2, 2.1], r: [Math.PI / 2, 0, 0] }), ...eyes(0.42, 1.55, 1.68, 0.9, o.eye || '#ffffff'), ...brows(0.42, 1.88, 1.7, 0.9),
    ...[-0.4, 0, 0.4].map((x, i) => P(cone(0.2, 1.3 - Math.abs(x), 4), o.crest || w, { p: [x, 2.5 - Math.abs(x) * 0.5, 0.75], r: [-0.3, 0, -x * 0.9], shade: 1 })),
    ...[-0.55, 0, 0.55].map((x) => P(box(0.5, 0.12, 2.6), o.tail || w, { p: [x, 0.3 + Math.abs(x) * 0.3, -2.4], r: [0.35, x * 0.5, 0], shade: 0.9 })),
    P(cone(0.26, 0.8, 4), o.beak || '#ffd24a', { p: [-0.55, -1.65, 0.2], r: [Math.PI, 0, 0] }), P(cone(0.26, 0.8, 4), o.beak || '#ffd24a', { p: [0.55, -1.65, 0.2], r: [Math.PI, 0, 0] }),
  ];
  if (o.gem) parts.push(P(ico(0.42, 0), o.gem, { p: [0, 0.05, 1.82], shade: 1 }));
  if (o.horns) parts.push(P(cone(0.2, 1.0, 5), o.horns, { p: [-0.6, 2.2, 0.9], r: [0, 0, 0.5] }), P(cone(0.2, 1.0, 5), o.horns, { p: [0.6, 2.2, 0.9], r: [0, 0, -0.5] }));
  const body = M(parts, mat);
  const wing = (s) => { const m = M([P(box(3.6, 0.12, 2.0), w, { p: [s * 1.8, 0, 0] }), P(box(3.8, 0.2, 0.24), c, { p: [s * 1.9, 0.08, 0.95] }), ...[1.2, 2.2, 3.2].map((x) => P(cone(0.34, 1.3, 4), o.tip || w, { p: [s * x, 0, -1.3], r: [-Math.PI / 2, 0, 0], shade: 1 }))], mat); m.position.set(s * 1.1, 0.5, 0); return m; };
  const wl = wing(-1), wr = wing(1);
  group.add(body, wl, wr);
  return { group, body, wl, wr };
}
export function birdAnim(b) {
  const f = Math.sin(b.it * (b.weak ? 3 : 8)) * (b.weak ? 0.15 : 0.5);
  b.model.wl.rotation.z = -f; b.model.wr.rotation.z = f;
  b.model.group.rotation.x = b.lp && b.lp.h < 0 ? 0.6 : 0;
}

// ---- りゅう(ドラゴ・ブラックドラゴ)
export function dragon(mat, o) {
  const group = new THREE.Group(), c = o.body, d = o.dark, w = o.wing;
  const body = M([
    P(sph(1.95, 10, 8), c, { p: [0, 2.1, 0], s: [1.1, 1, 1.25], shade: 0.6 }), P(sph(1.5, 9, 7), o.belly, { p: [0, 1.85, 0.75], s: [0.95, 0.95, 1], shade: 0.75 }),
    P(box(1.0, 1.5, 1.3), d, { p: [-1.25, 0.75, 0.4], shade: 0.6 }), P(box(1.0, 1.5, 1.3), d, { p: [1.25, 0.75, 0.4], shade: 0.6 }),
    ...[-1.5, -1.2, -0.9, 0.9, 1.2, 1.5].map((x) => P(cone(0.13, 0.36, 4), '#f4ead0', { p: [x, 0.16, 1.1], r: [Math.PI / 2, 0, 0] })),
    P(cyl(0.72, 1.0, 2.0, 8), c, { p: [0, 3.75, 0.75], r: [0.5, 0, 0], shade: 0.7 }),
    P(cone(0.9, 3.4, 6), c, { p: [0, 1.3, -3.0], r: [-1.75, 0, 0], shade: 0.7 }), ...[0, 1, 2, 3].map((i) => P(cone(0.24, 0.6, 4), o.spike || d, { p: [0, 3.95 - i * 0.75, -0.6 - i * 0.55], r: [-0.5, 0, 0] })),
    P(ico(0.5, 0), o.gem || '#ff5a3a', { p: [0, 2.45, 2.12], shade: 1 }),
  ], mat);
  const head = M([
    P(sph(0.98, 9, 7), c, { s: [1, 0.9, 1.1], shade: 0.7 }), P(box(1.1, 0.62, 1.3), c, { p: [0, -0.15, 1.0], shade: 0.75 }), P(box(1.0, 0.2, 1.1), d, { p: [0, -0.62, 0.9] }),
    ...eyes(0.5, 0.3, 0.72, 0.85, o.eye || '#ffe04a'), ...brows(0.5, 0.6, 0.8, 1, d),
    P(sph(0.1, 5, 4), DARK, { p: [-0.25, 0.1, 1.66] }), P(sph(0.1, 5, 4), DARK, { p: [0.25, 0.1, 1.66] }),
    ...[-0.4, -0.13, 0.13, 0.4].map((x) => P(cone(0.1, 0.3, 4), '#ffffff', { p: [x, -0.5, 1.45], r: [Math.PI, 0, 0] })),
    P(cone(0.22, 1.3, 5), o.horn || '#f4ead0', { p: [-0.55, 0.85, -0.5], r: [-0.7, 0, 0.3] }), P(cone(0.22, 1.3, 5), o.horn || '#f4ead0', { p: [0.55, 0.85, -0.5], r: [-0.7, 0, -0.3] }),
  ], mat);
  head.position.set(0, 4.85, 1.55);
  // つばさは 立てた面(カメラから 大きく見える)。上のふちに ほね、下のふちに とがり
  // ほね 4本(うでから 広がる)と、その間に 張った まく(下のふちは 波がた)
  const wing = (s) => {
    const tip = [[4.5, 1.9], [4.7, -0.9], [3.2, -2.1], [1.5, -2.3], [0, -1.1]], el = [1.5, 1.7], sh = new THREE.Shape();
    sh.moveTo(0, 0.6); sh.lineTo(s * el[0], el[1]); sh.lineTo(s * tip[0][0], tip[0][1]);
    for (let i = 1; i < 5; i++) { const a = tip[i - 1], q = tip[i]; sh.quadraticCurveTo(s * ((a[0] + q[0]) / 2 * 0.86), (a[1] + q[1]) / 2 * 0.86 + 0.3, s * q[0], q[1]); }
    sh.lineTo(0, 0.6);
    const bone = (a, q, r) => { const dx = s * (q[0] - a[0]), dy = q[1] - a[1], l = Math.hypot(dx, dy); return P(cyl(r * 0.45, r, l, 5), c, { p: [s * a[0] + dx / 2, a[1] + dy / 2, 0.1], r: [0, 0, Math.atan2(-dx, dy)], shade: 0.8 }); };
    const m = M([P(new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false, curveSegments: 4 }), w, { shade: 0.6 }), bone([0, 0.5], el, 0.26), bone(el, tip[0], 0.2), bone(el, tip[1], 0.14), bone(el, tip[2], 0.14), bone(el, tip[3], 0.13),
      P(cone(0.18, 0.7, 5), '#f4ead0', { p: [s * el[0], el[1] + 0.4, 0.1] }), ...[0, 1, 2, 3].map((i) => P(cone(0.12, 0.4, 4), '#f4ead0', { p: [s * tip[i][0], tip[i][1] - (i ? 0.14 : -0.16), 0.1], r: [i ? Math.PI : 0, 0, 0] }))], mat);
    m.position.set(s * 1.3, 3.9, -0.7); return m;
  };
  const wl = wing(-1), wr = wing(1);
  group.add(body, head, wl, wr);
  return { group, body, head, wl, wr };
}
export function dragonAnim(b) {
  const f = Math.sin(b.it * (b.weak ? 2 : 4)) * (b.weak ? 0.1 : 0.32), m = b.model;
  m.wl.rotation.z = -f - 0.2; m.wr.rotation.z = f + 0.2; m.wl.rotation.y = 0.25 + f * 0.5; m.wr.rotation.y = -0.25 - f * 0.5;
  b.headT = b.weak ? 1 : (b.breath ? -0.6 : 0); b.headK = (b.headK || 0) + (b.headT - (b.headK || 0)) * 0.12;
  m.head.rotation.x = b.headK * 0.8 + Math.sin(b.it * 2) * 0.05; m.head.position.y = 4.85 - Math.max(0, b.headK) * 1.6 + Math.sin(b.it * 2) * 0.08; m.head.position.z = 1.55 + Math.max(0, b.headK) * 0.8;
  m.body.position.y = Math.sin(b.it * 2) * 0.06;
}

// ---- ゴーレム(アイスゴーレム)・ゆきおとこ
export function golem(mat, o) {
  const group = new THREE.Group(), R = o.c1, D = o.c2;
  const body = M([
    P(box(3.7, 3.0, 2.4), R, { p: [0, 3.2, 0], r: [0, 0.05, 0.03], shade: 0.55 }), P(box(2.6, 1.3, 2.0), D, { p: [0, 1.4, 0], shade: 0.55 }),
    P(box(1.15, 1.3, 1.25), D, { p: [-0.9, 0.65, 0], shade: 0.55 }), P(box(1.15, 1.3, 1.25), D, { p: [0.9, 0.65, 0], shade: 0.55 }),
    P(box(1.7, 1.4, 1.6), R, { p: [0, 5.3, 0.2], r: [0, 0, -0.04], shade: 0.65 }),
    P(box(0.42, 0.2, 0.1), o.eye, { p: [-0.42, 5.45, 1.02], r: [0, 0, -0.25], shade: 1 }), P(box(0.42, 0.2, 0.1), o.eye, { p: [0.42, 5.45, 1.02], r: [0, 0, 0.25], shade: 1 }),
    P(ico(0.66, 0), o.core, { p: [0, 3.3, 1.25], shade: 1 }),
    ...[[-1.6, 5.2, 0, 0.5], [1.5, 5.3, -0.2, -0.4], [-0.6, 6.5, 0, 0.15], [0.5, 6.6, 0.1, -0.2], [0, 6.9, -0.1, 0]].map((v) => P(cone(0.42, 1.5, 5), o.spike || '#e8f8ff', { p: [v[0], v[1], v[2]], r: [0, 0, v[3]], shade: 0.9 })),
    // 細部: かたと頭の雪・まゆ・口・あごの つらら・胸の わく・氷の ひかる面・ひび
    P(ico(1.0, 0), '#ffffff', { p: [-1.45, 4.78, 0.2], s: [1.25, 0.36, 1.3], shade: 0.95 }), P(ico(1.0, 0), '#ffffff', { p: [1.45, 4.78, 0.2], s: [1.25, 0.36, 1.3], shade: 0.95 }), P(ico(0.95, 0), '#ffffff', { p: [0, 6.04, 0.25], s: [1.05, 0.28, 0.95], shade: 0.95 }),
    P(box(1.5, 0.24, 0.26), D, { p: [0, 5.74, 1.02], r: [0, 0, -0.03], shade: 0.8 }), P(box(0.95, 0.24, 0.12), '#2a4a7a', { p: [0, 4.98, 1.0] }), ...[-0.3, 0, 0.3].map((x) => P(cone(0.1, 0.24, 4), '#ffffff', { p: [x, 5.0, 1.05], r: [Math.PI, 0, 0], shade: 1 })),
    ...[[-0.5, 0.55], [-0.17, 0.85], [0.18, 0.7], [0.5, 0.5]].map((v) => P(cone(0.15, v[1], 5), '#dff6ff', { p: [v[0], 4.7 - v[1] / 2, 1.12], r: [Math.PI, 0, 0], shade: 0.95 })),
    P(new THREE.TorusGeometry(0.84, 0.14, 5, 6), D, { p: [0, 3.3, 1.22], shade: 0.8 }),
    ...[[-1.3, 2.55, 0.9, 0.5], [1.25, 3.95, 0.7, -0.4], [-1.35, 3.95, 0.5, 0.2]].map((v) => P(box(v[2], v[2] * 0.7, 0.06), '#c4eeff', { p: [v[0], v[1], 1.22], r: [0, 0, v[3]], shade: 0.95 })),
    ...[[1.2, 2.5, 0.8, 0.6], [1.42, 2.95, 0.45, -0.7], [-1.0, 1.98, 0.5, -0.5]].map((v) => P(box(0.07, v[2], 0.06), '#f4fcff', { p: [v[0], v[1], 1.24], r: [0, 0, v[3]], shade: 1 })),
    P(box(1.6, 0.42, 0.2), R, { p: [0, 1.55, 1.05], shade: 0.8 }),
  ], mat);
  const arm = (s) => { const m = M([P(box(1.24, 0.24, 1.36), D, { p: [0, -1.0, 0], shade: 0.9 }), P(box(0.5, 0.7, 0.06), '#c4eeff', { p: [0.15, -1.75, 0.64], r: [0, 0, 0.3], shade: 0.95 }), ...[-0.52, 0, 0.52].map((x) => P(box(0.42, 0.44, 0.2), R, { p: [x, -3.4, 0.9], shade: 0.85 })), P(box(1.15, 2.6, 1.25), R, { p: [0, -1.3, 0], shade: 0.55 }), P(box(1.6, 1.5, 1.7), D, { p: [0, -3.0, 0], shade: 0.55 }), P(cone(0.4, 1.0, 5), o.spike || '#e8f8ff', { p: [s * 0.5, 0.2, 0], r: [0, 0, -s * 0.6], shade: 0.9 })], mat); m.position.set(s * 2.55, 4.4, 0); return m; };
  const al = arm(-1), ar = arm(1);
  group.add(body, al, ar);
  return { group, body, al, ar };
}
export function yeti(mat) {
  const group = new THREE.Group(), W = '#f0f6ff', F = '#7ab0e8';
  const body = M([
    P(sph(2.0, 10, 8), W, { p: [0, 2.2, 0], s: [1.05, 1.1, 0.95], shade: 0.75 }), P(sph(1.2, 9, 7), W, { p: [0, 4.3, 0.2], shade: 0.8 }),
    P(sph(0.85, 8, 6), F, { p: [0, 4.25, 0.72], s: [1, 0.9, 0.6], shade: 0.9 }), ...eyes(0.34, 4.42, 1.15, 0.7, '#ffffff'), ...brows(0.36, 4.72, 1.2, 0.85, '#3a5a8a'),
    P(box(0.6, 0.12, 0.1), DARK, { p: [0, 3.95, 1.22] }), P(cone(0.09, 0.26, 4), '#ffffff', { p: [-0.2, 4.03, 1.24] }), P(cone(0.09, 0.26, 4), '#ffffff', { p: [0.2, 4.03, 1.24] }),
    P(cone(0.24, 0.8, 5), '#c8d8f0', { p: [-0.75, 5.3, 0.1], r: [0, 0, 0.5] }), P(cone(0.24, 0.8, 5), '#c8d8f0', { p: [0.75, 5.3, 0.1], r: [0, 0, -0.5] }),
    P(box(1.0, 0.9, 1.3), W, { p: [-0.95, 0.45, 0.2], shade: 0.75 }), P(box(1.0, 0.9, 1.3), W, { p: [0.95, 0.45, 0.2], shade: 0.75 }),
    ...[0, 1, 2, 3, 4, 5, 6].map((i) => { const t = i / 7 * 6.283; return P(cone(0.34, 0.9, 4), '#dfeaff', { p: [Math.cos(t) * 1.75, 1.3, Math.sin(t) * 1.6], r: [Math.PI, 0, 0], shade: 0.9 }); }),
  ], mat);
  const arm = (s) => { const m = M([P(sph(0.65, 7, 6), W, { p: [0, -1.0, 0], s: [0.9, 1.9, 0.9], shade: 0.75 }), P(sph(0.72, 7, 6), F, { p: [0, -2.3, 0.1], shade: 0.8 })], mat); m.position.set(s * 2.1, 3.6, 0.2); return m; };
  const al = arm(-1), ar = arm(1);
  group.add(body, al, ar);
  return { group, body, al, ar };
}
// うでを ふり上げる・ふり下ろす(armLT / armRT = 1 で上げる)
export function armsAnim(b, dt, k = 2.6) {
  const e = (a, t) => a + (t - a) * Math.min(1, dt * (t ? 4 : 14));
  b.armL = e(b.armL || 0, b.armLT || 0); b.armR = e(b.armR || 0, b.armRT || 0);
  b.model.al.rotation.x = -b.armL * k + Math.sin(b.it * 2) * 0.05; b.model.ar.rotation.x = -b.armR * k - Math.sin(b.it * 2) * 0.05;
  b.model.body.position.y = Math.sin(b.it * 2) * 0.06;
}

// ---- くも(かみなりぐも)
export function cloud(mat) {
  const group = new THREE.Group(), C = '#6a7088', D = '#4a506a';
  const body = M([
    P(sph(1.5, 9, 7), C, { p: [0, 0, 0], s: [1.2, 0.9, 1], shade: 0.6 }), P(sph(1.1, 8, 6), C, { p: [-1.5, -0.1, 0], shade: 0.6 }), P(sph(1.15, 8, 6), C, { p: [1.5, -0.05, 0.1], shade: 0.6 }),
    P(sph(1.0, 8, 6), D, { p: [-0.7, 0.85, -0.2], shade: 0.7 }), P(sph(1.05, 8, 6), D, { p: [0.75, 0.9, -0.1], shade: 0.7 }), P(sph(0.8, 7, 5), C, { p: [0, -0.6, 0.5], s: [1.6, 0.6, 1], shade: 0.6 }),
    ...eyes(0.5, 0.2, 1.22, 1.0, '#fff06a'), ...brows(0.52, 0.6, 1.3, 1.1), P(box(0.7, 0.14, 0.1), DARK, { p: [0, -0.4, 1.36], r: [0, 0, 0.0] }),
    ...[[-0.75, 1.55, 0.1, 0.5], [0.1, 1.45, 0.3, 0.55], [0.85, 1.6, 0.1, 0.45], [-2.1, 0.65, 0.2, 0.5], [2.15, 0.7, 0.2, 0.5]].map((v) => P(ico(v[3], 1), '#a8b0c8', { p: [v[0], v[1], v[2]], s: [1.3, 0.75, 1], shade: 0.9 })),
    P(sph(0.24, 6, 4), '#c890a8', { p: [-0.95, -0.12, 1.2], s: [1.2, 0.7, 0.4], shade: 1 }), P(sph(0.24, 6, 4), '#c890a8', { p: [0.95, -0.12, 1.2], s: [1.2, 0.7, 0.4], shade: 1 }), P(cone(0.09, 0.22, 4), '#ffffff', { p: [-0.2, -0.5, 1.4], r: [Math.PI, 0, 0], shade: 1 }), P(cone(0.09, 0.22, 4), '#ffffff', { p: [0.2, -0.5, 1.4], r: [Math.PI, 0, 0], shade: 1 }),
  ], mat);
  const bolt = (x) => M([P(box(0.24, 0.9, 0.1), '#fff06a', { p: [0, -0.4, 0], r: [0, 0, 0.5], shade: 1 }), P(box(0.24, 0.9, 0.1), '#ffd24a', { p: [0.1, -1.05, 0], r: [0, 0, -0.5], shade: 1 }), P(cone(0.18, 0.6, 4), '#fff06a', { p: [-0.05, -1.75, 0], r: [Math.PI, 0, 0.2], shade: 1 })], mat);
  const b1 = bolt(), b2 = bolt(); b1.position.set(-1.1, -0.7, 0.3); b2.position.set(1.1, -0.7, 0.3);
  group.add(body, b1, b2);
  return { group, body, b1, b2 };
}

// ---- まほうつかい(やみのマドウシ・まおうゾルガ)。右手に つえ
export function mage(mat, o) {
  const group = new THREE.Group(), R = o.robe, T = o.trim, H = o.hat || R;
  const parts = [
    P(cone(1.75, 3.7, 9), R, { p: [0, 1.85, 0], shade: 0.55 }), P(cyl(1.8, 1.8, 0.2, 9), T, { p: [0, 0.12, 0] }), P(box(0.36, 3.0, 0.1), T, { p: [0, 1.7, 1.02], r: [-0.42, 0, 0] }),
    P(sph(0.62, 7, 5), R, { p: [-1.15, 3.2, 0], shade: 0.7 }), P(sph(0.62, 7, 5), R, { p: [1.15, 3.2, 0], shade: 0.7 }),
    P(sph(0.88, 9, 7), o.face || '#2a2040', { p: [0, 4.2, 0.15] }), ...eyes(0.34, 4.28, 0.9, 0.8, o.eye || '#ffe04a', o.pupil || '#ff3a3a'), ...brows(0.36, 4.6, 0.95, 0.9, T),
    P(ico(0.42, 0), o.gem || '#ff6ad5', { p: [0, 2.75, 0.98], shade: 1 }),
  ];
  if (o.witch) parts.push(P(cyl(1.4, 1.4, 0.12, 10), H, { p: [0, 4.85, 0] }), P(cone(0.9, 2.3, 8), H, { p: [0, 6.0, -0.15], r: [-0.2, 0, 0.12] }), P(cyl(0.92, 0.92, 0.26, 8), T, { p: [0, 5.05, 0] }));
  if (o.maou) {
    parts.push(P(cone(0.3, 1.7, 5), '#f4ead0', { p: [-0.85, 5.3, 0], r: [0, 0, 0.55] }), P(cone(0.3, 1.7, 5), '#f4ead0', { p: [0.85, 5.3, 0], r: [0, 0, -0.55] }),
      P(cyl(0.7, 0.8, 0.4, 8), '#ffd24a', { p: [0, 5.05, 0.1] }), P(ico(0.2, 0), '#ff3a4a', { p: [0, 5.1, 0.85], shade: 1 }), ...[-0.5, 0, 0.5].map((x) => P(cone(0.16, 0.55, 4), '#ffe06a', { p: [x, 5.5, 0.35 - Math.abs(x) * 0.4] })),
      ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => P(cone(0.42, 2.2 - i * 0.35, 4), o.collar || T, { p: [s * (0.9 + i * 0.55), 4.2 - i * 0.25, -0.75], r: [-0.25, 0, -s * (0.3 + i * 0.3)], shade: 0.7 }))),
      P(box(3.6, 3.6, 0.14), o.cape || '#4a0a1a', { p: [0, 2.2, -1.2], r: [0.16, 0, 0], shade: 0.5 }));
  }
  const body = M(parts, mat);
  const arm = (s, staff) => {
    const a = [P(cone(0.5, 1.7, 6), R, { p: [0, -0.8, 0], r: [Math.PI, 0, 0], shade: 0.7 }), P(sph(0.3, 6, 5), o.hand || '#c8b0e8', { p: [0, -1.75, 0] })];
    if (staff) a.push(P(cyl(0.09, 0.09, 4.2, 5), '#5a3a20', { p: [0, -1.0, 0.45], r: [0.25, 0, 0] }), P(ico(0.42, 0), o.orb || '#ff6ad5', { p: [0, 1.15, 0.98], shade: 1 }), P(cone(0.22, 0.6, 4), T, { p: [0, 1.75, 1.12] }));
    const m = M(a, mat); m.position.set(s * 1.5, 3.2, 0.2); return m;
  };
  const al = arm(-1, false), ar = arm(1, true);
  group.add(body, al, ar);
  const out = { group, body, al, ar };
  if (o.wings) {      // しんの すがた で ひらく はね(はじめは たたんで見えない)
    const wing = (s) => { const m = M([P(box(3.6, 3.2, 0.12), o.wings, { p: [s * 1.9, 0.6, 0], r: [0, 0, s * 0.25], shade: 0.6 }), P(box(4.2, 0.26, 0.26), '#2a0a14', { p: [s * 2.0, 2.2, 0], r: [0, 0, s * 0.25] }), ...[0.8, 2.0, 3.2].map((x) => P(cone(0.5, 1.4, 4), o.wings, { p: [s * x, -1.4 + x * 0.25, 0], r: [Math.PI, 0, 0] }))], mat); m.position.set(s * 0.9, 3.6, -0.9); m.visible = false; return m; };
    out.wl = wing(-1); out.wr = wing(1); group.add(out.wl, out.wr);
  }
  return out;
}
export function mageAnim(b, dt) {
  const m = b.model, cast = b.cast ? 1 : 0;
  b.castK = (b.castK || 0) + (cast - (b.castK || 0)) * Math.min(1, dt * 8);
  m.ar.rotation.x = -b.castK * 1.5 + Math.sin(b.it * 2) * 0.06; m.al.rotation.x = -b.castK * 2.4 - Math.sin(b.it * 2) * 0.06; m.al.rotation.z = -b.castK * 0.5;
  m.body.position.y = Math.sin(b.it * 1.6) * 0.12;
  if (m.wl && m.wl.visible) { const f = Math.sin(b.it * 3) * 0.2; m.wl.rotation.y = 0.3 + f; m.wr.rotation.y = -0.3 - f; }
}

// ---- よろいの きし(てつのもんばん・やみのきし)。左手に たて、右手に ぶき
export function knight(mat, o) {
  const group = new THREE.Group(), A = o.armor, D = o.dark, T = o.trim || '#ffd24a';
  const parts = [
    P(box(0.95, 1.9, 1.0), D, { p: [-0.65, 0.95, 0], shade: 0.6 }), P(box(0.95, 1.9, 1.0), D, { p: [0.65, 0.95, 0], shade: 0.6 }), P(box(1.1, 0.5, 1.3), A, { p: [-0.65, 0.25, 0.15] }), P(box(1.1, 0.5, 1.3), A, { p: [0.65, 0.25, 0.15] }),
    P(box(2.5, 2.3, 1.5), A, { p: [0, 3.0, 0], shade: 0.6 }), P(box(2.1, 0.5, 1.56), T, { p: [0, 1.95, 0] }), P(ico(0.42, 0), o.gem || '#ff3a4a', { p: [0, 3.3, 0.82], shade: 1 }),
    P(sph(0.8, 7, 5), A, { p: [-1.55, 4.0, 0], shade: 0.7 }), P(sph(0.8, 7, 5), A, { p: [1.55, 4.0, 0], shade: 0.7 }),
    P(sph(0.9, 9, 7), A, { p: [0, 4.9, 0.05], s: [1, 1.05, 1], shade: 0.7 }), P(box(1.2, 0.26, 0.2), DARK, { p: [0, 4.95, 0.82] }), P(box(0.16, 0.8, 0.2), DARK, { p: [0, 4.65, 0.84] }),
    P(sph(0.1, 5, 4), o.eye || '#ff5a4a', { p: [-0.3, 4.96, 0.9], shade: 1 }), P(sph(0.1, 5, 4), o.eye || '#ff5a4a', { p: [0.3, 4.96, 0.9], shade: 1 }),
  ];
  if (o.plume) parts.push(P(box(0.2, 1.1, 1.5), o.plume, { p: [0, 6.0, -0.2], r: [-0.3, 0, 0], shade: 0.9 }));
  if (o.horns) parts.push(P(cone(0.24, 1.4, 5), o.horns, { p: [-0.85, 5.75, 0], r: [0, 0, 0.6] }), P(cone(0.24, 1.4, 5), o.horns, { p: [0.85, 5.75, 0], r: [0, 0, -0.6] }));
  if (o.cape) parts.push(P(box(2.9, 3.9, 0.14), o.cape, { p: [0, 2.6, -0.95], r: [0.14, 0, 0], shade: 0.55 }));
  const body = M(parts, mat);
  const al = M([P(box(0.8, 2.0, 0.85), A, { p: [0, -1.0, 0], shade: 0.6 }), P(sph(0.46, 6, 5), D, { p: [0, -2.15, 0] }),
    ...(o.shield ? [P(box(2.3, 3.0, 0.24), o.shield, { p: [0.2, -1.6, 0.75], shade: 0.7 }), P(box(2.5, 0.3, 0.3), T, { p: [0.2, -0.15, 0.75] }), P(ico(0.4, 0), T, { p: [0.2, -1.6, 0.92], shade: 1 }), P(cone(1.15, 0.9, 4), o.shield, { p: [0.2, -3.5, 0.75], r: [Math.PI, 0.78, 0], s: [1, 1, 0.15] })] : [])], mat);
  al.position.set(-1.75, 4.0, 0.1);
  const wp = o.weapon === 'halberd'
    ? [P(cyl(0.1, 0.1, 6.0, 5), '#5a3a20', { p: [0, -0.6, 0.5] }), P(box(1.3, 1.1, 0.12), '#d0d8e8', { p: [0.55, 1.9, 0.5], shade: 0.85 }), P(cone(0.24, 1.0, 4), '#e8f0ff', { p: [0, 2.9, 0.5], shade: 1 })]
    : [P(box(0.5, 4.4, 0.14), o.blade || '#c8d0e8', { p: [0, 0.6, 0.55], shade: 0.9 }), P(cone(0.26, 0.7, 4), o.blade || '#c8d0e8', { p: [0, 3.1, 0.55], s: [1, 1, 0.3] }), P(box(1.5, 0.26, 0.34), T, { p: [0, -1.65, 0.55] }), P(box(0.22, 0.8, 0.22), '#3a2a1a', { p: [0, -2.15, 0.55] })];
  const ar = M([P(box(0.8, 2.0, 0.85), A, { p: [0, -1.0, 0], shade: 0.6 }), P(sph(0.46, 6, 5), D, { p: [0, -2.15, 0] }), ...wp], mat);
  ar.position.set(1.75, 4.0, 0.1);
  group.add(body, al, ar);
  return { group, body, al, ar };
}

// ---- しにがみコヅチ: ずきんを かぶった 大きなコヅチ。右手に 大きな こづち
export function bigKozuchi(mat) {
  const group = new THREE.Group(), G1 = '#8ab850', H = '#3a2a4a';
  const body = M([
    P(box(1.9, 1.8, 1.5), H, { p: [0, 1.9, 0], shade: 0.6 }), P(box(0.62, 1.0, 0.75), '#5a4020', { p: [-0.52, 0.5, 0] }), P(box(0.62, 1.0, 0.75), '#5a4020', { p: [0.52, 0.5, 0] }),
    P(sph(1.15, 9, 7), G1, { p: [0, 3.6, 0.1] }), P(cone(0.32, 1.1, 4), G1, { p: [-1.25, 3.85, 0], r: [0, 0, 1.25] }), P(cone(0.32, 1.1, 4), G1, { p: [1.25, 3.85, 0], r: [0, 0, -1.25] }),
    ...eyes(0.45, 3.72, 1.0, 1.0, '#ffffff'), ...brows(0.46, 4.1, 1.08, 1.1), P(box(0.7, 0.12, 0.1), DARK, { p: [0, 3.12, 1.14] }), P(cone(0.1, 0.3, 4), '#ffffff', { p: [-0.22, 3.22, 1.14] }), P(cone(0.1, 0.3, 4), '#ffffff', { p: [0.22, 3.22, 1.14] }),
    P(sph(1.28, 9, 6), H, { p: [0, 3.85, -0.22], s: [1, 1, 0.95], shade: 0.6 }), P(cone(0.95, 1.7, 7), H, { p: [0, 5.15, -0.5], r: [-0.45, 0, 0], shade: 0.7 }), P(box(2.2, 2.4, 0.12), H, { p: [0, 1.9, -0.82], r: [0.15, 0, 0], shade: 0.5 }),
    P(ico(0.3, 0), '#b04aff', { p: [0, 2.6, 0.78], shade: 1 }),
  ], mat);
  const al = M([P(box(0.55, 1.5, 0.6), H, { p: [0, -0.75, 0] }), P(sph(0.36, 6, 5), G1, { p: [0, -1.6, 0] })], mat); al.position.set(-1.25, 2.7, 0.1);
  const ar = M([P(box(0.55, 1.5, 0.6), H, { p: [0, -0.75, 0] }), P(sph(0.36, 6, 5), G1, { p: [0, -1.6, 0] }), P(cyl(0.12, 0.12, 4.2, 5), '#7a4a2a', { p: [0, -1.6, 1.3], r: [Math.PI / 2 - 0.3, 0, 0] }), P(box(2.0, 1.4, 1.4), '#8a90a8', { p: [0, -0.9, 3.2], shade: 0.7 }), P(box(2.2, 0.3, 1.5), '#ffd24a', { p: [0, -0.9, 3.2] })], mat); ar.position.set(1.25, 2.7, 0.1);
  group.add(body, al, ar);
  return { group, body, al, ar };
}
