// うら 2〜5面の ボスの形(2026-12-30)。本気で こわい あくま。血は 出さない・うでは 2本。きまりは bosskata.js の 頭と 同じ
import * as THREE from '../../vendor/three/build/three.module.js';
import { BOSSES } from '../bosses/base.js';
import { Kata } from './kata.js';
import { G, hari, tsubasa, me } from './katabuhin.js';
import { honeUde } from './bosskataura.js';
const HONE = '#e2d3ae', HONE2 = '#a8926a', KURO = '#1a0f1e', HA = '#fff0cc', YAMI = '#08040a';
// めだま(z 向き)。c = ひとみの色
const medama = (k, x, y, z, r, c, o = {}) => { k.ball(r, o.w || '#efe2b4', { p: [x, y, z], n: o.n || 12, shade: 0.75 }); k.ball(r * 0.58, c, { p: [x + (o.dx || 0) * r, y + (o.dy || 0) * r, z + r * 0.56], s: [1, 1, 0.7], m: 2, n: 10 }); k.ball(r * 0.27, YAMI, { p: [x + (o.dx || 0) * r * 1.2, y + (o.dy || 0) * r * 1.2, z + r * 0.9], s: [0.55, 1.6, 0.6], m: 0, n: 7 }); };
const kiba = (k, a, b, r, c = HA) => k.tsuno([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + 0.08], b], r, 0.005, c, { seg: 4, n: 6, shade: 0.75 });
const hibi = (k, pts, c, r = 0.07, o = {}) => k.tsuno(pts, r, r * 0.35, c, Object.assign({ m: 2, seg: 7, n: 4 }, o));      // 光る ひび
// どくろ(あご なし)。中心 [x,y,z]・大きさ s
const dokuro = (k, x, y, z, s, c, me2) => { k.ball(0.95 * s, c, { p: [x, y, z], s: [1, 0.95, 1.05], n: 14, shade: 0.55 }); k.box(1.05 * s, 0.6 * s, 0.7 * s, c, { p: [x, y - 0.75 * s, z + 0.45 * s], b: 0.12 * s, shade: 0.7 }); for (const q of [-1, 1]) { k.ball(0.3 * s, YAMI, { p: [x + q * 0.38 * s, y - 0.05 * s, z + 0.82 * s], s: [1.1, 1, 0.6], r: [0, 0, q * 0.35], n: 10 }); k.ball(0.11 * s, me2, { p: [x + q * 0.38 * s, y - 0.06 * s, z + 1.0 * s], m: 2, n: 8 }); } k.tube(0.02, 0.13 * s, 0.28 * s, YAMI, { p: [x, y - 0.42 * s, z + 0.96 * s], n: 3 }); };

// ================================================================ うら2面 中ボス「ひとくいの だいじゅ」: みきが たてに さけて 大口に なった 木
function hitokuiJu(mat) {
  const group = G(), body = G(), M = '#5e3e4c', M2 = '#82585c', E = '#8aff4a', add = hari(mat); group.add(body); let k = new Kata();
  k.rokuro([[2.9, 0], [2.2, 0.5], [1.85, 1.5], [1.95, 3.2], [2.1, 4.6], [1.7, 6.0], [1.2, 7.0], [0, 7.2]], M, { s: [1, 1, 0.82], n: 18, shade: 0.45 });
  for (let i = 0; i < 9; i++) { const a = -1.7 + i * 0.425, l = 3.4 + (i % 3) * 0.7; k.tsuno([[Math.sin(a) * 1.7, 1.2, Math.cos(a) * 1.3], [Math.sin(a) * 2.6, 0.5, Math.cos(a) * 2.0], [Math.sin(a) * l, -0.1, Math.cos(a) * 2.6], [Math.sin(a) * (l + 0.8), 0.5, Math.cos(a) * 2.9]], 0.42, 0.03, i % 2 ? M2 : M, { seg: 7, fushi: 0.1, shade: 0.5 }); }
  for (let i = 0; i < 10; i++) { const a = -1.4 + i * 0.31; if (Math.abs(a) < 0.45) continue; k.tsuno([[Math.sin(a) * 1.95, 0.7, Math.cos(a) * 1.6], [Math.sin(a + 0.1) * 2.05, 2.8, Math.cos(a) * 1.7], [Math.sin(a - 0.06) * 1.95, 5.2, Math.cos(a) * 1.55]], 0.17, 0.1, M2, { seg: 6, n: 5 }); }      // 木の すじ
  // 口(たての さけ目)の おく + 光る しん
  k.ball(1, YAMI, { p: [0, 3.15, 1.0], s: [1.35, 2.35, 0.75], n: 18, shade: 1 }); add(body, k); const hi = G(0, 3.0, 1.35); body.add(hi); k = new Kata(); k.ball(0.6, E, { s: [0.9, 1.3, 0.7], n: 14, m: 2 }); k.ball(0.32, '#f4ffd0', { p: [0, 0, 0.28], s: [0.9, 1.4, 0.6], m: 2, n: 10 }); add(hi, k);
  const saki = (s) => { const g = G(s * 1.35, 3.1, 0.95), q = new Kata(); body.add(g); q.tsuno([[0, 2.35, -0.1], [0.28 * s, 1.2, 0.35], [0.36 * s, 0, 0.5], [0.28 * s, -1.2, 0.4], [0, -2.3, 0]], 0.42, 0.34, M2, { seg: 8, n: 7 }); for (let i = 0; i < 8; i++) { const u = (i - 3.5) / 3.5, y = u * 2.0, l = 1.0 + 0.45 * ((i * 5) % 3) / 2 - 0.4 * u * u; kiba(q, [0.12 * s, y, 0.5 - 0.3 * u * u], [-s * l, y - 0.22, 0.75 - 0.3 * u * u], 0.2); } add(g, q); return g; }, dl = saki(-1), dr = saki(1);
  // あたま: いくつもの 目 と 角のような 枝
  const head = G(0, 5.9, 0); body.add(head); k = new Kata(); k.ball(1.75, M, { p: [0, 0.3, 0.1], s: [1.1, 0.85, 0.9], n: 16, shade: 0.5 });
  for (const [x, y, z, r, c] of [[-0.75, 0.35, 1.15, 0.58, '#ffb01a'], [0.7, 0.15, 1.25, 0.42, '#ff4a3a'], [0.45, 1.0, 1.05, 0.32, '#ffb01a'], [-0.2, 1.3, 0.95, 0.24, '#ff4a3a'], [1.4, 0.65, 0.7, 0.28, '#ffb01a'], [-1.55, 0.95, 0.6, 0.26, '#ff4a3a']]) medama(k, x, y, z, r, c, { dy: -0.15 });
  k.ita([[-0.75, 0.0], [0.7, 0.42], [0.8, 0.1], [-0.55, -0.3]], 0.35, M2, { p: [0.75, 0.68, 1.45], r: [0, 0.3, 0] }); k.ita([[0.75, 0.05], [-0.8, 0.5], [-0.85, 0.12], [0.6, -0.25]], 0.35, M2, { p: [-0.8, 1.02, 1.5], r: [0, -0.3, 0] });
  for (const s of [-1, 1]) { k.tsuno([[s * 0.9, 1.1, 0], [s * 2.0, 2.2, -0.2], [s * 2.5, 3.5, 0], [s * 3.6, 4.4, 0.2]], 0.5, 0.05, M, { seg: 8, fushi: 0.12 }); for (const [a, b, c] of [[[1.7, 1.9, -0.1], [3.0, 2.2, 0.1], [4.2, 1.8, 0.4]], [[2.3, 2.9, 0], [1.7, 4.0, 0.1], [1.9, 5.0, 0.3]], [[2.9, 3.7, 0.1], [4.0, 3.5, 0.3], [4.7, 3.9, 0.6]], [[0.6, 1.4, -0.2], [0.5, 2.9, -0.2], [0.9, 4.0, 0]]]) k.tsuno([a, b, c].map((v) => [s * v[0], v[1], v[2]]), 0.24, 0.02, M2, { seg: 6, n: 5 }); }
  add(head, k); const tsuru = []; for (const [x, y, l] of [[-3.9, 1.8, 2.4], [-2.6, 3.0, 1.8], [2.7, 2.7, 2.0], [4.0, 1.9, 2.6]]) { const g = G(x, y, 0.3), q = new Kata(); head.add(g); q.tsuno([[0, 0, 0], [0.12, -l * 0.5, 0.1], [0, -l, 0]], 0.05, 0.04, '#6a8a3a', { n: 4 }); medama(q, 0, -l - 0.2, 0, 0.3, E, { n: 9 }); add(g, q); tsuru.push(g); }
  const o = { x: 1.9, y: 4.6, z: 0.2, up: 2.0, lo: 2.0, r: 0.44, c: M2, tsume: HONE2, te: 1.25 }, [al, fl, hl] = honeUde(mat, body, -1, o), [ar, fr, hr] = honeUde(mat, body, 1, o);
  return { group, body, head, al, ar, fl, fr, hl, hr, dl, dr, hi, tsuru, wk: { o: hi, p: [0, 0, 0.6] }, eyes: { o: head, p: [[-0.75, 0.35, 1.8], [0.7, 0.15, 1.75]] } };
}

