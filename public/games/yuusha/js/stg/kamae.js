// 作りなおした ボスの 動き(かまえ → うつ → もどる)。わざの 前ぶれ(haz の h)と 体の動きを ぴったり合わせる
//   pose(b, 名前, h, むき) を わざの 始めに よぶ。p = 0〜1 が 前ぶれ、1 を こえたら うったあと
import * as THREE from '../../vendor/three/build/three.module.js';
import { S } from './core.js';
import { Fx, rgb } from './fx.js';
import { damp, clamp, smooth, rnd } from '../util.js';
export const pose = (b, n, h, dir = 1, back = 0.55) => { b.act = { n, h, dir, e: 0, back }; };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
// うでの 形: [かた前後 rx, かた左右 ry, かた ひらき rz, ひじ, 手首(剣の むき), 体の ひねり, 体の 前かがみ]。右手。手首 0 = 剣は 前うでに 直角 / 1.4 = うでの 先へ まっすぐ
const KEN = {
  yasumi: [-0.35, 0.0, 0.32, -1.25, 0.05, 0, 0.02],
  yoko: { kamae: [-1.5, 1.35, 0.1, -0.25, 1.2, 0.65, 0], utsu: [-1.45, -1.25, 0, -0.1, 1.35, -0.75, 0.14] },
  tate: { kamae: [-2.95, 0.1, 0.1, -0.7, 0.1, 0.2, -0.2], utsu: [-0.95, -0.25, 0, -0.1, 1.25, -0.2, 0.38] },
  tsuki: { kamae: [-0.55, 0.25, 0.3, -1.45, 1.1, 0.5, -0.05], utsu: [-1.52, -0.12, 0, 0, 1.45, -0.35, 0.3] },
  nage: { kamae: [-2.4, 0.9, 0.2, -0.8, 0.5, 0.7, -0.15], utsu: [-1.4, -0.7, 0, 0, 1.0, -0.5, 0.25] },
  kakageru: { kamae: [-3.0, 0, 0.25, -0.1, 1.4, 0, -0.12], utsu: [-2.6, 0, 0.3, -0.2, 1.2, 0, 0.05] },
  hoeru: { kamae: [-0.5, 0.3, 1.05, -0.9, 0.2, 0, 0.3], utsu: [-0.75, 0.45, 1.35, -0.7, 0.3, 0, -0.32] },
};
const HIDARI = { yasumi: [0.1, 0, -0.42, -1.0], yoko: [-0.6, 0, -0.6, -1.1], tate: [-0.4, 0, -0.5, -0.9], tsuki: [-0.7, 0, -0.5, -1.3], nage: [-1.0, 0, -0.4, -0.5], kakageru: [-0.3, 0, -0.8, -0.6], hoeru: [-0.75, -0.45, -1.35, -0.7] };
export function ude(b, dt, k) {
  const m = b.model, a = b.act; let R = KEN.yasumi, L = HIDARI.yasumi, sp = 6;
  if (b.stun > 0) { R = [-0.1, 0, 0.15, -0.3, 0.6, 0, 0.42]; L = [-0.1, 0, -0.15, -0.3]; }
  else if (a) {
    const h = a.h, q = KEN[a.n]; let p = h ? (h.t > 0 ? 1 - h.t / h.T : 1) : 1; if (p >= 1) a.e += dt;
    const hit = p >= 0.9 || a.e > 0; R = hit ? q.utsu : q.kamae; if (a.dir < 0) R = [R[0], -R[1], R[2], R[3], R[4], -R[5], R[6]]; L = a.n === 'hoeru' ? [R[0], -R[1], -R[2], R[3]] : HIDARI[a.n]; sp = hit ? 26 : 7; if (a.e > a.back) b.act = null;
  }
  const c = b.kv || (b.kv = { R: KEN.yasumi.slice(), L: HIDARI.yasumi.slice() }), e = 1 - Math.exp(-sp * dt); c.R = mix(c.R, R, e); c.L = mix(c.L, L, e);
  const br = Math.sin(b.life * 2.1) * 0.05, set = (o, f, v, s) => { o.rotation.order = 'YXZ'; o.rotation.set(v[0] + br, v[1], v[2] + s * br); f.rotation.x = v[3]; };
  set(m.ar, m.fr, c.R, 1); set(m.al, m.fl, c.L, -1); if (k) { if (k.parent === m.fr) k.rotation.x = c.R[4]; }
  m.body.rotation.y = c.R[5] * 0.55; m.body.rotation.x = c.R[6] * 0.7; m.head.rotation.x = -c.R[6] * 0.6 + br; m.head.rotation.z = b.stun > 0 ? Math.sin(b.life * 7) * 0.16 : 0;
}
// 剣が ふられた 光の すじ
export function kiseki(b, o, len, col) {
  const w = new THREE.Vector3(), u = new THREE.Vector3(); o.localToWorld(w.set(0, 0, len)); o.localToWorld(u.set(0, 0, len * 0.45)); const L = b.trail || (b.trail = []); const fast = b.act && b.act.e > 0 && b.act.e < 0.22;
  if (fast) L.push([w.x, w.y, w.z, u.x, u.y, 1]); for (let i = L.length - 1; i >= 0; i--) { L[i][5] -= 0.075; if (L[i][5] <= 0) L.splice(i, 1); }
  for (let i = 1; i < L.length; i++) { const A = L[i - 1], B = L[i], k = B[5]; Fx.l(A[0], A[1], B[0], B[1], B[2], 1.6 * k, col, 0.8 * k); Fx.l((A[0] + A[3]) / 2, (A[1] + A[4]) / 2, (B[0] + B[3]) / 2, (B[1] + B[4]) / 2, B[2], 2.4 * k, col, 0.4 * k); }
}
const HO = rgb('#ffb27a'), HACHI = rgb('#ffe08a');
export const ANIM = {
  yoroiOu(b, dt) {
    const m = b.model, w = b.life * (b.phase > 1 ? 4.2 : 3), q = Math.sin(w); ude(b, dt, m.sword);
    m.ll.rotation.x = q * 0.5; m.lr.rotation.x = -q * 0.5; m.cape.rotation.x = 0.22 + 0.1 * Math.sin(b.life * 2.6); m.cape.rotation.z = 0.05 * Math.sin(b.life * 1.7);
    if (b.phase > 1) { const s = 1 + 0.055 * Math.sin(b.life * 7) + (b.lunge > 0 ? 0.35 * b.lunge : 0); m.body.scale.set(2 - s, s, 2 - s); } else m.body.position.y = Math.abs(q) * 0.1;
    if (b.phase < 2 && m.sword.parent === m.fr) kiseki(b, m.sword, 6.2, HO);
  },
  hachiKishi(b, dt) {
    const m = b.model, f = Math.sin(b.life * 46) * 0.42; ude(b, dt, m.yari); m.wl.rotation.set(0, f * 0.5, -f); m.wr.rotation.set(0, -f * 0.5, f);
    m.tail.rotation.x = 0.1 + 0.14 * Math.sin(b.life * 2.4) - (b.act && b.act.n === 'hoeru' ? 0.5 : 0); m.ll.rotation.x = 0.3 + 0.15 * Math.sin(b.life * 3); m.lr.rotation.x = 0.3 + 0.15 * Math.sin(b.life * 3 + 1.4); kiseki(b, m.yari, 5.6, HACHI);
  },
};
