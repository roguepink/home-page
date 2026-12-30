// 魔物(ザコ): 形・動き・ダメージ・たおした時。同じ魔物はまとめて1回で描く。
//   新しい魔物を足すときは、下の defEnemy('名前', {…}) を1つ書く(数字は config.js の ENEMIES に)。
import * as THREE from '../vendor/three/build/three.module.js';
import { CONFIG } from './config.js';
import { G } from './state.js';
import { Engine, Batch } from './engine.js';
import { P, merge, box, sph, cyl, cone, ico, lambert } from './geo.js';
import { Fx } from './fx.js';
import { Sfx } from './sfx.js';
import { Party } from './party.js';
import { EBullets, Zones } from './bullets.js';
import { Pickups } from './pickups.js';
import { Save } from './save.js';
import { clamp, rnd, damp } from './util.js';

const TYPES = {};
let uid = 1;
const EYE_W = '#ffffff', EYE_B = '#20182a';
const eyes = (x, y, z, s = 1) => [P(sph(0.13 * s, 6, 5), EYE_W, { p: [-x, y, z], shade: 1 }), P(sph(0.13 * s, 6, 5), EYE_W, { p: [x, y, z], shade: 1 }), P(sph(0.07 * s, 5, 4), EYE_B, { p: [-x, y, z + 0.09 * s] }), P(sph(0.07 * s, 5, 4), EYE_B, { p: [x, y, z + 0.09 * s] })];

// def = { name, color(はじける光の色), fly, geo() 形(顔は +z = カメラ側), max 同時に描く数, mat 材質(省略可),
//         init(e), update(e, dt) 動き, draw(e, b, r,g,b) 描き方, onDeath(e) }
export function defEnemy(id, def) {
  def.id = id; def.stat = CONFIG.ENEMIES[id] || def.stat; def.max = def.max || 40;
  TYPES[id] = def;
}

// ふつうの動き: 地面といっしょに手前へ + 自分の速さ
function advance(e, dt, mul = 1) { e.z += (G.scroll + e.speed * mul) * dt; }
function seek(e, dt, sp) { const l = Party.leader(); if (l) e.x += clamp(l.x - e.x, -sp * dt, sp * dt); }

defEnemy('purun', {
  name: 'プルン', color: '#ffa08a', max: 60,
  // 四角い 2だんゼリー(下 もも色・上 きみどり)+ 足 + ふたば。青い しずく形には しない
  geo: () => { const q4 = (rt, rb, h) => { const g = cyl(rt * 1.414, rb * 1.414, h, 4); g.rotateY(Math.PI / 4); return g; }; return merge([P(q4(0.45, 0.5, 0.5), '#ff9d8a', { p: [0, 0.35, 0] }), P(q4(0.38, 0.44, 0.24), '#c0e050', { p: [0, 0.72, 0], shade: 0.85 }), ...[-1, 1].flatMap((q) => [P(box(0.2, 0.12, 0.28), '#e8705f', { p: [q * 0.25, 0.06, 0.08] }), P(sph(0.13, 6, 4), '#5ab83a', { p: [q * 0.12, 0.92, 0], r: [0, 0, q * 0.5], s: [1.25, 0.5, 0.8] }), P(sph(0.1, 6, 5), '#3a2030', { p: [q * 0.2, 0.44, 0.47], s: [0.8, 1.3, 0.5], shade: 1 }), P(sph(0.035, 4, 3), '#ffffff', { p: [q * 0.2 - 0.03, 0.5, 0.52], shade: 1 })]), P(box(0.14, 0.07, 0.04), '#3a2030', { p: [0, 0.27, 0.5], shade: 1 })]); },
  init(e) { e.ph = rnd(0, 6); },
  update(e, dt) { advance(e, dt); seek(e, dt, 0.7); e.y = Math.abs(Math.sin(e.t * 6 + e.ph)) * 0.45; },
  draw(e, b, r, g, bl) { const q = Math.sin(e.t * 6 + e.ph), sq = 1 + 0.18 * Math.abs(q) - 0.1; b.add(e.x, e.y, e.z, e.s * (2 - sq), e.s * sq, e.s * (2 - sq), 0, 0, 0, r, g, bl); },
});