// ================================================================ うら2面 ボス「よるの だいこうもり」: かおの はんぶんが 口。くびの まわりの 目が ぐるりと にらむ
function yoruKomori(mat) {
  const group = G(), body = G(), M = '#3a2450', M2 = '#5c3a70', E = '#ff3a5a', add = hari(mat), ikari = []; group.add(body); let k = new Kata();
  // やせた どう・あばら・むねの 光
  k.ball(1.25, M, { p: [0, -1.5, -0.5], s: [1.05, 1.45, 0.85], n: 16, shade: 0.4 }); for (let i = 0; i < 4; i++) k.tsuno([[0.12, -1.0 - i * 0.42, 0.62], [0.75, -0.85 - i * 0.42, 0.45], [1.25 - i * 0.12, -0.7 - i * 0.42, -0.2]], 0.1, 0.06, HONE, { two: true, seg: 6, n: 5 });
  // えりまき: とげの 毛 + ずらりと ならぶ 目
  for (let i = 0; i < 20; i++) { const a = i * 0.3142, l = 1.3 + (i % 3) * 0.35; k.tsuno([[Math.sin(a) * 1.5, Math.cos(a) * 1.35, -0.5], [Math.sin(a) * (1.5 + l * 0.6), Math.cos(a) * (1.35 + l * 0.6), -0.3], [Math.sin(a) * (1.5 + l), Math.cos(a) * (1.35 + l) - 0.2, -0.8]], 0.42, 0.01, i % 2 ? M2 : M, { seg: 5, n: 5, shade: 0.5 }); }
  for (let i = 0; i < 11; i++) { const a = 0.5 + i * 0.528 + (i > 5 ? 0 : 0), r = 0.24 + 0.1 * ((i * 7) % 3) / 2; medama(k, Math.sin(a) * 2.0, Math.cos(a) * 1.85, 0.0, r, i % 2 ? '#ffc02a' : '#8aff5a', { n: 9 }); } add(body, k);
  const wing = (s) => { const w = tsubasa(mat, s, { L: 7.4, H: 6.6, c: '#6a2a5a', ura: '#2c0e30', hone: KURO, tsume: HONE, th: 0.28, yabure: 0.55 }); w.position.set(s * 0.9, -0.5, -0.9); body.add(w); return w; }, wl = wing(-1), wr = wing(1);
  // あたま
  const head = G(0, 0.2, 0.3); body.add(head); k = new Kata(); k.ball(1.5, M2, { p: [0, 0.55, 0], s: [1.08, 0.95, 0.95], n: 20, shade: 0.5 });
  for (const s of [-1, 1]) { k.nuno((u, v) => { const x = (u - 0.5) * 1.5 * (1 - v * 0.94), y = v * 3.1; return [s * (0.85 + x * 0.8 + v * 1.15), 1.3 + y - Math.abs(u - 0.5) * 0.5 * (1 - v), 0.05 + 0.5 * Math.pow(Math.abs(u - 0.5) * 2, 2) * (1 - v) + (u > 0.7 && v > 0.35 && v < 0.55 ? -0.3 : 0)]; }, '#a04a7a', { ura: M, nu: 6, nv: 6 }); k.tsuno([[s * 1.45, 1.1, 0.1], [s * 2.0, 2.6, 0.25], [s * 2.0, 4.4, 0.05]], 0.17, 0.02, M, { seg: 6, n: 5 }); }
  me(k, [0.66, 0.9, 1.25], 1.05, E, 0.38, YAMI); me(k, [0.42, 1.42, 1.12], 0.5, '#ffb02a', 0.3, YAMI);
  k.ita([[-0.5, -0.25], [-0.3, 0.55], [0, 0.95], [0.3, 0.55], [0.5, -0.25], [0, 0.0]], 0.25, M, { p: [0, 0.35, 1.45], r: [-0.25, 0, 0] }); k.ball(0.13, YAMI, { p: [0.17, 0.28, 1.62], two: true, n: 7 });      // 葉っぱの 鼻
  k.ball(1.12, YAMI, { p: [0, -0.55, 0.42], s: [1.15, 0.85, 0.85], n: 16, shade: 1 }); for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, x = u * 1.2, z = 1.42 - u * u * 0.75, L = Math.abs(i - 4) === 2 ? 1.25 : 0.5 + 0.12 * (i % 2); kiba(k, [x, -0.02 + 0.12 * u * u, z], [x * 0.96, -0.02 - L, z + 0.05], L > 1 ? 0.2 : 0.14); } add(head, k);
  const ago = G(0, -0.55, 0.1); head.add(ago); k = new Kata(); k.dome(1.28, M2, { p: [0, 0, 0.25], r: [Math.PI, 0, 0], s: [1.06, 0.8, 0.95], n: 18, cut: 0.5 }); k.ball(1.0, '#8a2a4a', { p: [0, 0.02, 0.4], s: [1.05, 0.16, 0.85], n: 12 }); k.tsuno([[0, 0.0, 0.5], [0.12, 0.2, 1.4], [-0.1, -0.35, 2.0], [0.15, -1.1, 2.0]], 0.32, 0.05, '#d0406a', { seg: 7, n: 6 }); for (let i = 0; i < 8; i++) { const u = (i - 3.5) / 3.5, x = u * 1.15, z = 1.3 - u * u * 0.7, L = i === 1 || i === 6 ? 0.95 : 0.45; kiba(k, [x, -0.05, z], [x * 0.98, L, z + 0.06], 0.14); } add(ago, k);
  const hi = G(0, -1.7, 0.35); body.add(hi); k = new Kata(); k.gem(0.5, '#ff5aa0', { s: [0.85, 1.3, 0.7] }); k.ball(0.24, '#ffe0f0', { p: [0, 0, 0.3], m: 2, n: 8 }); add(hi, k);
  const leg = (s) => { const g = G(s * 0.65, -2.9, -0.2), q = new Kata(); body.add(g); q.bone([0, 0, 0], [s * 0.2, -1.3, 0.1], 0.32, 0.16, M, { n: 7 }); for (let i = 0; i < 3; i++) { const u = (i - 1) * 0.35; q.tsuno([[s * 0.2 + u * 0.4, -1.3, 0.1], [s * 0.2 + u, -1.9, 0.6], [s * 0.2 + u * 1.2, -2.6, 0.35]], 0.17, 0.005, HONE, { seg: 6, n: 5 }); } add(g, q); return g; }, ll = leg(-1), lr = leg(1);
  k = new Kata(); for (let i = 0; i < 12; i++) { const a = -1.9 + i * 0.345; k.tsuno([[Math.sin(a) * 1.7, Math.cos(a) * 1.6, -0.5], [Math.sin(a) * 3.0, Math.cos(a) * 2.8, -0.4], [Math.sin(a + 0.15) * 4.0, Math.cos(a + 0.15) * 3.7, -0.9]], 0.24, 0.01, i % 2 ? '#ff5a8a' : '#b04aff', { m: 2, seg: 6, n: 5 }); } ikari.push(add(body, k)); for (const q of ikari) q.visible = false;
  return { group, body, head, ago, wl, wr, ll, lr, hi, ikari, wk: { o: hi, p: [0, 0, 0.6] }, eyes: { o: head, p: [[-0.66, 0.95, 1.4], [0.66, 0.95, 1.4]] } };
}

