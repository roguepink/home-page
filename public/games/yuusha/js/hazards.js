// 章のしかけ(道の上の あぶない物)。
//   1 丸太 / 2 倒れる木 / 3 落石 / 4 せり上がる墓石 / 5 溶岩の川・火の玉 / 6 すべる床・つらら / 7 細い橋・突風 / 8 毒の沼 / 9 矢の雨・はね橋・大砲
//   足すときは HAZARDS に1つ書く: { make() 形(無くてもよい), init(h,o), update(h,dt) → false で消える, draw(h,batch), danger(h,S,depth) → 自動プレイ用 }
//   danger は「いま よけるべき左右の はんい」を返す: { bad: [[x0,x1],…], form: 'tate'(この形が らく), soft: はしの判定を ゆるく }
import * as THREE from '../vendor/three/build/three.module.js';
import { G } from './state.js';
import { Batch, Engine } from './engine.js';
import { P, merge, box, cyl, cone, ico, sph, lambert } from './geo.js';
import { Fx } from './fx.js';
import { Sfx } from './sfx.js';
import { Party } from './party.js';
import { Zones } from './bullets.js';
import { rnd } from './util.js';

const batches = {};
let floorB = null;        // 地面にしく板(溶岩・沼・氷・橋のまわりの穴)。色は1枚ずつ変えられる
const dmgOf = (v) => v * G.scale.dmg;
function floor() {
  if (!floorB) floorB = new Batch(merge([P(box(1, 0.01, 1), '#ffffff', { shade: 1 })]), new THREE.MeshBasicMaterial({ vertexColors: true, fog: true }), 60, { order: 0 });
  return floorB;
}
// 横に長い物(丸太・倒れた木・墓石)に さわったか
function touchBar(h, dmg, hd = 0.75) {
  for (const m of Party.members) {
    if (!m.alive || h.hit.has(m.id)) continue;
    if (Math.abs(m.z - h.z) < hd && m.x > h.x - h.hw - 0.3 && m.x < h.x + h.hw + 0.3) { h.hit.add(m.id); Party.hit(m, dmg); }
  }
}
// もうすぐ隊に とどく?(前のはし z1 が あと sec 秒以内に来て、うしろのはし z0 が まだ通りすぎていない)
const soon = (z0, z1, S, depth, sec) => (-0.5 - z1) / Math.max(1, S) < sec && z0 < depth + 0.6;

