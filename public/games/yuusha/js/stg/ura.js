// うらのせかいの まもの・ボスの 形。色ぬりではなく、形から 作りなおした物。
//   きまり: ザコ = こわくて きもちわるいのに、どこか かわいい(まるい・小さい・目や口の 数と 場所が おかしい)。
//           ボス = 本気で こわい あくま(つの・ほね・大きな口。かわいさは 入れない)。血は 出さない。うでは 2本まで。
//   顔は +z = こちら側。1 = だいたい 体の半分(js/stg/enemy.js の GEO と 同じ)。
//   URA['purun'] のように おもての名前で 引く。enemy.js が 'u_purun' として 登録し、S.ura の時に 入れかえる。
import * as THREE from '../../vendor/three/build/three.module.js';
import { P, merge, box, sph, cyl, cone, ico } from '../geo.js';

const TAU = Math.PI * 2;
export const two = (fn) => [-1, 1].flatMap(fn);
export const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn(i / n * TAU, i)).flat();
export const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, n > 1 ? i / (n - 1) * 2 - 1 : 0)).flat();      // 2つめ = -1〜1
export const BONE = '#e8dcc0', BONE2 = '#c8b48e', DARK = '#120a14', GUM = '#8a2a4a', TOOTH = '#fff4d8';

// 目玉: 白目(黄ばみ)・ひとみ(たて長にも)・すじ。(dx,dy)= 見ている向き
export function eye(x, y, z, r, o = {}) {
  const dx = (o.dx || 0) * r, dy = (o.dy || 0) * r, iris = o.iris || '#d8263a';
  return [
    P(sph(r, 10, 8), o.white || '#f6efc8', { p: [x, y, z], shade: 0.8 }),
    P(sph(r * 0.58, 9, 7), iris, { p: [x + dx, y + dy, z + r * 0.52], s: [1, 1, 0.8], shade: 0.95 }),
    P(sph(r * 0.36, 7, 6), DARK, { p: [x + dx * 1.25, y + dy * 1.25, z + r * 0.82], s: [o.slit ? 0.42 : 1, o.slit ? 1.5 : 1, 0.7], shade: 1 }),
    P(sph(r * 0.15, 5, 4), '#ffffff', { p: [x + dx - r * 0.24, y + dy + r * 0.28, z + r * 1.02], shade: 1 }),
  ];
}
// まぶた(ねむそう・いじわる): 上から かぶさる 半分の玉。tilt = かたむき、open = 0 とじ〜1 ひらき
export const lid = (x, y, z, r, col, tilt = 0, open = 0.6) => P(new THREE.SphereGeometry(r * 1.1, 10, 5, 0, TAU, 0, Math.PI * (0.52 - 0.2 * open)), col, { p: [x, y, z], r: [0.22, 0, tilt], shade: 0.85 });
// 口: よこ長の 黒い 穴 + 歯(上下 ばらばら)。w 幅の半分・h 高さの半分・n 歯の数・bend = 口もとの 上がり(にたり)
export function mouth(x, y, z, w, h, n, o = {}) {
  const out = [], up = o.bend == null ? 0.35 : o.bend, seg = 7;
  for (let i = 0; i < seg; i++) { const u = i / (seg - 1) * 2 - 1, k = Math.sqrt(Math.max(0.12, 1 - u * u)); out.push(P(sph(1, 7, 5), i % 2 ? DARK : '#1c0a18', { p: [x + u * w * 0.86, y + u * u * up * h * 2, z - u * u * (o.curve || 0)], s: [w * 0.26, h * k, 0.1], shade: 1 })); }
  for (let i = 0; i < n; i++) for (const s of [1, -1]) {
    const u = ((i + (s > 0 ? 0.5 : 0.95)) / (n + 0.2)) * 2 - 1; if (Math.abs(u) > 0.95) continue; const k = Math.sqrt(Math.max(0.1, 1 - u * u)), len = h * (0.75 + 0.55 * Math.abs(Math.sin(i * 7.3 + s)));
    if ((o.gap || []).includes(i * 2 + (s < 0 ? 1 : 0))) continue;      // ぬけた歯
    out.push(P(cone(w / n * 0.62, len, 4), o.tooth || TOOTH, { p: [x + u * w * 0.9, y + u * u * up * h * 2 + s * (h * k * 0.92 - len * 0.32), z + 0.07 - u * u * (o.curve || 0)], r: [s > 0 ? Math.PI : 0, 0, Math.sin(i * 5.1) * 0.22], shade: 0.9 }));
  }
  if (o.tongue) { const t = o.tongue; out.push(P(sph(1, 7, 6), '#e0607e', { p: [x + (t.x || 0), y - h * 0.9, z + 0.12], s: [w * 0.24, t.len || 0.4, 0.07], r: [-0.25, 0, t.r || 0.15], shade: 0.7 })); }
  return out;
}
// まがった つの(つなげた 円すい台)。q = 左右
export function horn(q, x, y, z, len, r, col = BONE2, curl = 0.42, n = 5, out0 = 0.5) {
  const out = []; let px = x, py = y, pz = z, a = out0; const L = len / n;
  for (let i = 0; i < n; i++) { const r0 = r * (1 - i / n), r1 = r * (1 - (i + 1) / n) + 0.01; const nx = px + Math.sin(a) * L, ny = py + Math.cos(a) * L; out.push(P(cyl(r1, r0, L * 1.12, 6), i % 2 ? col : '#8a7452', { p: [q * (px + nx) / 2, (py + ny) / 2, pz], r: [0, 0, -q * a], shade: 0.9 })); px = nx; py = ny; a -= curl; }
  return out;
}
// ほねの つばさ(うで + ゆび + やぶれた まく)
export function boneWing(q, x, y, z, s, skin, bone = BONE) {
  const out = [P(cyl(0.045 * s, 0.07 * s, 0.75 * s, 5), bone, { p: [q * (x + 0.3 * s), y + 0.2 * s, z], r: [0, 0, -q * 1.0] })], bx = x + 0.62 * s, by = y + 0.4 * s;
  [[1.0, 0.45, 1.15], [0.85, -0.12, 1.0], [0.45, -0.55, 0.85], [0.05, -0.75, 0.7]].forEach(([dx, dy, l], i) => {
    const a = Math.atan2(dy, dx); out.push(P(cyl(0.018 * s, 0.04 * s, l * s, 4), bone, { p: [q * (bx + Math.cos(a) * l * 0.5 * s), by + Math.sin(a) * l * 0.5 * s, z], r: [0, 0, q * (a - Math.PI / 2)] }), P(cone(0.05 * s, 0.16 * s, 4), DARK, { p: [q * (bx + Math.cos(a) * l * 1.04 * s), by + Math.sin(a) * l * 1.04 * s, z], r: [0, 0, q * (a - Math.PI / 2)] }));
    if (i < 3) { const a2 = a - 0.33, w = l * (i === 1 ? 0.52 : 0.72); out.push(P(cone(0.3 * s, w * s, 3), skin, { p: [q * (bx + Math.cos(a2) * w * 0.55 * s), by + Math.sin(a2) * w * 0.55 * s, z - 0.03], r: [0, 0, q * (a2 + Math.PI / 2)], s: [1, 1, 0.08], shade: 0.55 })); }
  });
  return out;
}
// 小さな 手(ゆび3本)
export const hand = (x, y, z, s, col, r = 0) => [P(sph(0.13 * s, 6, 5), col, { p: [x, y, z] }), ...range(3, (i, u) => [P(cone(0.05 * s, 0.24 * s, 4), col, { p: [x + Math.sin(r + u * 0.6) * 0.18 * s, y - Math.cos(r + u * 0.6) * 0.18 * s, z + 0.03], r: [Math.PI, 0, r + u * 0.6] })])];
// たれている しずく
export const drip = (x, y, z, r, l, col) => [P(cyl(r * 0.55, r, l, 6), col, { p: [x, y - l * 0.5, z], shade: 0.8 }), P(sph(r * 0.72, 6, 5), col, { p: [x, y - l, z], s: [1, 1.35, 1], shade: 0.8 })];