// ================================================================ うら3面 中ボス「ほねの おおむかで」: かま首を もたげた せぼね。ふしごとに あばらの あしが うごめく
function honeMukade(mat) {
  const group = G(), body = G(), E = '#5affb0', add = hari(mat), fushi = []; group.add(body); let k = new Kata();
  const michi = new THREE.CatmullRomCurve3([[-4.4, 8.6, -3.0], [-5.3, 5.4, -2.6], [-4.2, 2.0, -1.8], [-1.0, 0.7, -0.9], [2.4, 1.3, -0.9], [2.7, 4.2, -1.1], [0.6, 6.3, -0.3]].map((v) => new THREE.Vector3(...v)));      // しっぽを 高く あげた S
  for (let i = 0; i < 13; i++) { const u = i / 12, v = michi.getPointAt(u), d = michi.getTangentAt(u), g = G(v.x, v.y, v.z), q = new Kata(), w = 0.62 + 0.75 * Math.sin(0.25 + u * 2.5); g.userData = { p: v.clone(), a: Math.atan2(-d.x, d.y) }; body.add(g); q.ball(0.62 * w, i % 2 ? HONE : HONE2, { s: [1.05, 0.62, 0.9], n: 11, shade: 0.55 }); q.tsuno([[0, 0.1, -0.4], [0, 0.5, -1.0], [0, 1.1, -1.3]], 0.2, 0.01, HONE2, { seg: 4, n: 5 }); q.ball(0.18, E, { p: [0, 0, 0.5 * w], m: 2, n: 7 });
    for (const s of [-1, 1]) q.tsuno([[s * 0.4 * w, 0.05, 0.1], [s * 1.5 * w, 0.45, 0.3], [s * 2.3 * w, -0.1, 0.8], [s * 2.5 * w, -1.05, 1.15]], 0.19, 0.01, HONE, { seg: 8, n: 6, shade: 0.6 }); add(g, q); fushi.push(g); }
  // どくろの あたま と 大あご
  const head = G(0, 7.0, 0.5); head.scale.setScalar(1.45); body.add(head); k = new Kata(); dokuro(k, 0, 0.35, 0, 1.15, HONE, E); medama(k, 0, 1.08, 0.82, 0.27, E, { n: 10 });
  for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; kiba(k, [u * 0.52, -0.78, 1.0 - u * u * 0.2], [u * 0.52, -1.18 - (i % 2) * 0.14, 1.05 - u * u * 0.2], 0.09); }
  for (const s of [-1, 1]) { k.tsuno([[s * 0.5, 1.2, 0], [s * 1.0, 2.0, 0.2], [s * 2.0, 2.4, 0.9], [s * 2.8, 2.0, 1.5]], 0.13, 0.02, HONE2, { seg: 8, fushi: 0.4, n: 5 }); k.tsuno([[s * 0.8, 0.9, -0.3], [s * 1.5, 1.4, -0.6], [s * 1.7, 2.2, -0.8]], 0.28, 0.01, HONE2, { seg: 5 }); }
  hibi(k, [[0.25, 1.2, 0.85], [0.5, 0.95, 0.9], [0.45, 0.65, 1.05]], '#3a2418', 0.035, { m: 0 }); add(head, k);
  const kama = (s) => { const g = G(s * 0.75, -0.45, 0.6), q = new Kata(); head.add(g); q.tsuno([[0, 0, 0], [s * 0.95, -0.35, 0.5], [s * 1.0, -1.1, 1.1], [s * 0.2, -1.6, 1.5]], 0.32, 0.01, '#6a3a4a', { seg: 8, shade: 0.6 }); for (const [x, y, z] of [[0.75, -0.75, 0.8], [0.6, -1.15, 1.15]]) kiba(q, [s * x, y, z], [s * (x - 0.5), y - 0.1, z + 0.1], 0.1); add(g, q); return g; }, jl = kama(-1), jr = kama(1);
  const o = { x: 1.0, y: 5.4, z: 0.1, up: 1.8, lo: 1.9, r: 0.3, c: HONE2, te: 1.15 }, [al, fl, hl] = honeUde(mat, body, -1, o), [ar, fr, hr] = honeUde(mat, body, 1, o);
  return { group, body, head, al, ar, fl, fr, hl, hr, fushi, jl, jr, wk: { o: head, p: [0, 1.08, 1.2] }, eyes: { o: head, p: [[-0.44, 0.3, 1.2], [0.44, 0.3, 1.2]] } };
}