defEnemy('basaky', {
  name: 'バサリン', color: '#b08aff', fly: true, max: 30,
  geo: () => merge([P(sph(0.33, 8, 6), '#8a5ad8', { p: [0, 0.1, 0] }), P(cone(0.24, 0.5, 6), '#7a4ac8', { p: [0, -0.32, -0.06], r: [Math.PI, 0, 0] }), P(sph(0.3, 8, 5), '#fff0f8', { p: [0, -0.16, 0.06], s: [1.15, 0.5, 1], shade: 0.9 }), ...[-1, 1].flatMap((q) => [P(cone(0.17, 0.62, 5), '#8a5ad8', { p: [q * 0.3, 0.56, 0], r: [0, 0, q * -0.42] }), P(cone(0.09, 0.42, 4), '#ff9ac8', { p: [q * 0.3, 0.53, 0.09], r: [0, 0, q * -0.42], shade: 1 })]), P(box(0.9, 0.04, 0.5), '#5a3aa8', { p: [-0.7, 0.05, 0], r: [0, 0, 0.3] }), P(box(0.9, 0.04, 0.5), '#5a3aa8', { p: [0.7, 0.05, 0], r: [0, 0, -0.3] }), P(sph(0.09, 5, 4), '#ffe04a', { p: [-0.14, 0.06, 0.32], shade: 1 }), P(sph(0.09, 5, 4), '#ffe04a', { p: [0.14, 0.06, 0.32], shade: 1 }), P(cone(0.05, 0.12, 4), '#fff', { p: [0, -0.1, 0.34], r: [Math.PI, 0, 0] })]),
  init(e) { e.y = 2.7; e.ph = rnd(0, 6); e.dive = 0; e.x0 = e.x; },
  update(e, dt) {
    if (!e.dive) {
      advance(e, dt); e.x = e.x0 + Math.sin(e.t * 2 + e.ph) * 1.2; e.y = 2.7 + Math.sin(e.t * 5) * 0.2;
      if (e.z > -15) { const l = Party.leader(); e.dive = 1; e.tx = l ? l.x : e.x; e.x0 = e.x; e.dt0 = 0; }   // 急降下を はじめる(影が先に見える)
    } else {
      e.dt0 += dt; const k = Math.min(1, e.dt0 / 1.1);
      e.z += (G.scroll + 6.5) * dt; e.x = e.x0 + (e.tx - e.x0) * k; e.y = 2.7 - 2.1 * k * k;
    }
  },
  draw(e, b, r, g, bl) { const f = 0.6 + 0.4 * Math.abs(Math.sin(e.t * 12 + e.ph)); b.add(e.x, e.y, e.z, e.s * f * 1.15, e.s, e.s, 0, e.dive ? 0.5 : 0.15, Math.sin(e.t * 6) * 0.15, r, g, bl); if (e.dive) Fx.warn.add(e.tx, 0.045, Math.min(0, e.z + 3), 1.3, 1, 1.3, 0, 0, 0, 0.9, 0.2, 0.15); },
});

defEnemy('kozuchi', {
  name: 'コヅチ', color: '#a0d060', max: 26,
  geo: () => merge([P(box(0.5, 0.46, 0.4), '#8a6a3a', { p: [0, 0.48, 0] }), P(sph(0.3, 7, 5), '#8ab850', { p: [0, 0.95, 0] }), P(cone(0.09, 0.3, 4), '#8ab850', { p: [-0.32, 1.0, 0], r: [0, 0, 1.2] }), P(cone(0.09, 0.3, 4), '#8ab850', { p: [0.32, 1.0, 0], r: [0, 0, -1.2] }), ...eyes(0.12, 0.98, 0.25, 0.8), P(box(0.16, 0.26, 0.2), '#5a4020', { p: [-0.14, 0.13, 0] }), P(box(0.16, 0.26, 0.2), '#5a4020', { p: [0.14, 0.13, 0] }), P(cyl(0.04, 0.04, 0.9, 5), '#7a4a2a', { p: [0.38, 1.1, 0] }), P(box(0.5, 0.34, 0.34), '#9aa0b0', { p: [0.38, 1.6, 0] })]),
  init(e) { e.st = 0; },
  update(e, dt) {
    if (e.st === 0) {
      advance(e, dt); seek(e, dt, 2.6); e.y = Math.abs(Math.sin(e.t * 11)) * 0.12;
      if (e.z > -7.5) { const l = Party.leader(); e.st = 1; e.jt = 0; e.x0 = e.x; e.z0 = e.z; e.tx = l ? l.x : e.x; e.tz = -0.2; Zones.add({ shape: 'circle', x: e.tx, z: e.tz, r: 1.25, t: 0.85, dmg: e.dmg, onFire: () => { e.st = 2; e.landed = true; } }); }
    } else if (e.st === 1) {
      // とびかかって 小づちを ふりおろす(足もとに赤い丸)
      e.jt += dt; const k = Math.min(1, e.jt / 0.85);
      e.x = e.x0 + (e.tx - e.x0) * k; e.z = e.z0 + (e.tz - 0.9 - e.z0) * k; e.y = Math.sin(k * Math.PI) * 2.2;
    } else { e.y = 0; e.z += G.scroll * dt; }
  },
  contact: false,
  draw(e, b, r, g, bl) { b.add(e.x, e.y, e.z, e.s, e.s, e.s, 0, e.st === 1 ? -0.5 + e.jt * 1.4 : Math.sin(e.t * 11) * 0.12, 0, r, g, bl); },
});

defEnemy('yurei', {
  name: 'ユウレイ', color: '#e0f0ff', fly: true, max: 20,
  mat: () => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, transparent: true, opacity: 0.82 }),
  geo: () => merge([P(sph(0.5, 8, 6), '#eef4ff', { p: [0, 0.6, 0], shade: 0.9 }), P(cyl(0.5, 0.38, 0.5, 8), '#dfe8ff', { p: [0, 0.3, 0], shade: 0.8 }), P(cone(0.14, 0.3, 4), '#dfe8ff', { p: [-0.25, -0.05, 0], r: [Math.PI, 0, 0] }), P(cone(0.14, 0.3, 4), '#dfe8ff', { p: [0.05, -0.08, 0.1], r: [Math.PI, 0, 0] }), P(cone(0.14, 0.3, 4), '#dfe8ff', { p: [0.28, -0.04, -0.05], r: [Math.PI, 0, 0] }), P(sph(0.09, 5, 4), EYE_B, { p: [-0.17, 0.68, 0.43] }), P(sph(0.09, 5, 4), EYE_B, { p: [0.17, 0.68, 0.43] }), P(sph(0.07, 5, 4), '#5a4a7a', { p: [0, 0.48, 0.47], s: [1, 1.4, 1] })]),
  init(e) { e.ph = 0; e.pt = rnd(0.5, 1.5); e.vis = 1; e.shot = false; e.y = 0.9; },
  update(e, dt) {
    advance(e, dt); e.y = 0.9 + Math.sin(e.t * 3) * 0.2;
    e.pt -= dt;
    if (e.ph === 0) {      // 見えている
      e.vis = damp(e.vis, 1, 8, dt);
      if (!e.shot && e.pt < 1.1 && e.z > -40 && e.z < -6) { e.shot = true; const l = Party.leader(); if (l) { for (let i = -1; i <= 1; i++) EBullets.aim(e.x, e.z + 0.5, l.x + i * 2.6, l.z, CONFIG.ENEMY_BULLET_SPEED, { color: '#b08aff', dmg: e.dmg }); Sfx.play('shoot'); } }
      if (e.pt <= 0) { e.ph = 1; e.pt = 1.3; e.nx = clamp(e.x + rnd(-3.5, 3.5), -4.2, 4.2); }
    } else {               // すーっと消えている(こうげきが当たらない)
      e.vis = damp(e.vis, 0, 10, dt); e.hidden = e.vis < 0.3;
      e.x = damp(e.x, e.nx, 2.5, dt);
      if (e.pt <= 0) { e.ph = 0; e.pt = 2.3; e.shot = false; e.hidden = false; }
    }
  },
  contact: false,
  draw(e, b, r, g, bl) { const v = Math.max(0.001, e.vis); b.add(e.x, e.y, e.z, e.s * v, e.s * (0.4 + 0.6 * v), e.s * v, Math.sin(e.t * 2) * 0.3, 0, 0, r, g, bl); },
});

