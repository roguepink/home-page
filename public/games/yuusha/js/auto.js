// 自動で遊ぶ(確かめ用): #play&ch=1&auto 。上手さは &rate=0〜1(0.6 = ふつうの人くらい)
//   よける・門を選ぶ・3択・わかれ道・じゅもん・ひっさつ・たいれつ を 自分で決める。
import { CONFIG } from './config.js';
import { G } from './state.js';
import { Party } from './party.js';
import { halfWidth } from './formation.js';
import { Gates } from './gates.js';
import { Spells } from './spells.js';
import { Ult } from './ultimate.js';
import { UI } from './ui.js';
import { clamp, hashValue } from './util.js';

const PRI = { bunshin: 10, tsuyoi: 9, hayate: 9, tsuranuki: 8, star: 8, bakuretsu: 7, ikazuchi: 7, honoo: 7, mina: 7, kaishin: 6, hikari: 6, inochi: 6, tate: 6, garudo: 6, clif: 6, iyashi: 5, koori: 5, purun: 5, kotori: 4, toushi: 4, izumi: 4, subayasa: 3, jishaku: 3, otakara: 2 };

export const Auto = {
  rate: 0.6, thinkT: 0, goal: 0, cardT: 0, formT: 1, spellT: 2,
  reset() { this.thinkT = 0; this.goal = 0; this.cardT = 0; this.formT = 1; this.spellT = 2; },

  // 札が出ていたら えらぶ(dtReal = 本当の時間)
  ui(dtReal) {
    const c = UI.current();
    if (!c) { this.cardT = 0; return; }
    this.cardT += dtReal;
    if (this.cardT < 0.4) return;
    this.cardT = 0;
    if (!UI.pick(this.choose(c), true)) UI.pick(c.cards.findIndex((x) => !x.disabled), true);
  },
  choose(c) {
    const cards = c.cards, hp = Party.hpRate(), dead = Party.members.some((m) => !m.alive);
    if (c.kind === 'levelup') {
      if (Math.random() > 0.5 + this.rate * 0.5) return Math.floor(Math.random() * cards.length);   // へたな人は ときどき てきとう
      let best = 0, bs = -1;
      cards.forEach((k, i) => {
        let s = k.fusion ? 50 : k.id === 'heal' ? (hp < 0.5 ? 9 : 1) : k.id.startsWith('w:') ? 0 : (PRI[k.id] || 4);
        if (k.id === 'inochi' && hp < 0.5) s += 4;
        if (G.skills[k.id]) s += 1.5;
        if (s > bs) { bs = s; best = i; }
      });
      return best;
    }
    if (c.kind === 'fork') {
      const f = hashValue('fork'); if (f) { const i = cards.findIndex((k) => k.id === f); if (i >= 0) return i; }
      const want = dead || hp < 0.5 ? ['yadoya', 'hokora', 'kunren', 'izumi', 'omise', 'kyouteki'] : ['kunren', 'kyouteki', 'omise', 'hokora', 'izumi', 'yadoya'];
      for (const w of want) { const i = cards.findIndex((k) => k.id === w); if (i >= 0) return i; }
      return 0;
    }
    if (c.title === 'やどや') return dead || hp < 0.7 ? 0 : 1;
    const i = cards.findIndex((k) => !k.disabled && k.price); if (i >= 0) return i;
    const j = cards.findIndex((k) => !k.disabled && !k.price && k.id); return j >= 0 ? j : cards.length - 1;
  },

  // このコマの左右の動き(世界の長さ)
  move(dt) {
    this.thinkT -= dt;
    if (this.thinkT <= 0) { this.thinkT = 0.1 + (1 - this.rate) * 0.3; this.goal = this.think(); }
    const sp = CONFIG.MOVE_SPEED * (0.45 + 0.55 * this.rate) * dt;
    return clamp(this.goal - Party.targetX, -sp, sp);
  },
  think() {
    const n = Party.alive().length, hw = halfWidth(Party.form, n), lim = CONFIG.MOVE_LIMIT - hw, pad = hw + 0.75;
    const depth = Party.form === 'yoko' ? 0.6 : Math.min(3.4, n * 1.05);
    const S = G.scroll, row = Gates.row, noise = (1 - this.rate) * 3.2;
    const react = 0.22 + (1 - this.rate) * 0.55;      // 気づくまでの おくれ(人は すぐには 動けない)
    let bestG = null;
    if (row && row.z > -45) { for (const g of row.gates) if (!bestG || g.score > bestG.score || (g.score === bestG.score && Math.abs(g.x - Party.x) < Math.abs(bestG.x - Party.x))) bestG = g; }
    // 章のしかけ(丸太・墓石・溶岩・橋 …)が「いま よけるべき はんい」
    const dangers = []; this.wantForm = null;
    for (const h of G.hazards) { if (h.t < react || !h.def.danger) continue; const d = h.def.danger(h, S, depth); if (d) { dangers.push(d); if (d.form) this.wantForm = d.form; } }
    if (this.wantForm && Party.form !== this.wantForm) this.formT = Math.min(this.formT, 0.2 + (1 - this.rate) * 1.2);      // しかけに合わせて 早めに たいれつを かえる
    let best = Party.x, bc = 1e9;
    for (let x = -lim; x <= lim + 0.01; x += 0.5) {
      let c = Math.abs(x - Party.x) * 0.3 + Math.random() * noise;
      for (const b of G.ebullets) {
        const vz = b.vz + (b.ground ? S : 0); if (vz <= 0.5 || b.t < react) continue;
        const t0 = (-0.4 - b.z) / vz, t1 = (depth + 0.4 - b.z) / vz; if (t1 < 0 || t0 > 1.3) continue;
        const bx = b.x + b.vx * Math.max(0, (t0 + t1) / 2), d = Math.abs(x - bx), w = b.r + pad + Math.abs(b.vx) * 0.25;
        if (d < w) c += (1.6 - Math.max(0, t0)) * 9 * (1.2 - d / w);
      }
      for (const z of G.zones) {
        if (z.t > 1.7 || !(z.dmg > 0) || z.dur - z.t < react) continue;
        const zz = z.z + (z.ground ? S * z.t : 0), rx = z.shape === 'circle' ? z.r : z.hw, rz = z.shape === 'circle' ? z.r : z.hd;
        if (zz + rz < -0.5 || zz - rz > depth + 0.5) continue;
        if (Math.abs(x - z.x) < rx + pad) c += 15;
      }
      for (const d of dangers) { const pd = d.soft ? hw + 0.25 : pad + 0.3; for (const iv of d.bad) if (x > iv[0] - pd && x < iv[1] + pd) c += 18; }
      for (const e of G.enemies) {
        if (e.dead) continue;
        const d = Math.abs(x - e.x);
        if (e.big) { if (d < 1) c -= 5; if (e.z > -6 && d < e.r + pad) c += 10; continue; }
        if (e.z > -30 && e.z < -2 && d < 1.3) c -= 1.3 * (1 - d / 1.3) * (e.z > -16 ? 1.4 : 1);
        if (e.def.contact === false && e.type !== 'iwakoro') continue;
        const t = -e.z / (S + Math.max(0, e.speed));
        if (t < (e.type === 'iwakoro' ? 1.5 : 0.8) && e.z < depth + 0.5 && d < e.r + pad) c += e.type === 'iwakoro' ? 22 : 7;
      }
      for (const p of G.pickups) { if (p.z > -14 && p.z < 2 && Math.abs(x - p.x) < 1.4) c -= p.kind === 'chest' ? 5 : p.kind === 'herb' || p.kind === 'weapon' ? 2 : 0.5; }
      if (bestG) { let near = row.gates[0]; for (const g of row.gates) if (Math.abs(x - g.x) < Math.abs(x - near.x)) near = g; if (near !== bestG) c += (bestG.score - near.score + 2) * (row.z > -22 ? 4 : 1.2); else c -= 1 - Math.abs(x - bestG.x) / (bestG.hw + 0.01); }
      if (c < bc) { bc = c; best = x; }
    }
    return best;
  },

  // たいれつ・じゅもん・ひっさつ
  act(dt) {
    const boss = G.boss && !G.boss.dead && G.boss.state === 'fight' ? G.boss : null, hp = Party.hpRate();
    let near = 0, front = 0, minX = 9, maxX = -9, roll = false;
    for (const e of G.enemies) { if (e.dead || e.big) continue; if (e.z > -9) near++; if (e.z > -32 && e.z < -1) { front++; minX = Math.min(minX, e.x); maxX = Math.max(maxX, e.x); if (e.type === 'iwakoro') roll = true; } }
    this.formT -= dt;
    if (this.formT <= 0) {
      this.formT = 1.1 + (1 - this.rate) * 2;
      const n = Party.alive().length;
      let f = n > 1 ? 'kusabi' : 'tate';
      if (this.wantForm && this.rate > 0.45) f = this.wantForm;
      else if (boss) f = hp < 0.45 && n > 1 ? 'kusabi' : 'tate';
      else if (Gates.growing || roll || this.wantForm === 'tate') f = 'tate';
      else if (front >= 4 && maxX - minX > 3.6) f = 'yoko';
      else if (n === 1 && front >= 3) f = 'yoko';
      if (f !== Party.form && Party.formInv <= 0) Party.setForm(f);
    }
    if (Ult.ready() && ((boss && !boss.invul) || front >= 8 || (hp < 0.3 && front >= 3))) Ult.fire();
    this.spellT -= dt;
    if (this.spellT <= 0) {
      this.spellT = 0.7 + (1 - this.rate) * 1.5;
      const ok = {}; for (const s of Spells.list()) if (s.ok) ok[s.def.id] = s.def;
      const dead = Party.members.some((m) => !m.alive), bul = G.ebullets.filter((b) => b.z > -7).length;
      let id = null;
      if (ok.resurrect && dead) id = 'resurrect';
      else if (ok.healia && hp < 0.45) id = 'healia';
      else if (ok.barrier && boss && G.buffs.barrier <= 0 && hp < 0.8) id = 'barrier';
      else if (ok.sakebi && (near >= 5 || bul >= 4 || (hp < 0.35 && near >= 2))) id = 'sakebi';
      else if (ok.meteora && (boss || front >= 12)) id = 'meteora';
      else if (ok.explo && front >= 10) id = 'explo';
      else if (ok.frost && (front >= 9 || bul >= 9)) id = 'frost';
      else if (ok.blaze && (front >= 6 || (boss && G.mp >= 18))) id = 'blaze';
      else if (ok.sandara && (front >= 4 || boss)) id = 'sandara';
      else if (ok.flare && (boss || front >= 3)) id = 'flare';
      else if (ok.sakebi && boss && G.mp >= G.mpMax - 2 && Math.abs(boss.z) < 9) id = 'sakebi';
      if (id) Spells.cast(id);
    }
  },
};