// ================================================================ うら3面 ボス「いしの あくま」: うずくまる 大きな 石像。ひびの おくが みどりに もえる・むねの とびらが ひらく
function ishiAkuma(mat) {
  const group = G(), body = G(), M = '#8a82a6', M2 = '#5c5678', M3 = '#b0a8c8', E = '#6aff8a', add = hari(mat), ikari = []; group.add(body); let k = new Kata();
  // ひざを ついた 足 と どう(角ばった 石)
  for (const s of [-1, 1]) { k.box(1.7, 1.5, 2.6, M2, { p: [s * 1.9, 0.9, 0.7], r: [0.1, s * 0.35, 0], b: 0.3 }); k.box(1.3, 1.9, 1.3, M, { p: [s * 2.35, 1.2, 1.7], r: [-0.2, s * 0.3, s * 0.12], b: 0.28 }); for (let i = 0; i < 3; i++) k.tsuno([[s * 2.4 + (i - 1) * 0.45, 0.4, 2.2], [s * 2.5 + (i - 1) * 0.55, 0.35, 2.9], [s * 2.5 + (i - 1) * 0.6, 0.0, 3.3]], 0.24, 0.02, HONE2, { seg: 4, n: 5 }); }
  k.box(3.6, 2.0, 2.3, M2, { p: [0, 1.9, 0], b: 0.4 }); k.box(4.8, 2.6, 2.5, M, { p: [0, 3.8, -0.1], r: [0.1, 0, 0], b: 0.5, shade: 0.5 }); k.box(2.3, 2.5, 0.5, YAMI, { p: [0, 3.4, 1.12], b: 0.1, shade: 1 });
  for (const s of [-1, 1]) { k.box(2.0, 1.8, 2.1, M3, { p: [s * 2.75, 4.7, -0.1], r: [0, 0, -s * 0.25], b: 0.45, shade: 0.5 }); for (const [x, y, l] of [[2.4, 5.4, 1.3], [3.2, 5.2, 1.7], [3.7, 4.6, 1.2]]) k.tube(0.02, 0.34, l, M2, { p: [s * (x + 0.2 * l), y + 0.35 * l, -0.2], r: [0, 0, -s * 0.5], n: 5 }); }
  hibi(k, [[-1.7, 4.8, 1.22], [-1.45, 4.2, 1.35], [-1.9, 3.6, 1.3], [-1.6, 2.9, 1.2]], E); hibi(k, [[1.6, 4.9, 1.2], [1.95, 4.3, 1.33], [1.5, 3.7, 1.36], [1.8, 3.0, 1.2]], E); hibi(k, [[-1.2, 2.5, 1.2], [-0.6, 2.0, 1.24], [0.2, 2.2, 1.24], [0.9, 1.7, 1.2]], E); hibi(k, [[2.4, 5.2, 1.0], [2.8, 4.7, 1.06], [2.5, 4.2, 1.0]], E, 0.06, { two: true }); hibi(k, [[2.2, 1.9, 2.38], [2.5, 1.4, 2.5], [2.2, 0.8, 2.5]], E, 0.06, { two: true }); add(body, k);
  const hi = G(0, 3.45, 1.35); body.add(hi); k = new Kata(); k.gem(0.72, E, { s: [0.9, 1.25, 0.7] }); k.ball(0.34, '#f0ffe0', { p: [0, 0, 0.35], m: 2, n: 9 }); add(hi, k);
  const to = (s) => { const g = G(s * 1.2, 3.45, 1.5), q = new Kata(); body.add(g); q.box(1.18, 2.5, 0.42, M3, { p: [-s * 0.6, 0, 0], b: 0.12, shade: 0.55 }); for (let i = 0; i < 5; i++) kiba(q, [-s * 1.12, 1.0 - i * 0.5, 0.16], [-s * 1.45, 0.92 - i * 0.5, 0.22], 0.14, HONE); medama(q, -s * 0.6, 0.45, 0.22, 0.3, '#ff4a3a', { n: 10 }); hibi(q, [[-s * 0.2, -0.2, 0.24], [-s * 0.6, -0.5, 0.26], [-s * 0.45, -1.0, 0.24]], E, 0.05); add(g, q); return g; }, dl = to(-1), dr = to(1);
  // 石の つばさ(おれている)
  k = new Kata(); for (const s of [-1, 1]) { k.tsuno([[s * 1.8, 4.6, -1.0], [s * 3.6, 6.6, -1.6], [s * 4.2, 8.4, -1.6]], 0.42, 0.22, M2, { seg: 6 }); [[[4.2, 8.4], [6.8, 6.9], [4.0, 6.6]], [[4.0, 7.2], [6.6, 4.9], [3.4, 5.6]], [[3.5, 6.2], [5.2, 3.9], [2.6, 5.0]]].forEach((p, i) => k.ita(s > 0 ? p : p.map((q) => [-q[0], q[1]]).reverse(), 0.26, i % 2 ? M : M2, { p: [0, 0, -1.5 + i * 0.12], b: 0.08 })); } add(body, k);
  // うつむいた あたま
  const head = G(0, 5.2, 0.9); head.scale.setScalar(1.25); body.add(head); k = new Kata(); k.box(1.9, 1.5, 1.5, M3, { p: [0, 0.4, 0], b: 0.42, shade: 0.5 }); k.box(1.25, 0.8, 0.95, M, { p: [0, -0.1, 0.75], b: 0.25 }); k.box(2.0, 0.42, 0.55, M2, { p: [0, 0.75, 0.72], r: [0.25, 0, 0], b: 0.14 });
  me(k, [0.48, 0.42, 0.86], 0.95, E, 0.2); for (const s of [-1, 1]) { k.tsuno([[s * 0.75, 0.9, 0], [s * 1.6, 1.4, -0.1], [s * 2.0, 2.3, 0.2], [s * 1.7, 3.1, 0.7]], 0.42, 0.02, M2, { seg: 8, fushi: 0.16, n: 6 }); k.ita([[0, 0], [s * 0.9, 0.35], [s * 0.25, -0.5]], 0.14, M, { p: [s * 0.9, 0.35, -0.1] }); kiba(k, [s * 0.42, -0.45, 1.12], [s * 0.5, 0.35, 1.32], 0.15, HONE); }
  hibi(k, [[0.1, 1.15, 0.6], [-0.2, 0.9, 0.9], [0.0, 0.6, 1.02]], E, 0.06); add(head, k); const ago = G(0, -0.35, 0.35); head.add(ago); k = new Kata(); k.box(1.2, 0.42, 1.05, M2, { p: [0, -0.2, 0.45], b: 0.15 }); for (let i = 0; i < 5; i++) kiba(k, [(i - 2) * 0.24, -0.05, 0.95], [(i - 2) * 0.24, 0.28, 0.98], 0.1, HONE); add(ago, k);
  k = new Kata(); for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.75, h = 2.6 - Math.abs(i - 4) * 0.35; k.tsuno([[x, 4.9, -1.0], [x * 1.15, 5.1 + h * 0.5, -1.2], [x * 1.05, 5.1 + h, -0.9]], 0.36, 0.01, i % 2 ? '#c8ff6a' : E, { m: 2, seg: 5, n: 5 }); } ikari.push(add(body, k)); for (const q of ikari) q.visible = false;
  const o = { x: 3.1, y: 4.4, z: 0.3, up: 1.9, lo: 1.7, r: 0.66, c: M, tsume: HONE2, te: 1.45 }, [al, fl, hl] = honeUde(mat, body, -1, o), [ar, fr, hr] = honeUde(mat, body, 1, o);
  return { group, body, head, ago, al, ar, fl, fr, hl, hr, dl, dr, hi, ikari, wk: { o: hi, p: [0, 0, 0.7] }, eyes: { o: head, p: [[-0.48, 0.42, 1.05], [0.48, 0.42, 1.05]] } };
}