defEnemy('hanetori', {
  name: 'ハネトリ', color: '#ffc04a', fly: true, max: 16,
  geo: () => merge([P(sph(0.42, 8, 6), '#ffb03a', { p: [0, 0, 0], s: [0.9, 0.9, 1.25] }), P(sph(0.26, 7, 5), '#ffc85a', { p: [0, 0.25, 0.45] }), P(cone(0.1, 0.3, 4), '#ff6a3a', { p: [0, 0.2, 0.75], r: [Math.PI / 2, 0, 0] }), P(box(1.0, 0.05, 0.55), '#e8902a', { p: [-0.75, 0.08, -0.05], r: [0, 0, 0.25] }), P(box(1.0, 0.05, 0.55), '#e8902a', { p: [0.75, 0.08, -0.05], r: [0, 0, -0.25] }), P(box(0.3, 0.05, 0.5), '#e8902a', { p: [0, 0.05, -0.65] }), P(sph(0.06, 5, 4), EYE_B, { p: [-0.12, 0.32, 0.66] }), P(sph(0.06, 5, 4), EYE_B, { p: [0.12, 0.32, 0.66] })]),
  init(e) { e.y = 2.4; e.dir = e.x < 0 ? 1 : -1; e.drop = 0.5; },
  update(e, dt) {
    // 道を斜めに横切りながら 羽を落とす
    advance(e, dt); e.x += e.dir * 3.4 * dt; e.y = 2.4 + Math.sin(e.t * 4) * 0.15;
    if (Math.abs(e.x) > 4.6 && Math.sign(e.x) === e.dir) e.dir *= -1;
    e.drop -= dt;
    if (e.drop <= 0 && e.z > -42 && e.z < -5) { e.drop = 0.75; EBullets.fire({ x: e.x, z: e.z, y: e.y, vx: 0, vz: 2.5, ground: true, fall: 4, r: 0.4, color: '#ffd24a', dmg: e.dmg, life: 9 }); }
  },
  contact: false,
  draw(e, b, r, g, bl) { const f = 0.6 + 0.4 * Math.abs(Math.sin(e.t * 9)); b.add(e.x, e.y, e.z, e.s * f * 1.1, e.s, e.s, e.dir * 0.6, 0.1, -e.dir * 0.2, r, g, bl); },
});

defEnemy('iwakoro', {
  name: 'イワコロ', color: '#b0a898', max: 16,
  geo: () => merge([P(ico(0.9, 1), '#8a8478', { p: [0, 0, 0], shade: 0.55 }), P(sph(0.16, 6, 5), '#fff0a0', { p: [-0.3, 0.2, 0.78], shade: 1 }), P(sph(0.16, 6, 5), '#fff0a0', { p: [0.3, 0.2, 0.78], shade: 1 }), P(box(0.3, 0.07, 0.1), EYE_B, { p: [-0.3, 0.38, 0.8], r: [0, 0, -0.4] }), P(box(0.3, 0.07, 0.1), EYE_B, { p: [0.3, 0.38, 0.8], r: [0, 0, 0.4] })]),
  init(e) { e.y = 0.9 * e.s; e.roll = 0; e.multiHit = true; },
  update(e, dt) { advance(e, dt); e.roll += dt * 7; },
  draw(e, b, r, g, bl) {
    b.add(e.x, 0.9 * e.s, e.z, e.s, e.s, e.s, 0, e.roll, 0, r, g, bl);
    if (e.z < -3) Fx.warnRect.add(e.x, 0.04, e.z + 5, e.r * 1.7, 1, 9, 0, 0, 0, 0.85, 0.15, 0.1);   // 転がってくる道すじ
  },
});

