// 隊: 仲間の並び・左右の動き・HP・ひつぎ・生き返り・自動のこうげき
import { CONFIG } from './config.js';
import { G } from './state.js';
import { Engine } from './engine.js';
import { HERO_DEFS, ATTACK, HERO_DRAW, buildHero, buildCoffin, animHero } from './heroes.js';
import { FORMS, FORM_ORDER, slot, halfWidth } from './formation.js';
import { Fx } from './fx.js';
import { Sfx } from './sfx.js';
import { Save } from './save.js';
import { clamp, damp } from './util.js';

export const Party = {
  members: [], x: 0, targetX: 0, vx: 0, form: 'tate', formInv: 0, hpBonus: 1, attackOn: true, runT: 0,

  // ids = ['allen', 'garudo', …]
  setup(ids) {
    for (const m of this.members) { Engine.scene.remove(m.model.group); Engine.scene.remove(m.coffin); }
    this.members = [];
    this.x = this.targetX = 0; this.vx = 0; this.slideV = 0; this.form = 'tate'; this.formInv = 0; this.hpBonus = 1; this.attackOn = true;
    ids.forEach((id) => this.add(id, 0, 0));
  },
  add(id, x, z) {
    const def = HERO_DEFS[id]; def.stat = CONFIG.HEROES[id]; def.id = id;
    const model = buildHero(id), coffin = buildCoffin();
    Engine.scene.add(model.group, coffin);
    const maxHp = Math.round(def.stat.hp * (1 + Save.data.forge.hp * 0.06) * this.hpBonus * (G.mods ? G.mods.maxHp : 1));
    const m = { id, def, hp: maxHp, maxHp, alive: true, x, z, cd: 0.3 + this.members.length * 0.13, swing: 0, inv: 0, flash: 0, spinCd: 3, spin: 0, cureCd: 5, reviveCd: 14, model, coffin, joinT: 0 };
    this.members.push(m);
    Save.see('hero', id);
    return m;
  },
  has(id) { return this.members.some((m) => m.id === id); },
  get(id) { return this.members.find((m) => m.id === id); },
  canCast(id) { const m = this.get(id); return !!(m && m.alive); },
  alive() { return this.members.filter((m) => m.alive); },
  leader() { for (const m of this.members) if (m.alive) return m; return null; },
  mostHurt() { let b = null; for (const m of this.members) if (m.alive && (!b || m.hp / m.maxHp < b.hp / b.maxHp)) b = m; return b; },
  hpRate() { let a = 0, n = 0; for (const m of this.members) { n++; if (m.alive) a += m.hp / m.maxHp; } return n ? a / n : 0; },
  critChance() { return G.mods.crit + FORMS[this.form].crit; },

  // 並び(生きている人が前・ひつぎは うしろ)
  order() { const a = this.members.filter((m) => m.alive), d = this.members.filter((m) => !m.alive); return a.concat(d); },

  setForm(f) {
    if (f === this.form) return;
    this.form = f; this.formInv = CONFIG.FORM_INV;
    Sfx.play('form');
    const l = this.leader(); if (l) Fx.ringOut(l.x, l.z, 0.4, 2.4, 0.3, '#9fd0ff');
  },
  nextForm() { this.setForm(FORM_ORDER[(FORM_ORDER.indexOf(this.form) + 1) % FORM_ORDER.length]); },

  refreshMaxHp() {
    for (const m of this.members) {
      const nm = Math.round(m.def.stat.hp * (1 + Save.data.forge.hp * 0.06) * this.hpBonus * G.mods.maxHp);
      if (nm !== m.maxHp) { const r = m.hp / m.maxHp; m.maxHp = nm; m.hp = Math.max(1, Math.round(nm * r)); }
    }
  },

  heal(m, amount, quiet) {
    if (!m.alive) return;
    const before = m.hp; m.hp = Math.min(m.maxHp, m.hp + amount);
    const got = Math.round(m.hp - before);
    if (got > 0 && !quiet) { Fx.num(m.x, 1.8, m.z, '+' + got, 'heal'); Fx.rise(m.x, m.z, '#7affb0', 6); }
  },
  healAll(frac) { for (const m of this.members) this.heal(m, m.maxHp * frac); },
  revive(m, frac) {
    if (m.alive) return;
    m.alive = true; m.hp = Math.max(1, Math.round(m.maxHp * frac)); m.inv = 1.5;
    m.model.group.visible = true; m.coffin.visible = false;
    Fx.pillar(m.x, m.z, '#fff6b0', 0.8, 1.6, 9); Fx.rise(m.x, m.z, '#fff6b0', 12); Sfx.play('revive');
    Fx.num(m.x, 2, m.z, m.def.name + ' ふっかつ!', 'heal');
  },
  reviveAll(frac) { let n = 0; for (const m of this.members) if (!m.alive) { this.revive(m, frac); n++; } return n; },

  // 仲間 m がダメージを受ける。当たったら true
  hit(m, dmg) {
    if (!m.alive || m.inv > 0 || this.formInv > 0 || G.mode !== 'play') return false;
    // まもりのかべ(光の盾)・まもりのたて
    if (G.buffs.barrier > 0) { G.buffs.barrier--; this._block(m); return false; }
    if (G.mods.shield > 0 && G.shieldCd <= 0) {
      G.shieldCd = G.mods.shieldCd; this._block(m);
      if (G.fusions.seinaru) this.healAll(0.06);
      return false;
    }
    if (FORMS[this.form].guard && m === this.leader()) dmg *= 1 - FORMS[this.form].guard;
    dmg = Math.max(1, Math.round(dmg));
    m.hp -= dmg; m.inv = CONFIG.HIT_INV; m.flash = 0.25; G.hits++; G.hitBy[G.src] = (G.hitBy[G.src] || 0) + 1;      // hitBy: 何に やられたか(確かめ用)
    Fx.num(m.x, 1.9, m.z, '-' + dmg, 'hurt'); Fx.burst(m.x, 0.9, m.z, '#ff5a5a', 6, 3, 0.35, 0.3);
    Engine.shake(0.5); Sfx.play('hurt');
    if (m.hp <= 0) this._down(m);
    return true;
  },
  _block(m) { m.inv = 0.4; Fx.ringOut(m.x, m.z, 0.3, 1.8, 0.3, '#9fe0ff'); Fx.num(m.x, 1.9, m.z, 'ふせいだ!', 'heal'); Sfx.play('block'); },
  _down(m) {
    m.hp = 0; m.alive = false; G.deaths++;
    m.model.group.visible = false; m.coffin.visible = true; m.coffin.position.set(m.x, 0, m.z);
    Fx.burst(m.x, 0.8, m.z, '#d0d0ff', 14, 4, 0.5, 0.6); Fx.flash('#ff3030', 0.25, 260);
    Engine.shake(0.9); Engine.hitStop(0.08); Sfx.play('down');
    if (G.hook.onDown) G.hook.onDown(m);
    if (!this.leader() && G.hook.lose) G.hook.lose();
  },
  // 丸い はんい にいる仲間 全員にダメージ
  hitCircle(x, z, r, dmg) {
    let n = 0; const rr = r + CONFIG.HERO_R * G.mods.hitR;
    for (const m of this.members) if (m.alive) { const dx = m.x - x, dz = m.z - z; if (dx * dx + dz * dz < rr * rr && this.hit(m, dmg)) n++; }
    return n;
  },
  // 四角い はんい(x0〜x1, z0〜z1)
  hitRect(x0, x1, z0, z1, dmg) {
    let n = 0; const p = CONFIG.HERO_R * G.mods.hitR * 0.7;
    for (const m of this.members) if (m.alive && m.x > x0 - p && m.x < x1 + p && m.z > z0 - p && m.z < z1 + p && this.hit(m, dmg)) n++;
    return n;
  },

  // move = このコマの左右の入力(世界の長さ)
  update(dt, move) {
    const order = this.order(), nAlive = this.alive().length;
    const lim = CONFIG.MOVE_LIMIT - halfWidth(this.form, nAlive);
    // すべる床(6章): 動きが流れる(止まっても すべり続ける・動かすと行きすぎる) / 突風(7章): 左右に流される
    if (G.slip > 0.01 && dt > 0) this.slideV = damp(this.slideV || 0, clamp(move / dt, -14, 14) * 0.75, 1.8, dt); else this.slideV = damp(this.slideV || 0, 0, 7, dt);
    this.targetX = clamp(this.targetX + move * (1 - 0.45 * G.slip) + (this.slideV * G.slip + G.wind) * dt, -lim, lim);
    G.slip = Math.max(0, G.slip - dt * 2.5); G.wind = damp(G.wind, 0, 5, dt);
    const px = this.x, maxStep = CONFIG.MOVE_SPEED * G.mods.move * dt;
    this.x += clamp(this.targetX - this.x, -maxStep, maxStep);
    this.vx = dt > 0 ? (this.x - px) / dt : 0;
    if (this.formInv > 0) this.formInv -= dt;
    this.runT += dt;
    const playing = G.mode === 'play';
    order.forEach((m, i) => {
      const s = slot(this.form, i, order.length);
      const k = i === 0 ? 40 : 15 - Math.min(i, 5) * 1.2;
      m.x = damp(m.x, this.x + s.x, k, dt); m.z = damp(m.z, s.z, 9, dt);
      if (m.inv > 0) m.inv -= dt; if (m.flash > 0) m.flash -= dt; if (m.swing > 0) m.swing -= dt * 5; if (m.spin > 0) m.spin -= dt;
      if (!m.alive) return;
      if (playing && this.attackOn) ATTACK[m.id](m, dt);
      if (G.mods.regen > 0 && playing) this.heal(m, m.maxHp * G.mods.regen * dt, true);
    });
    if (G.shieldCd > 0) G.shieldCd -= dt;
    if (G.buffs.atkT > 0) G.buffs.atkT -= dt;
    if (G.buffs.barrierT > 0) { G.buffs.barrierT -= dt; if (G.buffs.barrierT <= 0) G.buffs.barrier = 0; }
  },

  draw() {
    const blink = Math.floor(this.runT * 20) % 2 === 0;
    for (const m of this.members) {
      if (!m.alive) { const c = m.coffin; c.position.set(m.x, Math.abs(Math.sin(this.runT * 9 + m.z)) * 0.06, m.z); Fx.shadow.add(m.x, 0.03, m.z, 1.3, 1, 1.9); continue; }
      const g = m.model.group;
      g.position.set(m.x, m.jy || 0, m.z);
      g.rotation.y = (m.spin > 0 ? m.spin * 25 : 0) - clamp(this.vx * 0.03, -0.4, 0.4);
      g.rotation.z = clamp(-this.vx * 0.012, -0.2, 0.2);
      g.visible = !(m.inv > 0 && m.flash <= 0 && blink && m.inv < CONFIG.HIT_INV);
      animHero(m.model, this.runT + m.z * 0.3, m.swing);
      if (HERO_DRAW[m.id]) HERO_DRAW[m.id](m, this.runT);
      if (G.slip > 0.3 && Math.random() < 0.3) Fx.spark(m.x + (Math.random() - 0.5) * 0.5, 0.1, m.z + 0.3, '#dff6ff', 0.3, 0.25, 0.5);
      Fx.shadow.add(m.x, 0.03, m.z, 1.15, 1, 1.15);
      if (G.buffs.barrier > 0) Fx.g(m.x, 0.9, m.z, 2.2, [0.25, 0.5, 0.7], 0.6 + 0.2 * Math.sin(this.runT * 8));
      if (G.buffs.atkT > 0) Fx.g(m.x, 0.3, m.z, 1.8, [0.7, 0.35, 0.1], 0.7);
    }
    const l = this.leader();
    if (l && G.mods && G.mods.shield > 0 && G.shieldCd <= 0) Fx.ring.add(l.x, 0.07, l.z, 1.6, 1, 1.6, this.runT * 2, 0, 0, 0.3, 0.55, 0.8);
    if (l && this.formInv > 0) Fx.g(l.x, 0.9, l.z, 3, [0.4, 0.6, 0.9], this.formInv / CONFIG.FORM_INV);
  },
};