// ================================================================ うら4面 中ボス「ひらく かんおけ」: 上下に われる ふたが 口。中の やみから 目が のぞく
function hirakuKanoke(mat) {
  const group = G(), body = G(), M = '#5a3650', M2 = '#3a2038', KIN = '#c89a4a', add = hari(mat); group.add(body); let k = new Kata();
  const kata = [[-1.25, -3.6], [1.25, -3.6], [2.25, 1.5], [1.35, 3.6], [-1.35, 3.6], [-2.25, 1.5]], W = (y) => (y > 1.5 ? 2.25 - (y - 1.5) * 0.43 : 1.25 + (y + 3.6) * 0.196);      // 六角の ひつぎ
  k.ita(kata, 1.5, M2, { p: [0, 0, -0.7], b: 0.16, shade: 0.5 }); k.ita(kata.map((q) => [q[0] * 0.86, q[1] * 0.92]), 0.1, YAMI, { p: [0, 0, 0.2], b: 0, shade: 1 });
  // 中の 目(大きな 1つ と まわりに たくさん)
  for (const [x, y, r, c] of [[-1.1, 1.7, 0.3, '#ffc02a'], [1.05, 1.9, 0.24, '#ff4a3a'], [0.4, 2.5, 0.2, '#ffc02a'], [-0.5, 2.6, 0.26, '#ff4a3a'], [-0.9, -1.4, 0.26, '#ff4a3a'], [0.85, -1.6, 0.3, '#ffc02a'], [0.1, -2.3, 0.2, '#ff4a3a'], [1.4, 0.6, 0.2, '#ffc02a'], [-1.35, 0.2, 0.2, '#ff4a3a']]) medama(k, x, y, 0.25, r, c, { n: 9, dx: -x * 0.1 }); add(body, k);
  const hitomi = G(0, 0.25, 0.35); body.add(hitomi); k = new Kata(); medama(k, 0, 0, 0, 0.92, '#c04aff', { n: 18 }); add(hitomi, k);
  // ふた: 上・下。われ目に きば、上には 顔の ほりもの
  const futa = (s) => { const g = G(0, s > 0 ? 3.6 : -3.6, 0.25), q = new Kata(), y0 = s > 0 ? -3.35 : 3.85; body.add(g); q.ita(s > 0 ? [[-W(0.25), y0], [W(0.25), y0], [2.25, -2.1], [1.35, 0], [-1.35, 0], [-2.25, -2.1]] : [[-1.25, 0], [1.25, 0], [W(0.25), y0], [-W(0.25), y0]], 0.42, M, { p: [0, 0, 0.3], b: 0.12, shade: 0.55 });
    for (let i = 0; i < 7; i++) { const u = (i - 3) / 3.2, x = u * W(0.25), l = 0.75 + 0.5 * ((i * 5 + (s > 0 ? 0 : 2)) % 3) / 2; kiba(q, [x + (s > 0 ? 0 : 0.3), y0, 0.45], [x + (s > 0 ? 0 : 0.3), y0 - s * l, 0.6], 0.24); }
    if (s > 0) { me(q, [0.85, -1.75, 0.56], 1.35, '#ff5a3a', 0.05, YAMI); q.tube(0.02, 0.24, 0.6, YAMI, { p: [0, -2.35, 0.56], n: 3 }); q.box(0.22, 1.3, 0.16, KIN, { p: [0, -0.85, 0.6] }); q.box(0.85, 0.22, 0.16, KIN, { p: [0, -0.65, 0.6], r: [0, 0, 0.12] }); } else for (const y of [0.7, 1.7]) q.box(2.4 + y * 0.35, 0.2, 0.16, KIN, { p: [0, y, 0.58], b: 0.05 });
    for (const x of [-1, 1]) q.ball(0.13, KIN, { p: [x * (s > 0 ? 1.15 : 1.05), s > 0 ? -0.35 : 0.3, 0.6], m: 1, n: 7 }); add(g, q); return g; }, lu = futa(1), ld = futa(-1);
  // あたま: かんの 上の どくろ と ろうそくの 火
  const head = G(0, 4.1, -0.2); body.add(head); k = new Kata(); dokuro(k, 0, 0.6, 0.1, 0.85, HONE, '#c04aff'); for (const x of [-1.15, 1.15]) { k.tube(0.16, 0.2, 0.7, '#d8c8a0', { p: [x, 0.1, 0] }); k.tsuno([[x, 0.45, 0], [x + 0.08, 0.8, 0], [x, 1.25, 0]], 0.17, 0.01, '#8a5aff', { m: 2, seg: 5, n: 6 }); } for (const s of [-1, 1]) k.tsuno([[s * 0.5, 1.2, 0], [s * 1.2, 1.9, -0.1], [s * 1.2, 2.7, 0.2]], 0.24, 0.01, HONE2, { seg: 6, fushi: 0.14 }); add(head, k);
  // くさり と 下から もれる やみ
  const tail = G(0, -3.5, -0.4); body.add(tail); k = new Kata(); for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.5, l = 1.8 + ((i * 3) % 4) * 0.4; k.tsuno([[x, 0.2, 0], [x * 1.3, -l * 0.5, 0.2], [x * 1.1, -l, -0.1]], 0.3, 0.01, i % 2 ? '#7a4aa0' : M2, { seg: 6, n: 5 }); } for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.ring(0.2, 0.06, KIN, { p: [s * 1.5, 0.2 - i * 0.34, 0.6], r: [0, i % 2 ? 1.57 : 0, 0], m: 1, n: 9 }); add(tail, k);
  const o = { x: 2.05, y: 1.1, z: 0, up: 1.7, lo: 1.8, r: 0.3, c: HONE2, te: 1.15 }, [al, fl, hl] = honeUde(mat, body, -1, o), [ar, fr, hr] = honeUde(mat, body, 1, o);
  return { group, body, head, al, ar, fl, fr, hl, hr, hitomi, lu, ld, tail, wk: { o: hitomi, p: [0, 0, 1.0] }, eyes: { o: head, p: [[-0.32, 0.56, 0.95], [0.32, 0.56, 0.95]] } };
}

