// 飛ぶ物: 仲間のこうげき(Shots)・敵の弾(EBullets)・地面の赤い予告(Zones)
import { CONFIG } from './config.js';
import { G } from './state.js';
import { Batch } from './engine.js';
import { P, merge, box, lambert } from './geo.js';
import { Fx, rgb } from './fx.js';
import { Enemies } from './enemies.js';
import { Party } from './party.js';
import { Gates } from './gates.js';
import { Sfx } from './sfx.js';

let boomBatch = null;

export const Shots = {
  init() {
    boomBatch = new Batch(merge([P(box(0.8, 0.1, 0.2), '#ffb03a', { p: [0.2, 0, 0], r: [0, 0.6, 0] }), P(box(0.8, 0.1, 0.2), '#ffd06a', { p: [-0.2, 0, 0], r: [0, -0.6, 0] })]), lambert(), 14, { colors: false });
  },
  // o = { kind:'slash'|'arrow'|'orb'|'boom'|'flare', x, z, y, vx, vz, dmg, hw 半分の幅, hd 半分の奥行き, pierce つらぬく数, life 秒,
  //       color, home 追いかける強さ, back 戻ってくる, owner, el 属性の力が乗る, boom 当たると爆発する半径, rehit 同じ敵にまた当たるまでの秒 }
  fire(o) {
    if (G.shots.length > 110) return null;
    const s = Object.assign({ y: 0.7, vx: 0, vz: -20, hw: 0.4, hd: 0.4, pierce: 0, life: 1, color: '#ffffff', t: 0, hits: null }, o);
    s.c = rgb(s.color); s.max = s.life;
    G.shots.push(s);
    return s;
  },
  update(dt) {
    const list = G.shots, en = G.enemies;
    for (let i = list.length - 1; i >= 0; i--) {
      const s = list[i]; s.life -= dt; s.t += dt;
      let dead = s.life <= 0;
      if (s.home && !dead) {
        let tx, tz, ok = false;
        if (s.back && s.t > 0.8 && s.owner) { tx = s.owner.x; tz = s.owner.z; ok = true; if (Math.abs(s.x - tx) < 0.8 && Math.abs(s.z - tz) < 0.8) dead = true; }
        else { if (!s.target || s.target.dead || s.target.hidden) s.target = Enemies.nearest(s.x, s.z - 2, 30); if (s.target) { tx = s.target.x; tz = s.target.z; ok = true; } }
        if (ok) {
          const sp = Math.hypot(s.vx, s.vz) || 1, dx = tx - s.x, dz = tz - s.z, l = Math.hypot(dx, dz) || 1, k = Math.min(1, s.home * dt);
          s.vx += (dx / l * sp - s.vx) * k; s.vz += (dz / l * sp - s.vz) * k;
          const n = Math.hypot(s.vx, s.vz) || 1; s.vx = s.vx / n * sp; s.vz = s.vz / n * sp;
        }
      }
      s.x += s.vx * dt; s.z += s.vz * dt;
      if (s.z < -62 || Math.abs(s.x) > 12) dead = true;
      if (!dead && Gates.growing) Gates.shotCheck(s);
      if (!dead) {
        for (let j = 0; j < en.length; j++) {
          const e = en[j]; if (e.dead || e.hidden) continue;
          if (Math.abs(e.x - s.x) > s.hw + e.r || Math.abs(e.z - s.z) > s.hd + e.r) continue;
          if (s.hits) { const lt = s.hits.get(e.uid); if (lt != null && (!s.rehit || s.t - lt < s.rehit)) continue; } else s.hits = new Map();
          s.hits.set(e.uid, s.t);
          if (s.boom) { Enemies.hitCircle(s.x, s.z, s.boom, s.dmg, { spell: true }); Fx.burst(s.x, 0.8, s.z, s.color, 14, 6, 0.7, 0.45); Fx.ringOut(s.x, s.z, 0.4, s.boom, 0.3, s.color); Sfx.play('fire'); dead = true; break; }
          Enemies.damage(e, s.dmg, { crit: Math.random() < Party.critChance(), el: s.el, fromX: s.x });
          if (--s.pierce < 0) { dead = true; break; }
        }
      }
      if (dead) { list[i] = list[list.length - 1]; list.pop(); }
    }
  },
  draw() {
    boomBatch.begin();
    for (const s of G.shots) {
      const c = s.c, fade = Math.min(1, s.life / s.max * 3);
      if (s.kind === 'slash') { Fx.cres.add(s.x, 0.55, s.z, s.hw * 2.5, 1, 1.7, Math.atan2(-s.vx, -s.vz), 0, 0, c[0] * fade, c[1] * fade, c[2] * fade); }
      else if (s.kind === 'arrow') { const k = 0.05; Fx.seg(s.x, 0.8, s.z, s.x - s.vx * k, s.z - s.vz * k, 0.34, c, 1.4); Fx.g(s.x, 0.8, s.z, 0.5, c, 1); }
      else if (s.kind === 'boom') { boomBatch.add(s.x, 0.8, s.z, 1, 1, 1, s.t * 22); Fx.g(s.x, 0.8, s.z, 1.1, c, 0.6); }
      else { Fx.g(s.x, s.y, s.z, s.kind === 'flare' ? 1.7 : 1.15, c, 1); Fx.g(s.x, s.y, s.z, 0.5, [1, 1, 1], 1); Fx.g(s.x - s.vx * 0.03, s.y, s.z - s.vz * 0.03, 0.8, c, 0.5); }
    }
    boomBatch.end();
  },
};

