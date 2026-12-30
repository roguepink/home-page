// うらステージの ボスの形(2026-12-30)。本気で こわい あくま。かわいさは 入れない・血は 出さない・うでは 2本。きまりは bosskata.js の 頭と 同じ
import * as THREE from '../../vendor/three/build/three.module.js';
import { BOSSES } from '../bosses/base.js';
import { Kata } from './kata.js';
import { G, hari, tsubasa, GOLD } from './katabuhin.js';
const HONE = '#e2d3ae', HONE2 = '#a8926a', KURO = '#1a0f1e', HA = '#fff0cc';

// ほねの 長い うで + かぎづめの 手(4本ゆび)。だらんと 下に のびた形
export function honeUde(mat, body, s, { x, y, z = 0, up, lo, r, c, tsume = HONE, te = 1 }) {
  const a = G(s * x, y, z), f = G(s * 0.25, -up, 0), h = G(0, -lo, 0.05); a.add(f); f.add(h); body.add(a); const add = hari(mat); let q = new Kata();
  q.ball(r * 1.7, c, { n: 12 }); q.bone([0, 0, 0], [s * 0.25, -up, 0], r, r * 0.62, c, { n: 9 }); for (let i = 0; i < 3; i++) q.tsuno([[s * r * 0.8, 0.35 - i * 0.5, -0.1], [s * (r + 0.55), 0.75 - i * 0.5, -0.25], [s * (r + 0.7), 1.25 - i * 0.55, -0.35]], r * 0.42, 0.01, tsume, { seg: 5 }); add(a, q);
  q = new Kata(); q.ball(r * 0.95, tsume, { n: 10 }); q.tsuno([[0, 0.1, -r * 0.6], [0, 0.35, -r * 1.7], [0, 0.95, -r * 2.2]], r * 0.45, 0.01, tsume, { seg: 5 }); q.bone([0, 0, 0], [0, -lo, 0.05], r * 0.8, r * 0.5, c, { n: 9 }); add(f, q);
  q = new Kata(); q.ball(0.5 * te, c, { p: [0, -0.22 * te, 0.05], s: [1.05, 0.85, 0.7], n: 10 });
  for (let i = 0; i < 4; i++) { const u = (i - 1.5) * 0.34 * te, w = (i - 1.5) * 0.2; q.tsuno([[u * 0.8, -0.4 * te, 0.05], [u + w * 0.5, -0.95 * te, 0.3 * te], [u + w, -1.35 * te, 0.22 * te]], 0.16 * te, 0.12 * te, c, { seg: 5, n: 6 }); q.tsuno([[u + w, -1.3 * te, 0.22 * te], [u + w * 1.3, -1.85 * te, 0.3 * te], [u + w * 1.2, -2.3 * te, -0.1 * te]], 0.15 * te, 0.005, tsume, { seg: 6, n: 6, shade: 0.8 }); }
  add(h, q); return [a, f, h];
}