const G = {
  // くさったプルン: とけかけの まるい体。大きさの ちがう 3つの目。口は おなかに。あしは 小さな はだし
  purun: () => { const A = '#7a9a4a', B = '#5a6e3a', C2 = '#a86a8a'; return merge([
    P(sph(0.6, 11, 9), A, { p: [0, 0.52, 0], s: [1.06, 0.92, 0.95], shade: 0.5 }), P(sph(0.42, 9, 7), '#94b45a', { p: [-0.08, 0.92, -0.02], s: [1.05, 0.7, 1], shade: 0.75 }),
    P(sph(0.2, 7, 5), C2, { p: [0.46, 0.62, 0.22], s: [1, 0.8, 0.8] }), P(sph(0.13, 6, 5), C2, { p: [-0.5, 0.36, 0.2] }), P(sph(0.1, 6, 5), C2, { p: [0.2, 1.17, 0.12] }), P(sph(0.08, 5, 4), '#d8d06a', { p: [0.52, 0.66, 0.36], shade: 1 }),
    ...drip(-0.44, 0.34, 0.24, 0.12, 0.2, A), ...drip(0.5, 0.4, 0.12, 0.11, 0.28, B), ...drip(0.0, 0.2, 0.5, 0.1, 0.12, A), ...drip(-0.6, 0.6, -0.05, 0.1, 0.26, B),
    ...eye(-0.17, 0.9, 0.36, 0.27, { iris: '#e8b020', slit: true, dx: 0.12, dy: -0.1 }), ...eye(0.27, 0.86, 0.38, 0.15, { iris: '#d8263a', dx: -0.2 }), ...eye(0.1, 1.24, 0.14, 0.1, { iris: '#7a3ad0', dy: 0.2 }),
    P(cyl(0.012, 0.02, 0.16, 4), B, { p: [0.09, 1.14, 0.1] }), lid(-0.17, 0.9, 0.36, 0.27, B, 0.28, 0.7),
    ...mouth(0.02, 0.44, 0.55, 0.36, 0.13, 5, { bend: 0.55, curve: 0.14, gap: [2, 7], tongue: { x: 0.13, len: 0.17, r: 0.2 } }),
    ...horn(1, 0.24, 1.2, -0.08, 0.26, 0.08, BONE2, 0.2, 3, 0.5), P(cyl(0.05, 0.075, 0.1, 5), BONE2, { p: [-0.33, 1.18, -0.1], r: [0, 0, 0.4] }),
    ...two((q) => [P(sph(0.17, 7, 5), B, { p: [q * 0.28, 0.06, 0.18], s: [0.9, 0.5, 1.25] }), ...range(3, (i, u) => [P(sph(0.055, 5, 4), '#d8c8a0', { p: [q * 0.28 + u * 0.1, 0.04, 0.38], shade: 1 })])]),
    ...hand(-0.66, 0.42, 0.24, 0.9, B, -0.5), ...hand(0.68, 0.5, 0.24, 0.9, B, 0.5),
  ]); },
  // むくろバサリン: 毛玉みたいな 体が ほとんど 口。たてに 3つの目、ほねの つばさ、べろ
  basaky: () => { const F = '#4a2a5e', F2 = '#6a3c80'; return merge([
    P(ico(0.42, 1), F, { p: [0, 0, 0], s: [1.05, 1, 0.9], shade: 0.55 }), ...ring(14, (a, i) => [P(cone(0.1, 0.24, 4), i % 2 ? F2 : F, { p: [Math.cos(a) * 0.42, Math.sin(a) * 0.4, -0.02], r: [0, 0, a - Math.PI / 2], shade: 0.9 })]),
    ...two((q) => [P(cone(0.14, 0.44, 4), F, { p: [q * 0.26, 0.5, 0], r: [0, 0, -q * 0.35], shade: 0.8 }), P(cone(0.07, 0.28, 4), GUM, { p: [q * 0.26, 0.47, 0.07], r: [0, 0, -q * 0.35] })]),
    ...eye(-0.17, 0.14, 0.32, 0.13, { iris: '#ff5a2a', dx: 0.15 }), ...eye(0.17, 0.14, 0.32, 0.13, { iris: '#ff5a2a', dx: -0.15 }), ...eye(0, 0.33, 0.27, 0.09, { iris: '#ff5a2a', slit: true }),
    ...mouth(0, -0.14, 0.36, 0.3, 0.16, 5, { bend: 0.4, curve: 0.08, tongue: { x: 0.02, len: 0.26, r: 0.1 } }),
    ...two((q) => boneWing(q, 0.3, 0, -0.06, 0.56, '#9a4470')), ...two((q) => [P(cone(0.045, 0.2, 4), BONE, { p: [q * 0.13, -0.46, 0.05], r: [Math.PI, 0, 0] })]),
  ]); },
  // じごくどり: 頭の ほね + 飛び出した 目玉、あばらぼね、火の しっぽ
  hanetori: () => merge([
    P(sph(0.3, 9, 7), BONE, { p: [0, 0.34, 0.38], s: [0.95, 0.95, 1.1], shade: 0.7 }), P(cone(0.17, 0.52, 5), BONE2, { p: [0, 0.26, 0.84], r: [Math.PI / 2 + 0.22, 0, 0], s: [1, 1, 0.8] }), P(cone(0.11, 0.36, 5), '#a8926a', { p: [0, 0.12, 0.72], r: [Math.PI / 2 + 0.5, 0, 0], s: [1, 1, 0.6] }),
    ...range(4, (i, u) => two((q) => [P(cone(0.022, 0.08, 4), TOOTH, { p: [q * 0.08, 0.17, 0.66 + i * 0.07], r: [Math.PI, 0, 0], shade: 1 })])),
    P(sph(0.13, 7, 5), DARK, { p: [-0.18, 0.42, 0.56], shade: 1 }), P(sph(0.04, 5, 4), '#ff7a1a', { p: [-0.19, 0.42, 0.68], shade: 1 }), ...eye(0.22, 0.44, 0.56, 0.18, { iris: '#ff8a1a', dx: -0.1, dy: 0.1 }),
    P(cyl(0.05, 0.05, 1.0, 5), BONE2, { p: [0, 0.12, -0.1], r: [1.35, 0, 0] }), ...range(4, (i) => two((q) => [P(cyl(0.03, 0.02, 0.4, 4), BONE, { p: [q * 0.17, -0.02 - i * 0.015, 0.18 - i * 0.17], r: [0, 0, q * 0.55] }), P(cyl(0.02, 0.014, 0.26, 4), BONE, { p: [q * 0.2, -0.26, 0.18 - i * 0.17], r: [0, 0, -q * 0.75] })])),
    P(sph(0.13, 7, 6), '#ff4a1a', { p: [0, -0.08, 0.0], s: [0.8, 1, 1.4], shade: 1 }),
    ...two((q) => [...boneWing(q, 0.12, 0.05, -0.05, 0.78, '#b0381e'), P(cyl(0.025, 0.02, 0.3, 4), BONE2, { p: [q * 0.12, -0.46, -0.2] }), ...range(3, (i, u) => [P(cone(0.022, 0.15, 4), DARK, { p: [q * 0.12 + u * 0.07, -0.64, -0.17], r: [Math.PI, 0, u * 0.4] })])]),
    ...ring(5, (a, i) => [P(cone(0.1, 0.44 + (i % 2) * 0.14, 5), i % 2 ? '#ffb02a' : '#ff5a1a', { p: [Math.cos(a) * 0.08, 0.02 + Math.sin(a) * 0.08, -0.82], r: [-1.75 + Math.sin(a) * 0.35, 0, Math.cos(a) * 0.4], shade: 1 })]),
    ...range(3, (i, u) => [P(cone(0.06, 0.26, 4), '#ff7a1a', { p: [u * 0.12, 0.68, 0.3], r: [-0.4, 0, -u * 0.4], shade: 1 })]),
  ]),
  // めだまだんご: 目玉が くっついて できた 玉。ころがると つぎつぎに 目が合う
  iwakoro: () => { const g = [P(ico(0.72, 1), '#6a3a4e', { shade: 0.6 })], n = 15; for (let i = 0; i < n; i++) {
    const y = 1 - (i + 0.5) / n * 2, a = i * 2.39996, r = Math.sqrt(1 - y * y), v = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), s = 0.17 + 0.13 * Math.abs(Math.sin(i * 3.7)), e = merge(eye(0, 0, 0, s, { iris: ['#e8a020', '#d8263a', '#4ab05a', '#7a4ad8'][i % 4], slit: i % 3 === 0 }));
    e.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), v)); e.translate(v.x * 0.7, v.y * 0.7, v.z * 0.7); g.push(e);
    if (i % 2) { const w = P(sph(s * 1.18, 7, 4), '#8a4a5e', { shade: 0.7 }); w.translate(v.x * 0.62, v.y * 0.62, v.z * 0.62); g.push(w); } }
    return merge(g); },
  // がいこつムシ: どくろを しょった 赤ちゃん顔の 虫。前あしで どくろを たてに する
  yoroimushi: () => merge([
    P(sph(0.5, 10, 8), BONE, { p: [0, 0.62, 0.16], s: [1.12, 1, 0.98], shade: 0.65 }), P(sph(0.34, 8, 6), BONE2, { p: [0, 0.3, 0.38], s: [1.1, 0.62, 0.8], shade: 0.7 }),
    ...two((q) => [P(sph(0.17, 8, 6), DARK, { p: [q * 0.21, 0.62, 0.58], s: [1, 1.15, 0.5], shade: 1 }), P(sph(0.055, 6, 5), '#5affa0', { p: [q * 0.2, 0.6, 0.68], shade: 1 }), P(sph(0.13, 6, 5), BONE2, { p: [q * 0.46, 0.42, 0.42] })]),
    P(cone(0.07, 0.14, 3), DARK, { p: [0, 0.44, 0.66], r: [0, 0, 0], shade: 1 }), ...range(6, (i, u) => [P(box(0.075, 0.13, 0.06), TOOTH, { p: [u * 0.24, 0.24, 0.66 - u * u * 0.08], shade: 0.85 })]),
    P(box(0.02, 0.34, 0.02), '#6a5a40', { p: [0.2, 0.96, 0.46], r: [-0.6, 0, 0.35] }), P(box(0.02, 0.2, 0.02), '#6a5a40', { p: [0.11, 0.94, 0.5], r: [-0.6, 0, -0.6] }),
    P(sph(0.46, 9, 7), '#5a4a6a', { p: [0, 0.36, -0.42], s: [0.95, 0.75, 1.1] }), P(sph(0.36, 8, 6), '#70587e', { p: [0, 0.3, -0.86], s: [0.95, 0.75, 1] }),
    ...two((q) => range(3, (i) => [P(cyl(0.035, 0.025, 0.5, 4), '#3a2a48', { p: [q * 0.55, 0.28, 0.1 - i * 0.4], r: [0, 0, q * 0.9] }), P(cyl(0.025, 0.01, 0.4, 4), '#3a2a48', { p: [q * 0.78, 0.0, 0.1 - i * 0.4], r: [0, 0, -q * 0.25] })])),
    ...two((q) => horn(q, 0.3, 1.0, 0.06, 0.5, 0.09, BONE2, 0.3, 4, 0.7)),
  ]),
  // のろいわたげ: さかさの 顔が ぶら下がった わたげ。かさは 白い 手
  watage: () => merge([
    P(sph(0.22, 8, 6), '#d8cfe8', { p: [0, 0.32, 0], shade: 0.7 }), ...ring(9, (a, i) => { const x = Math.cos(a), y = Math.sin(a); return [P(cyl(0.018, 0.035, 0.44, 4), '#d8cfe8', { p: [x * 0.4, 0.34 + y * 0.36, 0], r: [0, 0, a - Math.PI / 2] }), ...range(3, (j, u) => [P(cyl(0.012, 0.02, 0.18, 4), '#ffffff', { p: [x * 0.68 + Math.cos(a + u * 0.6) * 0.07, 0.34 + y * 0.62 + Math.sin(a + u * 0.6) * 0.07, 0], r: [0, 0, a + u * 0.6 - Math.PI / 2], shade: 1 })])]; }),
    P(cyl(0.025, 0.025, 0.5, 5), '#8a6a9a', { p: [0, -0.02, 0] }), P(sph(0.3, 9, 7), '#e8d4d8', { p: [0, -0.42, 0.04], s: [1, 1.1, 0.95], shade: 0.75 }),
    ...two((q) => [P(sph(0.085, 7, 5), DARK, { p: [q * 0.12, -0.52, 0.3], s: [1, 1.25, 0.6], shade: 1 }), P(sph(0.028, 5, 4), '#ff4a6a', { p: [q * 0.12, -0.51, 0.36], shade: 1 }), P(cyl(0.03, 0.016, 0.16, 4), DARK, { p: [q * 0.12, -0.38, 0.32], shade: 1 }), P(sph(0.05, 5, 4), '#e09aa8', { p: [q * 0.21, -0.42, 0.25], shade: 1 })]),
    ...mouth(0, -0.29, 0.29, 0.15, 0.045, 4, { bend: -1.1, curve: 0.05 }), ...range(3, (i, u) => [P(cone(0.02, 0.18, 4), '#4a3a5a', { p: [u * 0.07, -0.79, 0.02], r: [Math.PI, 0, u * 0.35] })]),
  ]),
};

