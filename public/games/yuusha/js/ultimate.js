// ひっさつ(全員の合体わざ)。ゲージ満タンで使える。いまの たいれつ の形で中身が変わる。
//   たて=いっとうりょうだん(まっすぐ特大・ボス向き) / よこ=なみのり ざん(道の全部・ザコ向き) / くさび=ほうおうの じん(回復しながら前へ炎)
import { CONFIG } from './config.js';
import { G } from './state.js';
import { Engine } from './engine.js';
import { Fx } from './fx.js';
import { Sfx } from './sfx.js';
import { Party } from './party.js';
import { Enemies } from './enemies.js';
import { EBullets } from './bullets.js';

export const ULT_NAMES = { tate: 'いっとうりょうだん', yoko: 'なみのり ざん', kusabi: 'ほうおうの じん' };
let t = -1, form = 'tate', struck = false, x0 = 0;

export const Ult = {
  active() { return t >= 0; },
  ready() { return G.ult >= CONFIG.ULT_MAX; },
  fire() {
    if (!this.ready() || t >= 0 || !Party.leader()) return false;
    G.ult = 0; t = 0; struck = false; form = Party.form; x0 = Party.leader().x;
    Sfx.play('ultcharge'); Engine.slow(0.2, 0.75); Engine.pullBack(1, 1.5);
    Fx.flash('#fff6c0', 0.3, 300);
    if (G.hook.ultCast) G.hook.ultCast(ULT_NAMES[form]);
    return true;
  },
  // dtReal = 本当の時間(ゆっくりの間も進む)
  update(dtReal) {
    if (t < 0) return;
    t += dtReal;
    const l = Party.leader();
    if (!struck) {
      // ため: 全員がとび上がる・光が集まる
      for (const m of Party.alive()) { m.jy = Math.sin(Math.min(1, t / 0.75) * Math.PI) * 2.2; if (Math.random() < 0.5) Fx.spark(m.x + (Math.random() - 0.5) * 2, Math.random() * 2.5, m.z + (Math.random() - 0.5) * 2, '#fff6c0', 0.5, 0.25, 3); }
      if (t >= 0.75) { struck = true; for (const m of Party.members) m.jy = 0; if (l) this.strike(l); }
    } else {
      const k = (t - 0.75) / 0.75;
      if (form === 'tate') { for (let i = 0; i < 12; i++) Fx.g(x0, 1 + Math.random(), -i * 5 - Math.random() * 5, 5 * (1 - k), [1, 0.9, 0.5], 1 - k); Fx.seg(x0, 0.8, 2, x0, -60, 3.5 * (1 - k), [1, 0.95, 0.7], 1.5); }
      else if (form === 'yoko') { const z = -k * 58; Fx.cres.add(0, 0.7, z, 13, 1, 6, 0, 0, 0, 0.6 * (1 - k * 0.5), 0.9, 1.3); Fx.cres.add(0, 0.7, z + 2.5, 12, 1, 5, 0, 0, 0, 0.3, 0.5, 0.9); }
      else { const z = -k * 40; for (let i = -4; i <= 4; i++) { const zz = z + Math.abs(i) * 1.6; Fx.g(i * 1.1, 1.4, zz, 3.2, [1, 0.45, 0.1], 1 - k * 0.6); Fx.g(i * 1.1, 1.4, zz, 1.3, [1, 0.95, 0.6], 1); } }
      if (t >= 1.5) t = -1;
    }
  },
  strike(l) {
    const M = G.mods, boss = (1 + (G.chNo - 1) * CONFIG.CH_HP_UP) * Math.sqrt(M.atk);
    Sfx.play('ult'); Fx.flash('#ffffff', 0.75, 450); Engine.shake(1.2); Engine.hitStop(0.06);
    EBullets.clear(true); G.zones.length = 0;
    for (const e of G.enemies.slice()) {
      if (e.dead) continue;
      if (e.big) { Enemies.damage(e, e.maxHp * CONFIG.ULT_BOSS[form] * (e.mid ? 2 : 1) / (e.weak ? CONFIG.WEAK_MUL : 1), { ult: true }); continue; }
      const inLine = Math.abs(e.x - l.x) < 2.4;
      if (form === 'tate' && !inLine) Enemies.damage(e, 70 * boss, {}); else Enemies.damage(e, 99999, { quiet: true });
    }
    if (form === 'tate') { for (let i = 0; i < 6; i++) Fx.pillar(l.x, -4 - i * 8, '#fff0a0', 0.6, 2.4, 14); }
    else if (form === 'yoko') { for (let i = 0; i < 5; i++) Fx.ringOut(-4 + i * 2, -6, 0.5, 5, 0.5, '#9ad8ff'); }
    else { Party.healAll(0.35); Sfx.play('heal'); for (let i = 0; i < 5; i++) Fx.pillar(-4 + i * 2, -8 - Math.abs(i - 2) * 3, '#ff8a3a', 0.6, 1.8, 10); }
  },
};