export const EBullets = {
  // o = { x, z, y, vx, vz(手前へは +), r, dmg, color, ground: 地面といっしょに流れる, life }
  fire(o) {
    if (G.ebullets.length > 90) return null;
    const b = Object.assign({ y: 0.7, vx: 0, vz: CONFIG.ENEMY_BULLET_SPEED, r: 0.42, dmg: CONFIG.ENEMY_BULLET_DMG * G.scale.dmg, color: '#ff5a8a', life: 12, t: 0 }, o);
    b.c = rgb(b.color); b.src = G.src;
    G.ebullets.push(b);
    return b;
  },
  // ねらって撃つ(tx,tz へ向けて speed で)
  aim(x, z, tx, tz, speed, o = {}) {
    const dx = tx - x, dz = tz - z, l = Math.hypot(dx, dz) || 1;
    return this.fire(Object.assign({ x, z, vx: dx / l * speed, vz: dz / l * speed }, o));
  },
  clear(fx) {
    if (fx) for (const b of G.ebullets) Fx.burst(b.x, b.y, b.z, '#ffffff', 3, 2, 0.3, 0.3);
    G.ebullets.length = 0;
  },
  update(dt) {
    if (G.freezeT > 0) return;
    const list = G.ebullets, hr = CONFIG.HERO_R * G.mods.hitR;
    for (let i = list.length - 1; i >= 0; i--) {
      const b = list[i]; b.life -= dt; b.t += dt;
      b.x += b.vx * dt; b.z += (b.vz + (b.ground ? G.scroll : 0)) * dt;
      if (b.fall) b.y = Math.max(0.45, b.y - b.fall * dt);
      let dead = b.life <= 0 || b.z > 8 || Math.abs(b.x) > 9;
      if (!dead && b.z > -1.5 && b.y < 1.6) {
        for (const m of Party.members) {
          if (!m.alive) continue;
          const dx = m.x - b.x, dz = m.z - b.z, rr = b.r + hr;
          if (dx * dx + dz * dz < rr * rr) { G.src = 'たま:' + b.src; Party.hit(m, b.dmg); dead = true; break; }
        }
      }
      if (dead) { list[i] = list[list.length - 1]; list.pop(); }
    }
  },
  draw() {
    for (const b of G.ebullets) {
      const p = 1 + 0.12 * Math.sin(b.t * 14);
      Fx.g(b.x, b.y, b.z, b.r * 3.6 * p, b.c, 1); Fx.g(b.x, b.y, b.z, b.r * 1.5, [1, 1, 1], 1);
      Fx.warn.add(b.x, 0.04, b.z, b.r * 2.3, 1, b.r * 2.3, 0, 0, 0, 0.75, 0.1, 0.12);   // 地面の印(どこに居るか分かるように)
    }
  },
};

export const Zones = {
  // 地面の赤い予告 → t 秒あとに こうげき。
  //   o = { shape:'circle', x, z, r } か { shape:'rect', x, z, hw, hd }、t 秒、dmg、ground: 地面といっしょに流れる、onFire(zone)、sfx
  add(o) {
    const z = Object.assign({ shape: 'circle', r: 1.5, t: 0.8, dmg: 10 * G.scale.dmg, ground: false }, o);
    z.dur = z.t; if (!z.src) z.src = G.src;
    G.zones.push(z);
    return z;
  },
  update(dt) {
    const list = G.zones;
    for (let i = list.length - 1; i >= 0; i--) {
      const z = list[i];
      if (z.ground) z.z += G.scroll * dt;
      if (G.freezeT > 0 && !z.noFreeze) continue;
      z.t -= dt;
      // follow: その秒まで 先頭を追いかける。off: 先頭から 左右に ずらして追う(みつまた の光線)
      if (z.follow && z.t > z.follow) { const l = Party.leader(); if (l) { z.x += (l.x + (z.off || 0) - z.x) * Math.min(1, dt * 6); } }
      if (z.t <= 0) {
        G.src = 'よこく:' + z.src;
        if (z.dmg > 0) { if (z.shape === 'circle') Party.hitCircle(z.x, z.z, z.r, z.dmg); else Party.hitRect(z.x - z.hw, z.x + z.hw, z.z - z.hd, z.z + z.hd, z.dmg); }
        if (!z.quiet) {
          if (z.shape === 'circle') { Fx.ringOut(z.x, z.z, z.r * 0.3, z.r * 1.25, 0.3, '#ff8a4a'); Fx.burst(z.x, 0.3, z.z, '#ffb070', 8, 4, 0.5, 0.4); }
          else { Fx.burst(z.x, 0.3, z.z, '#ffb070', 10, 5, 0.5, 0.4); }
          Sfx.play('slam');
        }
        if (z.onFire) z.onFire(z);
        list.splice(i, 1);
      }
    }
  },
  draw() {
    for (const z of G.zones) {
      const k = 1 - Math.max(0, z.t / z.dur), blink = 0.75 + 0.25 * Math.sin(z.t * 26);
      if (z.shape === 'circle') {
        Fx.warn.add(z.x, 0.05, z.z, z.r * 2, 1, z.r * 2, 0, 0, 0, 0.95 * blink, 0.12, 0.1);
        Fx.warn.add(z.x, 0.06, z.z, z.r * 2 * k, 1, z.r * 2 * k, 0, 0, 0, 1, 0.55, 0.15);
        Fx.ring.add(z.x, 0.07, z.z, z.r * 2.1, 1, z.r * 2.1, 0, 0, 0, 1, 0.3, 0.2);
      } else {
        Fx.warnRect.add(z.x, 0.05, z.z, z.hw * 2, 1, z.hd * 2, 0, 0, 0, 0.95 * blink, 0.12, 0.1);
        Fx.warnRect.add(z.x, 0.06, z.z, z.hw * 2 * (z.hw > z.hd ? 1 : k), 1, z.hd * 2 * (z.hw > z.hd ? k : 1), 0, 0, 0, 1, 0.55, 0.15);
      }
    }
  },
};
