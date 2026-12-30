// 4章: 中ボス ユウレイ3きょうだい / ボス ゴーストロード(かわいい おばけ)
import * as THREE from '../../vendor/three/build/three.module.js';
import { EBullets } from '../bullets.js';
import { defBoss, B } from './base.js';
import { ghost, ghostParts, M } from './parts.js';
import { clamp, rnd, shuffle } from '../util.js';

const LANE = [-3.75, -1.25, 1.25, 3.75];

defBoss('yurei3', {
  name: 'ユウレイ3きょうだい', mid: true, r: 2.3, y0: 0.5, color: '#d8d0ff', numY: 3.4,
  build(mat) {
    const group = new THREE.Group(), g = [];
    [['#e8e4ff', '#ff6a8a', -2.3], ['#d0f0ff', '#4a8aff', 0], ['#e4ffd8', '#3aa04a', 2.3]].forEach((v, i) => {
      const m = M(ghostParts(v[0], { cap: v[1] }), mat); m.scale.setScalar(i === 1 ? 0.78 : 0.62); m.position.set(v[2], i === 1 ? 0 : 0.3, i === 1 ? 0.3 : 0); group.add(m); g.push(m);
    });
    return { group, g };
  },
  anim(b) { b.model.g.forEach((m, i) => { m.position.y = (i === 1 ? 0 : 0.3) + Math.sin(b.it * 3 + i * 2.1) * 0.25; m.rotation.z = Math.sin(b.it * 2 + i) * 0.1; }); },
  attacks: [
    // 3人が じゅんばんに ねらって うつ(よこに うごいて よける)
    function* (b) {
      B.warn(); yield 0.5;
      for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) { EBullets.aim(b.x + (i - 1) * 2.3, b.z + 1.5, B.leaderX(), 0, 8, { color: "#b08aff" }); yield 0.28; }
      yield 0.9;
    },
    // きえて、べつの ところから たての ひかり
    function* (b) { yield* B.warp(b, rnd(-3, 3)); B.warn(); B.snipe(1.0, 16, { color: '#b08aff' }); yield 0.5; B.beam(clamp(B.leaderX() + (Math.random() < 0.5 ? -2.4 : 2.4), -4.2, 4.2), 1.0, 16, { color: '#b08aff' }); yield 1.5; },
    // 3つの わ
    function* () { B.warn(); const xs = shuffle(LANE.slice()); for (let i = 0; i < 3; i++) B.circle(xs[i], rnd(-2.5, 0.5), 1.5, 1.2 + i * 0.25, 15); yield 2.2; },
  ],
});

defBoss('ghostLord', {
  name: 'ゴーストロード', r: 2.3, y0: 0.7, color: '#c8a8ff', numY: 6.2, scale: 1.35,
  build: (mat) => ghost(mat, '#e8e0ff', { crown: true, mouth: '#6a3aaa' }),
  anim(b) {
    const m = b.model, up = b.cast ? 1 : 0; b.ck = (b.ck || 0) + (up - (b.ck || 0)) * 0.15;
    m.al.position.y = 2.5 + b.ck * 1.2 + Math.sin(b.it * 3) * 0.15; m.ar.position.y = 2.5 + b.ck * 1.2 + Math.cos(b.it * 3) * 0.15;
    m.body.position.y = Math.sin(b.it * 2) * 0.18; m.body.rotation.z = Math.sin(b.it * 1.3) * 0.05;
  },
  weakAt: (b) => [b.x, b.y + 5.4, b.z + 1.2],
  attacks: [
    // ひとだまの かべ(すきまが うごく → たて で ぬける)
    function* (b) {
      b.cast = true; B.warn(); yield 0.6;
      let g = clamp(B.leaderX() + rnd(-2.5, 2.5), -3.6, 3.6);
      for (let i = 0; i < 2; i++) { B.wall(b, g, 2.5, 7, { dmg: 11, b: { color: '#b08aff' } }); g = clamp(g + (Math.random() < 0.5 ? -3 : 3), -3.6, 3.6); yield 1.15; }
      b.cast = false; yield 0.8;
    },
    // きえて でて、たての ひかりで ねらう
    function* (b) {
      for (let i = 0; i < 2; i++) { yield* B.warp(b, rnd(-3.2, 3.2), 0.8); B.warn(); B.snipe(0.95, 18, { color: '#d08aff' }); yield 0.6; }
      yield 0.9;
    },
    // ユウレイを よぶ + おうぎの たま
    function* (b) { b.cast = true; B.summon(b, 'yurei', 2, { hpMul: 0.6 }); yield 0.7; B.fan(b, 5, 1.0, 7.5, { dmg: 10, b: { color: '#b08aff' } }); yield 1.0; b.cast = false; yield 0.6; },
    // 4つの わが おいかけてくる
    function* () { B.warn(); for (let i = 0; i < 4; i++) { B.circle(clamp(B.leaderX() + rnd(-0.8, 0.8), -4.2, 4.2), rnd(-1.2, 0.3), 1.45, 0.95, 16); yield 0.5; } yield 0.9; },
    // みつまたの ひかり(ひかりの あいだ に はいる)
    function* (b) { b.cast = true; B.warn(); B.trident(1.15, 17, { color: '#d08aff' }); yield 1.4; b.cast = false; yield 0.6; },
  ],
  // 大わざ「おおきな のろい」: 1つの れつ だけ あいている → あたまの ほうせき が じゃくてんに
  big: function* (b) {
    B.warn(); B.say(b, 'おおきな のろい!'); b.cast = true; yield 0.6;
    const safe = Math.floor(Math.random() * 4);
    B.lanes([safe], 1.5, 22, { color: '#b06aff' }); yield 1.7; b.cast = false; yield 0.4;
  },
});
