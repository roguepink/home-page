// 落とし物: 光のつぶ(経験値)・G・くすりそう・まほうのみず・ぶきアップ・たからばこ
import { CONFIG } from './config.js';
import { G } from './state.js';
import { Batch } from './engine.js';
import { P, merge, box, sph, cyl, cone, ico, lambert } from './geo.js';
import { Fx } from './fx.js';
import { Sfx } from './sfx.js';
import { Party } from './party.js';
import { Enemies } from './enemies.js';
import { Skills } from './skills.js';
import { rnd } from './util.js';

let coin = null, herb = null, water = null, wup = null;
const C_XP = [0.5, 1, 0.9], C_GOLD = [1, 0.8, 0.2], C_HERB = [0.3, 1, 0.4], C_WATER = [0.3, 0.6, 1], C_W = [1, 1, 1];

export const Pickups = {
  init() {
    coin = new Batch(merge([P(cyl(0.22, 0.22, 0.07, 8), '#ffd24a', { r: [Math.PI / 2, 0, 0], shade: 0.9 })]), lambert(), 60, { colors: false });
    herb = new Batch(merge([P(cone(0.2, 0.5, 4), '#3ad06a', { p: [0, 0.25, 0], s: [1, 1, 0.3] }), P(cone(0.16, 0.4, 4), '#5ae08a', { p: [0.15, 0.2, 0], r: [0, 0, -0.6], s: [1, 1, 0.3] }), P(cone(0.16, 0.4, 4), '#5ae08a', { p: [-0.15, 0.2, 0], r: [0, 0, 0.6], s: [1, 1, 0.3] })]), lambert(), 12, { colors: false });
    water = new Batch(merge([P(sph(0.2, 7, 5), '#4a9aff', { p: [0, 0.2, 0], shade: 0.9 }), P(cyl(0.07, 0.09, 0.16, 6), '#bfe0ff', { p: [0, 0.44, 0] }), P(cyl(0.09, 0.09, 0.05, 6), '#9a6a3a', { p: [0, 0.54, 0] })]), lambert(), 12, { colors: false });
    wup = new Batch(merge([P(box(0.09, 0.6, 0.04), '#e8f0ff', { p: [0, 0.4, 0], shade: 1 }), P(box(0.3, 0.07, 0.07), '#ffd24a', { p: [0, 0.12, 0] }), P(cone(0.12, 0.2, 4), '#ffd24a', { p: [0, 0.82, 0] })]), lambert(), 4, { colors: false });
  },

  drop(kind, x, z, value = 1) {
    if (G.pickups.length > 150) { if (kind === 'xp') { this.collect({ kind, value }); } return; }
    G.pickups.push({ kind, x, z, y: 0.5, vx: rnd(-1.5, 1.5), vy: rnd(3, 5), vz: rnd(-1.5, 1.5), value, t: 0, home: false });
  },
  // 敵 e を たおした時の落とし物
  dropFor(e) {
    const D = CONFIG.DROP, M = G.mods;
    let xp = e.xp || 0;
    while (xp > 0) { const v = xp >= 5 ? 5 : 1; this.drop('xp', e.x + rnd(-0.4, 0.4), e.z + rnd(-0.4, 0.4), v); xp -= v; }
    const gm = M.gold * (G.buffs.curse ? 2 : 1);
    if (e.gold && (e.big || e.elite || Math.random() < D.gold)) { const g = Math.max(1, Math.round(e.gold * gm)); const n = Math.min(8, e.big ? 8 : e.elite ? 4 : 1); for (let i = 0; i < n; i++) this.drop('gold', e.x + rnd(-0.6, 0.6), e.z + rnd(-0.6, 0.6), Math.ceil(g / n)); }
    if (e.big) return;
    const r = Math.random();
    if (r < D.herb) this.drop('herb', e.x, e.z);
    else if (r < D.herb + D.water) this.drop('water', e.x, e.z);
    else if (r < D.herb + D.water + D.weapon && G.weaponStar < CONFIG.WEAPON_STAR_MAX) this.drop('weapon', e.x, e.z);
    if (e.drop === 'chest' || e.type === 'mimikka') this.drop('chest', e.x, Math.min(e.z, -3), e.type === 'mimikka' || e.goodChest ? 2 : 1);
  },

  collect(p) {
    const l = Party.leader() || { x: 0, z: 0 };
    if (p.kind === 'xp') { Skills.addXp(p.value); Sfx.play('pick'); }
    else if (p.kind === 'gold') { G.gold += p.value; Sfx.play('gold'); if (p.value >= 5) Fx.num(l.x, 1.6, l.z, '+' + p.value + 'G', 'gold'); }
    else if (p.kind === 'herb') { const m = Party.mostHurt(); if (m) Party.heal(m, m.maxHp * CONFIG.HERB_HEAL); for (const x of Party.members) Party.heal(x, x.maxHp * 0.05, true); Sfx.play('herb'); }
    else if (p.kind === 'water') { G.mp = Math.min(G.mpMax, G.mp + CONFIG.MP_WATER); Fx.num(l.x, 1.8, l.z, 'MP +' + CONFIG.MP_WATER, 'mp'); Sfx.play('herb'); }
    else if (p.kind === 'weapon') { Skills.weaponUp(); }
    else if (p.kind === 'chest') { if (G.hook.openChest) G.hook.openChest(p.value, l.x, l.z); }
  },

  update(dt) {
    const list = G.pickups, mag = CONFIG.MAGNET * G.mods.magnet, alive = Party.alive();
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i]; p.t += dt;
      let got = false;
      if (!p.home) {
        p.vy -= 14 * dt; p.y += p.vy * dt; if (p.y < 0.35) { p.y = 0.35; p.vy = 0; p.vx *= 0.8; p.vz *= 0.8; }
        p.x += p.vx * dt; p.z += (p.vz + G.scroll) * dt;
        if (p.x > 4.8) p.x = 4.8; else if (p.x < -4.8) p.x = -4.8;
        const range = p.kind === 'xp' ? mag * 2.6 : p.kind === 'chest' ? 1.2 : mag;
        if (p.t > 0.25) for (const m of alive) { const dx = m.x - p.x, dz = m.z - p.z; if (dx * dx + dz * dz < range * range) { p.home = m; break; } }
      } else {
        const m = p.home, dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz) || 0.01, sp = 16 + p.t * 10;
        p.x += dx / d * sp * dt; p.z += dz / d * sp * dt; p.y += (0.8 - p.y) * dt * 6;
        if (d < 0.6) got = true;
      }
      if (got) { this.collect(p); list[i] = list[list.length - 1]; list.pop(); }
      else if (p.z > 9) { list[i] = list[list.length - 1]; list.pop(); }
    }
  },

  draw() {
    coin.begin(); herb.begin(); water.begin(); wup.begin();
    const chest = Enemies.batch('chest');
    for (const p of G.pickups) {
      const bob = Math.sin(p.t * 5) * 0.08;
      if (p.kind === 'xp') { Fx.g(p.x, p.y + bob, p.z, p.value >= 5 ? 0.8 : 0.5, C_XP, 1); }
      else if (p.kind === 'gold') { coin.add(p.x, p.y + bob, p.z, 1, 1, 1, p.t * 6); Fx.g(p.x, p.y, p.z, 0.6, C_GOLD, 0.5); }
      else if (p.kind === 'herb') { herb.add(p.x, p.y - 0.2 + bob, p.z, 1.3, 1.3, 1.3, p.t * 2); Fx.g(p.x, p.y, p.z, 1.3, C_HERB, 0.6); }
      else if (p.kind === 'water') { water.add(p.x, p.y - 0.2 + bob, p.z, 1.3, 1.3, 1.3, p.t * 2); Fx.g(p.x, p.y, p.z, 1.3, C_WATER, 0.6); }
      else if (p.kind === 'weapon') { wup.add(p.x, p.y + bob, p.z, 1.4, 1.4, 1.4, p.t * 3); Fx.g(p.x, p.y + 0.5, p.z, 2, C_W, 0.7); Fx.beam.add(p.x, 0, p.z, 0.7, 5, 1, 0, 0, 0, 0.5, 0.6, 0.8); }
      else if (p.kind === 'chest') { chest.add(p.x, p.y - 0.35, p.z, 1, 1, 1, 0, 0, 0, 1, 1, 1); Fx.g(p.x, 1, p.z, 2.4, C_GOLD, 0.45 + 0.15 * Math.sin(p.t * 6)); Fx.beam.add(p.x, 0, p.z, 0.8, 6, 1, 0, 0, 0, 0.6, 0.5, 0.15); }
    }
    coin.end(); herb.end(); water.end(); wup.end();
  },
};