// 空から落ちてくる物(落石・火の玉・つらら・大砲の玉)。赤い丸に落ちる
function faller(geo, c) {
  return {
    make: geo, max: c.max || 12,
    init(h, o) {
      h.r = o.r || c.r; h.land = false; h.fallT = c.fall || 0.7;
      // o.t を書くと「その場に t 秒後」(ボスの技など)。書かなければ 道といっしょに流れて、隊の少し前で落ちる
      const t = o.t || Math.max(0.9, (-2.5 - h.z) / Math.max(1, G.scroll));
      h.zone = Zones.add({ shape: 'circle', x: h.x, z: h.z, r: h.r, t, dmg: dmgOf(o.dmg || c.dmg), ground: !o.t, quiet: true, onFire: (z) => { h.land = true; h.lt = 0; h.z = z.z; Engine.shake(c.shake || 0.45); Sfx.play(c.sfx || 'slam'); Fx.burst(h.x, 0.4, h.z, c.color, 12, 5, 0.5, 0.5); Fx.ringOut(h.x, h.z, 0.4, h.r * 1.3, 0.3, c.ring || '#ffb070'); } });
    },
    update(h, dt) { if (h.land) { h.lt += dt; h.z += G.scroll * dt; return h.lt < 0.5; } h.z = h.zone.z; return G.zones.includes(h.zone) || h.land; },
    draw(h, b) {
      if (h.land) { const s = h.r * (1 - h.lt * 1.6); if (s > 0) b.add(h.x, s * 0.5, h.z, s, s * 0.7, s); return; }
      const t = h.zone.t, F = h.fallT;
      if (t < F) {
        const k = t / F, y = k * (c.h0 || 13), ax = c.arc ? k * k * c.arc : 0;      // arc: 奥から弧をえがいて飛んでくる
        b.add(h.x, y + h.r * 0.6, h.z - ax, h.r * 0.9, h.r * (c.tall || 0.9), h.r * 0.9, c.spin ? t * 6 : 0, c.spin ? t * 4 : 0, 0);
        if (c.glow) { Fx.g(h.x, y + h.r * 0.6, h.z - ax, h.r * 3.2, c.glow, 1); Fx.g(h.x, y + h.r * 1.6, h.z - ax, h.r * 1.8, c.glow, 0.6); }
        Fx.shadow.add(h.x, 0.04, h.z, h.r * 2 * (1 - k), 1, h.r * 2 * (1 - k));
      }
    },
  };
}
// 地面の あぶない所(溶岩の川・毒の沼)。上に立っていると ダメージ
function pool(c) {
  return {
    init(h, o) { h.hw = o.hw || 1.6; h.hd = o.hd || 7; h.dmg = o.dmg || c.dmg; h.tick = 0; h.life = o.life || 0; h.last = {}; },      // life: この秒で消える(ボスの技用)
    update(h, dt) {
      h.z += G.scroll * dt;
      // 同じ人には 1.1秒に1回まで(立ちつづけても すぐには たおれない)
      for (const m of Party.members) if (m.alive && Math.abs(m.z - h.z) < h.hd && Math.abs(m.x - h.x) < h.hw - 0.05 && !(h.t < (h.last[m.id] || 0))) { if (Party.hit(m, dmgOf(h.dmg))) { h.last[m.id] = h.t + 1.1; Sfx.play(c.sfx); } }
      return h.z - h.hd < 9 && !(h.life && h.t > h.life);
    },
    draw(h) {
      const f = floor(), p = 0.85 + 0.15 * Math.sin(h.t * 5), A = c.a, B2 = c.b, E = c.edge;
      f.add(h.x, 0.006, h.z, h.hw * 2 + 0.5, 1, h.hd * 2 + 0.5, 0, 0, 0, E[0], E[1], E[2]);
      f.add(h.x, 0.012, h.z, h.hw * 2, 1, h.hd * 2, 0, 0, 0, A[0], A[1], A[2]);
      f.add(h.x + Math.sin(h.t * 1.3) * 0.15, 0.018, h.z, h.hw * 1.1, 1, h.hd * 1.75, 0, 0, 0, B2[0] * p, B2[1] * p, B2[2] * p);
      if (c.glow) for (let z = h.z - h.hd + 1; z < h.z + h.hd; z += 3.2) if (z > -60 && z < 6) Fx.g(h.x, 0.5, z, h.hw * 3, c.glow, 0.55 * p);
      if (Math.random() < 0.25) Fx.spark(h.x + rnd(-h.hw, h.hw) * 0.8, 0.15, h.z + rnd(-h.hd, h.hd), c.spark, rnd(0.25, 0.5), 0.5, 2.2);
    },
    danger(h, S, depth) { return soon(h.z - h.hd, h.z + h.hd, S, depth, 3.4) ? { bad: [[h.x - h.hw, h.x + h.hw]], form: h.hw > 1.2 ? 'tate' : null, soft: true } : null; },
  };
}
// 道が とぎれて 細い橋だけ残る。橋から はみ出すと 落ちて ダメージ(たて で わたる)
function bridge(c) {
  return {
    init(h, o) { h.hw = o.hw || 1.3; h.hd = o.hd || 5; h.dmg = o.dmg || c.dmg; },
    update(h, dt) {
      h.z += G.scroll * dt;
      for (const m of Party.members) {
        if (!m.alive || h.hit.has(m.id)) continue;
        if (Math.abs(m.z - h.z) < h.hd - 0.4 && Math.abs(m.x - h.x) > h.hw + 0.12) { h.hit.add(m.id); if (Party.hit(m, dmgOf(h.dmg))) { Fx.num(m.x, 2.4, m.z, 'おっと!', 'hurt'); Fx.burst(m.x, 0.3, m.z, c.burst, 8, 3, 0.5, 0.5); Sfx.play('splash'); } }
      }
      return h.z - h.hd < 9;
    },
    draw(h) {
      const f = floor(), g = (G.ch && G.ch.theme.gap) || c.gap, e = c.edge, r = c.rail, xl = h.x - h.hw, xr = h.x + h.hw, L = h.hd * 2;
      // 橋の左右の「穴」
      if (xl > -5.3) { f.add((xl - 5.3) / 2, 0.008, h.z, xl + 5.3, 1, L, 0, 0, 0, g[0], g[1], g[2]); f.add((xl - 5.3) / 2, 0.014, h.z, (xl + 5.3) * 0.7, 1, L * 0.82, 0, 0, 0, g[0] * 0.72, g[1] * 0.72, g[2] * 0.72); }
      if (xr < 5.3) { f.add((xr + 5.3) / 2, 0.008, h.z, 5.3 - xr, 1, L, 0, 0, 0, g[0], g[1], g[2]); f.add((xr + 5.3) / 2, 0.014, h.z, (5.3 - xr) * 0.7, 1, L * 0.82, 0, 0, 0, g[0] * 0.72, g[1] * 0.72, g[2] * 0.72); }
      // 穴のふち と 橋の手すり
      f.add(0, 0.02, h.z - h.hd, 10.6, 1, 0.25, 0, 0, 0, e[0], e[1], e[2]); f.add(0, 0.02, h.z + h.hd, 10.6, 1, 0.25, 0, 0, 0, e[0], e[1], e[2]);
      f.add(xl, 0.2, h.z, 0.16, 40, L, 0, 0, 0, r[0], r[1], r[2]); f.add(xr, 0.2, h.z, 0.16, 40, L, 0, 0, 0, r[0], r[1], r[2]);
      if (h.z > -50 && h.z + h.hd < 0) Fx.beam.add(h.x, 0, h.z + h.hd, 1.1, 5, 1, 0, 0, 0, 0.25, 0.6, 0.3);      // 橋の入口の 目じるし
    },
    danger(h, S, depth) { return soon(h.z - h.hd, h.z + h.hd, S, depth, 2.6) ? { bad: [[-9, h.x - h.hw], [h.x + h.hw, 9]], form: 'tate', soft: true } : null; },
  };
}

