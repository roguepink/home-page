// ボスの形の 共通の部品(2〜10面のボス用): つばさ・羽・うで・あし・するどい目・きば。形の道具は kata.js
import * as THREE from '../../vendor/three/build/three.module.js';
import { Kata } from './kata.js';
export const G = (x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); return g; };
export const hari = (mat) => (p, k) => { const m = k.mesh(mat); p.add(m); return m; };
export const GOLD = '#ffc23a', IVORY = '#f3e3c0', INK = '#1c1730';
// 左右 そろいの 板(ita は 左右の形が ちがうので 点を ひっくり返して 2まい)
export const futa = (k, pts, d, c, o) => { const p = o.p || [0, 0, 0], r = o.r || [0, 0, 0]; k.ita(pts, d, c, o); return k.ita(pts.map((q) => [-q[0], q[1]]), d, c, Object.assign({}, o, { p: [-p[0], p[1], p[2]], r: [r[0], -r[1], -r[2]] })); };
// つりあがった 光る目: [x, y, z] は 右目・s 大きさ・c 色・turn 外むき。hitomi = くろ目の色
export function me(k, [x, y, z], s, c, turn = 0.3, hitomi = null, pitch = 0) {
  futa(k, [[-0.46 * s, -0.1 * s], [0.44 * s, 0.32 * s], [0.4 * s, 0.02 * s], [0.12 * s, -0.24 * s], [-0.26 * s, -0.26 * s]], 0.1 * s, c, { p: [x, y, z], r: [pitch, turn, 0], m: 2, b: 0.03 });
  if (hitomi) k.ball(0.11 * s, hitomi, { p: [x + 0.03 * s, y - 0.06 * s, z + 0.1 * s], s: [0.7, 1.35, 0.6], m: 0, two: true, n: 8 });
}
// きばの ならんだ口: 幅 w・高さ h・はの色
export function kuchi(k, [x, y, z], w, h, n, c = '#4a1026', ha = '#fff8e6', o = {}) {
  k.ita([[-w, h * 0.55], [0, h * 0.25], [w, h * 0.55], [w * 0.72, -h * 0.5], [0, -h * 0.75], [-w * 0.72, -h * 0.5]], 0.08, c, { p: [x, y, z], r: [o.rx || 0, 0, 0] });
  for (let i = 0; i < n; i++) { const u = n === 1 ? 0 : i / (n - 1) * 2 - 1, big = Math.abs(u) > 0.6 ? 1.5 : 1; k.tube(0.0, w * 0.13, h * 0.5 * big, ha, { p: [x + u * w * 0.8, y + h * (0.3 + 0.18 * Math.abs(u) - 0.12 * big), z + 0.1], r: [Math.PI, 0, 0], n: 6 }); if (i < n - 1) { const u2 = (i + 0.5) / (n - 1) * 2 - 1; k.tube(0, w * 0.1, h * 0.36, ha, { p: [x + u2 * w * 0.62, y - h * 0.38, z + 0.1], n: 6 }); } }
}
// まくの つばさ(コウモリ・りゅう)。根もと が 原点・s = -1 左 / 1 右・L 長さ・H 高さ
export function tsubasa(mat, s, { L, H, c, ura, hone, tsume = IVORY, m = 0, yabure = 0.2, th = 0.16 }) {
  const w = G(), k = new Kata(), S0 = [0, 0], W = [0.4 * L, 0.46 * H], T = [[L, 0.52 * H], [0.95 * L, -0.12 * H], [0.7 * L, -0.46 * H], [0.42 * L, -0.56 * H], [0.06 * L, -0.42 * H]], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], z = (v) => -0.3 * Math.sin(v * 3.14) - 0.25 * v;
  k.nuno((u, v) => { const q = Math.min(3.999, u * 4), i = Math.floor(q), f = q - i, ld = u < 0.75 ? W : mix(W, S0, (u - 0.75) * 4), tr = mix(mix(T[i], T[i + 1], f), ld, yabure * Math.sin(f * 3.14)), p = mix(ld, tr, v); return [s * p[0], p[1], z(v) + 0.1 * Math.sin(f * 3.14) * v]; }, c, { ura: ura || c, nu: 24, nv: 4, m, shade: 0.45 });
  k.tsuno([[0, 0, 0.05], [s * 0.2 * L, 0.12 * H, 0.16], [s * W[0], W[1], 0.05]], th * 1.7, th * 1.05, hone, { m: 1, seg: 7 });
  T.slice(0, 4).forEach((t) => k.tsuno([[s * W[0], W[1], 0.05], [s * (W[0] + t[0]) / 2, (W[1] + t[1]) / 2 + 0.05 * H, 0.0], [s * t[0], t[1], -0.2]], th * 0.85, 0.03, hone, { m: 1, seg: 6, n: 5 }));
  k.ball(th * 1.5, hone, { p: [s * W[0], W[1], 0.05], m: 1, n: 9 }); k.tsuno([[s * W[0], W[1], 0.1], [s * (W[0] + 0.02 * L), W[1] + 0.2 * H, 0.25], [s * (W[0] + 0.1 * L), W[1] + 0.32 * H, 0.45]], th * 1.2, 0.01, tsume, { seg: 6 });
  hari(mat)(w, k); return w;
}
// 羽の つばさ(鳥)。c = [大きな羽, 中の羽, 小さな羽, ほね]
export function hane(mat, s, { L, c, n = 8, up = 0.5, w = 0.42, m = 0, tip = null }) {
  const g = G(), k = new Kata(), f = (x, y, z, l, wd, a, col, sh) => k.ita([[0, -wd * 0.55], [l * 0.55, -wd], [l * 0.88, -wd * 0.6], [l, 0], [l * 0.86, wd * 0.45], [l * 0.4, wd * 0.6], [0, wd * 0.45]].map((q) => [q[0], q[1] * s]), 0.05, col, { p: [s * x, y, z], r: [0, 0, s > 0 ? a : Math.PI - a], b: 0.02, m, shade: sh });
  const P = (t) => [L * 0.62 * t, up * L * (0.42 * Math.sin(t * 2.2))];
  for (let i = 0; i < n; i++) { const t = i / (n - 1), p = P(0.3 + 0.7 * t); f(p[0], p[1], -0.1 - 0.03 * i, L * (0.34 + 0.22 * t), w * (1.0 - 0.15 * t), -1.75 + 1.95 * Math.pow(t, 1.15), tip && i % 2 ? tip : c[0], 0.6); }
  for (let i = 0; i < n; i++) { const t = i / (n - 1), p = P(0.12 + 0.86 * t); f(p[0], p[1], 0.06 - 0.02 * i, L * (0.2 + 0.13 * t), w * 0.86, -1.8 + 1.75 * t, c[1], 0.65); }
  for (let i = 0; i < n - 1; i++) { const t = i / (n - 2), p = P(0.05 + 0.9 * t); f(p[0], p[1], 0.17 - 0.012 * i, L * (0.12 + 0.06 * t), w * 0.72, -1.7 + 1.6 * t, c[2], 0.75); }
  k.tsuno([0, 0.35, 0.7, 1].map((t) => { const p = P(t); return [s * p[0], p[1] + 0.05, 0.22 - 0.1 * t]; }), 0.34, 0.12, c[3], { m: 1, seg: 8 }); hari(mat)(g, k); return g;
}
// うで: 肩 (x,y,z) → ひじ → 手くび。kata(q) は 上うで、te(q) は 前うで に 部品を 足す。かえり [うで, ひじから先]
export function ude(mat, body, s, o) {
  const a = G(s * o.x, o.y, o.z || 0), f = G(s * (o.dx || 0.15), -(o.up || 1.5), 0); a.add(f); body.add(a); let q = new Kata(); const dx = o.dx || 0.15, up = o.up || 1.5, lo = o.lo || 1.35;
  q.ball(o.r1 * 1.05, o.c, { m: o.m, n: 12 }); q.bone([0, 0, 0], [s * dx, -up, 0], o.r1, o.r2, o.c, { m: o.m, n: 12 }); if (o.kata) o.kata(q, s); hari(mat)(a, q);
  q = new Kata(); q.ball(o.r2 * 1.04, o.c, { m: o.m, n: 11 }); q.bone([0, 0, 0], [0, -lo, 0], o.r2, o.r3 || o.r2, o.c, { m: o.m, n: 12 }); if (o.te) o.te(q, s); hari(mat)(f, q); return [a, f];
}
// にぎりこぶし(手くびの先)・指 4本 + おや指
export function kobushi(q, s, y, r, c, c2, m = 1) { q.ball(r, c, { p: [0, y, 0.02], s: [1, 0.92, 1], m, n: 12 }); for (let i = 0; i < 4; i++) q.box(r * 0.42, r * 0.62, r * 0.5, c2, { p: [(-1.5 + i) * r * 0.46, y - r * 0.34, r * 0.72], r: [0.3, 0, 0], m }); q.box(r * 0.4, r * 0.6, r * 0.42, c2, { p: [-s * r * 0.85, y + r * 0.05, r * 0.5], r: [0.2, 0, s * 0.5], m }); }
// つめの ある 手(指 3本 + おや指)
export function tsumeTe(q, s, y, r, c, tsume, m = 0) { q.ball(r, c, { p: [0, y, 0], s: [1.05, 0.85, 0.85], m, n: 11 }); for (let i = 0; i < 3; i++) { const x = (i - 1) * r * 0.72; q.tsuno([[x * 0.8, y - r * 0.4, r * 0.1], [x * 1.25, y - r * 1.15, r * 0.45], [x * 1.3, y - r * 1.5, r * 1.05]], r * 0.36, r * 0.24, c, { m, seg: 5 }); q.tsuno([[x * 1.3, y - r * 1.42, r * 0.95], [x * 1.3, y - r * 1.75, r * 1.45], [x * 1.2, y - r * 1.75, r * 2.0]], r * 0.27, 0.01, tsume, { m: 1, seg: 5 }); } q.tsuno([[-s * r * 0.8, y, r * 0.1], [-s * r * 1.3, y - r * 0.35, r * 0.6], [-s * r * 1.05, y - r * 0.65, r * 1.3]], r * 0.32, 0.01, tsume, { m: 1, seg: 5 }); }
export const ashi = (mat, group, s, x, y, f) => { const l = G(s * x, y, 0), q = new Kata(); f(q, s); hari(mat)(l, q); group.add(l); return l; };
// 毛・炎の ふさ: 点 p から d の むきへ
export const fusa = (k, p, d, r, c, o = {}) => k.tsuno([p, [p[0] + d[0] * 0.55, p[1] + d[1] * 0.45, p[2] + d[2] * 0.55 + (o.z || 0)], [p[0] + d[0], p[1] + d[1], p[2] + d[2]]], r, 0.01, c, Object.assign({ seg: 4, n: 5, shade: 0.55 }, o));