const chestGeo = () => merge([P(box(1.0, 0.55, 0.7), '#9a6a30', { p: [0, 0.28, 0] }), P(cyl(0.35, 0.35, 1.0, 8, 1), '#b07a38', { p: [0, 0.56, 0], r: [0, 0, Math.PI / 2], s: [1, 1, 1] }), P(box(0.12, 0.7, 0.74), '#ffd24a', { p: [-0.32, 0.36, 0] }), P(box(0.12, 0.7, 0.74), '#ffd24a', { p: [0.32, 0.36, 0] }), P(box(0.16, 0.2, 0.06), '#ffe98a', { p: [0, 0.5, 0.36] })]);
defEnemy('chest', { name: 'たからばこ', color: '#ffd24a', max: 6, stat: { hp: 1, speed: 0, dmg: 0, xp: 0, gold: 0, r: 0.6 }, geo: chestGeo, update() {}, draw() {} });   // 形だけ(たからばこ と ねているミミッカ に使う)
defEnemy('mimikka', {
  name: 'ミミッカ', color: '#ffb04a', max: 5,
  geo: () => merge([P(box(1.0, 0.5, 0.7), '#9a6a30', { p: [0, 0.25, 0] }), P(box(1.0, 0.3, 0.7), '#b07a38', { p: [0, 0.85, -0.2], r: [-0.6, 0, 0] }), P(box(0.12, 0.52, 0.74), '#ffd24a', { p: [-0.32, 0.26, 0] }), P(box(0.12, 0.52, 0.74), '#ffd24a', { p: [0.32, 0.26, 0] }), P(box(0.5, 0.06, 0.5), '#e0405a', { p: [0, 0.52, 0.2], r: [0.2, 0, 0] }), ...[-0.36, -0.12, 0.12, 0.36].map((x) => P(cone(0.08, 0.2, 4), '#fff', { p: [x, 0.6, 0.3] })), ...[-0.24, 0, 0.24].map((x) => P(cone(0.08, 0.2, 4), '#fff', { p: [x, 0.78, 0.22], r: [Math.PI, 0, 0] })), P(sph(0.1, 5, 4), '#ffe04a', { p: [-0.2, 1.0, 0.0], shade: 1 }), P(sph(0.1, 5, 4), '#ffe04a', { p: [0.2, 1.0, 0.0], shade: 1 })]),
  init(e) { e.awake = false; },
  update(e, dt) {
    if (!e.awake) {
      // 宝箱のふり。近づく か こうげきが当たると 目をさます
      e.z += G.scroll * dt;
      if (e.z > -6.5 || e.hp < e.maxHp) { e.awake = true; Fx.num(e.x, 1.8, e.z, 'ミミッカだ!', 'hurt'); Sfx.play('warn'); }
    } else { advance(e, dt); seek(e, dt, 3.2); e.y = Math.abs(Math.sin(e.t * 9)) * 0.5; }
  },
  draw(e, b, r, g, bl) {
    if (!e.awake) { const w = Party.has('jin') ? Math.sin(e.t * 20) * 0.06 : Math.sin(e.t * 3) * 0.015; batches.chest.add(e.x, 0, e.z, e.s, e.s, e.s, w, 0, 0, r, g, bl); if (Party.has('jin')) Fx.g(e.x, 1.6, e.z, 0.6, [1, 0.3, 0.2], 1); }
    else b.add(e.x, e.y, e.z, e.s, e.s * (1 + 0.1 * Math.sin(e.t * 18)), e.s, 0, 0, 0, r, g, bl);
  },
});

defEnemy('kinokon', {
  name: 'キノコン', color: '#e070c0', max: 16,
  geo: () => merge([P(cyl(0.3, 0.38, 0.6, 7), '#f4ead8', { p: [0, 0.3, 0] }), P(sph(0.7, 9, 5), '#e0508a', { p: [0, 0.62, 0], s: [1, 0.62, 1] }), P(ico(0.13, 0), '#fff6e0', { p: [0.3, 0.98, 0.25], shade: 1 }), P(ico(0.11, 0), '#fff6e0', { p: [-0.36, 0.92, 0.05], shade: 1 }), P(ico(0.1, 0), '#fff6e0', { p: [0.02, 1.04, -0.3], shade: 1 }), ...eyes(0.13, 0.4, 0.3, 0.75)]),
  init(e) { e.puffCd = 0; e.puff = 0; },
  update(e, dt) {
    // 動かない(地面といっしょに流れる)。隊が近づくと ほうしの輪(地面に予告)
    advance(e, dt); if (e.puff > 0) e.puff -= dt; e.puffCd -= dt;
    if (e.z > -12.5 && e.z < 1 && e.puffCd <= 0) {
      e.puffCd = 2.6; e.puff = 1.1;
      Zones.add({ shape: 'circle', x: e.x, z: e.z, r: 1.9, t: 1.15, dmg: e.dmg, ground: true, quiet: true, onFire: (z) => { Fx.ringOut(z.x, z.z, 0.5, 2.2, 0.4, '#e070ff'); Fx.burst(z.x, 0.7, z.z, '#d070ff', 14, 4, 0.6, 0.6); Sfx.play('puff'); } });
    }
  },
  draw(e, b, r, g, bl) { const k = e.puff > 0 ? 1 + 0.35 * Math.sin((1.1 - e.puff) / 1.1 * Math.PI) : 1 + 0.04 * Math.sin(e.t * 4); b.add(e.x, 0, e.z, e.s * k, e.s * (2 - k), e.s * k, 0, 0, 0, r, g, bl); },
});