export const HAZARDS = {
  // 転がる丸太(1章): 道の一部をふさいで転がってくる。あいている方へ よける
  log: {
    make: () => merge([P(cyl(0.55, 0.55, 1, 9), '#9a6a3a', { r: [0, 0, Math.PI / 2], shade: 0.6 }), P(cyl(0.56, 0.56, 0.06, 9), '#d9b87a', { p: [0.5, 0, 0], r: [0, 0, Math.PI / 2] }), P(cyl(0.56, 0.56, 0.06, 9), '#d9b87a', { p: [-0.5, 0, 0], r: [0, 0, Math.PI / 2] })]),
    init(h, o) { h.hw = o.hw || 2.4; h.speed = o.speed || 6; h.rot = 0; },
    update(h, dt) { h.z += (G.scroll + h.speed) * dt; h.rot += dt * 9; touchBar(h, dmgOf(14)); return h.z < 9; },
    draw(h, b) { b.add(h.x, 0.55, h.z, h.hw * 2, 1, 1, 0, h.rot, 0); if (h.z < -2) Fx.warnRect.add(h.x, 0.04, Math.min(-1, h.z + 7), h.hw * 2, 1, 12, 0, 0, 0, 0.85, 0.15, 0.1); Fx.shadow.add(h.x, 0.03, h.z, h.hw * 2.2, 1, 1.6); },
    danger(h, S) { const t = -h.z / (S + h.speed); return t < 2.4 && t > -0.3 ? { bad: [[h.x - h.hw, h.x + h.hw]] } : null; },
  },
  // 倒れてくる木(2章): 道のわきの木が、赤い所へ倒れる。倒れたあとも じゃま
  tree: {
    make: () => merge([P(cyl(0.4, 0.5, 5.6, 7), '#6a4a2a', { p: [0, 2.8, 0], shade: 0.6 }), P(ico(1.5, 0), '#2f7a3a', { p: [0, 6, 0] }), P(ico(1.1, 0), '#3a8a44', { p: [0.4, 7.1, 0.2] })]),
    init(h, o) { h.side = o.side || (h.x < 0 ? -1 : 1); h.hw = 2.8; h.x = h.side * 2.3; h.fall = 0; h.fell = false; },
    update(h, dt) {
      h.z += G.scroll * dt;
      if (h.z > -11 && h.fall < 1) { h.fall = Math.min(1, h.fall + dt / 0.6); if (h.fall >= 1 && !h.fell) { h.fell = true; Engine.shake(0.5); Sfx.play('slam'); Fx.burst(h.x, 0.4, h.z, '#8ad06a', 12, 5, 0.5, 0.5); } }
      if (h.fell) touchBar(h, dmgOf(15));
      return h.z < 9;
    },
    draw(h, b) {
      const a = h.fall * h.fall * (Math.PI / 2 - 0.06);
      b.add(h.side * 5.4, 0, h.z, 1, 1, 1, 0, 0, h.side * a);
      if (!h.fell && h.z > -46) Fx.warnRect.add(h.x, 0.05, h.z, h.hw * 2, 1, 1.6, 0, 0, 0, 0.95 * (0.7 + 0.3 * Math.sin(h.z * 3)), 0.15, 0.1);
    },
    danger(h, S, depth) { return h.z > -26 && h.z < depth + 1 ? { bad: [[h.x - h.hw, h.x + h.hw]] } : null; },
  },
  // 落石(3章): 赤い丸に 岩が落ちてくる
  rock: faller(() => merge([P(ico(1, 0), '#7a7468', { shade: 0.5 })]), { r: 1.35, dmg: 16, color: '#c8c0b0', spin: true }),
  // せり上がる墓石(4章): 地面の印の所から 墓石が せり上がって、道をふさぐ
  grave: {
    make: () => merge([P(box(1.5, 1.5, 0.5), '#8a8ea8', { p: [0, 0.75, 0], shade: 0.55 }), P(cyl(0.75, 0.75, 0.5, 9), '#8a8ea8', { p: [0, 1.5, 0], r: [Math.PI / 2, 0, 0], shade: 0.8 }), P(box(1.8, 0.24, 0.8), '#6a6e88', { p: [0, 0.12, 0] }), P(box(0.8, 0.09, 0.06), '#5a5e78', { p: [0, 1.35, 0.27] }), P(box(0.55, 0.09, 0.06), '#5a5e78', { p: [0, 1.1, 0.27] })]),
    max: 16,
    init(h, o) { h.hw = 0.8; h.up = 0; h.s = o.s || 1; },
    update(h, dt) {
      h.z += G.scroll * dt;
      if (h.z > -25 && h.up < 1) { if (h.up === 0) { Sfx.play('slam'); Fx.burst(h.x, 0.2, h.z, '#b0b4d0', 8, 3, 0.4, 0.5); } h.up = Math.min(1, h.up + dt / 0.45); }
      if (h.up >= 0.6) touchBar(h, dmgOf(13), 0.6);
      return h.z < 9;
    },
    draw(h, b) {
      const k = h.up, e = k * k * (3 - 2 * k);
      if (k > 0) { b.add(h.x + (k < 1 ? Math.sin(h.t * 60) * 0.04 : 0), -2.3 * (1 - e) * h.s, h.z, h.s, h.s, h.s); Fx.shadow.add(h.x, 0.03, h.z, 2.2 * e, 1, 1.3 * e); }
      if (k < 1 && h.z > -52) { const bl = 0.7 + 0.3 * Math.sin(h.t * 16); Fx.warn.add(h.x, 0.05, h.z, 2.1, 1, 2.1, 0, 0, 0, 0.95 * bl, 0.15, 0.25); Fx.g(h.x, 0.3, h.z, 1.6, [0.5, 0.6, 1], 0.6 * bl); }
    },
    danger(h, S, depth) { return h.z > -34 && h.z < depth + 0.8 ? { bad: [[h.x - h.hw, h.x + h.hw]], form: 'tate', soft: true } : null; },
  },
  // 溶岩の川(5章): 道が左右に割れる。川の上に立つと あつい
  lava: pool({ dmg: 10, sfx: 'fire', a: [1.6, 0.5, 0.08], b: [2.4, 1.5, 0.3], edge: [0.28, 0.1, 0.06], glow: [1, 0.35, 0.05], spark: '#ffb03a' }),
  // 火の玉(5章): 火山から飛んでくる
  fireball: faller(() => merge([P(ico(1, 1), '#ff7a2a', { shade: 1 }), P(cone(0.7, 1.6, 6), '#ffd04a', { p: [0, 1.2, 0], shade: 1 })]), { r: 1.3, dmg: 16, color: '#ff8a3a', ring: '#ffb03a', glow: [1, 0.45, 0.1], sfx: 'fire', h0: 16 }),
  // すべる床(6章): この上では 左右の動きが 流れる(ダメージは無い)
  icefloor: {
    init(h, o) { h.hd = o.hd || 9; },
    update(h, dt) { h.z += G.scroll * dt; if (h.z + h.hd > -0.5 && h.z - h.hd < 3) G.slip = 1; return h.z - h.hd < 9; },
    draw(h) {
      const f = floor();
      f.add(0, 0.008, h.z, 10.3, 1, h.hd * 2, 0, 0, 0, 0.62, 0.86, 1.0);
      for (let i = 0; i < 5; i++) { const z = h.z - h.hd + (i + 0.5) * (h.hd * 2 / 5); f.add(((i * 37) % 7) - 3, 0.016, z, 2.6 + (i % 3), 1, 0.16, 0.5 + i, 0, 0, 0.95, 1, 1); }
      if (Math.random() < 0.4) Fx.spark(rnd(-4.8, 4.8), 0.12, h.z + rnd(-h.hd, h.hd), '#ffffff', rnd(0.2, 0.45), 0.3, 0);
    },
    danger() { return null; },
  },
  // つらら(6章): 天井から落ちる
  icicle: faller(() => merge([P(cone(0.55, 2.6, 6), '#bfeaff', { r: [Math.PI, 0, 0], shade: 1 }), P(cone(0.3, 1.5, 5), '#e8f8ff', { p: [0.4, 0.4, 0.1], r: [Math.PI, 0, 0], shade: 1 })]), { r: 1.05, dmg: 15, color: '#bff0ff', ring: '#9ae6ff', sfx: 'ice', max: 16, tall: 1.2, h0: 14, fall: 0.6 }),
  // 細い橋(7章): 雲の道が とぎれる
  bridge: bridge({ dmg: 15, gap: [0.42, 0.62, 0.95], edge: [1.2, 1.2, 1.25], rail: [1.3, 1.05, 0.5], burst: '#ffffff' }),
  // はね橋(9章): 城の ほり に かかる橋
  moat: bridge({ dmg: 16, gap: [0.1, 0.2, 0.42], edge: [0.45, 0.45, 0.5], rail: [0.55, 0.36, 0.2], burst: '#7ab0ff' }),
  // 突風(7章): 予告のあと、左右に流される
  gust: {
    init(h, o) { h.dir = o.dir || (Math.random() < 0.5 ? -1 : 1); h.warnT = 1.3; h.blow = o.blow || 2.4; h.pow = o.pow || 5.2; h.x = 0; h.z = -8; },
    update(h, dt) {
      if (h.t < h.warnT) return true;
      if (!h.on) { h.on = true; Sfx.play('wind'); }
      if (h.t < h.warnT + h.blow) { G.wind = h.dir * h.pow; return true; }
      return false;
    },
    draw(h) {
      const on = h.t >= h.warnT, n = on ? 9 : 4, c = on ? [0.9, 1, 1] : [1, 0.85, 0.3];
      for (let i = 0; i < n; i++) {
        const ph = (h.t * (on ? 2.6 : 1.2) + i * 0.37) % 1, z = -26 + ((i * 53) % 29), x0 = h.dir > 0 ? -5.5 + ph * 9 : 5.5 - ph * 9;
        Fx.seg(x0, 0.6 + (i % 3) * 0.7, z, x0 + h.dir * (on ? 3.2 : 1.6), z, 0.3, c, on ? 0.7 : 0.9 * (0.5 + 0.5 * Math.sin(h.t * 18)));
      }
    },
    danger() { return null; },
  },
  // 毒の沼(8章)
  swamp: pool({ dmg: 8, sfx: 'puff', a: [0.34, 0.14, 0.5], b: [0.62, 0.3, 0.85], edge: [0.12, 0.06, 0.18], glow: [0.4, 0.15, 0.6], spark: '#b0ff6a' }),
  // 大砲の玉(9章): 城から 弧をえがいて飛んでくる。大きい
  cannon: faller(() => merge([P(ico(1, 1), '#3a3a44', { shade: 0.6 }), P(cyl(0.2, 0.2, 0.3, 6), '#8a6a3a', { p: [0, 0.95, 0] })]), { r: 1.9, dmg: 20, color: '#ffb04a', ring: '#ff8a3a', sfx: 'explode', shake: 0.8, arc: 26, h0: 12, fall: 0.9, spin: true, glow: [0.5, 0.2, 0.05] }),
  // 矢の雨(9章): たての帯に 矢が降る。あいている列へ
  arrows: {
    init(h, o) {
      h.hw = o.hw || 1.15; h.hd = o.hd || 3.2;
      const t = Math.max(1.0, (0.6 - h.z) / Math.max(1, G.scroll));
      h.zone = Zones.add({ shape: 'rect', x: h.x, z: h.z, hw: h.hw, hd: h.hd, t, dmg: dmgOf(o.dmg || 13), ground: true, quiet: true, onFire: (z) => { h.done = true; Fx.burst(z.x, 0.3, z.z, '#fff0c0', 8, 3, 0.4, 0.3); Sfx.play('arrow'); } });
    },
    update(h) { return !h.done && G.zones.includes(h.zone); },
    draw(h) {
      const z = h.zone, t = z.t; if (t > 0.6) return;
      for (let i = 0; i < 4; i++) { const ph = ((h.t * 3 + i * 0.29) % 1); Fx.beam.add(z.x + (((i * 7 + Math.floor(h.t * 9)) % 5) - 2) * h.hw * 0.4, ph * 3, z.z + ((i * 13) % 7 - 3) * h.hd * 0.3, 0.16, 2.6 * (1 - ph) + 0.6, 1, 0, 0, 0, 1, 0.95, 0.7); }
    },
    danger(h) { return h.zone.t < 2.4 ? { bad: [], form: 'tate' } : null; },      // よける場所は 赤い帯(Zones)として 自動プレイが見る。ここでは「たて が らく」だけ伝える
  },
};

export const Hazards = {
  // kind = HAZARDS の名前、x = 左右、o = { z, … }
  add(kind, x, o = {}) {
    const def = HAZARDS[kind]; if (!def) { console.warn('しかけの名前が ちがいます:', kind); return null; }
    if (def.make && !batches[kind]) batches[kind] = new Batch(def.make(), lambert(), def.max || 12, { colors: false });
    const h = { kind, def, x, z: o.z != null ? o.z : -56, hit: new Set(), t: 0 };
    const src = G.src; if (!G.boss) G.src = kind; def.init(h, o); G.src = src;
    G.hazards.push(h);
    return h;
  },
  update(dt) {
    const list = G.hazards;
    for (let i = list.length - 1; i >= 0; i--) { const h = list[i]; h.t += dt; G.src = h.kind; if (!h.def.update(h, dt)) list.splice(i, 1); }
  },
  draw() {
    for (const k in batches) batches[k].begin();
    if (floorB) floorB.begin();
    for (const h of G.hazards) h.def.draw(h, batches[h.kind]);
    for (const k in batches) batches[k].end();
    if (floorB) floorB.end();
  },
};