// 中ボス「おおめだまプルン」: ばけた 大きな くさったプルン。1つの 大目玉と、体じゅうの 口
function ooBody(mat) {
  const group = new THREE.Group(), A = '#6a7e42', B = '#46582e', C2 = '#9a5a7e';
  const body = new THREE.Mesh(merge([
    P(sph(2.2, 14, 11), A, { p: [0, 1.9, 0], s: [1.08, 0.92, 0.92], shade: 0.45 }), P(sph(1.5, 11, 8), '#86a050', { p: [-0.3, 3.2, -0.2], s: [1.05, 0.6, 0.95], shade: 0.7 }), P(cyl(2.5, 2.9, 0.4, 12), B, { p: [0, 0.2, 0], s: [1, 1, 0.85] }),
    ...[[1.75, 2.6, 0.9, 0.5], [-1.95, 1.6, 0.8, 0.42], [1.0, 3.85, 0.4, 0.34], [-1.3, 3.5, 0.7, 0.3]].flatMap((q) => [P(sph(q[3], 8, 6), C2, { p: [q[0], q[1], q[2]] }), P(sph(q[3] * 0.45, 6, 5), '#e0d060', { p: [q[0] * 1.06, q[1] + 0.05, q[2] + q[3] * 0.8], shade: 1 })]),
    ...drip(-1.7, 1.4, 1.1, 0.4, 0.9, A), ...drip(1.9, 1.7, 0.6, 0.36, 1.2, B), ...drip(0.9, 0.9, 1.75, 0.3, 0.5, A), ...drip(-2.2, 2.3, -0.2, 0.34, 1.2, B),
    ...eye(0, 2.75, 1.45, 0.92, { iris: '#e8b020', slit: true }), lid(0, 2.75, 1.45, 0.92, B, 0.16, 0.75), ...eye(1.35, 3.3, 1.0, 0.34, { iris: '#d8263a', dx: -0.2 }), ...eye(-1.5, 2.9, 1.15, 0.27, { iris: '#7a3ad0', dx: 0.2 }), ...eye(-0.75, 4.15, 0.55, 0.3, { iris: '#d8263a', dy: -0.2 }),
    ...mouth(0, 1.1, 1.98, 1.35, 0.48, 7, { bend: 0.5, curve: 0.5, gap: [3, 8], tongue: { x: 0.45, len: 0.62, r: 0.2 } }), ...mouth(1.75, 1.85, 1.45, 0.42, 0.14, 4, { bend: -0.6 }), ...mouth(-1.72, 2.3, 1.45, 0.34, 0.11, 3, { bend: 0.8 }),
    ...two((q) => horn(q, 0.85, 3.9, -0.2, 1.3, 0.34, BONE2, 0.3, 5, 0.6)),
    ...two((q) => [P(cyl(0.3, 0.4, 1.3, 6), A, { p: [q * 2.45, 1.5, 0.7], r: [0.5, 0, q * 0.7] }), ...hand(q * 2.95, 0.95, 1.1, 2.6, B, q * 0.3)]),
  ]), mat);
  group.add(body); return { group, body, crown: null };
}
// ボス「やみのプルンおやぶん」: どろの 中から 起き上がった あくま。やぎの どくろ・さけた 大口・あばら・大きな かぎづめ(うでは 2本)
function kingBody(mat) {
  const group = new THREE.Group(), M = '#241626', M2 = '#3a2038', G2 = '#4a5a2a', EM = '#ff5a1a';
  const body = new THREE.Mesh(merge([
    P(cyl(1.5, 3.0, 2.2, 12), M, { p: [0, 0.6, -0.1], s: [1, 1, 0.85], shade: 0.35 }), ...ring(12, (a, i) => drip(Math.cos(a) * (2.0 + (i % 3) * 0.25), 0.9 + (i % 4) * 0.16, Math.sin(a) * 1.8, 0.34, 0.8 + (i % 3) * 0.3, i % 3 ? M : G2)),
    P(sph(1.7, 12, 9), M, { p: [0, 2.35, -0.25], s: [1.15, 1.0, 0.8], shade: 0.5 }), P(sph(0.95, 9, 7), EM, { p: [0, 2.1, 0.42], s: [0.9, 1, 0.6], shade: 0.5 }),
    P(cyl(0.16, 0.2, 2.1, 6), BONE2, { p: [0, 2.2, 1.12], r: [-0.1, 0, 0] }),
    ...range(4, (i) => two((q) => [P(cyl(0.13, 0.17, 1.05, 5), BONE, { p: [q * 0.55, 2.95 - i * 0.46, 1.06], r: [0.1, 0, q * 1.22], shade: 0.75 }), P(cyl(0.08, 0.13, 0.95, 5), BONE, { p: [q * 1.32, 2.72 - i * 0.46, 0.66], r: [0.75, 0, q * 0.65], shade: 0.7 })])),
    ...two((q) => [P(sph(0.8, 9, 7), M2, { p: [q * 1.95, 3.15, -0.1], s: [1.1, 0.9, 0.95] }), ...range(3, (i, u) => [P(cone(0.2, 0.85, 5), BONE2, { p: [q * (1.9 + u * 0.42), 3.95 - Math.abs(u) * 0.16, -0.15], r: [0, 0, -q * (0.35 + u * 0.35)] })]),
      P(cyl(0.38, 0.5, 1.7, 7), M2, { p: [q * 2.65, 2.3, 0.35], r: [-0.45, 0, q * 0.5], shade: 0.6 }), P(cyl(0.24, 0.42, 1.6, 7), M, { p: [q * 3.0, 1.35, 1.25], r: [-1.05, 0, -q * 0.15], shade: 0.6 }),
      ...range(4, (i, u) => [P(cyl(0.11, 0.16, 0.62, 5), M2, { p: [q * 2.95 + u * 0.42, 0.98 - Math.abs(u) * 0.08, 2.1], r: [1.2, 0, -u * 0.28] }), P(cone(0.13, 0.85, 5), BONE, { p: [q * 2.95 + u * 0.56, 0.62 - Math.abs(u) * 0.08, 2.62], r: [2.2, 0, -u * 0.25], shade: 0.8 })])]),
  ]), mat);
  // 頭: やぎの どくろ(弱点。ひたいの 赤い目)
  const crown = new THREE.Mesh(merge([
    P(sph(0.95, 11, 8), BONE, { p: [0, 0.55, 0.1], s: [1, 0.92, 0.95], shade: 0.6 }), P(cyl(0.74, 0.36, 1.45, 8), BONE, { p: [0, -0.02, 0.86], r: [-1.0, 0, 0], s: [1, 1, 0.8], shade: 0.65 }), P(sph(0.36, 8, 6), BONE2, { p: [0, -0.4, 1.42], s: [1, 0.72, 0.6], shade: 0.8 }),
    ...two((q) => [P(sph(0.36, 9, 7), DARK, { p: [q * 0.46, 0.55, 0.82], s: [1.1, 0.85, 0.7], r: [0, 0, q * 0.42], shade: 1 }), P(sph(0.14, 7, 5), EM, { p: [q * 0.45, 0.54, 1.04], s: [1.2, 0.8, 0.8], shade: 1 }), P(sph(0.06, 5, 4), '#ffe890', { p: [q * 0.45, 0.55, 1.15], shade: 1 }), P(box(0.72, 0.2, 0.3), BONE2, { p: [q * 0.47, 0.88, 0.84], r: [0.15, 0, q * 0.5], shade: 0.9 }), P(sph(0.09, 5, 4), DARK, { p: [q * 0.15, -0.34, 1.62], s: [0.8, 1.5, 0.6], r: [0, 0, q * 0.4], shade: 1 }), P(sph(0.24, 6, 5), BONE2, { p: [q * 0.72, 0.12, 0.6], s: [1, 0.8, 1.2] })]),
    P(sph(0.62, 9, 6), '#2a0a14', { p: [0, -0.72, 0.6], s: [1.15, 0.8, 1], shade: 0.8 }), P(sph(0.3, 7, 5), EM, { p: [0, -0.72, 0.9], s: [1.2, 0.6, 0.8], shade: 0.9 }),
    ...range(7, (i, u) => [P(cone(0.1, 0.5 + (i % 2) * 0.16, 5), TOOTH, { p: [u * 0.52, -0.5, 1.36 - u * u * 0.55], r: [Math.PI, 0, u * 0.12], shade: 0.85 })]),
    P(cyl(0.62, 0.4, 0.42, 8), BONE2, { p: [0, -1.24, 0.72], s: [1.05, 1, 1.05], r: [0.25, 0, 0], shade: 0.6 }), ...range(6, (i, u) => [P(cone(0.1, 0.48, 5), TOOTH, { p: [u * 0.5, -0.98, 1.24 - u * u * 0.5], r: [0.1, 0, u * -0.12], shade: 0.9 })]),
    ...eye(0, 1.06, 0.86, 0.27, { iris: '#ff1a3a', white: '#ffd8a0', slit: true }), ...two((q) => horn(q, 0.62, 0.95, -0.05, 3.6, 0.42, '#4a3a34', 0.27, 8, 1.45)), ...two((q) => horn(q, 0.88, 0.45, 0.0, 1.0, 0.2, '#4a3a34', -0.2, 4, 1.7)),
    ...ring(9, (a, i) => [P(cone(0.2, 1.1 + (i % 2) * 0.4, 4), M2, { p: [Math.cos(a) * 0.62, 0.15 + Math.sin(a) * 0.72, -0.62], r: [-0.9, 0, a - Math.PI / 2], shade: 0.7 })]),
  ]), mat);
  crown.position.set(0, 4.2, 0.55); group.add(body, crown); return { group, body, crown };
}