defEnemy('yoroimushi', {
  name: 'ヨロイムシ', color: '#8ab0d8', max: 16,
  geo: () => merge([
    P(sph(0.66, 9, 6), '#4a6a9a', { p: [0, 0.5, -0.1], s: [1, 0.72, 1.25], shade: 0.6 }), P(box(0.1, 0.5, 1.5), '#ffd24a', { p: [0, 0.78, -0.1], shade: 0.9 }),
    P(box(1.25, 0.72, 0.16), '#c8d4e8', { p: [0, 0.45, 0.72], shade: 0.7 }), P(box(1.05, 0.16, 0.2), '#8a9ab8', { p: [0, 0.84, 0.74] }),
    P(cone(0.13, 0.6, 5), '#e8f0ff', { p: [0, 0.75, 0.95], r: [1.1, 0, 0] }), P(sph(0.09, 5, 4), '#ffe04a', { p: [-0.22, 0.5, 0.82], shade: 1 }), P(sph(0.09, 5, 4), '#ffe04a', { p: [0.22, 0.5, 0.82], shade: 1 }),
    ...[-1, 1].flatMap((s) => [-0.5, 0, 0.5].map((z) => P(box(0.4, 0.09, 0.1), '#2a3a5a', { p: [s * 0.72, 0.15, z - 0.1], r: [0, 0, s * -0.5] }))),
  ]),
  init(e) { e.shell = true; e.ph = rnd(0, 6); },
  update(e, dt) { advance(e, dt); seek(e, dt, 0.9); },
  draw(e, b, r, g, bl) { b.add(e.x, Math.abs(Math.sin(e.t * 14 + e.ph)) * 0.05, e.z, e.s, e.s, e.s, 0, 0, Math.sin(e.t * 14 + e.ph) * 0.06, r, g, bl); },
});

defEnemy('madoushi', {
  name: 'マドウシ', color: '#c08aff', max: 12,
  geo: () => merge([
    P(cone(0.5, 1.1, 8), '#5a3a9a', { p: [0, 0.55, 0] }), P(cyl(0.52, 0.52, 0.08, 8), '#ffd24a', { p: [0, 0.06, 0] }), P(sph(0.3, 8, 6), '#f2caa2', { p: [0, 1.15, 0] }),
    P(sph(0.05, 5, 4), '#2a2040', { p: [-0.11, 1.2, 0.27] }), P(sph(0.05, 5, 4), '#2a2040', { p: [0.11, 1.2, 0.27] }), P(cone(0.2, 0.46, 6), '#f6f6ff', { p: [0, 0.9, 0.22], r: [Math.PI, 0, 0] }),
    P(cyl(0.46, 0.46, 0.05, 9), '#3a2670', { p: [0, 1.36, 0] }), P(cone(0.3, 0.75, 7), '#3a2670', { p: [0, 1.74, -0.05], r: [-0.2, 0, 0] }),
    P(cyl(0.035, 0.035, 1.5, 5), '#7a4a2a', { p: [0.55, 0.85, 0.1] }), P(ico(0.17, 0), '#ff6ad5', { p: [0.55, 1.72, 0.1], shade: 1 }),
  ]),
  init(e) { e.hold = 9; e.shotCd = rnd(1.2, 2.2); e.charge = 0; e.stopZ = rnd(-30, -24); },
  update(e, dt) {
    // 遠くで止まって、杖の先に光をためてから 大きい玉を撃つ。しばらくすると 歩いてくる
    if (e.z < e.stopZ || e.hold <= 0) advance(e, dt, e.hold <= 0 ? 2.5 : 1);
    else {
      e.hold -= dt; e.shotCd -= dt;
      if (e.charge > 0) {
        e.charge -= dt;
        if (e.charge <= 0) { const l = Party.leader(); if (l) { EBullets.aim(e.x + 0.55, e.z + 0.4, l.x, l.z, 6.2, { r: 0.72, y: 1.1, color: '#c05aff', dmg: e.dmg * 1.25 }); Sfx.play('shoot'); } e.shotCd = 3.1; }
      } else if (e.shotCd <= 0) e.charge = 0.85;
    }
    e.y = 0.15 + Math.sin(e.t * 3) * 0.1;
  },
  contact: false,
  draw(e, b, r, g, bl) {
    b.add(e.x, e.y, e.z, e.s, e.s, e.s, 0, 0, Math.sin(e.t * 2) * 0.05, r, g, bl);
    if (e.charge > 0) { const k = 1 - e.charge / 0.85; Fx.g(e.x + 0.55 * e.s, e.y + 1.72 * e.s, e.z + 0.1, 0.6 + 2.2 * k, [0.8, 0.35, 1], 1); Fx.g(e.x + 0.55 * e.s, e.y + 1.72 * e.s, e.z + 0.1, 0.8 * k, [1, 1, 1], 1); }
  },
});

