// じゅもん(MP を使う)。一覧を開いている間は時間がゆっくり。使い手が ひつぎ だと使えない。
import { CONFIG } from './config.js';
import { G, addEffect, after } from './state.js';
import { Engine } from './engine.js';
import { Fx } from './fx.js';
import { Sfx } from './sfx.js';
import { Party } from './party.js';
import { Enemies } from './enemies.js';
import { Shots, EBullets } from './bullets.js';
import { Save } from './save.js';
import { hashFlag, rnd, clamp } from './util.js';

// minCh = 使えるようになる章(その章まで進んでいれば、前の章でも使える)
export const SPELLS = [
  { id: 'sakebi', name: 'ゆうきのさけび', mp: 8, by: 'allen', minCh: 1, desc: 'てきを はじきとばす。こうげき +30%' },
  { id: 'flare', name: 'ひのたま', mp: 6, by: 'mina', minCh: 3, desc: 'てきを おう ばくえんの たま ×3' },
  { id: 'blaze', name: 'ほのおのなみ', mp: 10, by: 'mina', minCh: 3, desc: 'ほのおの かべが おくへ はしる' },
  { id: 'frost', name: 'こおりのかぜ', mp: 12, by: 'mina', minCh: 4, desc: 'てきと たまを 4びょう こおらせる' },
  { id: 'sandara', name: 'いなずま', mp: 8, by: 'mina', minCh: 5, desc: 'かみなりが てきから てきへ 8かい' },
  { id: 'barrier', name: 'まもりのかべ', mp: 10, by: 'clif', minCh: 4, desc: 'みんなに ひかりの たて(3ぱつ ふせぐ)' },
  { id: 'healia', name: 'いやしのひかり', mp: 14, by: 'clif', minCh: 4, desc: 'みんなの HP を ぜんかいふく' },
  { id: 'resurrect', name: 'よみがえり', mp: 16, by: 'clif', minCh: 5, desc: 'たおれた なかまを みんな いきかえらせる' },
  { id: 'explo', name: 'だいばくはつ', mp: 20, by: 'mina', minCh: 6, desc: 'がめん ぜんたいに だいばくはつ' },
  { id: 'meteora', name: 'ほしおとし', mp: 26, by: 'mina', minCh: 8, desc: 'おおきな ほしが 3つ おちる' },
];
const BY = { allen: 'アレン', mina: 'ミーナ', clif: 'テオ' };
// じゅもんの威力(章が進むと敵が固くなるので、それに合わせる)
const pow = () => 1 + (G.chNo - 1) * 0.4;
const all = hashFlag('allspells');

export const Spells = {
  // いま一覧に出す物: [{ def, ok: 使える, why: 使えない理由 }]
  list() {
    const reach = Math.max(G.chNo, Save.data.cleared + 1);
    const out = [];
    for (const d of SPELLS) {
      if (!Party.has(d.by) || (!all && reach < d.minCh)) continue;
      let ok = true, why = '';
      if (!Party.canCast(d.by)) { ok = false; why = BY[d.by] + 'が たおれている'; }
      else if (G.mp < d.mp) { ok = false; why = 'MP が たりない'; }
      else if (d.id === 'resurrect' && !Party.members.some((m) => !m.alive)) { ok = false; why = 'みんな げんき'; }
      out.push({ def: d, ok, why });
    }
    return out;
  },
  cast(id) {
    const it = this.list().find((x) => x.def.id === id);
    if (!it || !it.ok) { Sfx.play('ng'); return false; }
    const d = it.def, c = Party.get(d.by), l = Party.leader();
    G.mp -= d.mp; G.spellsUsed++; Save.see('spell', id);
    c.swing = 1; Fx.rise(c.x, c.z, '#c0a0ff', 10); Fx.ringOut(c.x, c.z, 0.3, 2.2, 0.35, '#c0a0ff');
    Engine.pullBack(0.7, 0.9);
    if (G.hook.spellCast) G.hook.spellCast(d);
    FX[id](c, l, pow());
    return true;
  },
};

