// 3章: 中ボス イワコロ大 / ボス イワオトコ
import * as THREE from '../../vendor/three/build/three.module.js';
import { CONFIG } from '../config.js';
import { Engine } from '../engine.js';
import { P, merge, box, sph, ico, cone } from '../geo.js';
import { Enemies } from '../enemies.js';
import { Fx } from '../fx.js';
import { defBoss, B } from './base.js';
import { clamp, rnd, damp } from '../util.js';

defBoss('iwakoroDai', {
  name: 'イワコロ大', mid: true, r: 1.7, y0: 1.7, color: '#c8c0b0', numY: 2.4,
  build(mat) {
    const group = new THREE.Group();
    const ball = new THREE.Mesh(merge([P(ico(1.7, 1), '#8a8478', { shade: 0.5 }), P(sph(0.3, 6, 5), '#fff0a0', { p: [-0.55, 0.4, 1.45], shade: 1 }), P(sph(0.3, 6, 5), '#fff0a0', { p: [0.55, 0.4, 1.45], shade: 1 }), P(box(0.6, 0.13, 0.2), '#20182a', { p: [-0.55, 0.78, 1.5], r: [0, 0, -0.4] }), P(box(0.6, 0.13, 0.2), '#20182a', { p: [0.55, 0.78, 1.5], r: [0, 0, 0.4] }),
      // 細部: 口・ひび・こけ・水晶・こぶ(転がると 見える面が 変わる)
      P(box(0.85, 0.2, 0.2), '#20182a', { p: [0, -0.25, 1.62] }), P(box(0.18, 0.18, 0.2), '#d8d0bc', { p: [-0.22, -0.19, 1.67], shade: 1 }), P(box(0.18, 0.18, 0.2), '#d8d0bc', { p: [0.22, -0.19, 1.67], shade: 1 }),
      ...[[0, 1.6, 0.1, 0.62, '#5f9a56'], [-0.55, 1.5, 0.25, 0.42, '#74b064'], [0.5, 1.52, -0.05, 0.4, '#74b064'], [-0.9, -1.3, -0.6, 0.5, '#5f9a56'], [-0.5, -1.55, -0.45, 0.34, '#74b064']].map((v) => P(ico(v[3], 1), v[4], { p: [v[0], v[1], v[2]], s: [1.15, 0.36, 1.1], shade: 0.9 })),
      ...[[1.15, 0.95, -0.55], [-1.3, 0.2, -0.95], [0.3, -0.5, -1.6], [0.9, -1.3, 0.5]].map((v) => P(ico(0.55, 0), '#6a665e', { p: v, shade: 0.7 })),
      P(cone(0.2, 0.95, 5), '#5ad8ff', { p: [0.75, 1.75, -0.35], r: [-0.2, 0, -0.4], shade: 0.95 }), P(cone(0.15, 0.7, 5), '#c88aff', { p: [0.4, 1.85, -0.55], r: [-0.35, 0, -0.1], shade: 0.95 }), P(cone(0.2, 0.9, 5), '#5ad8ff', { p: [-0.5, 0.6, -1.85], r: [-1.3, 0, 0.2], shade: 0.95 }),
      ...[[1.15, 0.05, 1.18, 0.75, 0.6], [-1.15, -0.4, 1.1, -0.75, -0.5], [0.95, -0.75, 1.1, 0.7, -0.6]].map((v) => P(box(0.07, 0.75, 0.12), '#4a463e', { p: [v[0], v[1], v[2]], r: [0, v[3], v[4]] }))]), mat);
    group.add(ball); return { group, ball };
  },
  anim(b, dt) { b.model.ball.rotation.x += dt * (b.rolling ? 16 : 1.5); },
  attacks: [
    // まっすぐ転がってくる(たての赤い帯)
    function* (b) {
      const x = B.leaderX();
      B.warn(); B.moveTo(b, x, 8); B.rect(x, -5.5, 1.7, 9.5, 1.1, 20);
      yield 0.9; b.rolling = true; B.leap(b, x, 7, 0.45, 0); yield 0.5;
      b.rolling = false; b.z = CONFIG.BOSS_Z - 30; B.leap(b, clamp(x * 0.4, -3, 3), CONFIG.BOSS_Z, 0.9, 0); yield 1.1;
    },
    function* (b) { for (let i = 0; i < 3; i++) B.rock(rnd(-4, 4), rnd(-4, 1), 1.0 + i * 0.3); B.rock(B.leaderX(), -0.2, 1.4); yield 2.0; },
  ],
});