// ずかん用: 魔物の名前・色・ひとこと(iro = 章ごとの色ちがいの名前、ura = うらのせかい での名前と色)
export const ENEMY_INFO = {
  purun: { name: 'プルン', color: '#ffa08a', text: 'ぷるぷる はねて むれで くる。よこ の たいれつが きく', iro: ['もりプルン', 'いしプルン', 'おばけプルン', 'ほのおプルン', 'こおりプルン', 'くもプルン', 'やみプルン', 'てつプルン', 'まおうプルン'], ura: { name: 'くさったプルン', color: '#9aa84a' } },
  basaky: { name: 'バサリン', color: '#8a5ad8', text: 'そらから きゅうこうか。かげを みて よけよう', iro: ['どうくつバサリン', 'ほのおバサリン', 'ゆきバサリン', 'かぜバサリン', 'やみバサリン'], ura: { name: 'はいバサリン', color: '#8a8490' } },
  kozuchi: { name: 'コヅチ', color: '#8ab850', text: 'とびかかって こづちを ふりおろす。あかい まるから にげよう', iro: ['はかもりコヅチ', 'ようがんコヅチ', 'ゆきコヅチ', 'しろのコヅチ'], ura: { name: 'のろいコヅチ', color: '#a04a6a' } },
  yurei: { name: 'ユウレイ', color: '#e0f0ff', text: 'すーっと きえて たまを 3つ うつ。みえる ときに たおそう', iro: ['ひのたまユウレイ', 'ゆきユウレイ', 'やみユウレイ'], ura: { name: 'おんりょう', color: '#c06a6a' } },
  hanetori: { name: 'ハネトリ', color: '#ffb03a', text: 'ななめに よこぎって はねを おとす', iro: ['ひのこハネトリ', 'こおりハネトリ', 'かみなりハネトリ'], ura: { name: 'はいいろハネトリ', color: '#9a9088' } },
  mimikka: { name: 'ミミッカ', color: '#ffb04a', text: 'たからばこの ふりを している。たおすと いい たから', ura: { name: 'わなミミッカ', color: '#a05a8a' } },
  iwakoro: { name: 'イワコロ', color: '#8a8478', text: 'まっすぐ ころがって くる。たて に ならぶと よけやすい', iro: ['ようがんイワコロ', 'こおりイワコロ', 'てつイワコロ'], ura: { name: 'もえがらイワコロ', color: '#6a4a44' } },
  kinokon: { name: 'キノコン', color: '#e0508a', text: 'うごかない。ちかづくと ほうしの わを だす', iro: ['どくキノコン', 'こおりキノコン'], ura: { name: 'くされキノコン', color: '#7a8a3a' } },
  yoroimushi: { name: 'ヨロイムシ', color: '#4a6a9a', text: 'まえからは かたい。よこから か つらぬく こうげきで', iro: ['ようがんヨロイムシ', 'こおりヨロイムシ', 'てつヨロイムシ'], ura: { name: 'さびヨロイムシ', color: '#9a5a3a' } },
  madoushi: { name: 'マドウシ', color: '#5a3a9a', text: 'とおくから おおきな たまを うつ。さきに たおしたい', iro: ['ほのおマドウシ', 'こおりマドウシ', 'やみマドウシ'], ura: { name: 'うらマドウシ', color: '#8a2a4a' } },
};
// うらのせかい での色(もとの色に掛ける)
const URA_TINT = { purun: [0.95, 1.05, 0.4], basaky: [0.75, 0.75, 0.75], kozuchi: [1.25, 0.6, 0.8], yurei: [1.1, 0.6, 0.6], hanetori: [0.7, 0.72, 0.8], mimikka: [0.9, 0.6, 0.9], iwakoro: [0.9, 0.6, 0.55], kinokon: [0.7, 1.0, 0.45], yoroimushi: [1.5, 0.8, 0.5], madoushi: [1.4, 0.5, 0.6] };

const batches = {};