const FX = {
  sakebi(c, l, p) {
    Sfx.play('shout'); Engine.shake(0.7); Fx.flash('#ffb04a', 0.3, 300);
    Fx.ringOut(l.x, l.z, 0.5, 8, 0.45, '#ffb04a'); Fx.ringOut(l.x, l.z, 0.5, 5, 0.3, '#fff0a0');
    for (const e of G.enemies) { if (e.dead) continue; const d = Math.hypot(e.x - l.x, e.z - l.z); if (d < 8.5 + e.r) Enemies.damage(e, 22 * p, { spell: true, kb: 10 }); }
    for (let i = G.ebullets.length - 1; i >= 0; i--) { const b = G.ebullets[i]; if (Math.hypot(b.x - l.x, b.z - l.z) < 6) { Fx.burst(b.x, b.y, b.z, '#fff', 3, 2, 0.3, 0.3); G.ebullets.splice(i, 1); } }
    G.buffs.atkT = 6;
  },
  flare(c, l, p) {
    for (let i = 0; i < 3; i++) after(i * 0.12, () => { Shots.fire({ kind: 'flare', x: c.x, z: c.z - 0.6, y: 1.6, vx: (i - 1) * 7, vz: -13, dmg: 48 * p, hw: 0.7, hd: 0.7, life: 3.5, home: 6, boom: 2.6, color: '#ff7a2a' }); Sfx.play('magic'); });
  },
  blaze(c, l, p) {
    Sfx.play('fire'); Engine.shake(0.5);
    let z = l.z - 1.5; const seen = new Set();
    addEffect((dt) => {
      z -= 22 * dt;
      for (const e of G.enemies) { if (e.dead || seen.has(e.uid) || Math.abs(e.z - z) > 1.4 + e.r) continue; seen.add(e.uid); Enemies.damage(e, 68 * p, { spell: true, burn: 2 }); }
      for (let i = G.ebullets.length - 1; i >= 0; i--) if (Math.abs(G.ebullets[i].z - z) < 1) G.ebullets.splice(i, 1);
      for (let x = -4.8; x <= 4.8; x += 0.8) { Fx.spark(x + rnd(-0.3, 0.3), rnd(0.3, 1.6), z + rnd(-0.4, 0.4), Math.random() < 0.5 ? '#ff7a2a' : '#ffd04a', rnd(0.9, 1.6), 0.25, 2); }
      return z > -50;
    });
  },
  frost(c, l, p) {
    Sfx.play('ice'); Fx.flash('#9ae6ff', 0.4, 400); G.freezeT = 4;
    for (const e of G.enemies) if (!e.dead) Fx.burst(e.x, e.y + 0.5, e.z, '#bff0ff', 5, 2, 0.4, 0.5);
    Fx.ringOut(l.x, l.z, 1, 30, 0.6, '#9ae6ff');
  },
  sandara(c, l, p) {
    let cur = Enemies.nearest(l.x, l.z - 4, 50), n = 0, px = c.x, py = 1.6, pz = c.z; const seen = new Set();
    if (!cur) return;
    FX._st = 0;
    addEffect((dt) => {
      // 0.07秒ごとに 次の敵へ とぶ
      FX._st = (FX._st || 0) - dt; if (FX._st > 0) return true; FX._st = 0.07;
      if (!cur || n >= 8) return false;
      Fx.bolt(px, py, pz, cur.x, cur.y + 0.6, cur.z, '#fff06a', 0.22, 0.5); Fx.pillar(cur.x, cur.z, '#fff06a', 0.2, 0.8, 10); Sfx.play('thunder'); Engine.shake(0.3);
      Enemies.damage(cur, 52 * p, { spell: true }); seen.add(cur.uid); n++;
      px = cur.x; py = cur.y + 0.6; pz = cur.z;
      const from = cur; cur = Enemies.nearest(from.x, from.z, 14, (e) => !seen.has(e.uid)) || (from.dead ? null : from);
      return true;
    });
  },
  barrier(c) { Sfx.play('barrier'); G.buffs.barrier = 3; G.buffs.barrierT = 8; for (const m of Party.alive()) Fx.ringOut(m.x, m.z, 0.3, 1.8, 0.4, '#9fe0ff'); },
  healia() { Sfx.play('heal'); Fx.flash('#7affb0', 0.25, 400); Party.healAll(1); },
  resurrect() { Fx.flash('#fff6b0', 0.4, 500); Party.reviveAll(0.6); },
  explo(c, l, p) {
    Sfx.play('ultcharge'); Engine.pullBack(1, 1.2);
    after(0.45, () => {
      Sfx.play('explode'); Fx.flash('#ffffff', 0.8, 500); Engine.shake(1.2);
      EBullets.clear(true);
      for (const e of G.enemies) { if (e.dead) continue; Fx.burst(e.x, e.y + 0.6, e.z, '#ff9a3a', 8, 6, 0.8, 0.5); Enemies.damage(e, 135 * p, { spell: true }); }
      for (let i = 0; i < 10; i++) Fx.ringOut(rnd(-4.5, 4.5), rnd(-30, -2), 0.5, rnd(3, 5), 0.5, '#ffb04a');
    });
  },
  meteora(c, l, p) {
    Engine.pullBack(1, 2);
    for (let i = 0; i < 3; i++) after(i * 0.45, () => {
      const t = G.boss && !G.boss.dead ? G.boss : Enemies.nearest(rnd(-3, 3), -12 - i * 4, 40);
      const x = t ? clamp(t.x + rnd(-1, 1), -4.5, 4.5) : rnd(-3, 3), z = t ? t.z : -14;
      Sfx.play('meteor'); let tt = 0;
      addEffect((dt) => {
        tt += dt; const k = tt / 0.7, y = 22 * (1 - k);
        Fx.g(x + (1 - k) * 6, y + 1, z, 4.5, [1, 0.5, 0.15], 1); Fx.g(x + (1 - k) * 6, y + 1, z, 2, [1, 1, 0.8], 1);
        Fx.warn.add(x, 0.05, z, 9 * k, 1, 9 * k, 0, 0, 0, 1, 0.5, 0.15);
        if (k < 1) return true;
        Sfx.play('explode'); Fx.flash('#ffd08a', 0.5, 300); Engine.shake(1.1); Engine.hitStop(0.05);
        Fx.ringOut(x, z, 1, 6, 0.5, '#ff9a3a'); Fx.burst(x, 1, z, '#ffb04a', 26, 9, 1.1, 0.7); Fx.pillar(x, z, '#ffd08a', 0.6, 3, 14);
        Enemies.hitCircle(x, z, 4.6, 330 * p, { spell: true });
        return false;
      });
    });
  },
};