// ================================================================ うら4面 ボス「なげきの はなよめ」: やぶれた ベールの ほそながい はなよめ。本気に なると 口が むねまで さける
function nagekiHanayome(mat) {
  const group = G(), body = G(), S1 = '#c8c0d8', S2 = '#8a80a8', HADA = '#cabfce', E = '#ff3a6a', add = hari(mat), ikari = []; group.add(body); let k = new Kata();
  // ドレス: ほそい こし → 大きく ひろがり、すそは ぼろぼろ
  k.nuno((u, v) => { const a = u * 6.283, w = Math.max(0, Math.sin(a * 9)), r = 0.62 + 2.7 * Math.pow(v, 1.35) + 0.2 * v * Math.sin(a * 11); return [Math.sin(a) * r * 1.05, 3.9 - 4.0 * v + 0.95 * w * Math.pow(v, 6), Math.cos(a) * r * 0.85]; }, S1, { ura: '#3a3050', nu: 54, nv: 8, shade: 0.35 });
  for (let i = 0; i < 9; i++) { const a = -1.5 + i * 0.375; k.tsuno([[Math.sin(a) * 0.65, 3.7, Math.cos(a) * 0.6], [Math.sin(a) * 1.5, 2.2, Math.cos(a) * 1.25], [Math.sin(a) * 2.9, 0.5, Math.cos(a) * 2.4]], 0.05, 0.12, S2, { seg: 6, n: 4 }); }
  k.rokuro([[0.6, 3.8], [0.55, 4.2], [0.85, 5.0], [0.95, 5.6], [0.6, 6.0], [0.25, 6.4], [0, 6.4]], S2, { s: [1.1, 1, 0.75], n: 16 }); for (let i = 0; i < 4; i++) k.tsuno([[0.1, 5.4 - i * 0.32, 0.72], [0.6, 5.5 - i * 0.32, 0.55], [0.9 - i * 0.06, 5.6 - i * 0.32, 0.1]], 0.07, 0.04, HONE, { two: true, seg: 5, n: 5 }); add(body, k);
  // かれた 花たば の 中の 光(じゃくてん)
  const hi = G(0, 4.3, 1.15); body.add(hi); k = new Kata(); for (let i = 0; i < 9; i++) { const a = i * 0.698, r = 0.75; k.ball(0.33, i % 2 ? '#4a1a38' : '#6a2a4a', { p: [Math.cos(a) * r, Math.sin(a) * r, -0.1], n: 8 }); k.ring(0.18, 0.07, '#a04a70', { p: [Math.cos(a) * r, Math.sin(a) * r, 0.18], n: 8 }); k.tsuno([[Math.cos(a) * 0.9, Math.sin(a) * 0.9, -0.1], [Math.cos(a) * 1.35, Math.sin(a) * 1.35 - 0.1, 0.1], [Math.cos(a) * 1.5, Math.sin(a) * 1.5 - 0.45, 0]], 0.1, 0.01, '#4a5a3a', { seg: 4, n: 4 }); } add(hi, k); const tama = G(); hi.add(tama); k = new Kata(); k.ball(0.48, E, { m: 2, n: 14 }); k.ball(0.26, '#ffe0ea', { p: [0, 0, 0.26], m: 2, n: 9 }); add(tama, k);
  // あたま: うつろな 目・なみだの あと・かみ
  const head = G(0, 7.0, 0.35); head.scale.setScalar(1.3); body.add(head); k = new Kata(); k.ball(0.88, HADA, { p: [0, 0.25, 0], s: [0.88, 1.12, 0.92], n: 18, shade: 0.6 }); for (const s of [-1, 1]) { k.ball(0.27, YAMI, { p: [s * 0.32, 0.25, 0.68], s: [0.95, 1.3, 0.55], n: 12, shade: 1 }); k.ball(0.075, E, { p: [s * 0.32, 0.2, 0.84], m: 2, n: 7 }); k.tsuno([[s * 0.32, 0.0, 0.79], [s * 0.36, -0.35, 0.74], [s * 0.33, -0.75, 0.55]], 0.08, 0.02, YAMI, { seg: 5, n: 4 }); }
  for (let i = 0; i < 12; i++) { const a = -1.75 + i * 0.318; if (Math.abs(a) < 0.9) continue; const l = 3.0 + (i % 3) * 0.6; k.tsuno([[Math.sin(a) * 0.62, 0.95, Math.cos(a) * 0.55], [Math.sin(a) * 1.0, 0.0, Math.cos(a) * 0.6], [Math.sin(a) * 1.05, -l * 0.55, 0.25], [Math.sin(a) * 1.35, -l, 0.45]], 0.24, 0.02, '#20142c', { seg: 7, n: 5 }); }
  for (let i = 0; i < 9; i++) { const a = -1.4 + i * 0.35, h = 0.55 + (i % 2) * 0.5; k.tsuno([[Math.sin(a) * 0.72, 0.95, Math.cos(a) * 0.62], [Math.sin(a) * 0.95, 1.15 + h * 0.5, Math.cos(a) * 0.75], [Math.sin(a) * 1.05, 1.1 + h, Math.cos(a) * 0.65]], 0.12, 0.01, HONE, { seg: 4, n: 5 }); if (i % 2) k.ball(0.17, '#7a2a4a', { p: [Math.sin(a) * 0.78, 1.02, Math.cos(a) * 0.75], n: 8 }); } add(head, k);
  // ベール(うしろへ ながれる)
  const veil = G(0, 1.05, -0.1); head.add(veil); k = new Kata(); k.nuno((u, v) => { const a = (u - 0.5) * 4.0 + Math.PI, r = 0.7 + 1.9 * v + 0.16 * Math.sin(u * 40) * v, t = Math.max(0, Math.sin(u * 31)) * Math.pow(v, 5); return [Math.sin(a) * r, 0.35 * (1 - v) - 5.4 * v * v * 0.9 - 0.4 * v + 1.3 * t, Math.cos(a) * r * 0.75 - 0.5 * v]; }, '#e8e4f4', { ura: '#a8a0c8', nu: 36, nv: 9, shade: 0.4 }); add(veil, k);
  // あご: ふだんは ぬった 口、本気で さける
  const nui = G(0, -0.42, 0.74); head.add(nui); k = new Kata(); k.bone([-0.27, 0, -0.03], [0.27, 0, -0.03], 0.045, 0.045, YAMI, { n: 5 }); for (let i = 0; i < 4; i++) k.bone([-0.2 + i * 0.13, 0.1, 0], [-0.17 + i * 0.13, -0.1, 0], 0.022, 0.022, '#3a2030', { n: 4 }); add(nui, k);
  const ago = G(0, -0.25, 0.25); head.add(ago); k = new Kata(); k.ball(0.62, YAMI, { p: [0, -0.7, 0.35], s: [0.95, 1.5, 0.6], n: 14, shade: 1 }); k.ball(0.3, E, { p: [0, -0.95, 0.5], s: [0.9, 1.6, 0.5], m: 2, n: 10 }); k.tsuno([[-0.62, 0.05, 0.3], [-0.62, -1.0, 0.5], [0, -1.75, 0.72], [0.62, -1.0, 0.5], [0.62, 0.05, 0.3]], 0.13, 0.13, HADA, { seg: 8, n: 6 }); for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 2.5; kiba(k, [u * 0.42, 0.05, 0.62], [u * 0.4, -0.42 - (i % 2) * 0.16, 0.74], 0.09); const v = u * 1.2; kiba(k, [Math.sin(v) * 0.58, -0.8 - Math.cos(v) * 0.75, 0.68], [Math.sin(v) * 0.42, -0.62 - Math.cos(v) * 0.4, 0.8], 0.09); } add(ago, k);
  k = new Kata(); for (let i = 0; i < 9; i++) { const a = -1.7 + i * 0.425; k.tsuno([[Math.sin(a) * 1.3, 5.6, -0.8], [Math.sin(a) * 2.7, 6.4 + Math.cos(a) * 1.3, -1.0], [Math.sin(a + 0.2) * 3.6, 6.8 + Math.cos(a) * 2.6, -0.7]], 0.26, 0.01, i % 2 ? '#c06aff' : E, { m: 2, seg: 6, n: 5 }); } ikari.push(add(body, k), ago); for (const q of ikari) q.visible = false;
  const o = { x: 1.0, y: 5.7, z: 0.1, up: 2.2, lo: 2.3, r: 0.2, c: HADA, tsume: '#3a2438', te: 1.3 }, [al, fl, hl] = honeUde(mat, body, -1, o), [ar, fr, hr] = honeUde(mat, body, 1, o);
  return { group, body, head, ago, nui, veil, al, ar, fl, fr, hl, hr, hi: tama, ikari, wk: { o: hi, p: [0, 0, 0.6] }, eyes: { o: head, p: [[-0.32, 0.2, 0.95], [0.32, 0.2, 0.95]] } };
}