export const Enemies = {
  TYPES,
  init() {
    for (const id in TYPES) { const d = TYPES[id]; batches[id] = new Batch(d.geo(), d.mat ? d.mat() : lambert(), d.max); }
  },
  batch(id) { return batches[id]; },

  // o = { hpMul, elite, tint:[r,g,b], scale, speedMul, drop:'chest', vars… }
  spawn(type, x, z, o = {}) {
    const def = TYPES[type]; if (!def) { console.warn('魔物の名前が ちがいます:', type); return null; }
    let n = 0; for (const e of G.enemies) if (!e.dead) n++;
    if (n >= CONFIG.MAX_ENEMIES) return null;
    const st = def.stat, el = o.elite ? CONFIG.ELITE : null;
    const hp = st.hp * G.scale.hp * (o.hpMul || 1) * (el ? el.hp : 1) * (G.buffs.curse ? CONFIG.GATE.curseHp : 1);
    const s = (o.scale || 1) * (el ? el.scale : 1);
    const tint = o.tint || (G.ura && URA_TINT[type]) || (G.ch && G.ch.tint && G.ch.tint[type]) || null;
    const usp = G.ura ? (st.speed > 0 ? CONFIG.URA.speed : 2 - CONFIG.URA.speed) : 1;
    const e = { uid: uid++, type, def, x, y: 0, z, t: 0, hp, maxHp: hp, r: st.r * s, s, speed: st.speed * (o.speedMul || 1) * usp, dmg: st.dmg * G.scale.dmg * (el ? el.dmg : 1),
      xp: st.xp * (el ? el.xp : 1), gold: st.gold * (el ? el.gold : 1), fly: !!def.fly, elite: !!o.elite, tint, flash: 0, burnT: 0, burnAcc: 0, slowT: 0, frozenT: 0, kb: 0, dead: false, hidden: false, hitDone: false, drop: o.drop || null };
    if (def.init) def.init(e, o);
    if (o.set) Object.assign(e, o.set);
    G.enemies.push(e);
    Save.see('enemy', type); if (G.ura) Save.see('enemy', 'ura_' + type);
    return e;
  },
  // ボスなど、自分で動いて自分で描く大物を足す(e.upd / e.drw を持つ)
  addBig(e) { e.uid = uid++; e.big = true; e.dead = false; e.flash = 0; e.t = 0; e.burnT = 0; e.burnAcc = 0; e.slowT = 0; e.frozenT = 0; e.kb = 0; G.enemies.push(e); return e; },

  count() { let n = 0; for (const e of G.enemies) if (!e.dead) n++; return n; },
  nearest(x, z, range, filter) {
    let best = null, bd = range * range;
    for (const e of G.enemies) {
      if (e.dead || e.hidden || e.z > 5 || (filter && !filter(e))) continue;
      const dx = e.x - x, dz = e.z - z, d = dx * dx + dz * dz;
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  },
  hitCircle(x, z, r, dmg, o = {}) {
    let n = 0;
    for (const e of G.enemies) {
      if (e.dead || e.hidden) continue;
      const dx = e.x - x, dz = e.z - z, rr = r + e.r;
      if (dx * dx + dz * dz < rr * rr) { this.damage(e, dmg, o); n++; }
    }
    return n;
  },
  hitRect(x0, x1, z0, z1, dmg, o = {}) {
    let n = 0;
    for (const e of G.enemies) { if (e.dead || e.hidden) continue; if (e.x > x0 - e.r && e.x < x1 + e.r && e.z > z0 - e.r && e.z < z1 + e.r) { this.damage(e, dmg, o); n++; } }
    return n;
  },

  // o = { crit, el: 属性の力が乗る, kb: はじく強さ, spell: じゅもん, burn, depth, quiet }
  damage(e, amount, o = {}) {
    if (e.dead || e.hidden || e.invul) return;
    const M = G.mods;
    if (o.spell) amount *= G.buffs.spellPow * M.spellPow;
    if (e.weak) amount *= CONFIG.WEAK_MUL;
    if (o.crit) amount *= CONFIG.CRIT_MUL;
    if (e.armor) amount *= e.armor;
    // ヨロイムシ: 正面からは固い(横から・つらぬき・じゅもん・はんいこうげき は そのまま通る)
    if (e.shell && o.fromX != null && Math.abs(o.fromX - e.x) < 0.5 && !(M.pierce > 0)) { amount *= CONFIG.SHELL; if (e.t - (e.shellT || -9) > 0.9) { e.shellT = e.t; Fx.num(e.x, e.y + 1.7, e.z, 'かたい!', 'hurt'); } }
    if (e.big && e.state === 'fight') { const L = CONFIG.BOSS_LONG, over = e.it - (e.mid ? L.mid : L.boss); if (over > 0) amount *= 1 + over * L.per; }
    // ボス: 1秒あたりに通るダメージに ゆるい上限(育ちすぎた隊でも 一瞬で終わらない。ひっさつ は別)
    if (e.big && e.state === 'fight' && !o.ult) {
      const C = CONFIG.BOSS_CAP, cap = e.maxHp * (e.mid ? C.mid : C.boss) * (e.weak ? 2 : 1), room = Math.max(0, cap * 1.5 - (e.capAcc || 0)), full = Math.min(amount, room);
      e.capAcc = (e.capAcc || 0) + full; amount = full + (amount - full) * C.over;
    }
    amount = Math.max(1, Math.round(amount));
    G.dmgDone += Math.min(amount, Math.max(0, e.hp)); e.hp -= amount; e.flash = 0.09;
    if (!o.quiet) Fx.num(e.x + rnd(-0.3, 0.3), e.y + (e.numY || e.r + 0.7), e.z, amount, o.crit ? 'crit' : (e.weak ? 'big' : ''));
    Sfx.play(o.crit ? 'crit' : 'hit');
    if (e.big) { G.ult = Math.min(CONFIG.ULT_MAX, G.ult + CONFIG.ULT_PER_BOSS_HIT * M.ultGain); if (e.onHit) e.onHit(e, amount); }
    else if (o.kb) e.kb = Math.max(e.kb, o.kb);
    if (o.el || o.burn) {
      if (M.burn > 0 || o.burn) { e.burnT = 3; e.burnDps = 3.5 * Math.max(M.burn, o.burn || 0) * M.atk; }
      if (o.el && M.ice > 0) { e.slowT = 2.2; if (!e.big && Math.random() < 0.06 * M.ice) { e.frozenT = 1.3; Fx.burst(e.x, e.y + 0.5, e.z, '#bff0ff', 5, 2, 0.35, 0.4); } }
      if (o.el && M.chain > 0 && Math.random() < 0.3) this.chain(e, amount * 0.6, M.chain);
      if (o.crit && G.fusions.raijin) { Fx.pillar(e.x, e.z, '#fff06a', 0.3, 1.2, 12); Sfx.play('thunder'); this.hitCircle(e.x, e.z, 2, amount * 0.8, { quiet: false, depth: 9 }); }
    }
    if (e.hp <= 0) { if (e.startDeath) e.startDeath(e); else this.kill(e, o); }
  },
  // いなずまが 近くの敵へ とぶ
  chain(from, dmg, jumps) {
    let cur = from; const seen = new Set([from.uid]);
    for (let i = 0; i < jumps; i++) {
      const nx = this.nearest(cur.x, cur.z, 5.5, (e) => !seen.has(e.uid)); if (!nx) break;
      Fx.bolt(cur.x, cur.y + 0.6, cur.z, nx.x, nx.y + 0.6, nx.z, '#fff06a'); seen.add(nx.uid);
      this.damage(nx, dmg, { depth: 9 }); cur = nx;
    }
    if (seen.size > 1) Sfx.play('thunder');
  },
  kill(e, o = {}) {
    if (e.dead) return;
    e.dead = true;
    const M = G.mods, def = e.def || {};
    G.kills++; G.combo++; G.comboT = CONFIG.COMBO_TIME; if (G.combo > G.maxCombo) G.maxCombo = G.combo;
    if (G.combo % 10 === 0) { Sfx.play('combo'); G.gold += Math.round(G.combo / 5); }
    G.ult = Math.min(CONFIG.ULT_MAX, G.ult + CONFIG.ULT_PER_KILL * M.ultGain * (e.big ? 8 : e.elite ? 3 : 1));
    G.mp = Math.min(G.mpMax, G.mp + CONFIG.MP_PER_KILL * M.mpGain * (e.elite ? 3 : 1));
    const col = def.color || e.color || '#ffffff';
    Fx.burst(e.x, e.y + 0.5, e.z, col, e.big ? 26 : e.elite ? 16 : 9, e.big ? 8 : 5, e.big ? 0.9 : 0.5, 0.55);
    Fx.ringOut(e.x, e.z, 0.3, e.r * 2.4 + 0.6, 0.28, col);
    if (e.big || e.elite) { Engine.hitStop(0.06); Engine.shake(0.6); Sfx.play('bigkill'); } else Sfx.play('kill');
    Pickups.dropFor(e);
    if (def.onDeath) def.onDeath(e);
    if (e.onDeath) e.onDeath(e);
    // ばくれつ: たおした敵が爆発(合体 だいばくはつ で連鎖)
    const depth = o.depth || 0;
    if (M.boom > 0 && (depth === 0 || (G.fusions.daibaku && depth < 4))) {
      const r = (1.3 + 0.35 * M.boom) * (G.fusions.daibaku ? 1.6 : 1);
      Fx.ringOut(e.x, e.z, 0.3, r, 0.25, '#ffb04a'); Fx.burst(e.x, 0.6, e.z, '#ff9a3a', 8, 5, 0.6, 0.35);
      this.hitCircle(e.x, e.z, r, (8 + e.maxHp * 0.25) * M.atk * (0.6 + 0.25 * M.boom), { depth: depth + 1, quiet: true });
    }
    if (G.fusions.takara) for (let i = 0; i < 2; i++) Pickups.drop('gold', e.x + rnd(-0.8, 0.8), e.z + rnd(-0.8, 0.8), 1);
  },

  update(dt) {
    const list = G.enemies, frost = G.freezeT > 0, hr = CONFIG.HERO_R * G.mods.hitR;
    for (let i = 0; i < list.length; i++) {
      const e = list[i]; if (e.dead) continue;
      e.t += dt; if (e.flash > 0) e.flash -= dt;
      if (e.burnT > 0) { e.burnT -= dt; e.burnAcc += e.burnDps * dt; if (e.burnAcc >= 4) { const d = Math.floor(e.burnAcc); e.burnAcc -= d; e.hp -= d; Fx.num(e.x, e.y + e.r + 0.5, e.z, d, 'burn'); if (Math.random() < 0.5) Fx.spark(e.x + rnd(-0.3, 0.3), e.y + 0.6, e.z, '#ff8a3a', 0.4, 0.3, 2); if (e.hp <= 0) { if (e.startDeath) e.startDeath(e); else { this.kill(e); continue; } } } }
      G.src = e.big ? (e.mid ? 'mid' : 'boss') : e.type;
      if (e.big) { if (e.capAcc > 0) e.capAcc = Math.max(0, e.capAcc - e.maxHp * (e.mid ? CONFIG.BOSS_CAP.mid : CONFIG.BOSS_CAP.boss) * (e.weak ? 2 : 1) * dt); e.upd(e, frost ? dt * 0.3 : dt); continue; }
      if (e.kb > 0) { e.z -= e.kb * dt * 4; e.kb = damp(e.kb, 0, 8, dt); if (e.kb < 0.1) e.kb = 0; }
      if (frost || e.frozenT > 0) { e.frozenT -= dt; e.z += G.scroll * dt; }
      else {
        e.def.update(e, e.slowT > 0 ? dt * 0.6 : dt); if (e.slowT > 0) e.slowT -= dt;
        // 体当たり(1回だけ。イワコロは 1人ずつ1回)
        if (e.def.contact !== false && e.z > -1.4 && e.z < 7 && e.y < 1.3 && !e.hidden && !(e.type === 'mimikka' && !e.awake)) {
          for (const m of Party.members) {
            if (!m.alive) continue;
            const dx = m.x - e.x, dz = m.z - e.z, rr = e.r + hr;
            if (dx * dx + dz * dz > rr * rr) continue;
            if (e.multiHit) { e.hitSet = e.hitSet || new Set(); if (e.hitSet.has(m.id)) continue; e.hitSet.add(m.id); Party.hit(m, e.dmg); }
            else if (!e.hitDone) { e.hitDone = true; Party.hit(m, e.dmg); e.kb = 5; }
          }
        }
      }
      if (e.z > CONFIG.DESPAWN_Z || Math.abs(e.x) > 12) e.dead = true;   // 通りすぎた(たおした数に入れない)
    }
    for (let i = list.length - 1; i >= 0; i--) if (list[i].dead) { const e = list[i]; if (e.big && e.dispose) e.dispose(e); list.splice(i, 1); }
    if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) G.combo = 0; }
  },

  // 描く順: begin → draw →(落とし物・おとも が同じ入れ物に足す)→ end
  begin() { for (const id in batches) batches[id].begin(); },
  end() { for (const id in batches) batches[id].end(); },
  draw() {
    const frost = G.freezeT > 0;
    for (const e of G.enemies) {
      if (e.dead) continue;
      if (e.big) { e.drw(e); continue; }
      let r = 1, g = 1, b = 1;
      if (e.tint) { r = e.tint[0]; g = e.tint[1]; b = e.tint[2]; }
      if (e.elite) { r *= 1.35; g *= 1.1; b *= 0.55; }
      if (frost || e.frozenT > 0) { r *= 0.55; g *= 0.85; b *= 1.6; } else if (e.burnT > 0) { r *= 1.3; g *= 0.85; b *= 0.7; }
      if (e.flash > 0) { r = g = b = 3.2; }
      e.def.draw(e, batches[e.type], r, g, b);
      // 影(空の敵は 影が先に見える)
      const sh = e.r * 2.2 * (e.fly ? 0.9 : 1.1);
      if (!e.hidden) Fx.shadow.add(e.x, 0.03, e.z, sh, 1, sh);
      if (e.elite) Fx.g(e.x, e.y + 0.4, e.z, e.r * 4, [0.5, 0.35, 0.1], 0.7 + 0.2 * Math.sin(e.t * 7));
    }
  },
};
