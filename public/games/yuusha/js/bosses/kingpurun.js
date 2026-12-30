// 1章: 中ボス おおプルン / ボス プルンおやぶん
import * as THREE from '../../vendor/three/build/three.module.js';
import { CONFIG } from '../config.js';
import { Engine } from '../engine.js';
import { P, merge, box, sph, cyl, cone } from '../geo.js';
import { Enemies } from '../enemies.js';
import { Fx } from '../fx.js';
import { defBoss, B } from './base.js';
import { clamp, rnd } from '../util.js';

// プルンの なかま: 四角い 2だんゼリー(下 もも色・上 きみどり)に、短い手足。弱点は 頭の 金色の花(crown は むかしからの 部品の名前)
//   ほかの作品の まものに 似ないように: 青・しずく形・丸いおまんじゅう形・王かん・にっこり大きな口 は 使わない
const jelly = (rt, rb, h) => { const g = cyl(rt * 1.414, rb * 1.414, h, 4); g.rotateY(Math.PI / 4); return g; };
function purunBody(mat, crown) {
  const group = new THREE.Group(), K = '#3a2030', two = (fn) => [-1, 1].flatMap(fn);
  const body = new THREE.Mesh(merge([
    P(jelly(1.92, 2.1, 1.9), '#ff9d8a', { p: [0, 1.25, 0], shade: 0.7 }), P(jelly(2.02, 2.02, 0.2), '#fff2d8', { p: [0, 2.25, 0], shade: 0.95 }), P(jelly(1.62, 1.9, 1.1), '#b8dc4a', { p: [0, 2.9, 0], shade: 0.8 }),
    P(jelly(1.3, 1.5, 0.16), '#dcf08a', { p: [0, 3.5, 0], shade: 1 }), P(box(0.5, 0.16, 0.1), '#ffffff', { p: [-1.0, 3.1, 1.84], r: [-0.25, 0, 0.1], shade: 1 }),
    ...two((q) => [
      P(sph(0.34, 8, 6), K, { p: [q * 0.82, 1.62, 2.0], s: [0.8, 1.25, 0.5], shade: 1 }), P(sph(0.12, 5, 4), '#ffffff', { p: [q * 0.82 - 0.1, 1.82, 2.18], shade: 1 }),
      P(box(0.78, 0.17, 0.16), '#7a3a4a', { p: [q * 0.84, 2.22, 2.1], r: [0, 0, q * 0.32], shade: 1 }),
      P(box(0.34, 0.2, 0.1), '#ff6a80', { p: [q * 1.45, 1.1, 2.06], shade: 1 }),
      P(sph(0.42, 7, 5), '#ff8a7a', { p: [q * 2.25, 1.35, 0.5], s: [1.2, 0.8, 0.9] }), P(box(0.8, 0.42, 1.0), '#e8705f', { p: [q * 1.0, 0.16, 0.35] }),
    ]),
    P(box(0.62, 0.36, 0.12), K, { p: [0, 0.92, 2.08], shade: 1 }), P(cone(0.12, 0.24, 4), '#ffffff', { p: [0.16, 1.0, 2.16], r: [Math.PI, 0, 0], shade: 1 }),
  ]), mat);
  group.add(body);
  let crownM = null;
  if (crown) {
    const parts = [P(cyl(0.09, 0.12, 0.7, 5), '#5aa83a', { p: [0, 0.0, 0] }), P(sph(0.3, 6, 4), '#6ac04a', { p: [0.36, 0.02, 0], s: [1.3, 0.4, 0.8] }), P(sph(0.42, 8, 6), '#ff7a2a', { p: [0, 0.95, 0.2], s: [1, 1, 0.7], shade: 1 })];
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.52; parts.push(P(sph(0.42, 7, 5), i % 2 ? '#ffd83a' : '#ffe87a', { p: [Math.cos(a) * 0.74, 0.95 + Math.sin(a) * 0.74, 0], s: [1, 1, 0.45], shade: 0.95 })); }
    crownM = new THREE.Mesh(merge(parts), mat); crownM.position.set(0, 3.4, 0); group.add(crownM);
  } else body.geometry = merge([body.geometry, ...two((q) => [P(sph(0.42, 7, 5), '#5ab83a', { p: [q * 0.42, 3.86, 0], r: [0, 0, q * 0.5], s: [1.25, 0.45, 0.8] })])]);      // おおプルン: 頭に ふたば
  return { group, body, crown: crownM };
}
function purunAnim(b, dt) {
  const s = 1 + 0.05 * Math.sin(b.it * 5) + (b.lp ? 0.12 : 0);
  b.model.body.scale.set(2 - s, s, 2 - s);
  if (b.model.crown) { b.model.crown.position.y = 3.4 * s + Math.abs(Math.sin(b.it * 5)) * 0.1; b.model.crown.rotation.z = b.weak ? Math.sin(b.it * 20) * 0.25 : 0; }
}
// とびかかって のしかかる(足もとに赤い丸)
function* hop(b, n, r, dmg) {
  for (let i = 0; i < n; i++) {
    const x = B.leaderX();
    B.warn(); B.circle(x, -0.3, r, 1.05, dmg); B.leap(b, x, -0.3, 1.05, 7);
    yield 1.05; Engine.shake(0.8); yield 0.35;
    B.leap(b, clamp(x * 0.5, -3, 3), CONFIG.BOSS_Z, 0.7, 4); yield 0.9;
  }
}