// おもての名前 → うら。name・desc は ずかん用
export const URA = {
  purun: { geo: G.purun, off: 0.5, name: 'くさったプルン', desc: 'とけながら わらっている。たおすと 2つに わかれる', col: '#a8d060', rim: '#d8ff8a', s: 3.5 },
  basaky: { geo: G.basaky, off: 0, name: 'むくろバサリン', desc: 'からだの はんぶんが くち。べろが ながい', col: '#c060d8', rim: '#ff9ad8', s: 4.2 },
  hanetori: { geo: G.hanetori, off: 0, name: 'じごくどり', desc: 'ほねだけに なっても まだ とんでいる', col: '#ff8a3a', rim: '#ffc87a', s: 3.9 },
  iwakoro: { geo: G.iwakoro, off: 0, name: 'めだまだんご', desc: 'ころがりながら ずっと こっちを みている', col: '#ffb0a0', rim: '#ffe0b0', s: 3.2 },
  yoroi: { geo: G.yoroimushi, off: 0.5, name: 'がいこつムシ', desc: 'だれかの どくろを たてに している', col: '#e8dcc0', rim: '#a0ffd0', s: 3.2 },
  watage: { geo: G.watage, off: 0, name: 'のろいわたげ', desc: 'さかさの かおが にっこり おりてくる', col: '#e0d0ff', rim: '#ff9ac8', s: 3.0 },
};
export const URA_BOSS = {
  ooPurun: { build: ooBody, name: 'おおめだまプルン' },
  kingPurun: { build: kingBody, name: 'やみのプルンおやぶん' },
};