// ================================================================ うら1面 中ボス「のろいの おおめだま」: 口の中に めだまが ある あくま。ぬけない 大きな 目で ずっと こちらを 見る
function noroiMedama(mat) {
  const group = G(), body = G(), N = '#4a1c40', N2 = '#6e2a50', add = hari(mat); group.add(body); let k = new Kata();
  // 肉の かたまり(うしろ)と こぶ
  k.ball(2.05, N, { p: [0, 0, -0.5], s: [1.08, 1.02, 0.9], n: 20, shade: 0.35 });
  for (const [x, y, z, r] of [[1.7, 0.9, -0.5, 0.6], [1.85, -0.6, -0.4, 0.55], [1.1, 1.7, -0.6, 0.55], [0.9, -1.7, -0.5, 0.6]]) k.ball(r, N2, { p: [x, y, z], two: true, n: 10 }); add(body, k);
  // めだま: 黄ばんだ 白目・すじ
  k = new Kata(); k.ball(1.62, '#efe2b4', { p: [0, 0, 0.35], n: 24, shade: 0.75 }); for (let i = 0; i < 11; i++) { const a = i * 0.571 + 0.2, f = (r, t) => { const q = a + t; return [Math.cos(q) * r, Math.sin(q) * r, 0.35 + Math.sqrt(Math.max(0, 2.68 - r * r))]; }; k.tsuno([f(1.55, 0), f(1.25, 0.1), f(1.05, -0.06), f(0.86, 0.06)], 0.06, 0.012, '#b0203c', { seg: 6, n: 4 }); } add(body, k);
  // ひとみ: 金色の わ + たて長の あな(隊を おいかける)
  const hitomi = G(0, 0, 0.35); body.add(hitomi); k = new Kata(); k.ball(0.86, '#ff9a1a', { p: [0, 0, 0.92], s: [1, 1, 0.9], m: 2, n: 18 }); k.ring(0.8, 0.1, '#7a1024', { p: [0, 0, 1.2], n: 22 }); for (let i = 0; i < 12; i++) { const a = i * 0.5236; k.bone([Math.cos(a) * 0.3, Math.sin(a) * 0.3, 1.66], [Math.cos(a) * 0.72, Math.sin(a) * 0.72, 1.4], 0.05, 0.02, '#ffe06a', { m: 2, n: 4 }); } k.ball(0.4, '#08030a', { p: [0, 0, 1.46], s: [0.42, 1.7, 0.75], m: 0, n: 14 }); k.ball(0.11, '#ffffff', { p: [-0.32, 0.42, 1.68], m: 2, n: 7 }); add(hitomi, k);
  // まぶた = くちびる。きばが ならぶ(上・下が べつべつに うごく)
  const lid = (s) => { const g = G(0, 0, 0.25); body.add(g); const q = new Kata(); q.dome(1.95, N2, { p: [0, 0, 0.05], r: [s > 0 ? 0.5 : Math.PI - 0.5, 0, 0], s: [1.08, 0.98, 1], n: 20, cut: 0.4, shade: 0.55 }); for (let i = 0; i < 9; i++) { const u = (i - 4) / 4.4, a = u * 1.25, x = Math.sin(a) * 1.95, z = Math.cos(a) * 1.75, L = 0.62 + 0.36 * ((i * 5) % 3) / 2; q.tsuno([[x, s * 0.98, z * 0.86], [x * 1.0, s * (0.98 - L * 0.55), z * 0.98 + 0.12], [x * 0.95, s * (0.98 - L), z * 0.96 + 0.06]], 0.17, 0.005, HA, { seg: 5, n: 6, shade: 0.75 }); } add(g, q); return g; };
  const lu = lid(1), ld = lid(-1);
  // あたま(角と 小さな 目の くき)。うしろへ 大きく まがる つの
  const head = G(0, 1.4, -0.3); body.add(head); k = new Kata();
  k.tsuno([[0.75, 0.2, 0.2], [1.5, 0.95, 0.1], [2.35, 1.35, 0.3], [3.0, 1.05, 0.8], [3.05, 0.4, 1.25]], 0.46, 0.01, '#3a2c30', { two: true, fushi: 0.12, seg: 16, n: 7, shade: 0.5 }); k.tsuno([[0.3, 0.4, 0.1], [0.45, 1.3, 0], [0.3, 2.2, 0.3]], 0.3, 0.01, '#3a2c30', { two: true, fushi: 0.1, seg: 8, shade: 0.5 });
  add(head, k); const kuki = []; [[-1.75, 1.0, 0.1, 1.5], [1.7, 1.15, 0, 1.7], [-0.85, 1.6, -0.2, 1.75], [0.95, 1.75, -0.2, 1.5]].forEach(([x, y, z, l], i) => { const g = G(x, y, z), q = new Kata(), d = Math.sign(x) * 0.5; body.add(g); q.tsuno([[0, 0, 0], [d * 0.7, l * 0.5, 0.15], [d * 0.6, l, 0.5]], 0.2, 0.12, N2, { seg: 6, n: 6 }); q.ball(0.34, '#efe2b4', { p: [d * 0.6, l + 0.1, 0.62], n: 12 }); q.ball(0.18, i % 2 ? '#ff3a4a' : '#9aff5a', { p: [d * 0.6, l + 0.1, 0.86], s: [1, 1, 0.7], m: 2, n: 9 }); q.ball(0.08, '#08030a', { p: [d * 0.6, l + 0.1, 1.0], s: [0.6, 1.5, 0.6], m: 0, n: 7 }); add(g, q); kuki.push(g); });
  // 下に たれる しんけい
  const tail = G(0, -1.5, -0.3); body.add(tail); k = new Kata(); for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.48, l = 2.6 + ((i * 7) % 4) * 0.5, w = (i % 2 ? 0.5 : -0.5); k.tsuno([[x, 0.3, 0], [x * 1.2 + w * 0.4, -l * 0.35, 0.25], [x * 1.3 - w * 0.4, -l * 0.7, -0.1], [x * 1.5 + w * 0.5, -l, 0.35]], 0.24, 0.02, i % 2 ? N2 : '#8a3a58', { seg: 8, n: 6, shade: 0.4 }); } add(tail, k);
  const o = { x: 1.75, y: -0.2, z: 0.15, up: 1.35, lo: 1.5, r: 0.3, c: '#5a3a4e', te: 0.92 }, [al, fl, hl] = honeUde(mat, body, -1, o), [ar, fr, hr] = honeUde(mat, body, 1, o);
  return { group, body, head, al, ar, fl, fr, hl, hr, hitomi, lu, ld, kuki, tail, wk: { o: hitomi, p: [0, 0, 1.7] }, eyes: { o: hitomi, p: [[-0.35, 0, 1.6], [0.35, 0, 1.6]] } };
}