// ================================================================ うら5面 中ボス「じごくの おおがま」: 口と 目の ある 大なべ。中で どくろが にえている
function jigokuGama(mat) {
  const group = G(), body = G(), M = '#3a3448', M2 = '#5a5068', E = '#ff6a1a', Y = '#ffd84a', add = hari(mat), nie = [], honoo = []; group.add(body); let k = new Kata();
  k.rokuro([[0, 0.5], [1.5, 0.6], [2.7, 1.4], [3.15, 2.6], [2.95, 3.7], [2.6, 4.3], [2.95, 4.6], [3.05, 4.9], [2.7, 5.0], [2.5, 4.7]], M, { s: [1, 1, 0.92], n: 26, shade: 0.4 }); k.ring(2.95, 0.24, M2, { p: [0, 4.8, 0], r: [1.57, 0, 0], s: [1, 0.92, 1], m: 1, n: 26 }); k.tube(2.5, 2.4, 0.2, '#7ae04a', { p: [0, 4.7, 0], s: [1, 1, 0.92], m: 2, n: 20 });
  for (const [x, z] of [[-1.9, 1.0], [1.9, 1.0], [0, -1.8]]) { k.tsuno([[x * 0.8, 1.2, z * 0.8], [x * 1.25, 0.4, z * 1.2], [x * 1.1, -0.5, z * 1.4]], 0.5, 0.2, M2, { seg: 5 }); }
  for (let i = 0; i < 14; i++) { const a = -1.5 + i * 0.23; k.ball(0.13, M2, { p: [Math.sin(a) * 2.86, 4.05, Math.cos(a) * 2.62], m: 1, n: 7 }); }
  // 口の おく(まっかな 火)
  k.ball(1, '#2a0808', { p: [0, 2.0, 1.92], s: [2.0, 0.95, 1.0], n: 20, shade: 1 }); add(body, k); const hi = G(0, 1.95, 2.55); body.add(hi); k = new Kata(); k.ball(0.75, E, { s: [1.6, 0.75, 0.6], m: 2, n: 14 }); k.ball(0.42, Y, { p: [0, -0.05, 0.22], s: [1.8, 0.75, 0.6], m: 2, n: 12 }); add(hi, k);
  const kuchi = (s) => { const g = G(0, 2.0, 1.2), q = new Kata(); body.add(g); q.tsuno([[-2.15, 0.15, 1.05], [-1.2, s * 0.85, 1.85], [0, s * 1.02, 2.0], [1.2, s * 0.85, 1.85], [2.15, 0.15, 1.05]], 0.26, 0.26, M2, { seg: 8, n: 7, m: 1 }); for (let i = 0; i < 8; i++) { const u = (i - 3.5) / 3.7, l = 0.72 + 0.4 * ((i * 5 + (s > 0 ? 0 : 1)) % 3) / 2; kiba(q, [u * 1.8, s * (0.95 - 0.55 * u * u), 1.98 - 0.7 * u * u], [u * 1.75, s * (0.95 - 0.55 * u * u - l), 2.12 - 0.7 * u * u], 0.21); } add(g, q); return g; }, lu = kuchi(1), ld = kuchi(-1);
  // かお(目と まゆ)= あたま あつかい
  const head = G(0, 3.55, 0); body.add(head); k = new Kata(); me(k, [1.22, 0.0, 2.58], 1.9, Y, 0.42, '#5a0a08'); for (const s of [-1, 1]) k.tsuno([[s * 0.35, -0.12, 2.85], [s * 1.2, 0.5, 2.7], [s * 2.2, 0.75, 2.0]], 0.2, 0.12, M2, { seg: 5, m: 1 }); k.tube(0.03, 0.2, 0.42, YAMI, { p: [0, -0.35, 2.88], n: 3 }); add(head, k);
  // 火の つの(2本の 大きな ほのお) と なべの 火
  for (const s of [-1, 1]) { const g = G(s * 2.4, 4.9, 0), q = new Kata(); body.add(g); q.tsuno([[0, -0.2, 0], [s * 1.3, 0.9, 0], [s * 1.6, 2.4, 0.2], [s * 0.7, 3.9, 0.5]], 0.72, 0.01, E, { m: 2, seg: 8 }); q.tsuno([[0, -0.1, 0.3], [s * 0.95, 0.9, 0.3], [s * 1.2, 2.0, 0.45], [s * 0.7, 2.9, 0.6]], 0.42, 0.01, Y, { m: 2, seg: 7 }); add(g, q); honoo.push(g); }
  [[-1.35, 0.4, 0.95, HONE], [0.15, 0.85, 1.15, HONE2], [1.45, 0.3, 0.9, HONE], [-0.5, -0.9, 0.8, HONE2]].forEach(([x, z, s, c], i) => { const g = G(x, 5.2, z), q = new Kata(); body.add(g); dokuro(q, 0, 0.45, 0, s, c, i % 2 ? '#8aff5a' : E); add(g, q); nie.push(g); });
  k = new Kata(); for (let i = 0; i < 9; i++) { const a = i * 0.698, r = 0.18 + (i % 3) * 0.1; k.ball(r, '#a8ff6a', { p: [Math.cos(a) * 1.9, 4.9 + r * 0.5, Math.sin(a) * 1.7], m: 2, n: 8 }); } for (let i = 0; i < 9; i++) { const a = -1.6 + i * 0.4; k.tsuno([[Math.sin(a) * 1.9, 0.5, Math.cos(a) * 1.6], [Math.sin(a) * 2.8, 0.3, Math.cos(a) * 2.2], [Math.sin(a) * 2.9, 1.3 + (i % 2) * 0.5, Math.cos(a) * 2.5]], 0.32, 0.01, i % 2 ? Y : E, { m: 2, seg: 5, n: 5 }); } add(body, k);
  const o = { x: 3.0, y: 3.5, z: 0.2, up: 1.6, lo: 1.7, r: 0.38, c: M2, tsume: HONE, te: 1.2 }, [al, fl, hl] = honeUde(mat, body, -1, o), [ar, fr, hr] = honeUde(mat, body, 1, o);
  return { group, body, head, al, ar, fl, fr, hl, hr, lu, ld, hi, nie, honoo, wk: { o: hi, p: [0, 0, 0.7] }, eyes: { o: head, p: [[-1.2, 0, 2.8], [1.2, 0, 2.8]] } };
}