defBoss('iwaOtoko', {
  name: 'イワオトコ', r: 2.4, color: '#c8c0b0', numY: 6.6,
  build(mat) {
    const group = new THREE.Group(), R = '#8a8478', D = '#6a665e';
    const body = new THREE.Mesh(merge([
      P(box(3.6, 3.0, 2.4), R, { p: [0, 3.2, 0], r: [0, 0.05, 0.03], shade: 0.5 }), P(box(2.6, 1.3, 2.0), D, { p: [0, 1.4, 0], shade: 0.5 }),
      P(box(1.1, 1.3, 1.2), D, { p: [-0.9, 0.65, 0], shade: 0.5 }), P(box(1.1, 1.3, 1.2), D, { p: [0.9, 0.65, 0], shade: 0.5 }),
      P(box(1.7, 1.4, 1.6), R, { p: [0, 5.3, 0.2], r: [0, 0, -0.04], shade: 0.6 }),
      P(box(0.42, 0.2, 0.1), '#ffe04a', { p: [-0.42, 5.45, 1.02], r: [0, 0, -0.25], shade: 1 }), P(box(0.42, 0.2, 0.1), '#ffe04a', { p: [0.42, 5.45, 1.02], r: [0, 0, 0.25], shade: 1 }),
      P(ico(0.62, 0), '#ff5a3a', { p: [0, 3.3, 1.25], shade: 1 }), P(cone(0.4, 0.9, 5), D, { p: [-1.5, 5.0, 0] }), P(cone(0.35, 0.8, 5), D, { p: [1.4, 5.0, -0.2] }),
      // 細部: かたの岩・こけ・水晶・ひび・まゆ・口・おなかの 石板
      P(ico(0.95, 0), D, { p: [-1.75, 4.55, 0.1], s: [1.1, 0.75, 1.1], shade: 0.6 }), P(ico(0.95, 0), D, { p: [1.75, 4.5, 0.1], s: [1.1, 0.75, 1.1], shade: 0.6 }),
      P(ico(0.7, 0), '#5f9a56', { p: [-1.0, 4.78, 0.75], s: [1.3, 0.3, 0.8], shade: 0.9 }), P(ico(0.55, 0), '#74b064', { p: [0.95, 4.76, 0.8], s: [1.3, 0.3, 0.7], shade: 0.9 }), P(ico(0.6, 0), '#5f9a56', { p: [0.15, 6.02, 0.2], s: [1.3, 0.28, 1.1], shade: 0.9 }),
      P(cone(0.24, 1.15, 5), '#5ad8ff', { p: [-1.95, 5.35, -0.1], r: [0, 0, 0.3], shade: 0.95 }), P(cone(0.17, 0.75, 5), '#b8f0ff', { p: [-1.55, 5.3, 0.1], r: [0, 0, -0.1], shade: 1 }), P(cone(0.22, 1.0, 5), '#c88aff', { p: [1.95, 5.25, 0], r: [0, 0, -0.32], shade: 0.95 }),
      P(box(1.5, 0.24, 0.26), D, { p: [0, 5.72, 1.02], r: [0, 0, -0.03], shade: 0.8 }), P(box(0.8, 0.16, 0.12), '#3a3632', { p: [0, 4.98, 1.0] }), P(box(0.16, 0.16, 0.14), '#d8d0bc', { p: [-0.2, 5.02, 1.03], shade: 1 }), P(box(0.16, 0.16, 0.14), '#d8d0bc', { p: [0.2, 5.02, 1.03], shade: 1 }),
      ...[[-1.15, 3.9, 0.7, 0.5], [-1.4, 3.5, 0.5, -0.5], [1.2, 2.7, 0.8, 0.9], [1.35, 3.8, 0.55, -0.3], [-0.95, 2.35, 0.6, -0.8]].map((q) => P(box(0.07, q[2], 0.05), '#4a463e', { p: [q[0], q[1], 1.23], r: [0, 0, q[3]] })),
      P(box(1.5, 0.5, 0.2), R, { p: [0, 1.55, 1.05], shade: 0.7 }), P(box(1.0, 0.34, 0.2), R, { p: [0.05, 1.0, 1.02], shade: 0.7 }), P(new THREE.TorusGeometry(0.78, 0.13, 5, 9), D, { p: [0, 3.3, 1.2], shade: 0.7 }),
    ]), mat);
    const arm = (s) => { const m = new THREE.Mesh(merge([P(box(1.1, 2.6, 1.2), R, { p: [0, -1.3, 0], shade: 0.5 }), P(box(1.5, 1.4, 1.6), D, { p: [0, -3.0, 0], shade: 0.5 }),
      ...[-0.5, 0, 0.5].map((x) => P(box(0.4, 0.42, 0.2), R, { p: [x, -3.35, 0.86], shade: 0.8 })), P(box(1.24, 0.22, 1.34), D, { p: [0, -1.0, 0], shade: 0.8 }), P(box(0.06, 0.8, 0.05), '#4a463e', { p: [0.2, -1.75, 0.62], r: [0, 0, 0.5] }), P(ico(0.42, 0), '#5f9a56', { p: [0, 0.05, 0.3], s: [1.3, 0.35, 1.1], shade: 0.9 })]), mat); m.position.set(s * 2.5, 4.4, 0); return m; };
    const al = arm(-1), ar = arm(1);
    group.add(body, al, ar);
    return { group, body, al, ar };
  },
  anim(b, dt) {
    b.armL = damp(b.armL || 0, b.armLT || 0, b.armLT ? 4 : 14, dt); b.armR = damp(b.armR || 0, b.armRT || 0, b.armRT ? 4 : 14, dt);
    b.model.al.rotation.x = -b.armL * 2.6 + Math.sin(b.it * 2) * 0.05; b.model.ar.rotation.x = -b.armR * 2.6 - Math.sin(b.it * 2) * 0.05;
    b.model.body.position.y = Math.sin(b.it * 2) * 0.06;
  },
  weakAt: (b) => [b.x, b.y + 3.3, b.z + 1.5],
  attacks: [
    // うでを ふりおろす: 道の半分が赤くなる(左 → 右。はんたい側へ)
    function* (b) {
      let s = Math.random() < 0.5 ? -1 : 1;
      for (let i = 0; i < 2; i++) {
        B.warn(); if (s < 0) b.armLT = 1; else b.armRT = 1;
        B.rect(s * 2.55, -3.5, 2.5, 5.5, 1.15, 22, { onFire: () => Engine.shake(0.9) });
        yield 1.15; b.armLT = 0; b.armRT = 0; yield 0.45; s = -s;
      }
    },
    // 落石
    function* () { for (let i = 0; i < 6; i++) B.rock(rnd(-4.2, 4.2), rnd(-5, 1.5), 1.0 + i * 0.22); B.rock(B.leaderX(), -0.2, 1.3); yield 1.6; B.warn(); B.circle(B.leaderX(), -0.3, 1.6, 1.0, 17, { follow: 0.36 }); yield 1.5; },
    // イワコロを 転がす(たて だと よけやすい)
    function* (b) {
      const xs = [B.leaderX(), rnd(-4, -1), rnd(1, 4)];
      for (const x of xs) { Enemies.spawn('iwakoro', clamp(x, -4.2, 4.2), b.z + 3, { hpMul: 0.5 }); yield 0.5; }
      yield 1.3;
    },
  ],
  // 大わざ「じしん」: 赤い帯が 奥から手前へ。あいている列に入る → むねの石が弱点に
  big: function* (b) {
    B.warn(); Fx.num(b.x, b.y + 7, b.z, 'じしん!', 'hurt'); b.armLT = 1; b.armRT = 1; yield 0.6;
    const gap = clamp(B.leaderX() + rnd(-2.6, 2.6), -3.6, 3.6);
    [-11, -7.5, -4, -0.5].forEach((z, i) => {
      const t = 1.1 + i * 0.32, x0 = -5, x1 = gap - 1.3, x2 = gap + 1.3, x3 = 5;
      if (x1 - x0 > 0.4) B.rect((x0 + x1) / 2, z, (x1 - x0) / 2, 1.7, t, 20);
      if (x3 - x2 > 0.4) B.rect((x2 + x3) / 2, z, (x3 - x2) / 2, 1.7, t, 20);
    });
    yield 1.1; b.armLT = 0; b.armRT = 0; Engine.shake(1.1); yield 1.2;
  },
});