// ================================================================ うら1面 ボス「やみの プルンだいおう」: どろから 起き上がる、やぎの どくろの 大あくま。むねの おくの 火が じゃくてん
function yagiAkuma(mat) {
  const group = G(), body = G(), M = '#2a1430', M2 = '#4a2148', E = '#ff5a1a', add = hari(mat), ikari = []; group.add(body); let k = new Kata();
  // どろの すそ(とけて たれる)
  k.nuno((u, v) => { const a = u * 6.283, r = 1.35 + 1.75 * Math.pow(v, 1.5) + 0.22 * v * Math.sin(a * 7) + 0.12 * v * Math.sin(a * 13); return [Math.sin(a) * r * 1.1, 2.6 - 2.75 * v - 0.55 * v * Math.max(0, Math.sin(a * 7)), Math.cos(a) * r * 0.9]; }, M, { ura: KURO, nu: 42, nv: 6, shade: 0.3 });
  for (let i = 0; i < 9; i++) { const a = -1.5 + i * 0.375, r = 2.15; k.tsuno([[Math.sin(a) * 1.6, 1.7, Math.cos(a) * 1.35], [Math.sin(a) * (r + 0.15), 0.8, Math.cos(a) * 1.95], [Math.sin(a) * r, 0.0, Math.cos(a) * 2.0]], 0.2, 0.09, i % 2 ? '#6ad04a' : M2, { m: 3, seg: 6, n: 6 }); }
  // どう と 火の しんぞう
  k.rokuro([[1.1, 1.9], [1.25, 2.4], [1.75, 3.2], [2.0, 3.85], [1.6, 4.4], [0.7, 4.75], [0, 4.8]], M, { s: [1.12, 1, 0.8], n: 20, shade: 0.45 }); k.ball(1.02, '#0a0408', { p: [0, 3.2, 0.72], s: [1.05, 1.15, 0.85], n: 16, shade: 1 });
  add(body, k); const hi = G(0, 3.25, 1.2); body.add(hi); k = new Kata(); k.ball(0.62, E, { s: [1, 1.12, 0.7], m: 2, n: 14 }); k.ball(0.36, '#ffe08a', { p: [0, 0, 0.24], s: [1, 1.15, 0.7], m: 2, n: 12 }); add(hi, k); k = new Kata();
  // あばら・せぼね・さこつ
  const abara = (s) => { const g = G(s * 1.5, 0, 0.2), q = new Kata(); body.add(g); for (let i = 0; i < 5; i++) { const y = 4.15 - i * 0.44, w = [1.45, 1.6, 1.55, 1.35, 1.05][i]; q.tsuno([[w * 0.98, y + 0.3, 0.1], [w * 1.12, y + 0.05, 0.95], [w * 0.62, y - 0.16, 1.62], [i < 3 ? 0.16 : 0.4, y - 0.1, 1.78]].map((v) => [s * v[0] - s * 1.5, v[1], v[2] - 0.2]), 0.2, 0.09, HONE, { seg: 8, n: 7, shade: 0.7 }); } add(g, q); return g; }, dl = abara(-1), dr = abara(1);
  k.tsuno([[0.2, 4.55, 1.35], [1.0, 4.75, 1.05], [2.0, 4.55, 0.3]], 0.19, 0.13, HONE, { two: true, seg: 6 }); for (let i = 0; i < 4; i++) k.box(0.42, 0.3, 0.36, HONE2, { p: [0, 2.05 - i * 0.36, 1.25 + i * 0.12], r: [0.12, 0, 0] });
  // かたの とげ
  k.ball(0.98, M2, { p: [2.1, 4.05, -0.1], s: [1.1, 0.85, 1], two: true, n: 12 }); for (const [x, y, z, l] of [[1.7, 4.7, -0.1, 1.5], [2.3, 4.65, 0.2, 1.9], [2.85, 4.25, 0.1, 1.4], [2.1, 4.6, -0.7, 1.6]]) k.tsuno([[x, y - 0.25, z], [x + 0.3 * l, y + 0.4 * l, z - 0.1], [x + 0.28 * l, y + l, z + 0.1]], 0.27, 0.01, HONE2, { two: true, seg: 6, n: 6, shade: 0.45 });
  add(body, k);
  // やぶれた つばさ
  const wing = (s) => { const w = tsubasa(mat, s, { L: 6.4, H: 5.4, c: '#5a1838', ura: '#24081c', hone: KURO, tsume: HONE, th: 0.24, yabure: 0.42 }); w.position.set(s * 0.9, 4.2, -1.1); body.add(w); return w; }, wl = wing(-1), wr = wing(1);
  // あたま: 長い やぎの どくろ。あごは べつに ひらく
  const head = G(0, 5.0, 0.55); head.scale.setScalar(1.18); body.add(head); k = new Kata();
  k.ball(0.98, HONE, { p: [0, 0.75, 0], s: [1.02, 0.92, 1.0], n: 18, shade: 0.55 }); k.bone([0, 0.6, 0.45], [0, -0.35, 1.72], 0.72, 0.4, HONE, { n: 12, shade: 0.6 }); k.ball(0.44, HONE2, { p: [0, -0.42, 1.72], s: [1.05, 0.7, 0.75], n: 12 });
  k.ball(0.42, '#0a0408', { p: [0.48, 0.72, 0.74], s: [1.05, 0.86, 0.6], r: [0, 0.35, 0.4], two: true, n: 12 }); k.ball(0.17, E, { p: [0.5, 0.7, 1.02], s: [1.2, 0.8, 0.7], m: 2, two: true, n: 10 }); k.ball(0.07, '#fff2b0', { p: [0.5, 0.71, 1.13], m: 2, two: true, n: 7 });
  k.ita([[-0.5, 0.05], [0.5, 0.3], [0.58, 0.08], [-0.3, -0.16]], 0.22, HONE2, { p: [0.52, 1.06, 0.76], r: [-0.2, 0.35, 0], b: 0.06 }); k.ita([[0.5, 0.05], [-0.5, 0.3], [-0.58, 0.08], [0.3, -0.16]], 0.22, HONE2, { p: [-0.52, 1.06, 0.76], r: [-0.2, -0.35, 0], b: 0.06 });
  k.tube(0.02, 0.13, 0.5, '#0a0408', { p: [0.17, -0.18, 1.92], r: [-0.75, 0, 0.2], two: true, n: 6 }); for (const [a, b] of [[[0.1, 1.3, 0.85], [0.32, 0.6, 1.12]], [[-0.55, 1.35, 0.55], [-0.2, 1.05, 0.92]]]) k.bone(a, b, 0.035, 0.02, '#3a2418', { n: 4 });
  for (let i = 0; i < 6; i++) { const u = i / 5; k.tsuno([[0.52 - u * 0.2, 0.02 - u * 0.5, 0.75 + u * 0.95], [0.54 - u * 0.2, -0.3 - u * 0.52, 0.8 + u * 0.98]], i > 3 ? 0.13 : 0.1, 0.005, HA, { two: true, seg: 3, n: 5 }); }
  k.gem(0.24, '#ff1a3a', { p: [0, 1.3, 0.86], s: [0.7, 1.5, 0.6] });      // ひたいの 第三の目
  k.tsuno([[0.55, 1.35, -0.1], [1.3, 2.2, -0.45], [2.5, 2.5, -0.4], [3.4, 1.85, 0.05], [3.5, 0.85, 0.6], [2.85, 0.3, 1.05]], 0.5, 0.01, '#4a3632', { two: true, fushi: 0.14, seg: 22, n: 7, shade: 0.5 }); k.tsuno([[0.8, 0.75, -0.1], [1.5, 0.75, 0], [1.95, 1.15, 0.2]], 0.24, 0.01, '#4a3632', { two: true, seg: 7, fushi: 0.1 });
  for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; k.tsuno([[Math.sin(a) * 0.7, 0.75 + Math.cos(a) * 0.65, -0.45], [Math.sin(a) * 1.25, 0.75 + Math.cos(a) * 1.4, -1.0], [Math.sin(a) * 1.4, 0.55 + Math.cos(a) * 1.7, -1.7]], 0.27, 0.01, M2, { seg: 5, n: 6 }); }
  add(head, k); k = new Kata(); for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.4, h = 2.2 - Math.abs(i - 2) * 0.4; k.tsuno([[x, 1.4, -0.1], [x * 1.4, 1.6 + h * 0.4, -0.2], [x * 1.2, 1.6 + h * 0.75, 0.05], [x * 1.8, 1.6 + h, -0.05]], 0.3, 0.01, i % 2 ? '#ff8a2a' : E, { m: 2, seg: 7, n: 6 }); } ikari.push(add(head, k));
  const ago = G(0, 0.05, 0.35); head.add(ago); k = new Kata(); k.bone([0.4, -0.05, 0], [0.24, -0.72, 1.2], 0.16, 0.13, HONE2, { n: 7 }); k.bone([-0.4, -0.05, 0], [-0.24, -0.72, 1.2], 0.16, 0.13, HONE2, { n: 7 }); k.ball(0.3, HONE2, { p: [0, -0.74, 1.24], s: [1.1, 0.6, 0.8], n: 10 }); for (let i = 0; i < 6; i++) { const u = i / 5; k.tsuno([[0.38 - u * 0.2, -0.12 - u * 0.52, 0.3 + u * 0.95], [0.4 - u * 0.2, 0.18 - u * 0.5, 0.36 + u * 0.98]], 0.09, 0.005, HA, { two: true, seg: 3, n: 5 }); } k.tsuno([[0, -0.8, 1.2], [0.05, -1.35, 1.25], [-0.05, -1.85, 1.05]], 0.24, 0.01, KURO, { seg: 6 }); add(ago, k);
  const o = { x: 2.35, y: 4.0, z: 0.1, up: 1.75, lo: 1.9, r: 0.42, c: M2, te: 1.15 }, [al, fl, hl] = honeUde(mat, body, -1, o), [ar, fr, hr] = honeUde(mat, body, 1, o);
  // 本気の 時だけ: むねから ふき出す ほのお
  k = new Kata(); for (let i = 0; i < 8; i++) { const a = i * 0.785; k.tsuno([[Math.cos(a) * 0.5, 3.25 + Math.sin(a) * 0.55, 1.35], [Math.cos(a) * 1.1, 3.25 + Math.sin(a) * 1.15, 1.95], [Math.cos(a + 0.35) * 1.6, 3.4 + Math.sin(a + 0.35) * 1.6, 1.75]], 0.2, 0.01, i % 2 ? '#ffb03a' : E, { m: 2, seg: 6, n: 5 }); } ikari.push(add(body, k)); for (const q of ikari) q.visible = false;
  return { group, body, head, ago, al, ar, fl, fr, hl, hr, wl, wr, ikari, dl, dr, hi, wk: { o: body, p: [0, 3.25, 1.9] }, eyes: { o: head, p: [[-0.5, 0.7, 1.05], [0.5, 0.7, 1.05]] } };
}
Object.assign(BOSSES, { noroiMedama: { build: noroiMedama }, yagiAkuma: { build: yagiAkuma } });