// ================================================================ うら5面 ボス「ようがんの おおおに」: 黒い 岩の 体に ようがんの ひび。かなぼうを かつぐ
function youganOni(mat) {
  const group = G(), body = G(), M = '#38283a', M2 = '#54384a', E = '#ff5a14', Y = '#ffc83a', add = hari(mat), ikari = []; group.add(body); let k = new Kata();
  // 太い 足・こしの どくろの おび
  for (const s of [-1, 1]) { k.bone([s * 0.85, 2.2, 0], [s * 1.6, 0.9, 0.35], 0.85, 0.68, M, { n: 11 }); k.bone([s * 1.6, 0.9, 0.35], [s * 1.75, -0.1, 0.2], 0.7, 0.85, M2, { n: 11 }); for (let i = 0; i < 3; i++) k.tsuno([[s * 1.75 + (i - 1) * 0.5, 0.15, 0.7], [s * 1.8 + (i - 1) * 0.6, 0.2, 1.3], [s * 1.8 + (i - 1) * 0.65, -0.1, 1.7]], 0.27, 0.01, HONE2, { seg: 4, n: 5 }); hibi(k, [[s * 1.3, 1.7, 0.75], [s * 1.6, 1.2, 1.0], [s * 1.4, 0.6, 0.95]], E); }
  k.nuno((u, v) => { const a = (u - 0.5) * 6.283, r = 1.5 + 0.35 * v; return [Math.sin(a) * r, 2.7 - 1.5 * v + 0.5 * Math.max(0, Math.sin(a * 6)) * v, Math.cos(a) * r * 0.85]; }, '#7a4a2a', { ura: '#3a2014', nu: 36, nv: 4 }); for (const x of [-1, 0, 1]) dokuro(k, x * 1.0, 2.75, 1.35 - Math.abs(x) * 0.3, 0.42, HONE, E);
  // どう: 逆三角の 岩
  k.rokuro([[1.35, 2.5], [1.5, 3.2], [2.05, 4.2], [2.35, 5.1], [1.9, 5.8], [0.8, 6.2], [0, 6.2]], M, { s: [1.12, 1, 0.78], n: 20, shade: 0.45 }); k.ball(1.0, M2, { p: [1.05, 4.95, 0.85], s: [1.1, 0.8, 0.6], two: true, n: 12 }); for (let i = 0; i < 6; i++) k.ball(0.42, M2, { p: [(i % 2 ? 1 : -1) * 0.48, 4.0 - (i >> 1) * 0.5, 1.15 - (i >> 1) * 0.05], s: [1, 0.6, 0.6], n: 8 });
  k.ball(1.2, M2, { p: [2.6, 5.3, 0], s: [1, 0.9, 0.95], two: true, n: 13, shade: 0.5 }); for (const [x, y, z, l] of [[2.2, 6.1, 0.1, 1.3], [2.9, 6.0, 0.3, 1.7], [3.5, 5.4, 0.1, 1.3]]) k.tsuno([[x, y - 0.2, z], [x + 0.25 * l, y + 0.45 * l, z], [x + 0.2 * l, y + l, z + 0.15]], 0.3, 0.01, HONE2, { two: true, seg: 5, n: 6 });
  hibi(k, [[2.2, 5.9, 0.95], [2.6, 5.3, 1.12], [2.3, 4.7, 1.0]], E, 0.09, { two: true }); hibi(k, [[1.9, 5.3, 1.25], [1.3, 5.0, 1.5], [0.7, 4.5, 1.45]], E, 0.1, { two: true }); hibi(k, [[1.5, 4.0, 1.2], [1.1, 3.5, 1.2], [1.3, 2.9, 1.15]], E, 0.08, { two: true }); add(body, k);
  // むねの ひうちいし(じゃくてん): ひびの 中心
  const hi = G(0, 4.95, 1.55); body.add(hi); k = new Kata(); k.gem(0.62, E, { s: [1, 1.15, 0.7] }); k.ball(0.32, '#fff0a0', { p: [0, 0, 0.3], m: 2, n: 9 }); for (let i = 0; i < 7; i++) { const a = i * 0.898 + 0.3; k.tsuno([[Math.cos(a) * 0.5, Math.sin(a) * 0.55, -0.05], [Math.cos(a) * 0.85, Math.sin(a) * 0.9, 0.12], [Math.cos(a) * 1.0, Math.sin(a) * 1.05, -0.1]], 0.2, 0.03, KURO, { seg: 4, n: 5 }); } add(hi, k);
  // あたま: つき出た あご・大きな きば・前へ まがる つの
  const head = G(0, 6.5, 0.6); head.scale.setScalar(1.25); body.add(head); k = new Kata(); k.ball(1.02, M2, { p: [0, 0.4, 0], s: [1.05, 0.95, 0.95], n: 16, shade: 0.5 }); k.box(1.9, 0.42, 0.6, M, { p: [0, 0.72, 0.78], r: [0.3, 0, 0], b: 0.18 }); me(k, [0.45, 0.42, 0.98], 1.0, Y, 0.25, '#7a0a08'); k.ball(0.3, M, { p: [0, 0.12, 1.05], s: [1.25, 0.75, 0.8], n: 9 });
  k.ball(0.62, '#2a0606', { p: [0, -0.32, 0.72], s: [1.25, 0.6, 0.65], n: 12, shade: 1 }); for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 2.5; kiba(k, [u * 0.6, -0.08, 1.1 - u * u * 0.25], [u * 0.6, -0.4, 1.14 - u * u * 0.25], 0.1); }
  for (const s of [-1, 1]) { k.tsuno([[s * 0.65, 1.0, 0.1], [s * 1.7, 1.45, -0.2], [s * 2.35, 2.4, 0.1], [s * 2.0, 3.6, 0.9]], 0.52, 0.02, HONE, { seg: 8, fushi: 0.1, shade: 0.45 }); k.ita([[0, 0.2], [s * 1.0, 0.45], [s * 0.2, -0.3]], 0.14, M2, { p: [s * 0.9, 0.35, -0.1] }); } hibi(k, [[0.0, 1.3, 0.62], [0.15, 1.0, 0.95], [-0.05, 0.85, 1.05]], E, 0.07);
  for (let i = 0; i < 9; i++) { const a = -1.5 + i * 0.375; k.tsuno([[Math.sin(a) * 0.7, 0.8 + Math.cos(a) * 0.5, -0.3], [Math.sin(a) * 1.2, 0.9 + Math.cos(a) * 1.3, -0.7], [Math.sin(a) * 1.1, 0.8 + Math.cos(a) * 2.0, -0.6]], 0.32, 0.01, i % 2 ? '#8a1a14' : '#c0341a', { seg: 5, n: 5 }); } add(head, k);
  const ago = G(0, -0.3, 0.35); head.add(ago); k = new Kata(); k.box(1.6, 0.55, 1.0, M2, { p: [0, -0.25, 0.4], b: 0.22 }); for (const s of [-1, 1]) k.tsuno([[s * 0.58, -0.1, 0.85], [s * 0.78, 0.5, 1.1], [s * 0.62, 1.15, 1.05]], 0.23, 0.005, HA, { seg: 5, n: 6 }); for (let i = 0; i < 3; i++) kiba(k, [(i - 1) * 0.3, -0.05, 0.92], [(i - 1) * 0.3, 0.26, 0.96], 0.1); add(ago, k);
  k = new Kata(); for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.62, h = 3.4 - Math.abs(i - 4) * 0.5; k.tsuno([[x, 6.2, -0.8], [x * 1.3, 6.5 + h * 0.4, -1.0], [x * 1.1, 6.5 + h * 0.75, -0.7], [x * 1.5, 6.5 + h, -0.9]], 0.42, 0.01, i % 2 ? Y : E, { m: 2, seg: 7, n: 6 }); } ikari.push(add(body, k)); for (const q of ikari) q.visible = false;
  const o = { x: 2.7, y: 5.2, z: 0.2, up: 1.75, lo: 1.8, r: 0.62, c: M, tsume: HONE2, te: 1.25 }, [al, fl, hl] = honeUde(mat, body, -1, o), [ar, fr, hr] = honeUde(mat, body, 1, o);
  // かなぼう(右手。手の先へ まっすぐ)
  const yari = G(0, -0.75, 0.35), kana = G(); kana.scale.setScalar(1.3); yari.add(kana); hr.add(yari);      // yari = なげる わざで 手から はなれる 物 k = new Kata(); k.tube(0.2, 0.18, 1.6, '#6a4a2a', { p: [0, 0.4, 0], n: 8 }); k.rokuro([[0.26, -0.3], [0.42, -0.8], [0.72, -3.6], [0.6, -4.1], [0, -4.25]], '#7a7698', { n: 8, m: 1 }); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const a = i * 1.047 + j * 0.52, r = 0.42 + j * 0.1, y = -1.2 - j * 0.72; k.tube(0.01, 0.15, 0.42, HONE, { p: [Math.cos(a) * (r + 0.12), y, Math.sin(a) * (r + 0.12)], d: [Math.cos(a), 0, Math.sin(a)], n: 5 }); } add(kana, k);
  return { group, body, head, ago, al, ar, fl, fr, hl, hr, hi, kana, yari, ikari, wk: { o: hi, p: [0, 0, 0.6] }, eyes: { o: head, p: [[-0.45, 0.42, 1.15], [0.45, 0.42, 1.15]] } };
}
Object.assign(BOSSES, { hitokuiJu: { build: hitokuiJu }, yoruKomori: { build: yoruKomori }, honeMukade: { build: honeMukade }, ishiAkuma: { build: ishiAkuma }, hirakuKanoke: { build: hirakuKanoke }, nagekiHanayome: { build: nagekiHanayome }, jigokuGama: { build: jigokuGama }, youganOni: { build: youganOni } });
