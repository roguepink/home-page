// 2章: 中ボス バサリンのむれ長 / ボス ジャイアントバサリン
import * as THREE from '../../vendor/three/build/three.module.js';
import { CONFIG } from '../config.js';
import { Engine } from '../engine.js';
import { P, merge, box, sph, cone } from '../geo.js';
import { Fx } from '../fx.js';
import { defBoss, B } from './base.js';
import { clamp, rnd } from '../util.js';

function build(mat, gem) {
  const group = new THREE.Group();
  const parts = [
    // こい青緑の 体・頭より 大きな耳・しろい えりまき
    P(sph(1.45, 10, 8), '#1c7c84', { p: [0, 0, 0], s: [1, 1.1, 0.95] }), P(sph(0.95, 7, 6), '#d8fff0', { p: [0, 0.95, 0.35], s: [1.35, 0.5, 1.15], shade: 0.85 }), P(sph(0.98, 9, 7), '#26969a', { p: [0, 1.75, 0.5], s: [1.12, 0.92, 1] }),
    ...[-1, 1].flatMap((q) => [P(cone(0.62, 2.5, 6), '#1c7c84', { p: [q * 1.08, 3.15, 0.3], r: [0, 0, q * -0.42], s: [1, 1, 0.55] }), P(cone(0.38, 1.9, 5), '#ffb48a', { p: [q * 1.06, 3.02, 0.52], r: [0, 0, q * -0.42], s: [1, 1, 0.5], shade: 1 }), P(cone(0.14, 0.5, 4), '#d8fff0', { p: [q * 0.62, 1.32, 1.12], r: [0, 0, q * 1.9] })]),
    P(sph(0.3, 7, 6), '#fff0a0', { p: [-0.42, 1.85, 1.3], shade: 1 }), P(sph(0.3, 7, 6), '#fff0a0', { p: [0.42, 1.85, 1.3], shade: 1 }),
    P(sph(0.13, 5, 4), '#10282c', { p: [-0.4, 1.83, 1.56] }), P(sph(0.13, 5, 4), '#10282c', { p: [0.4, 1.83, 1.56] }),
    P(sph(0.13, 5, 4), '#ff8a9a', { p: [0, 1.55, 1.48], shade: 1 }), P(cone(0.1, 0.32, 4), '#ffffff', { p: [0, 1.25, 1.36], r: [Math.PI, 0, 0] }),
    P(cone(0.25, 0.7, 4), '#145a66', { p: [-0.5, -1.65, 0.2], r: [Math.PI, 0, 0] }), P(cone(0.25, 0.7, 4), '#145a66', { p: [0.5, -1.65, 0.2], r: [Math.PI, 0, 0] }),
  ];
  if (gem) parts.push(P(sph(0.42, 7, 6), '#ff4a8a', { p: [0, 0.2, 1.42], shade: 1 }));
  const body = new THREE.Mesh(merge(parts), mat);
  const wing = (s) => {
    const m = new THREE.Mesh(merge([P(box(3.4, 0.1, 1.9), '#145a66', { p: [s * 1.7, 0, 0] }), P(box(3.6, 0.16, 0.2), '#26969a', { p: [s * 1.8, 0.06, -0.9] }), P(cone(0.3, 1.2, 4), '#145a66', { p: [s * 3.2, 0, 0.9], r: [Math.PI / 2, 0, 0] }), P(cone(0.3, 1.0, 4), '#145a66', { p: [s * 2.0, 0, 1.0], r: [Math.PI / 2, 0, 0] })]), mat);
    m.position.set(s * 1.1, 0.6, 0); return m;
  };
  const wl = wing(-1), wr = wing(1);
  group.add(body, wl, wr);
  return { group, body, wl, wr };
}
function anim(b) {
  const f = Math.sin(b.it * (b.weak ? 3 : 9)) * (b.weak ? 0.15 : 0.55);
  b.model.wl.rotation.z = -f; b.model.wr.rotation.z = f;
  b.model.group.rotation.x = b.lp && b.lp.h < 0 ? 0.6 : 0;
}
// 急降下: たての赤い帯 → そこを とびぬける
function* dive(b, n, dmg) {
  for (let i = 0; i < n; i++) {
    const x = B.leaderX();
    B.warn(); B.rect(x, -5.5, 1.5, 9.5, 1.0, dmg); B.moveTo(b, x, 12);
    yield 0.8; B.leap(b, x, 6, 0.4, -(b.baseY - 0.9)); yield 0.45;
    b.z = CONFIG.BOSS_Z - 30; B.leap(b, clamp(x * 0.3, -3, 3), CONFIG.BOSS_Z, 0.8, 2); yield 1.0;
  }
}

defBoss('mureOsa', {
  name: 'バサリンのむれ長', mid: true, r: 1.2, y0: 2.2, color: '#5ad0c8', scale: 0.58, numY: 2.2,
  build: (mat) => build(mat, false), anim,
  attacks: [
    function* (b) { B.summon(b, 'basaky', 3); yield 1.4; },
    function* (b) { yield* dive(b, 1, 15); },
    function* (b) { B.fan(b, 5, 1.1, 8); yield 1.0; },
  ],
});

defBoss('giantBasaky', {
  name: 'ジャイアントバサリン', r: 1.9, y0: 3.0, color: '#5ad0c8', numY: 3.4,
  build: (mat) => build(mat, true), anim,
  weakAt: (b) => [b.x, b.y + 0.2, b.z + 1.7],
  attacks: [
    function* (b) { B.fan(b, 7, 1.3, 8); yield 0.7; B.fan(b, 6, 1.1, 8); yield 0.8; },
    function* (b) { yield* dive(b, 2, 20); },
    // ちょうおんぱ(たての ひかりで ねらう。うごきつづけて よける)
    function* () { for (let i = 0; i < 2; i++) { B.warn(); B.snipe(1.0, 15, { color: '#5ad0c8', sfx: 'magic' }); yield 0.7; } yield 0.7; },
    function* (b) { B.wall(b, rnd(-3.2, 3.2), 2.7, 8); yield 1.3; B.wall(b, rnd(-3.2, 3.2), 2.7, 8); yield 1.1; },   // はばたきの風(すきまへ。たて が らく)
    function* (b) { B.summon(b, 'basaky', 4); B.moveTo(b, rnd(-2.5, 2.5), 4); yield 1.6; },
  ],
  // 大わざ「おおあらし」: 風の壁を3回 → つかれて おりてくる(むねの宝石が弱点)
  big: function* (b) {
    B.warn(); Fx.num(b.x, b.y + 3, b.z, 'おおあらし!', 'hurt'); yield 0.5;
    let g = rnd(-3, 3);
    for (let i = 0; i < 3; i++) { B.wall(b, g, 2.6, 9); Engine.shake(0.4); g = clamp(g + (Math.random() < 0.5 ? -1 : 1) * rnd(2.2, 3.4), -3.4, 3.4); yield 0.95; }
    b.baseY = 0.9; yield 0.7;
  },
  afterWeak: function* (b) { b.baseY = 3.0; yield 0.6; },
});