defBoss('ooPurun', {
  name: 'おおプルン', mid: true, r: 1.35, color: '#ffa08a', scale: 0.6, numY: 3,
  build: (mat) => purunBody(mat, false), anim: purunAnim,
  attacks: [
    function* (b) { yield* hop(b, 1, 1.7, 14); },
    function* (b) { B.fan(b, 3, 0.7, 7.5); yield 1.0; },
    function* (b) { B.moveTo(b, B.leaderX(), 3); yield 0.8; },
  ],
  onDeath(b) { for (let i = 0; i < 4; i++) Enemies.spawn('purun', clamp(b.x + rnd(-2, 2), -4.4, 4.4), b.z + rnd(-1, 2)); },
});

defBoss('kingPurun', {
  name: 'プルンおやぶん', r: 2.2, color: '#ffa08a', numY: 4.6,
  build: (mat) => purunBody(mat, true), anim: purunAnim,
  weakAt: (b) => [b.x, b.y + 3.9, b.z + 0.5],
  attacks: [
    function* (b) { yield* hop(b, 2, 2.3, 18); },
    function* (b) { B.fan(b, 5, 1.0, 7.5); yield 0.8; B.fan(b, 4, 0.75, 7.5); yield 0.7; },
    // ねらって とびちる しずく(まるが 2つ おいかけてくる。うごきつづけて よける)
    function* () { for (let i = 0; i < 2; i++) { B.warn(); B.circle(B.leaderX(), -0.3, 1.5, 1.05, 14, { follow: 0.36 }); yield 0.75; } yield 0.6; },
    function* (b) { B.summon(b, 'purun', 6); B.moveTo(b, rnd(-2.5, 2.5), 3); yield 1.8; },   // 横一列の子分(よこ が らく)
  ],
  // 大わざ「だいジャンプ」: 3回 追いかけて のしかかる → 目を回して 頭の花が弱点に
  big: function* (b) {
    B.warn(); Fx.num(b.x, b.y + 5, b.z, 'だいジャンプ!', 'hurt');
    yield 0.4;
    for (let i = 0; i < 3; i++) {
      const z = B.circle(B.leaderX(), -0.3, 2.7, 1.15, 22, { follow: 0.45 });
      B.leap(b, z.x, -0.3, 1.15, 10);
      for (let k = 0; k < 7; k++) { yield 0.1; if (b.lp) b.lp.x1 = z.x; }
      yield 0.45; Engine.shake(1); yield 0.2;
    }
    B.leap(b, b.x, -6.5, 0.35, 2); yield 0.4;
  },
  afterWeak: function* (b) { B.leap(b, clamp(b.x * 0.5, -3, 3), CONFIG.BOSS_Z, 0.8, 5); yield 1.0; },
});
